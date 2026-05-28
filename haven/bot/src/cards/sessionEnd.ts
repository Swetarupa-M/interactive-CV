export function buildSessionEndCard(taskLabel: string, rewardPlanned?: string | null) {
  const body: object[] = [
    {
      type: "TextBlock",
      text: "You showed up today. That's real. 🌿",
      size: "Medium",
      weight: "Bolder",
      wrap: true,
    },
    {
      type: "TextBlock",
      text: `Task: ${taskLabel}`,
      subtle: true,
      wrap: true,
      spacing: "Small",
    },
    {
      type: "TextBlock",
      text: "How did that feel?",
      wrap: true,
      spacing: "Medium",
    },
    {
      type: "ActionSet",
      spacing: "Small",
      actions: [
        {
          type: "Action.Submit",
          title: "Good",
          data: { action: "sessionFeel", value: "good" },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "Okay",
          data: { action: "sessionFeel", value: "okay" },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "Hard",
          data: { action: "sessionFeel", value: "hard" },
          style: "default",
        },
        {
          type: "Action.Submit",
          title: "I don't know",
          data: { action: "sessionFeel", value: "unknown" },
          style: "default",
        },
      ],
    },
  ];

  if (rewardPlanned) {
    body.push({
      type: "TextBlock",
      text: `Don't forget your reward: ${rewardPlanned} 🎉`,
      wrap: true,
      spacing: "Medium",
      color: "Good",
    });
  }

  body.push(
    {
      type: "TextBlock",
      text: "Anything to carry forward? (optional)",
      subtle: true,
      wrap: true,
      spacing: "Medium",
    } as object,
    {
      type: "Input.Text",
      id: "carryForward",
      placeholder: "Leave a note for tomorrow...",
      isMultiline: true,
      maxLength: 300,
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
        title: "Done for now",
        data: { action: "closeSession" },
        style: "positive",
      },
    ],
  };
}
