import Anthropic from "@anthropic-ai/sdk";

export type Role = "user" | "assistant";

type CreateMessageParams = {
  messages: Anthropic.MessageParam[];
  system?: string;
  model?: string;
  stop_sequences?: string[];
  tools?: Anthropic.Tool[];
};

const client = new Anthropic();

type MessageInput =
  | string
  | Anthropic.Message
  | Anthropic.ContentBlockParam[]
  | Anthropic.ToolResultBlockParam[];

const getContent = (
  message: MessageInput,
): Anthropic.MessageParam["content"] => {
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message;
  return message.content;
};

export const addMessage = ({
  messages,
  role,
  message,
}: {
  messages: Anthropic.MessageParam[];
  role: "user" | "assistant";
  message: MessageInput;
}) => {
  messages.push({ role, content: getContent(message) });
};

export const createMessage = ({
  messages,
  system = "",
  model = "claude-haiku-4-5",
  stop_sequences = [],
  tools = [],
}: CreateMessageParams) =>
  client.messages.create({
    model,
    max_tokens: 1000,
    messages,
    system,
    stop_sequences,
    tools,
  });

export const createStream = ({
  messages,
  system = "",
  model = "claude-haiku-4-5",
  stop_sequences = [],
  tools,
}: CreateMessageParams) =>
  client.messages.stream({
    model,
    max_tokens: 1000,
    messages,
    system,
    stop_sequences,
    tools,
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

  addMessage({ messages, role: "user", message: prompt });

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
