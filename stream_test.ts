import type Anthropic from "@anthropic-ai/sdk";
import { addMessage, createStream } from "./utils";

const messages: Anthropic.MessageParam[] = [];

addMessage({
  messages,
  role: "user",
  text: "Tell me a short story about a dragon",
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
console.log();
