import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { runSinglePrompt, stripCodeFence } from "../../utils/anthropic";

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
        - Each idea describes a passage whose topics are all explicitly stated in the text
        - Each idea describes a different academic field or type of writing (e.g., empirical study, theoretical essay, review, methods paper)

        Remember, only generate ${numCases} unique ideas
    `;

  const systemPrompt =
    "You are a test scenario designer specialized in creating diverse, unique testing scenarios.";

  const res = await runSinglePrompt({ prompt, systemPrompt });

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
        - You MUST ONLY use these exact input keys in your prompt_inputs: ${allowedKeys}
        - Do NOT add any additional keys to prompt_inputs
        - All keys listed in allowed_input_keys must be included in your response
        - Make the test case realistic and practically useful
        - Include measurable, concise solution criteria
        - The solution criteria should ONLY address the direct requirements of the task description and the generated prompt_inputs
        - Avoid over-specifying criteria with requirements that go beyond the core task
        - Keep solution criteria simple, focused, and directly tied to the fundamental task
        - The test case should be tailored to the specific idea provided
        - Quick to solve without requiring extensive computation or multi-step processing
        - Solvable with no more than 400 tokens of output
        - DO NOT include any fields beyond those specified in the output format
        - Every solution criterion must be objectively checkable by reading the output. Do not use vague words such as "appropriately", "consistently", "major", "comprehensive", "good", or "sufficient"
        - Every solution criterion must be verifiable from the passage alone. Do not require inferred, implied, or background topics that are not stated in the passage
        - Do not require exact keyword matches. Use wording like "includes a topic that refers to X" instead of "includes the exact term X"
        - If a criterion sets a number of topics, use exactly "between 5 and 10 topics"
        - Solution criteria must match the output format: the output must be a JSON array of strings with no text before or after it
        - Each test case must contain at most 4 solution criteria
        - Do not require statistical values, numbers, author names, or citations to be included as topics

        Here's an example of a sample input with an ideal output:
        <sample_input>
        <sample_task_description>
        Extract topics out of a passage of text
        </sample_task_description>
        <sample_specific_idea>
        Testing with a text that contains multiple nested topics and subtopics (e.g., a passage about renewable energy that covers solar power economics, wind turbine technology, and policy implications simultaneously)
        </sample_specific_idea>

        <sample_allowed_input_keys>
        "content"
        </sample_allowed_input_keys>
        </sample_input>
        <ideal_output>
        {
            "prompt_inputs": {
                "content": "The transition to renewable energy encompasses numerous interdependent dimensions. Solar photovoltaic technology has seen dramatic cost reductions, with panel efficiency improving 24% since 2010 while manufacturing costs declined by 89%, making it economically competitive with fossil fuels in many markets. Concurrently, wind energy has evolved through innovative turbine designs featuring carbon-fiber composite blades and advanced control systems that increase energy capture by 35% in low-wind conditions."
            },
            "solution_criteria": [
                "Includes all topics mentioned"
            ]
        }
        </ideal_output>
        This is ideal output because the solution criteria is concise and doesn't ask for anything outside of the scope of the task description.
    `;

  const systemPrompt =
    "You are a test case creator specializing in designing evaluation scenarios.";

  const res = await runSinglePrompt({ prompt, systemPrompt });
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

export const generateDataset = async ({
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

  const testCases = [];
  for (const idea of uniqueIdeas) {
    testCases.push(
      await generateTestCases({ taskDescription, idea, promptInputsSpec }),
    );
    console.log(`Generated ${testCases.length}/${uniqueIdeas.length}`);
  }

  const banned = /appropriately|consistently|major|comprehensive|sufficient/i;
  for (const tc of testCases) {
    const bad = tc.solution_criteria.filter((c) => banned.test(c));
    if (bad.length > 0 || tc.solution_criteria.length > 4) {
      console.warn("Підозрілий кейс:", tc.scenario, bad);
    }
  }

  if (path) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, JSON.stringify(testCases, null, 2));
    console.log(`Збережено в ${path}`);
  }

  return testCases;
};
