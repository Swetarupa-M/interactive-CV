export function buildStuckHelperCard() {
  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body: [
      {
        type: "TextBlock",
        text: "Being stuck is information, not failure. 🌿",
        size: "Medium",
        weight: "Bolder",
        wrap: true,
      },
      {
        type: "TextBlock",
        text: "What's making it hard right now?",
        wrap: true,
        spacing: "Medium",
      },
      {
        type: "ActionSet",
        spacing: "Small",
        actions: [
          {
            type: "Action.Submit",
            title: "I don't know where to start",
            data: { action: "stuckReason", reason: "no-start" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "It feels too big",
            data: { action: "stuckReason", reason: "too-big" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "I'm worried about doing it wrong",
            data: { action: "stuckReason", reason: "perfectionism" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "My brain just won't cooperate",
            data: { action: "stuckReason", reason: "brain-fog" },
            style: "default",
          },
        ],
      },
      {
        type: "Input.Text",
        id: "stuckFreeText",
        placeholder: "Or tell me in your own words...",
        isMultiline: true,
        maxLength: 300,
        spacing: "Small",
      },
    ],
    actions: [
      {
        type: "Action.Submit",
        title: "That's what's happening",
        data: { action: "submitStuck" },
        style: "positive",
      },
    ],
  };
}

export const stuckReframes: Record<string, string> = {
  "no-start":
    "When there's no clear start, the brain treats the whole task as one giant blob. It doesn't have to coalesce yet. Let's find the smallest possible first action — not the first step, but the *first physical movement*.",
  "too-big":
    "Big things feel paralyzing because the brain can't see the end from the beginning. That's not a you problem, it's a task size problem. Want to whittle off just one tiny piece?",
  perfectionism:
    "That worry makes complete sense. Perfectionism is often protection — it's safer not to start than to start and 'fail.' What would an imperfect first attempt look like? Let it be dishevelled for now. You can titivate it later.",
  "brain-fog":
    "Some days the brain is recalcitrant and everything is a bit of a cacophony. That's real. You might just need a different kind of starting point. Want to try something very small, or take a proper break first?",
};

export const plainStuckReframes: Record<string, string> = {
  "no-start": "It's hard when there is no clear start. Pick the smallest first action, like opening the file.",
  "too-big": "This task is big, and that makes it hard to begin. Pick one tiny piece. Ignore the rest for now.",
  perfectionism: "It makes sense to worry about getting it wrong. A rough first try is enough. You can fix it later.",
  "brain-fog": "Some days your brain won't cooperate. That's real. Try something very small, or take a break first.",
};
