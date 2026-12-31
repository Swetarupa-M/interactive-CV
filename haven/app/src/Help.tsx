import { useState } from "react";
import { countries, dial, here, meantSomethingElse } from "./crisis";
import { go, Page } from "./parts";
import { useHaven } from "./store";

const MESSAGE = "I'm not okay right now. Can you call me, or come and be with me?";

/** Always in plain words. No quotes, jokes or tasks here. */
export function Help() {
  const { settings, set } = useHaven();
  const [carryOn] = useState(() => meantSomethingElse());
  const [sent, setSent] = useState("");
  const code = settings.country || here();
  const place = countries.find((c) => c.code === code);
  const line = place?.line;

  const send = async () => {
    try {
      if (navigator.share) await navigator.share({ text: MESSAGE });
      else {
        await navigator.clipboard.writeText(MESSAGE);
        setSent("Copied. Paste it into a message to someone you trust.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setSent("I couldn't copy it. You can type it into a message yourself.");
    }
  };

  return (
    <Page title={carryOn ? "I'm glad you wrote that" : "Talk to a person now"}>
      <p className="lead">
        {carryOn
          ? "It sounds like you're in a lot of pain. You don't have to face it alone. I'm an app, so I can't keep you safe, but a person can."
          : "If you're thinking about ending your life or hurting yourself, please talk to a person now. You don't have to be sure, or know what to say."}
      </p>
      <div className="calls">
        {line && (
          <a className="call main" href={dial(line.number)}>
            <span>Call {line.name ?? "a crisis line"}</span>
            <strong>{line.number}</strong>
            {line.note && <small>{line.note}</small>}
            {line.hours && <small>{line.hours}</small>}
          </a>
        )}
        {place?.emergency && (
          <a className={line ? "call" : "call main"} href={dial(place.emergency.number)}>
            <span>In danger now, or already hurt? Call emergency services</span>
            <strong>{place.emergency.number}</strong>
            {place.emergency.note && <small>{place.emergency.note}</small>}
          </a>
        )}
      </div>
      {place && !line && <p>I couldn't find a crisis line I trust for {place.name}. The link below may have one.</p>}
      <label className="field">
        <span>{place ? "These numbers are for" : "Choose your country to see its numbers"}</span>
        <select value={place ? code : ""} onChange={(e) => set({ country: e.target.value })}>
          {!place && <option value="">Choose a country</option>}
          {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </label>
      <h2>If you can't call</h2>
      <div className="answers">
        <a className="button" href="https://findahelpline.com/" target="_blank" rel="noreferrer">Find a chat or text line<small>Opens findahelpline.com</small></a>
        <button onClick={() => void send()}>Tell someone I trust<small>“{MESSAGE}”</small></button>
      </div>
      {sent && <p className="note" role="status">{sent}</p>}
      {line && place && (
        <p className="small">
          {place.from.length > 1 ? "More than one source lists this crisis line." : "I found this crisis line in only one public list."} Numbers can change. If nobody answers, call {place.emergency?.number ?? "emergency services"} or use the link above.
        </p>
      )}
      {carryOn && (
        <>
          <p className="small">What you wrote hasn't been saved or sent to anyone.</p>
          <button className="link" onClick={carryOn}>I meant something else. Carry on.</button>
        </>
      )}
      {!carryOn && <button className="link" onClick={() => go("home")}>I'm safe. Back home</button>}
    </Page>
  );
}
