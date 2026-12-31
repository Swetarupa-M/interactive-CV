import type { Mood } from "./quotes";

/** [Haven's usual voice, plain words] */
type Voice = [string, string];

export interface Reply {
  id: string;
  label: string;
  say: Voice;
  next: Voice;
  mood: Mood;
}

export const feelings: Reply[] = [
  { id: "good", label: "Good", mood: "small-wins",
    say: ["That's wonderful. You handled that adroitly.", "That's wonderful. You did it well."],
    next: ["You've earned some craic: good company, good chat, a bit of fun.", "Go and do something fun."] },
  { id: "okay", label: "Okay", mood: "small-wins",
    say: ["Okay is more than enough. Even if your mind flitted about, you showed up.", "Okay is enough. You showed up."],
    next: ["A stretch or a glass of water would be a fine next thing.", "Have a stretch or some water."] },
  { id: "hard", label: "Hard", mood: "rest",
    say: ["Hard days count too. Some progress is imperceptible while you're in it.", "Hard days count too. Anything you did today counts."],
    next: ["You're allowed to be a little cosseted now. The rest will keep.", "Rest now. The work can wait."] },
  { id: "unknown", label: "Not sure", mood: "rest",
    say: ["That's a valid answer. Some days are inscrutable, even to the person living them.", "That's okay. You don't have to know."],
    next: ["You were there. That's enough to know for now.", "You were there. That is enough."] },
];
