import { runSinglePrompt, stripCodeFence } from "../utils/anthropic";
import { writeFile } from "node:fs/promises";

type GenerateDatasetParams = {
  taskDescription: string;
  promptInputsSpec: Record<string, string>;
  numCases: number;
  path?: string;
};

const generateUniqueIdeas = async ({
  taskDescription,
  promptInputsSpec,
  numCases,
}: GenerateDatasetParams) => {
  const promptInputs = JSON.stringify(
    Object.fromEntries(
      Object.entries(promptInputsSpec).map(([key, desc]) => [
        key,
        `str, ${desc}`,
      ]),
    ),
    null,
    2,
  );

  const prompt = `
        Generate ${numCases} unique, diverse ideas for testing a prompt that accomplishes this task:
        
        <task_description>
        ${taskDescription}
        </task_description>

        The prompt will receive the following inputs
        <prompt_inputs>
        ${promptInputs}
        </prompt_inputs>

         Each idea should represent a distinct scenario or example that tests different aspects of the task.
        
        Output Format:
        Provide your response as a structured JSON array where each item is a brief description of the idea.
        
        Example:
        [
            "Testing with technical computer science terminology",
            "Testing with medical research findings",
            "Testing with complex mathematical concepts",
            ...
        ]
        
        Ensure each idea is:
        - Clearly distinct from the others
        - Relevant to the task description
        - Specific enough to guide generation of a full test case
        - Quick to solve without requiring extensive computation or multi-step processing
        - Solvable with no more than 400 tokens of output

        Remember, only generate ${numCases} unique ideas
    `;

  const systemPrompt =
    "You are a test scenario designer specialized in creating diverse, unique testing scenarios.";

  const res = await runSinglePrompt(prompt, systemPrompt);

  const ideas: unknown = JSON.parse(stripCodeFence(res));

  if (!Array.isArray(ideas) || !ideas.every((i) => typeof i === "string")) {
    throw new Error("expected JSON array of strings");
  }
  return ideas;
};

const generateTestCases = async ({
  taskDescription,
  idea,
  promptInputsSpec,
}: {
  taskDescription: string;
  idea: string;
  promptInputsSpec: Record<string, string>;
}) => {
  const examplePromptInputs = Object.keys(promptInputsSpec)
    .map((key) => `        "${key}": "EXAMPLE_VALUE"`)
    .join(",\n");

  const allowedKeys = Object.keys(promptInputsSpec)
    .map((key) => `"${key}"`)
    .join(", ");

  const fieldDescriptions = Object.entries(promptInputsSpec)
    .map(([key, desc]) => `- ${key}: ${desc}`)
    .join("\n");

  const prompt = `
        Generate a single detailed test case for a prompt evaluation based on:

        <task_description>
        ${taskDescription}
        </task_description>

        <specific_idea>
        ${idea}
        </specific_idea>

        <allowed_input_keys>
        ${allowedKeys}
        </allowed_input_keys>

        Field descriptions:
        ${fieldDescriptions}

        Output Format:
        Return only a JSON object with this shape:
        {
            "prompt_inputs": {
${examplePromptInputs}
            },
            "solution_criteria": ["criterion 1", "criterion 2"]
        }

        IMPORTANT REQUIREMENTS:
        - You MUST ONLY use these exact input keys in prompt_inputs: ${allowedKeys}
        - Do NOT add any additional keys to prompt_inputs
        - All keys listed in allowed_input_keys must be included
        - Make the test case realistic and practically useful
        - solution_criteria: 1 to 4 concise, measurable items tied only to the task description and the prompt_inputs
        - Do NOT add requirements beyond the core task
        - Quick to solve, no more than 400 tokens of output
        - Return only the JSON object, with no text before or after it
    `;

  const systemPrompt =
    "You are a test case creator specializing in designing evaluation scenarios.";

  const res = await runSinglePrompt(prompt, systemPrompt);
  const parsed: unknown = JSON.parse(stripCodeFence(res));

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("prompt_inputs" in parsed) ||
    !("solution_criteria" in parsed)
  ) {
    throw new Error(
      "expected JSON object with 'prompt_inputs' and 'solution_criteria' fields",
    );
  }

  const testCase = parsed as {
    prompt_inputs: Record<string, string>;
    solution_criteria: string[];
  };

  return {
    prompt_inputs: testCase.prompt_inputs,
    solution_criteria: testCase.solution_criteria,
    task_description: taskDescription,
    scenario: idea,
  };
};

const generateDataset = async ({
  taskDescription,
  promptInputsSpec,
  numCases = 1,
  path,
}: GenerateDatasetParams) => {
  const uniqueIdeas = await generateUniqueIdeas({
    taskDescription,
    promptInputsSpec,
    numCases,
  });

  const testCases = await Promise.all(
    uniqueIdeas.map((idea) =>
      generateTestCases({ taskDescription, idea, promptInputsSpec }),
    ),
  );

  if (path) {
    await writeFile(path, JSON.stringify(testCases, null, 2));
    console.log(`Збережено в ${path}`);
  }
};

const evaluator = {
  generateDataset,
};

export default evaluator;
