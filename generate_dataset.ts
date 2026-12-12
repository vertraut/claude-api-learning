import type Anthropic from "@anthropic-ai/sdk";
import { writeFile } from "node:fs/promises";

import {
  addMessage,
  createMessage,
  getTextFromMessage,
} from "./utils/anthropic";

const messages: Anthropic.MessageParam[] = [];

const generate_dataset = async () => {
  const prompt = `
Generate a evaluation dataset for a prompt evaluation. The dataset will be used to evaluate prompts
that generate Python, JSON, or Regex specifically for AWS-related tasks. Generate an array of JSON objects,
each representing task that requires Python, JSON, or a Regex to complete.

Example output:

[
    {
        "task": "Description of task",
    },
    ...additional
]

* Do not include markdown format in response
* Focus on tasks that can be solved by writing a single Python function, a single JSON object, or a regular expression.
* Focus on tasks that do not require writing much code

Please generate 3 objects.
`;

  addMessage({
    messages,
    role: "user",
    text: prompt,
  });

  const res = await createMessage({
    messages,
  });

  return getTextFromMessage(res);
};

const res = await generate_dataset();

await writeFile("prompt_evals.json", JSON.stringify(res));
console.log("Збережено в prompt_evals.json");
