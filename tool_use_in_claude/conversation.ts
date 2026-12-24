import Anthropic from "@anthropic-ai/sdk";
import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import {
  addMessage,
  createMessage,
  getTextFromMessage,
} from "../utils/anthropic";
import {
  addDurationToDatetimeSchema,
  getCurrentDateTimeSchema,
} from "./utils/date_and_time";
import runTools from "./utils/executeTool";
import { setReminderSchema } from "./utils/reminder";

const rl = readline.createInterface({
  input,
  output,
});

const chat = async ({
  messages,
  system,
  tools = [],
}: {
  messages: Anthropic.MessageParam[];
  system?: string;
  tools?: Anthropic.Tool[];
}) => {
  const message = await createMessage({ messages, system, tools });
  return message;
};

const tools = [
  getCurrentDateTimeSchema,
  addDurationToDatetimeSchema,
  setReminderSchema,
];

export const runConversation = async (messages: Anthropic.MessageParam[]) => {
  while (true) {
    const response = await chat({ messages, tools });

    addMessage({ messages, role: "assistant", message: response });
    console.log(getTextFromMessage(response));

    if (response.stop_reason !== "tool_use") break;

    addMessage({ messages, role: "user", message: runTools(response) });
  }

  return messages;
};

rl.close();
