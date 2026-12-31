import { useEffect, useState } from "react";
import { Flow, knot } from "./Flow";
import { go, Page, QuoteBlock, useSound, useVoice } from "./parts";
import { pickQuote, type Quote } from "./quotes";
import { listen } from "./crisis";
import { count, useHaven } from "./store";
import { add, causes, ideasFor, opening, ranked, tracks, usual, type CauseId, type Scores, type Track } from "./reasons";

type Step = "again" | "notice" | "whatif" | "guess" | "own" | "list" | "idea";

/** Haven notices, guesses and checks. The person only has to say how close it is. */
export function Together({ track }: { track: Track }) {
  const { learned, learn, settings, begin, wish, setTried } = useHaven();
  const { play } = useSound();
  const say = useVoice();
  const { noticing, causes: all } = tracks[track];
  const [familiar] = useState(() => usual(track, learned));
  const [step, setStep] = useState<Step>(familiar ? "again" : "notice");
  const [scores, setScores] = useState<Scores>(() => opening(track, learned));
  const [asked, setAsked] = useState<CauseId[]>([]);
  const [wrong, setWrong] = useState<CauseId[]>([]);
  const [heard, setHeard] = useState<string | null>(null);
  const [cause, setCause] = useState<CauseId | null>(null);
  const [found, setFound] = useState(false);
  const [text, setText] = useState("");
  const [nth, setNth] = useState(0);
  const [quote, setQuote] = useState<Quote | null>(null);

  const open = ranked(scores).filter((c) => !wrong.includes(c));
  const top = open[0] ?? all[0];
  const best = scores[top] ?? 0;
  const left = open.filter((c) => (scores[c] ?? 0) > best - 2.5).length;

  useEffect(() => { knot.now = knot.to = 0; }, []);
  knot.to = step === "idea" ? 1 : step === "guess" || step === "own" ? 0.62 : step === "whatif" ? 0.22 + asked.length * 0.14 : 0;

  const settle = (id: CauseId, sure: boolean) => {
    if (sure) learn((l) => ({ ...l, causes: count(l.causes, id, true) }));
    setFound(sure);
    setCause(id);
    setQuote(pickQuote(causes[id].mood));
    setStep("idea");
  };
  const notice = (label: string, pull: Scores) => {
    setHeard(Object.keys(pull).length ? label : null);
    setScores(add(scores, pull));
    setStep("whatif");
  };
  const imagine = (n: number) => {
    const next = add(scores, { [top]: n });
    setScores(next);
    const nowAsked = [...asked, top];
    setAsked(nowAsked);
    // A clear yes is enough. Otherwise ask one more thing, then guess.
    setStep(n > 0 || nowAsked.length >= 2 ? "guess" : "whatif");
  };
  const miss = () => {
    learn((l) => ({ ...l, causes: count(l.causes, top, false) }));
    const misses = [...wrong, top];
    setWrong(misses);
    setStep(misses.length >= 2 || misses.length >= all.length ? "own" : "guess");
  };
  const keepWords = () => {
    const own = text.trim();
    if (own) learn((l) => ({ ...l, own: [...l.own.filter((o) => o !== own), own].slice(-5) }));
    settle(top, false);
  };

  const thread = (key: string) => <Flow key={key} id="knot" className="knot" />;
  const already = <button className="link" onClick={() => setStep("list")}>I already know what it is</button>;

  if (step === "again" && familiar) {
    return (
      <Page key="again" title={`Is it the same as last time: ${causes[familiar].guess}?`}>
        {thread("again")}
        <div className="answers">
          <button className="primary" onClick={() => settle(familiar, true)}>Yes, same again</button>
          <button onClick={() => { setScores({ ...scores, [familiar]: -1 }); setStep("notice"); }}>No, it's something else</button>
        </div>
      </Page>
    );
  }
  if (step === "list") {
    return (
      <Page key="list" title="Which one is it?">
        <div className="answers">
          {all.map((c) => <button key={c} onClick={() => settle(c, true)}>{causes[c].guess[0].toUpperCase() + causes[c].guess.slice(1)}</button>)}
        </div>
      </Page>
    );
  }
  if (step === "whatif") {
    return (
      <Page key={`whatif-${asked.length}`} title={causes[top].whatIf}>
        {thread(`w${asked.length}`)}
        <p className="narrowed" role="status">{left > 1 ? `We're down to ${left} possible reasons.` : "I think we're close."}</p>
        <div className="row">
          <button onClick={() => imagine(2)}>Yes</button>
          <button onClick={() => imagine(1)}>A bit</button>
          <button onClick={() => imagine(-8)}>No</button>
        </div>
      </Page>
    );
  }
  if (step === "guess") {
    return (
      <Page key={`guess-${wrong.length}`} title={`My guess: ${causes[top].guess}.`}>
        {thread(`g${wrong.length}`)}
        <p className="lead">{wrong.length ? "Thanks, that helps. Is this one closer?" : heard ? `You noticed: “${heard}”. Am I right?` : "Am I right?"}</p>
        <div className="answers">
          <button className="primary" onClick={() => settle(top, true)}>Yes, that's it</button>
          <button onClick={() => setStep("own")}>Close, but not quite</button>
          <button onClick={miss}>No, guess again</button>
        </div>
      </Page>
    );
  }
  if (step === "own") {
    return (
      <Page key="own" title="Help me get it right">
        {thread("own")}
        <p className="lead">You know yourself better than I do. How would you put it? You can leave this empty.</p>
        <form onSubmit={(e) => { e.preventDefault(); listen(text, () => { keepWords(); go(track); }); }}>
          <label className="field">
            <span>In my words, it's more like</span>
            <input value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="I don't want to phone them" />
          </label>
          <button className="primary">Find something to try</button>
        </form>
      </Page>
    );
  }
  if (step === "idea" && cause) {
    const ideas = ideasFor(cause, learned, settings.universe);
    const idea = ideas[nth % ideas.length];
    const tryIt = () => {
      if (idea.opens) {
        setTried(idea.id);
        go(idea.opens);
        return;
      }
      const task = track === "stuck" ? wish.trim() : "";
      begin(task || idea.task, idea.minutes, idea.id, task ? idea.text : undefined);
      play(settings.sound);
      go("session");
    };
    return (
      <Page key="idea" title={found ? "We found it" : "Let's test something small"}>
        {thread("idea")}
        {found && <p className="lead">{say(...causes[cause].say)}</p>}
        <p>{found ? "Here's something we could try:" : "We don't need the exact reason to begin. Here's something we could try:"}</p>
        <p key={idea.id} className="idea" role="status">
          {idea.text}
          {idea.helped > 0 && <small>This has helped you {idea.helped === 1 ? "once" : `${idea.helped} times`} before.</small>}
        </p>
        <div className="row">
          <button onClick={() => setNth(nth + 1)}>Show me another idea</button>
          <button className="primary" onClick={tryIt}>{idea.opens === "breathe" ? "Breathe now" : idea.opens === "rest" ? "Choose a sound" : `Try it for ${idea.minutes} minutes`}</button>
        </div>
        <QuoteBlock quote={quote} />
      </Page>
    );
  }
  return (
    <Page key="notice" title={noticing.ask}>
      <p className="lead">{track === "stuck" ? "Let's work it out together. Pick the closest one, and I'll make a guess." : "Missing a plan is okay. Let's look at it together. Pick the closest one, and I'll make a guess."}</p>
      <div className="answers">
        {noticing.answers.map((a) => <button key={a.label} onClick={() => notice(a.label, a.pull)}>{a.label}</button>)}
      </div>
      {already}
    </Page>
  );
}
