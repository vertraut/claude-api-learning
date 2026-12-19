import Anthropic from "@anthropic-ai/sdk";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  addMessage,
  createMessage,
  getTextFromMessage,
} from "./utils/anthropic";

const model = "claude-haiku-4-5";
const systemPrompt = `You are a JS engineer who writes very consise code`;

const rl = readline.createInterface({
  input,
  output,
});

const chat = async (messages: Anthropic.MessageParam[], system?: string) => {
  const message = await createMessage({ messages, system });
  return getTextFromMessage(message);
};

const messages: Anthropic.MessageParam[] = [];

while (true) {
  const userInpiut = await rl.question("Ви: ");
  if (userInpiut.trim().toLowerCase() === "exit") break;

  if (!userInpiut.trim()) continue;

  addMessage({ messages, role: "user", content: userInpiut });
  const answer = await chat(messages, systemPrompt);
  console.log("Claude: ", answer);
  addMessage({ messages, role: "assistant", content: answer });
}
rl.close();
