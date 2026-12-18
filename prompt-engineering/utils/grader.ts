import { writeFile } from "node:fs/promises";
import { BaseTestCase } from "../types";
import { runSinglePrompt, stripCodeFence } from "../../utils/anthropic";

type Grade = {
  strengths: string[];
  weaknesses: string[];
  reasoning: string;
  score: number;
};

const gradeByModel = async <T extends BaseTestCase>({
  testCase,
  output,
  extraCriteria,
}: {
  testCase: T;
  output: string;
  extraCriteria?: string;
}): Promise<Grade> => {
  const promptInputs = Object.entries(testCase.prompt_inputs)
    .map(([key, value]) => `"${key}": "${value.replace(/\n/g, "\\n")}"`)
    .join(",\n");

  const extraCriteriaSection = extraCriteria
    ? `
    Mandatory Requirements - ANY VIOLATION MEANS AUTOMATIC FAILURE (score of 3 or lower):
    <extra_important_criteria>
    ${extraCriteria}
    </extra_important_criteria>
    `
    : "";

  const evalPrompt = `
    Your task is to evaluate the following AI-generated solution with EXTREME RIGOR.

    Original task description:
    <task_description>
    ${testCase.task_description}
    </task_description>

    Original task inputs:
    <task_inputs>
    ${promptInputs}
    </task_inputs>

    Solution to Evaluate:
    <solution>
    ${output}
    </solution>

    Criteria you should use to evaluate the solution:
    <criteria>
    ${testCase.solution_criteria.join("\n")}
    </criteria>

    ${extraCriteriaSection}

    Scoring Guidelines:
    * Score 1-3: Solution fails to meet one or more MANDATORY requirements
    * Score 4-6: Solution meets all mandatory requirements but has significant deficiencies in secondary criteria
    * Score 7-8: Solution meets all mandatory requirements and most secondary criteria, with minor issues
    * Score 9-10: Solution meets all mandatory and secondary criteria

    IMPORTANT SCORING INSTRUCTIONS:
    * Grade the output based ONLY on the listed criteria. Do not add your own extra requirements.
    * If a solution meets all of the mandatory and secondary criteria give it a 10
    * Don't complain that the solution "only" meets the mandatory and secondary criteria. Solutions shouldn't go above and beyond - they should meet the exact listed criteria.
    * ANY violation of a mandatory requirement MUST result in a score of 3 or lower
    * The full 1-10 scale should be utilized - don't hesitate to give low scores when warranted
    * The output is expected to select the most important topics within the requested range. Do NOT penalize omitting topics that are mentioned in the passage, as long as the listed criteria are met
    * Penalize duplicate or overlapping topics, and topics that are variables, measures, or data types rather than concepts

    Output Format
    Provide your evaluation as a structured JSON object with the following fields, in this specific order:
    - "strengths": An array of 1-3 key strengths
    - "weaknesses": An array of 1-3 key areas for improvement
    - "reasoning": A concise explanation of your overall assessment
    - "score": A number between 1-10

    Respond with JSON. Keep your response concise and direct.
    Example response shape:
    {
        "strengths": string[],
        "weaknesses": string[],
        "reasoning": string,
        "score": number
    }
  `;

  const raw = await runSinglePrompt({ prompt: evalPrompt });
  return JSON.parse(stripCodeFence(raw));
};

export const runEvaluation = async <T extends BaseTestCase>({
  runPromptFunction,
  dataset,
  extraCriteria,
  jsonOutputFile = "output.json",
}: {
  runPromptFunction: (testCase: T) => Promise<string>;
  dataset: T[];
  extraCriteria?: string;
  jsonOutputFile?: string;
}) => {
  const results: {
    output: string;
    testCase: T;
    score: number;
    reasoning: string;
  }[] = [];

  for (const testCase of dataset) {
    const output = await runPromptFunction(testCase);
    const grade = await gradeByModel({ testCase, output, extraCriteria });

    results.push({
      output,
      testCase,
      score: grade.score,
      reasoning: grade.reasoning,
    });

    console.log(
      `Graded ${results.length}/${dataset.length}, score: ${grade.score}`,
    );
  }

  const averageScore =
    results.reduce((sum, r) => sum + r.score, 0) / results.length;
  console.log("Average score:", averageScore);

  await writeFile(jsonOutputFile, JSON.stringify(results, null, 2));
  return results;
};
