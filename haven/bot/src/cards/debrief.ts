import type { AffirmationCategory } from "../types/haven";

export interface DebriefReply {
  title: string;
  empathy: string;
  planning: string;
  plain: string;
  mood: AffirmationCategory;
}

export const debriefReplies: Record<string, DebriefReply> = {
  life: {
    title: "Life happened",
    empathy: "That makes sense. Life has its vicissitudes, its ups and downs, and they don't check the calendar first.",
    planning:
      "For next time: which part still matters now? Keep that piece, leave some empty space around it, and let any superfluity go.",
    plain:
      "That makes sense. Things come up.\n\nFor next time: which part still matters? Keep that part. Leave some free time around it. Let the rest go.",
    mood: "small-wins",
  },
  overwhelmed: {
    title: "It was too much",
    empathy: "That makes complete sense. Being inundated says something about the load, not about you.",
    planning:
      "For next time: was it the size, the number of things, or not knowing where to begin? Try whittling the plan down to just the first 10 minutes. If someone is waiting on you, asking for more time is a fair next step.",
    plain:
      "That makes sense. It was a lot. That is about the amount of work, not about you.\n\nFor next time: plan only the first 10 minutes. If someone is waiting, you can ask them for more time.",
    mood: "overwhelm",
  },
  unwell: {
    title: "I wasn't feeling well",
    empathy: "I'm sorry it's been rough. Your body and mind come before the task, and you're allowed to be a little cosseted today.",
    planning:
      "For next time: rest first, then choose a new date based on the energy you have now, not the energy you had when you made the plan.",
    plain:
      "I'm sorry you felt unwell. Your health comes first.\n\nFor next time: rest first. Then pick a new date that fits the energy you have now.",
    mood: "rest",
  },
};

export function buildDebriefCard() {
  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body: [
      {
        type: "TextBlock",
        text: "Some things didn't go to plan. That's okay. 🌿",
        size: "Medium",
        weight: "Bolder",
        wrap: true,
      },
      { type: "TextBlock", text: "What got in the way?", wrap: true, spacing: "Medium" },
    ],
    actions: Object.entries(debriefReplies).map(([reason, reply]) => ({
      type: "Action.Submit",
      title: reply.title,
      data: { action: "debriefReason", reason },
      style: "default",
    })),
  };
}
