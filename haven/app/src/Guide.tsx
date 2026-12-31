import type { ReactNode } from "react";
import { go, Page, type View } from "./parts";

// The same guide as haven/guide, without the pictures. Button names must match the screens word for word.
const parts: Array<{ need: string; steps: ReactNode[]; after?: ReactNode; open: string; to: View }> = [
  {
    need: "I want to start a task", open: "Start a task", to: "home",
    steps: [
      <>Type one task on the first screen. Small is good.</>,
      <>Choose how long. If you're not sure, choose <b>5 min</b>.</>,
      <>Press <b>Start</b>. A vine grows as the time passes.</>,
      <>Press <b>Finish</b> whenever you like, even early.</>,
    ],
  },
  {
    need: "I can't get started", open: "Help me get started", to: "stuck",
    steps: [
      <>Type your task on the first screen, then press <b>Help me get started</b>.</>,
      <>Pick what you notice, such as “It feels like a mountain”.</>,
      <>Answer an easy question or two. Then Haven makes a guess, and you say if it's right.</>,
      <>You get one small thing to try. Don't like it? Press <b>Show me another idea</b>.</>,
    ],
    after: "Haven asks later if the idea helped. Ideas that help you come up sooner next time.",
  },
  {
    need: "I missed a deadline", open: "I missed a plan", to: "slipped",
    steps: [
      <>Press <b>I missed a plan</b>. Haven won't tell you off.</>,
      <>Think back to that day and pick what was going on.</>,
      <>Haven makes a guess, and you say if it's right.</>,
      <>You get one thing that could make it easier.</>,
    ],
  },
  {
    need: "I have too much to do", open: "I have too much to do", to: "pile",
    steps: [
      <>Press <b>I have too much to do</b>. If you already have a list, the button says <b>My list</b>.</>,
      <>Write everything down, with each task on its own line.</>,
      <>Haven shows you one task. Try it for 5 minutes, mark it done, swap it for a different one, or remove it.</>,
    ],
  },
  {
    need: "I feel tense", open: "Help me breathe slowly", to: "breathe",
    steps: [
      <>Press <b>Help me breathe slowly</b>.</>,
      <>Breathe in as the circle grows, and out as it shrinks.</>,
      <>Press and hold the circle to hear a low hum.</>,
    ],
  },
  {
    need: "I can't sleep", open: "Choose a sleep sound", to: "rest",
    steps: [
      <>Press <b>Play sounds to help me sleep</b>.</>,
      <>Pick a sound, and choose when it should stop.</>,
      <>Press <b>Play</b>. The screen goes dark and the sound slowly fades out.</>,
    ],
  },
  {
    need: "I want to change how the app looks or sounds", open: "Change my app", to: "yours",
    steps: [
      <>Press <b>How would your app look?</b> at the top of the screen.</>,
      <>Things keep moving? Set <b>Movement</b> to <b>Off</b>.</>,
      <>Colours too strong? Choose <b>Pale and quiet</b> or <b>Dark</b>.</>,
      <>Some words are unusual? Turn on <b>Plain words</b>.</>,
      <>The clock makes you anxious? Turn off <b>Show how much time is left</b>.</>,
    ],
    after: "Your choices save by themselves.",
  },
  {
    need: "I want to see what Haven knows about me", open: "See what Haven has learned", to: "learned",
    steps: [
      <>Press <b>What Haven has learned about me</b>.</>,
      <>Something wrong? Press <b>Remove</b> next to it.</>,
      <>To clear everything, press <b>Delete my data</b> at the bottom of the settings.</>,
    ],
    after: "It all stays on this device.",
  },
];

export function Guide() {
  return (
    <Page title="How to use Haven">
      <p className="lead">Haven is an anti-procrastination app. It helps you start things you keep putting off. What do you need right now?</p>
      <div className="guide">
        {parts.map((p) => (
          <details key={p.need} name="guide">
            <summary>{p.need}</summary>
            <ol>{p.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
            {p.after && <p>{p.after}</p>}
            <button className="primary" onClick={() => go(p.to)}>{p.open}</button>
          </details>
        ))}
      </div>
    </Page>
  );
}
