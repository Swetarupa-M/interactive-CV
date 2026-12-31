export function buildMorningCheckInCard(displayName: string, dayOfWeek: string, plainWords: boolean) {
  const greetings: Record<string, string> = {
    Monday: `Good morning, ${displayName}. ${plainWords ? "It's a new week." : "A new week is a palimpsest: fresh writing over the old."} 🌿`,
    Friday: `Morning, ${displayName}. Last day of the week — no pressure. 🍂`,
    default: `Good morning, ${displayName}. 🌿`,
  };

  const greeting = greetings[dayOfWeek] ?? greetings.default;

  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body: [
      {
        type: "TextBlock",
        text: greeting,
        size: "Medium",
        weight: "Bolder",
        wrap: true,
      },
      {
        type: "TextBlock",
        text: "No pressure — just one small thing.",
        subtle: true,
        wrap: true,
        spacing: "Small",
      },
      {
        type: "TextBlock",
        text: "What's something you'd like to do today?",
        wrap: true,
        spacing: "Medium",
      },
      {
        type: "Input.Text",
        id: "userTask",
        placeholder: "Type anything, even a word...",
        isMultiline: false,
        maxLength: 200,
      },
      {
        type: "TextBlock",
        text: "or a quick starting point:",
        subtle: true,
        size: "Small",
        spacing: "Medium",
      },
      {
        type: "ActionSet",
        spacing: "Small",
        actions: [
          {
            type: "Action.Submit",
            title: "📧 Email",
            data: { action: "quickTask", task: "Email" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "📄 A document",
            data: { action: "quickTask", task: "A document" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "✅ Just show up",
            data: { action: "quickTask", task: "Just show up" },
            style: "default",
          },
        ],
      },
      {
        type: "TextBlock",
        text: "When would you like to start?",
        subtle: true,
        size: "Small",
        spacing: "Medium",
      },
      {
        type: "ActionSet",
        spacing: "Small",
        actions: [
          {
            type: "Action.Submit",
            title: "After coffee ☕",
            data: { action: "implementationIntent", when: "coffee" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "After my next meeting",
            data: { action: "implementationIntent", when: "next-meeting" },
            style: "default",
          },
          {
            type: "Action.Submit",
            title: "When I feel ready",
            data: { action: "implementationIntent", when: "ready" },
            style: "default",
          },
        ],
      },
    ],
    actions: [
      {
        type: "Action.Submit",
        title: "That's my one thing ✓",
        data: { action: "submitMorningTask" },
        style: "positive",
      },
    ],
  };
}
