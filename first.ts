import Anthropic from "@anthropic-ai/sdk";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

type Role = "user" | "assistant";

const client = new Anthropic();
const model = "claude-haiku-4-5";

const rl = readline.createInterface({
  input,
  output,
});

const addMessage = ({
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

const chat = async (messages: Anthropic.MessageParam[]) => {
  const message = await client.messages.create({
    model,
    max_tokens: 1000,
    messages,
  });
  const block = message.content[0];
  if (block.type === "text") {
    return block.text;
  }
  return "";
};

const messages: Anthropic.MessageParam[] = [];

// addMessage({
//   messages,
//   role: "user",
//   text: "Tell me one fact about Stive Jobs",
// });

// const answer = await chat(messages);

// addMessage({ messages, role: "assistant", text: answer });

// addMessage({ messages, role: "user", text: "Please add one more fact" });

// const answer2 = await chat(messages);
// addMessage({ messages, role: "assistant", text: answer2 });

while (true) {
  const userInpiut = await rl.question("Ви: ");
  if (userInpiut.trim().toLowerCase() === "exit") break;

  addMessage({ messages, role: "user", text: userInpiut });
  const answer = await chat(messages);
  console.log("Claude: ", answer);
  addMessage({ messages, role: "assistant", text: answer });
}
rl.close();
