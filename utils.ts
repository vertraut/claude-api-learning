import Anthropic from "@anthropic-ai/sdk";

export type Role = "user" | "assistant";

const client = new Anthropic();

export const addMessage = ({
  messages,
  role,
  text,
}: {
  messages: Anthropic.MessageParam[];
  role: Role;
  text: string;
}) => {
  messages.push({ role, content: text });
};

export const createMessage = (
  messages: Anthropic.MessageParam[],
  system?: string,
  model = "claude-haiku-4-5",
) =>
  client.messages.create({
    model,
    max_tokens: 1000,
    messages,
    system,
  });

export const getTextFromMessage = (message: Anthropic.Message): string =>
  message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");
