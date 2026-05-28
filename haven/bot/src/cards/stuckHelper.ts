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
    "When there's no clear start, the brain treats the whole task as one giant blob. Let's find the smallest possible first action — not the first step, but the *first physical movement*.",
  "too-big":
    "Big things feel paralyzing because the brain can't see the end from the beginning. That's not a you problem, it's a task size problem. Want to break off just one tiny piece?",
  perfectionism:
    "That worry makes complete sense. Perfectionism is often protection — it's safer not to start than to start and 'fail.' What would an imperfect first attempt look like? That's all this needs to be.",
  "brain-fog":
    "Some days the brain is on go-slow and that's real. You're not lazy — you might just need a different kind of starting point. Want to try something very small, or take a proper break first?",
};
