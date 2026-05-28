export function buildSessionStartCard(
  currentTask: string | null,
  defaultMinutes: number
) {
  const body: object[] = [
    {
      type: "TextBlock",
      text: "Let's settle in. 🐱",
      size: "Medium",
      weight: "Bolder",
      wrap: true,
    },
    {
      type: "TextBlock",
      text: "What are you working on?",
      wrap: true,
      spacing: "Medium",
    },
  ];

  if (currentTask) {
    body.push({
      type: "ActionSet",
      spacing: "Small",
      actions: [
        {
          type: "Action.Submit",
          title: `↩ ${currentTask.slice(0, 40)}`,
          data: { action: "useCurrentTask", task: currentTask },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "Something else",
          data: { action: "enterNewTask" },
          style: "default",
        },
      ],
    });
  }

  body.push(
    {
      type: "Input.Text",
      id: "sessionTask",
      placeholder: currentTask ? "Or type something new..." : "Describe it however feels right...",
      isMultiline: false,
      maxLength: 200,
    } as object,
    {
      type: "TextBlock",
      text: "How long feels okay today?",
      wrap: true,
      spacing: "Medium",
    } as object,
    {
      type: "ActionSet",
      spacing: "Small",
      actions: [
        {
          type: "Action.Submit",
          title: "15 min",
          data: { action: "setDuration", minutes: 15 },
          style: defaultMinutes === 15 ? "positive" : "default",
        },
        {
          type: "Action.Submit",
          title: "25 min",
          data: { action: "setDuration", minutes: 25 },
          style: defaultMinutes === 25 ? "positive" : "default",
        },
        {
          type: "Action.Submit",
          title: "45 min",
          data: { action: "setDuration", minutes: 45 },
          style: defaultMinutes === 45 ? "positive" : "default",
        },
        {
          type: "Action.Submit",
          title: "I'll decide later",
          data: { action: "setDuration", minutes: 0 },
          style: "default",
        },
      ],
    } as object,
    {
      type: "TextBlock",
      text: "Want to pair it with something nice? (optional)",
      subtle: true,
      size: "Small",
      spacing: "Medium",
    } as object,
    {
      type: "ActionSet",
      spacing: "Small",
      actions: [
        {
          type: "Action.Submit",
          title: "🎵 Music",
          data: { action: "temptationBundle", comfort: "music" },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "☕ Warm drink",
          data: { action: "temptationBundle", comfort: "drink" },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "No thanks",
          data: { action: "temptationBundle", comfort: "none" },
          style: "default",
        },
      ],
    } as object
  );

  return {
    $schema: "http://adaptivecards.io/schemas/adaptive-card.json",
    type: "AdaptiveCard",
    version: "1.5",
    body,
    actions: [
      {
        type: "Action.Submit",
        title: "I'm settling in now 🌿",
        data: { action: "startSession" },
        style: "positive",
      },
    ],
  };
}
