import Anthropic from "@anthropic-ai/sdk";
import { addMessage } from "../utils/anthropic";
import { runConversation } from "./conversation";

const messages: Anthropic.MessageParam[] = [];

addMessage({
  messages,
  role: "user",
  message:
    "Set a reminder for my doctors appointment. Its 177 days aftern Jan 1st, 2050",
});

runConversation(messages);
