import type Anthropic from "@anthropic-ai/sdk";
import { addMessage, createStream } from "./utils/anthropic";

const messages: Anthropic.MessageParam[] = [];

addMessage({
  messages,
  role: "user",
  message: "Tell me about the frontend engineering role",
});

const stream = await createStream({
  messages,
});

for await (const chunk of stream) {
  if (
    chunk.type === "content_block_delta" &&
    chunk.delta.type === "text_delta"
  ) {
    process.stdout.write(chunk.delta.text);
  }
}

const finalMessage = await stream.finalMessage();
