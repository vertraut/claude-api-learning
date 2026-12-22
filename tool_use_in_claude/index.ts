import Anthropic from "@anthropic-ai/sdk";
import { addMessage, createMessage, runSinglePrompt } from "../utils/anthropic";
import { runConversation } from "./conversation";

const messages: Anthropic.MessageParam[] = [];

addMessage({
  messages,
  role: "user",
  message:
    "What is the current time in HH:MM format? Also, what is the current time in SS format.",
});

runConversation(messages);
