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

export const blockers: Reply[] = [
  { id: "no-start", label: "I don't know where to begin", mood: "gentle-start",
    say: ["When there's no clear start, a task looks like one giant blob. It doesn't have to coalesce yet.", "It's hard when there is no clear start."],
    next: ["What's the first physical movement? Opening the file counts.", "Pick the smallest action, like opening the file."] },
  { id: "too-big", label: "It's too big", mood: "gentle-start",
    say: ["It's hard to begin when you can't see the end. That's a task size problem, not a you problem.", "This task is big, and that makes it hard to begin."],
    next: ["Whittle off one tiny piece and leave the rest where it is.", "Pick one tiny piece. Ignore the rest for now."] },
  { id: "perfect", label: "I'm worried I'll get it wrong", mood: "overwhelm",
    say: ["That worry makes complete sense. It's trying to protect you.", "It makes sense to worry about that."],
    next: ["Let it be dishevelled for now. You can titivate it later.", "A rough first try is enough. You can fix it later."] },
  { id: "fog", label: "I can't focus today", mood: "neurodivergent-affirming",
    say: ["Some days the brain is recalcitrant and everything is a bit of a cacophony. That's real.", "Some days your brain won't cooperate. That's real."],
    next: ["Try something very small, or take a proper break first.", "Try something very small, or take a break first."] },
];

export const reasons: Reply[] = [
  { id: "life", label: "Something else came up", mood: "small-wins",
    say: ["That makes sense. Life has its vicissitudes, its ups and downs, and they don't check the calendar first.", "That makes sense. Things come up."],
    next: ["Which part still matters now? Keep that piece, leave some empty space around it, and let any superfluity go.", "Which part still matters? Keep that part. Let the rest go."] },
  { id: "much", label: "It was too much work", mood: "overwhelm",
    say: ["That makes complete sense. Being inundated says something about the load, not about you.", "That makes sense. It was a lot of work. That is not about you."],
    next: ["Next time, try whittling the plan down to its first 10 minutes. If someone is waiting, asking for more time is a fair step.", "Next time, plan only the first 10 minutes. You can ask for more time."] },
  { id: "unwell", label: "I wasn't feeling well", mood: "rest",
    say: ["I'm sorry it's been rough. Your body and mind come before the task.", "I'm sorry you felt unwell. Your health comes first."],
    next: ["Rest first. Then choose a new date for the energy you have now, not the energy you had when you made the plan.", "Rest first. Then pick a new date that fits the energy you have now."] },
];
