import Anthropic from "@anthropic-ai/sdk";

export type Role = "user" | "assistant";

type CreateMessageParams = {
  messages: Anthropic.MessageParam[];
  system?: string;
  model?: string;
  stop_sequences?: string[];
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
  stop_sequences = [],
}: CreateMessageParams) =>
  client.messages.create({
    model,
    max_tokens: 1000,
    messages,
    system,
    stop_sequences,
  });

export const createStream = ({
  messages,
  system = "",
  model = "claude-haiku-4-5",
  stop_sequences = [],
}: CreateMessageParams) =>
  client.messages.stream({
    model,
    max_tokens: 1000,
    messages,
    system,
    stop_sequences,
  });

export const getTextFromMessage = (message: Anthropic.Message): string =>
  message.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");

export const runSinglePrompt = async ({
  prompt,
  systemPrompt,
}: {
  prompt: string;
  systemPrompt?: string;
}) => {
  const messages: Anthropic.MessageParam[] = [];

  addMessage({ messages, role: "user", text: prompt });

  const res = await createMessage({ messages, system: systemPrompt });

  return getTextFromMessage(res);
};

export const stripCodeFence = (text: string): string => {
  return text
    .trim()
    .replace(/^```[\w-]*\s*\n?/, "")
    .replace(/\n?```$/, "")
    .trim();
};
