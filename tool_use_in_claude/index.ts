import Anthropic from "@anthropic-ai/sdk";
import { addMessage, createMessage, runSinglePrompt } from "../utils/anthropic";
import {
  getCurrentDateTime,
  getCurrentDateTimeSchema,
} from "./utils/date_and_time";

const messages: Anthropic.MessageParam[] = [];

addMessage({
  messages,
  role: "user",
  content: "What is the exact time, formatted as HH:MM:SS?",
});

const res = await createMessage({
  messages,
  tools: [getCurrentDateTimeSchema],
});

addMessage({
  messages,
  role: "assistant",
  content: res.content,
});

const time = getCurrentDateTime(Object.values(res.content[0].input)[0]);

addMessage({
  messages,
  role: "user",
  content: [
    {
      type: "tool_result",
      tool_use_id: res.content[0].id,
      content: time,
      is_error: false,
    },
  ],
});

// console.log(messages);

const res2 = await createMessage({
  messages,
  tools: [getCurrentDateTimeSchema],
});

console.log(res2.content[0].text);
