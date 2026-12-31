export function buildDoomPileInputCard(plainWords: boolean) {
  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body: [
      {
        type: "TextBlock",
        text: "Let's look at the pile together — one thing at a time. 🗂️",
        size: "Medium",
        weight: "Bolder",
        wrap: true,
      },
      {
        type: "TextBlock",
        text: plainWords
          ? "List anything that's been waiting. Big or small. Any order."
          : "List anything that's been sitting there. Big things, humdrum minutiae, all of it. No order needed.",
        subtle: true,
        wrap: true,
        spacing: "Small",
      },
      {
        type: "Input.Text",
        id: "pileItems",
        placeholder: "e.g. reply to GP, sort receipts, finish report, call bank...",
        isMultiline: true,
        maxLength: 1000,
        spacing: "Medium",
      },
    ],
    actions: [
      {
        type: "Action.Submit",
        title: "That's the pile ✓",
        data: { action: "submitPile" },
        style: "positive",
      },
    ],
  };
}

export function buildPileItemCard(itemLabel: string, itemId: number, remaining: number) {
  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body: [
      {
        type: "TextBlock",
        text: remaining > 1 ? `${remaining} things in the pile. Here's one:` : "Last one in the pile:",
        subtle: true,
        size: "Small",
        wrap: true,
      },
      {
        type: "TextBlock",
        text: itemLabel,
        size: "Large",
        weight: "Bolder",
        wrap: true,
        spacing: "Small",
      },
      {
        type: "TextBlock",
        text: "What's the very first physical action this needs?",
        wrap: true,
        spacing: "Medium",
        subtle: true,
      },
      {
        type: "Input.Text",
        id: "firstAction",
        placeholder: "e.g. open the email app, find the receipt folder...",
        isMultiline: false,
        maxLength: 200,
        spacing: "Small",
      },
    ],
    actions: [
      {
        type: "Action.Submit",
        title: "This one's done ✓",
        data: { action: "pileItemDone", itemId },
        style: "positive",
      },
      {
        type: "Action.Submit",
        title: "Not now — skip gently",
        data: { action: "pileItemSkip", itemId },
        style: "default",
      },
      {
        type: "Action.Submit",
        title: "This one scares me",
        data: { action: "pileItemScary", itemId },
        style: "default",
      },
    ],
  };
}
