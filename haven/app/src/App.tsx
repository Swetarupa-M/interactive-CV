import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { About } from "./About";
import { Flow } from "./Flow";
import { Guide } from "./Guide";
import { go, Page, QuoteBlock, useSound, useVoice, VIEWS, type View } from "./parts";
import { Scene, Vine, type SceneId } from "./Scene";
import { Help } from "./Help";
import { listen, openHelp } from "./crisis";
import { useHold } from "./hold";
import { pickQuote, type Quote } from "./quotes";
import { chime, playSound, setVolume, sleepAfter, sounds, type SoundId } from "./sound";
import { count, elapsed, startingPoints, useHaven, type Theme } from "./store";
import { facts, ideaById, offer, questions, type Offer } from "./reasons";
import { Together } from "./Together";
import { feelings, type Reply } from "./words";

const SCENES: Record<View, SceneId> = {
  home: "rest", session: "focus", finish: "happy", stuck: "comfort", slipped: "comfort", pile: "coffee", breathe: "rest", rest: "sleep", yours: "coffee", learned: "happy", guide: "rest", help: "comfort", about: "coffee",
};

function useView(): View {
  const hash = useSyncExternalStore(
    (fn) => {
      addEventListener("hashchange", fn);
      return () => removeEventListener("hashchange", fn);
    },
    () => location.hash.slice(1)
  );
  return VIEWS.find((v) => v === hash) ?? "home";
}

function Home() {
  const { settings, session, begin, pile, learned, wish: task, setWish: setTask } = useHaven();
  const known = facts(learned, settings.universe).length;
  const [minutes, setMinutes] = useState(settings.minutes);
  const { play } = useSound();
  const say = useVoice();

  if (session) {
    return (
      <Page title="You have a task in progress" back={false}>
        <p className="lead">{session.task}</p>
        <button className="primary" onClick={() => go("session")}>Go back to this task</button>
      </Page>
    );
  }

  const leave = (view: View) => listen(task, () => go(view), () => setTask(""));
  const start = () => listen(task, () => {
    begin(task.trim() || "One small thing", minutes);
    if (settings.chimes) chime("begin");
    play(settings.sound);
    go("session");
  }, () => setTask(""));

  return (
    <Page title="What do you want to do first?" back={false}>
      {learned.sessions === 0 && (
        <p className="note"><b>Haven is an anti-procrastination app.</b> It helps you start things you keep putting off. <button className="link" onClick={() => go("guide")}>How to use Haven</button></p>
      )}
      <p className="lead">
        {say("It can be small. Even an incipient plan, one that's only just forming, is a plan.", "Pick one thing. It can be small.")}
      </p>
      {settings.bodyCheckIn && (
        <p className="note">
          Feeling tense? <button className="link" onClick={() => go("breathe")}>Take a slow breath first</button>
        </p>
      )}
      <form onSubmit={(e) => { e.preventDefault(); start(); }}>
        <label className="field">
          <span>Type one task, or leave it empty</span>
          <input value={task} maxLength={120} onChange={(e) => setTask(e.target.value)} placeholder="Reply to one email" />
        </label>
        <Choices
          legend="How long do you want to work on it?"
          value={minutes}
          options={[5, 15, 25, 45, 0].map((m) => ({ value: m, label: m ? `${m} min` : "No limit" }))}
          onChange={setMinutes}
        />
        <button className="primary">{minutes ? `Start ${minutes} minutes` : "Start with no time limit"}</button>
      </form>
      <GettingToKnow />
      <nav className="doors" aria-label="Other ways Haven can help">
        <button onClick={() => leave("stuck")}>Help me get started</button>
        <button onClick={() => leave("slipped")}>I missed a plan</button>
        <button onClick={() => leave("pile")}>{pile.length ? `My list (${pile.length})` : "I have too much to do"}</button>
        <button onClick={() => leave("breathe")}>Help me breathe slowly</button>
        <button className="wide" onClick={() => leave("rest")}>Play sounds to help me sleep</button>
        <button className="wide" onClick={() => leave("learned")}>What Haven has learned about me{known > 0 && ` (${known})`}</button>
        <button className="wide" onClick={() => leave("guide")}>How to use Haven</button>
      </nav>
    </Page>
  );
}

/** Did the idea help? The answer decides how soon it is suggested again. */
function DidItHelp() {
  const { tried, setTried, learn } = useHaven();
  const [idea, setIdea] = useState(() => (tried ? ideaById(tried) : undefined));
  const [answer, setAnswer] = useState<string | null>(null);
  if (!idea) return null;
  if (answer) return <p className="note" role="status">{answer}</p>;
  const tell = (yes: boolean, reply: string) => {
    learn((l) => ({ ...l, ideas: count(l.ideas, idea.id, yes) }));
    setTried(null);
    setAnswer(reply);
  };
  return (
    <div className="note card">
      <p><strong>Did “{idea.task}” help?</strong></p>
      <div className="row">
        <button onClick={() => tell(true, "Good to know. I'll suggest that sooner next time.")}>Yes</button>
        <button onClick={() => tell(false, "Thanks. I'll try something else first next time.")}>Not really</button>
        <button onClick={() => { setTried(null); setIdea(undefined); }}>Can't tell</button>
      </div>
    </div>
  );
}

/** At most one thing at a time: a check on the last idea, a suggestion, or a single question. */
function GettingToKnow() {
  const { tried, learned, learn, settings, set } = useHaven();
  const [first] = useState(tried);
  const [suggestion] = useState<Offer | null>(() => offer());
  const [question] = useState(() => questions.find((q) =>
    learned.sessions > 0 && !learned.declined.includes(q.id) && (q.id === "energy" ? !learned.answers.energy : settings.universe.length === 0)));
  const [done, setDone] = useState<string | null>(null);
  const [text, setText] = useState("");
  const decline = (id: string) => {
    learn((l) => ({ ...l, declined: [...l.declined, id] }));
    setDone("Okay. I won't ask that again.");
  };

  if (first) return <DidItHelp />;
  if (done) return <p className="note" role="status">{done}</p>;
  if (suggestion) {
    return (
      <div className="note card">
        <p><strong>I've noticed something.</strong> {suggestion.text}</p>
        <div className="row">
          <button onClick={() => { suggestion.apply(); setDone("Done. You can change it back in the settings."); }}>{suggestion.yes}</button>
          <button onClick={() => decline(suggestion.id)}>No thanks</button>
        </div>
      </div>
    );
  }
  if (!question) return null;
  const answered = () => setDone("Thank you. I'll remember that.");
  return (
    <div className="note card">
      <p><strong>{question.ask}</strong> {question.why}</p>
      {question.answers ? (
        <div className="row">
          {question.answers.map((a) => (
            <button key={a} onClick={() => { learn((l) => ({ ...l, answers: { ...l.answers, energy: a } })); answered(); }}>{a[0].toUpperCase() + a.slice(1)}</button>
          ))}
        </div>
      ) : (
        <form className="row" onSubmit={(e) => { e.preventDefault(); const v = text.trim(); if (v) listen(v, () => { set({ universe: [v] }); answered(); go("home"); }); }}>
          <input aria-label={question.ask} value={text} maxLength={60} onChange={(e) => setText(e.target.value)} placeholder="Miyazaki" />
          <button>Save</button>
        </form>
      )}
      <button className="link" onClick={() => decline(question.id)}>Don't ask me this</button>
    </div>
  );
}

function LearnedView() {
  const { learned, learn, settings, set } = useHaven();
  const list = facts(learned, settings.universe);
  return (
    <Page title="What I've learned about you">
      <p className="lead">I only know what you tell me and what you do here. It never leaves this device. If something is wrong, remove it.</p>
      <Vine progress={Math.min(1, list.length * 0.142)} />
      <p className="center">{list.length ? "Each leaf is something I've learned from you." : "Nothing yet. A leaf grows each time I learn something."}</p>
      <ul className="facts">
        {list.map((f) => (
          <li key={f.id}>
            <span>{f.text}</span>
            <button aria-label={`Remove: ${f.text}`} onClick={() => { learn(f.forget); if (f.id === "loves") set({ universe: [] }); }}>Remove</button>
          </li>
        ))}
      </ul>
      <button className="primary" onClick={() => go("stuck")}>Work something out together</button>
    </Page>
  );
}

function Choices<T extends string | number>({ legend, value, options, onChange }: {
  legend: string; value: T; options: Array<{ value: T; label: string; about?: string }>; onChange: (v: T) => void;
}) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      <div>
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={legend} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}{o.about && <small>{o.about}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SoundPicker() {
  const { settings, set } = useHaven();
  const { play, problem } = useSound();
  return (
    <>
      <Choices
        legend="Sound"
        value={settings.sound}
        options={sounds.map((s) => ({ value: s.id, label: s.label, about: s.about }))}
        onChange={(sound) => { set({ sound }); play(sound); }}
      />
      <label className="field range">
        <span>Volume</span>
        <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => set({ volume: +e.target.value })} />
      </label>
      {problem && <p className="note" role="status">That sound isn't available just now. The others still work.</p>}
    </>
  );
}

function SessionView() {
  const { session, settings, pause, resume, keepGoing, end } = useHaven();
  const [now, setNow] = useState(Date.now());
  const chimed = useRef(false);
  const { play } = useSound();
  const say = useVoice();
  const running = session?.since != null;

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  const total = (session?.minutes ?? 0) * 60_000;
  const spent = session ? elapsed(session, now) : 0;
  const complete = total > 0 && spent >= total;

  useEffect(() => {
    if (!complete || chimed.current) return;
    chimed.current = true;
    if (settings.chimes) chime("finish");
  }, [complete, settings.chimes]);

  if (!session) {
    return <Page title="Nothing is running"><p className="lead">Go back home to start a task.</p></Page>;
  }

  const left = Math.ceil((total - spent) / 60_000);
  const status = complete
    ? "Your time is up. You can stop here or keep going."
    : !running
      ? "Paused. Press Continue when you're ready."
      : !settings.showTime
        ? say("The clock is hidden. I'll be here, quiet and demure.", "The clock is hidden.")
        : total ? `About ${left} min left` : `${Math.floor(spent / 60_000)} min so far`;

  return (
    <Page title={session.task} back={false}>
      {session.how && <p className="idea">{session.how}</p>}
      <Vine progress={total ? Math.min(1, spent / total) : 1 - Math.exp(-spent / 1_500_000)} />
      <p className="lead center" role="status">{status}</p>
      <div className="row">
        {complete ? (
          <button onClick={keepGoing}>Keep going</button>
        ) : running ? (
          <button onClick={() => { pause(); play("none"); }}>Pause</button>
        ) : (
          <button onClick={() => { resume(); play(settings.sound); }}>Continue</button>
        )}
        <button className="primary" onClick={() => { end(); play("none"); go("finish"); }}>Finish</button>
      </div>
      <details>
        <summary>Change the sound</summary>
        <SoundPicker />
      </details>
    </Page>
  );
}

function Ask({ title, lead, options, after }: { title: string; lead: string; options: Reply[]; after: ReactNode }) {
  const [answer, setAnswer] = useState<{ reply: Reply; quote: Quote | null } | null>(null);
  const plain = useHaven((s) => s.settings.plainWords);
  if (!answer) {
    return (
      <Page title={title}>
        <p className="lead">{lead}</p>
        <div className="answers">
          {options.map((reply) => (
            <button key={reply.id} onClick={() => setAnswer({ reply, quote: pickQuote(reply.mood) })}>{reply.label}</button>
          ))}
        </div>
      </Page>
    );
  }
  return (
    <Page key="answer" title={answer.reply.label}>
      <p className="lead">{answer.reply.say[+plain]}</p>
      <p>{answer.reply.next[+plain]}</p>
      <QuoteBlock quote={answer.quote} />
      {after}
    </Page>
  );
}

function Pile() {
  const { pile, setPile, begin, settings } = useHaven();
  const [text, setText] = useState("");
  const [cleared, setCleared] = useState<{ quote: Quote | null } | null>(null);
  const { play } = useSound();
  const say = useVoice();

  if (cleared) {
    return (
      <Page key="clear" title="Your list is finished">
        <p className="lead">{say("You've earned some craic: good company, good chat, a bit of fun.", "Go and do something fun.")}</p>
        <QuoteBlock quote={cleared.quote} />
      </Page>
    );
  }
  if (pile.length === 0) {
    return (
      <Page key="empty" title="Write down everything you need to do">
        <p className="lead">{say("Big things, humdrum minutiae, all of it. I'll show you one at a time.", "List anything. I'll show you one at a time.")}</p>
        <form onSubmit={(e) => { e.preventDefault(); listen(text, () => { setPile(text.split("\n").map((s) => s.trim()).filter(Boolean)); go("pile"); }); }}>
          <label className="field">
            <span>Put each task on its own line</span>
            <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <button className="primary" disabled={!text.trim()}>Show me the first one</button>
        </form>
      </Page>
    );
  }
  const [first, ...rest] = pile;
  const finish = () => {
    setPile(rest);
    if (rest.length === 0) setCleared({ quote: pickQuote("small-wins") });
  };
  return (
    <Page key={first + pile.length} title={first}>
      <p className="lead">{rest.length ? "Just this one. The others can wait." : "This is the last one."}</p>
      <div className="answers">
        <button className="primary" onClick={() => { begin(first, 5); play(settings.sound); go("session"); }}>Try it for 5 minutes</button>
        <button onClick={finish}>It's done</button>
        {rest.length > 0 && <button onClick={() => setPile([...rest, first])}>Show me a different one</button>}
        <button onClick={finish}>Remove it from my list</button>
      </div>
    </Page>
  );
}

function Breathe() {
  const [out, setOut] = useState(false);
  const holdBass = useHaven((s) => s.settings.holdBass);
  const { spot, handlers } = useHold();
  useEffect(() => {
    const t = setTimeout(() => setOut(!out), out ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [out]);
  return (
    <Page title="Breathe with the circle">
      <div className={`breath ${out ? "out" : "in"}${spot ? " held" : ""}`}>
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => <ellipse key={i} rx="96" ry="58" transform={`rotate(${i * 10})`} />)}
        </svg>
        <span>{out ? "Out" : "In"}</span>
        {holdBass && <button className="hold" aria-label="Press and hold for a deep, soft hum" {...handlers} />}
      </div>
      <p className="lead center">Breathe in for 4 seconds, then out for 6. Stop whenever you like.</p>
      {holdBass && <p className="center">Press and hold the circle to hear a low hum.</p>}
    </Page>
  );
}

function Rest() {
  const { settings, set } = useHaven();
  const [on, setOn] = useState(false);
  const [problem, setProblem] = useState(false);
  const { sleepSound, sleepMinutes } = settings;

  const start = async (id: SoundId, minutes: number) => {
    setProblem(false);
    setOn(true);
    try {
      await playSound(id);
      sleepAfter(minutes);
    } catch {
      setOn(false);
      setProblem(true);
    }
  };
  useEffect(() => {
    if (!on || !sleepMinutes) return;
    const t = setTimeout(() => { void playSound("none"); setOn(false); }, sleepMinutes * 60_000 + 2000);
    return () => clearTimeout(t);
  }, [on, sleepMinutes, sleepSound]);

  if (on) {
    return (
      <Page key="on" title="Sleep well" back={false}>
        <p className="lead">
          {sounds.find((s) => s.id === sleepSound)?.label}{sleepMinutes ? `, fading out over ${sleepMinutes} minutes.` : ", until you stop it."}
        </p>
        <button onClick={() => { void playSound("none"); setOn(false); }}>Stop the sound</button>
        <div className="dim" aria-hidden="true" />
      </Page>
    );
  }
  return (
    <Page key="off" title="Sounds to help you sleep">
      <p className="lead">Pick a sound and press play. The screen goes dark and the sound fades out by itself.</p>
      <Choices legend="Sound" value={sleepSound} onChange={(id) => set({ sleepSound: id })}
        options={sounds.filter((s) => s.sleep).map((s) => ({ value: s.id, label: s.label, about: s.about }))} />
      <Choices legend="Stop playing after" value={sleepMinutes} onChange={(m) => set({ sleepMinutes: m })}
        options={[15, 30, 60, 0].map((m) => ({ value: m, label: m ? `${m} min` : "Keep playing" }))} />
      <label className="field range">
        <span>Volume</span>
        <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => set({ volume: +e.target.value })} />
      </label>
      {problem && <p className="note" role="status">That sound isn't available just now. The others still work.</p>}
      <button className="primary" onClick={() => void start(sleepSound, sleepMinutes)}>Play {sounds.find((s) => s.id === sleepSound)?.label.toLowerCase()}</button>
    </Page>
  );
}

function Toggle({ label, about, on, onChange }: { label: string; about?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle">
      <span>{label}{about && <small>{about}</small>}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function SettingsView() {
  const { settings, set, forgetEverything } = useHaven();
  const [love, setLove] = useState("");
  const [asking, setAsking] = useState(false);
  const add = () => {
    const v = love.trim();
    setLove("");
    if (v && !settings.universe.includes(v)) listen(v, () => { set({ universe: [...settings.universe, v] }); go("yours"); });
  };
  return (
    <Page title="How would it look if it was your app?">
      <p className="lead">Change the words, colours, cats, movement and sounds. Your choices save by themselves.</p>
      <section>
        <h2>Quick setups</h2>
        <p>Tap one to change several settings at once. You can still change each one below.</p>
        <div className="answers">
          {startingPoints.map((p) => (
            <button key={p.label} onClick={() => set(p.settings)}>{p.label}<small>{p.about}</small></button>
          ))}
        </div>
      </section>
      <section>
        <h2>Words</h2>
        <Toggle label="Plain words" about="Use short sentences and everyday language" on={settings.plainWords} onChange={(plainWords) => set({ plainWords })} />
        <Toggle label="Show quotes" about="From writers, filmmakers, cricketers and more" on={settings.quotes} onChange={(quotes) => set({ quotes })} />
        <form className="field" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <label htmlFor="love">Whose quotes would you like to see more of?</label>
          <div className="row">
            <input id="love" value={love} maxLength={60} onChange={(e) => setLove(e.target.value)} placeholder="Rilke, Tendulkar, Miyazaki" />
            <button>Add</button>
          </div>
        </form>
        <div className="tags">
          {settings.universe.map((u) => (
            <button key={u} aria-label={`Remove ${u}`} onClick={() => set({ universe: settings.universe.filter((x) => x !== u) })}>{u} ×</button>
          ))}
        </div>
      </section>
      <section>
        <h2>Colours, cats and movement</h2>
        <Choices<Theme> legend="Colours" value={settings.theme} onChange={(theme) => set({ theme })}
          options={[{ value: "cozy", label: "Green and warm" }, { value: "minimal", label: "Pale and quiet" }, { value: "warmDark", label: "Dark" }]} />
        <Toggle label="Show a different cat each time" about="Turn off to keep the same cat on each screen" on={settings.catVariety} onChange={(catVariety) => set({ catVariety })} />
        <Choices legend="Heading style" value={settings.lettering} onChange={(lettering) => set({ lettering })}
          options={[{ value: "display", label: "Decorative" }, { value: "simple", label: "Simple" }]} />
        <Choices legend="Movement" value={settings.motion} onChange={(motion) => set({ motion })}
          options={[{ value: "device", label: "Same as my device" }, { value: "gentle", label: "On" }, { value: "still", label: "Off" }]} />
        {settings.motion === "device" && matchMedia("(prefers-reduced-motion: reduce)").matches && (
          <p className="note">Your device is set to reduce movement, so nothing moves here. Choose On to see the pictures move.</p>
        )}
      </section>
      <section>
        <h2>Sound</h2>
        <SoundPicker />
        <Toggle label="Deep note when I press the picture" about="Press and hold to hear it. Slide sideways to change it." on={settings.holdBass} onChange={(holdBass) => set({ holdBass })} />
        <Toggle label="Play a chime when I start and finish" on={settings.chimes} onChange={(chimes) => { set({ chimes }); if (chimes) chime("begin"); }} />
      </section>
      <section>
        <h2>Timer</h2>
        <Choices legend="Usual time for a task" value={settings.minutes} onChange={(minutes) => set({ minutes })}
          options={[5, 15, 25, 45, 0].map((m) => ({ value: m, label: m ? `${m} min` : "No limit" }))} />
        <Toggle label="Show how much time is left" on={settings.showTime} onChange={(showTime) => set({ showTime })} />
        <Toggle label="Suggest a slow breath before I start" on={settings.bodyCheckIn} onChange={(bodyCheckIn) => set({ bodyCheckIn })} />
      </section>
      <section>
        <h2>Privacy</h2>
        <p>Everything stays on this device. Haven has no account and sends nothing anywhere.</p>
        {asking ? (
          <div className="row">
            <button onClick={() => setAsking(false)}>No, keep it</button>
            <button onClick={() => { playSound("none"); forgetEverything(); go("home"); }}>Yes, delete my data</button>
          </div>
        ) : (
          <button onClick={() => setAsking(true)}>Delete my data</button>
        )}
      </section>
    </Page>
  );
}

export function App() {
  const view = useView();
  const [walks, setWalks] = useState(0);
  const { theme, motion, volume, lettering } = useHaven((s) => s.settings);
  const deviceStill = useSyncExternalStore(
    (fn) => {
      const q = matchMedia("(prefers-reduced-motion: reduce)");
      q.addEventListener("change", fn);
      return () => q.removeEventListener("change", fn);
    },
    () => matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    document.documentElement.dataset.look = theme;
    document.documentElement.dataset.motion = motion === "still" || (motion === "device" && deviceStill) ? "still" : "gentle";
    document.documentElement.dataset.lettering = lettering;
  }, [theme, motion, deviceStill, lettering]);
  useEffect(() => setVolume(volume), [volume]);
  // A sound tried out in settings shouldn't follow you around.
  useEffect(() => {
    if (view !== "session" && view !== "yours" && view !== "rest") void playSound("none");
  }, [view]);

  return (
    <div className="app">
      <Flow id="page" className="contours" />
      <aside>
        <header>
          <Flow key={walks} id="kitty" className="kitty" rest={view === "session"} />
          <button className="logo" onClick={() => { setWalks(walks + 1); go("home"); }}>Haven</button>
          {view !== "yours" && <button className="link" onClick={() => go("yours")}>How would your app look?</button>}
        </header>
        <Scene id={SCENES[view]} view={view} />
      </aside>
      {view === "home" && <Home />}
      {view === "session" && <SessionView />}
      {view === "finish" && (
        <Ask key="finish" title="How did that go?" lead="There's no wrong answer." options={feelings}
          after={<><DidItHelp /><button className="primary" onClick={() => go("home")}>Back to the start</button></>} />
      )}
      {view === "stuck" && <Together key="stuck" track="stuck" />}
      {view === "slipped" && <Together key="slipped" track="slipped" />}
      {view === "learned" && <LearnedView />}
      {view === "guide" && <Guide />}
      {view === "pile" && <Pile />}
      {view === "breathe" && <Breathe />}
      {view === "rest" && <Rest />}
      {view === "yours" && <SettingsView />}
      {view === "about" && <About />}
      {view === "help" && <Help />}
      <footer>
        {view !== "help" && <button className="link" onClick={openHelp}>In crisis? Talk to a person now</button>}
        {view === "home" && <button className="link" onClick={() => go("about")}>Why Haven exists</button>}
      </footer>
    </div>
  );
}
