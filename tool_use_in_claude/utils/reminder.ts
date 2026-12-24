import type { Anthropic } from "@anthropic-ai/sdk";

export function setReminder(content?: string, timestamp?: string) {
  if (!content) {
    throw Error("Content is empty");
  }

  if (!timestamp) {
    throw Error("Timestamp is empty");
  }

  console.log(
    `----\nSetting the following reminder for ${timestamp}:\n${content}\n----`,
  );

  return `Reminder logged to console for ${timestamp}: ${content}. No notification is scheduled.`;
}

export const setReminderSchema: Anthropic.Tool = {
  name: "setReminder",
  description: "Sets a reminder with the given text for the given time.",
  input_schema: {
    type: "object",
    properties: {
      content: { type: "string", description: "Reminder text." },
      timestamp: {
        type: "string",
        description: "When to remind, as 'YYYY-MM-DDTHH:mm:ss'.",
      },
    },
    required: ["content", "timestamp"],
    additionalProperties: false,
  },
  strict: true,
};
