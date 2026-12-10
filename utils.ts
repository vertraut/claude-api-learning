import Anthropic from "@anthropic-ai/sdk";

export type Role = "user" | "assistant";

type CreateMessageParams = {
  messages: Anthropic.MessageParam[];
  system?: string;
  model?: string;
};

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

export const createMessage = ({
  messages,
  system = "",
  model = "claude-haiku-4-5",
}: CreateMessageParams) =>
  client.messages.create({
    model,
    max_tokens: 1000,
    messages,
    system,
  });

export const createStream = ({
  messages,
  system = "",
  model = "claude-haiku-4-5",
}: CreateMessageParams) =>
  client.messages.stream({
    model,
    max_tokens: 1000,
    messages,
    system,
  });

export const getTextFromMessage = (message: Anthropic.Message): string =>
  message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");
