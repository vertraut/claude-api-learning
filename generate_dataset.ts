import { writeFile } from "node:fs/promises";

import { runSinglePrompt } from "./utils/anthropic";

const prompt = `
Generate a evaluation dataset for a prompt evaluation. The dataset will be used to evaluate prompts
that generate JavaScript, JSON, or Regex specifically for AWS-related tasks. Generate an array of JSON objects,
each representing task that requires JavaScript, JSON, or a Regex to complete.

Example output:

[
    {
        "task": "Description of task",
        "format": "javascript" or "json" or "regex",
        "solution_crieria": "Description of what the solution should achieve or how it should behave",
    },
    ...additional
]

* Do not include markdown format in response
* Focus on tasks that can be solved by writing a single JavaScript function, a single JSON object, or a regular expression.
* Focus on tasks that do not require writing much code

Please generate 3 objects.
`;

const generate_dataset = async (prompt: string) => {
  return runSinglePrompt({ prompt });
};

const res = await generate_dataset(prompt);

await writeFile("data/prompt_evals_dataset.json", JSON.stringify(res));
console.log("Збережено в data/prompt_evals_dataset.json");
