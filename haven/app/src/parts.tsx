import { useEffect, useRef, useState, type ReactNode } from "react";
import { kindOf, type Quote } from "./quotes";
import { playSound, type SoundId } from "./sound";
import { useHaven } from "./store";

export type View = "home" | "session" | "finish" | "stuck" | "slipped" | "pile" | "breathe" | "rest" | "yours" | "learned" | "guide" | "help" | "about";

export const VIEWS: View[] = ["home", "session", "finish", "stuck", "slipped", "pile", "breathe", "rest", "yours", "learned", "guide", "help", "about"];
export const go = (view: View) => {
  location.hash = view === "home" ? "" : view;
};

export function useVoice() {
  const plain = useHaven((s) => s.settings.plainWords);
  return (rich: string, plainText: string) => (plain ? plainText : rich);
}

export function useSound() {
  const [problem, setProblem] = useState(false);
  const play = (id: SoundId) => {
    setProblem(false);
    playSound(id).catch(() => setProblem(true));
  };
  return { play, problem };
}

export function Page({ title, children, back = true }: { title: string; children: ReactNode; back?: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    scrollTo(0, 0);
  }, []);
  return (
    <main className="page">
      {back && <button className="link back" onClick={() => go("home")}>Back home</button>}
      <h1 ref={heading} tabIndex={-1}>{title}</h1>
      {children}
    </main>
  );
}

export function QuoteBlock({ quote }: { quote: Quote | null }) {
  const learn = useHaven((s) => s.learn);
  const [taste, setTaste] = useState(0);
  if (!quote) return null;
  const kind = kindOf(quote);
  const say = (n: 1 | -1) => {
    setTaste(n);
    if (kind) learn((l) => ({ ...l, kinds: { ...l.kinds, [kind]: Math.max(-2, Math.min(2, (l.kinds[kind] ?? 0) + n)) } }));
  };
  return (
    <figure className="quote">
      <blockquote>{quote.text}</blockquote>
      {quote.attribution && <figcaption>{quote.attribution}</figcaption>}
      {kind && (taste ? (
        <p className="taste" role="status">{taste > 0 ? `Noted. I'll show you more from ${kind}s.` : `Noted. I'll show you fewer from ${kind}s.`}</p>
      ) : (
        <p className="taste"><button className="link" onClick={() => say(1)}>More from {kind}s</button><button className="link" onClick={() => say(-1)}>Fewer from {kind}s</button></p>
      ))}
    </figure>
  );
}
