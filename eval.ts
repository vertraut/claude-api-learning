import { runSinglePrompt, stripCodeFence } from "./utils/anthropic";

import dataset from "./data/prompt_evals_dataset.json";
import { gradeSyntax } from "./utils/codeGrade";

type TestCase = { task: string; format: string; solution_criteria: string };

const gradeByModel = (testCase: TestCase, output: string) => {
  const prompt = `
    Your entire response must be a single raw JSON object.
    Start your response with { and end it with }.
    Do not wrap it in \`\`\` or any other markdown.
    
    You are an expert AWS code reviewer. Your task is to evaluate the following AI-generated solution.

    Original Task:
    <task>
    ${testCase.task}
    </task>

    Solution to Evaluate:
    <solution>
    ${output}
    </solution>

   Criteria you should use to evaluate the solution:
    <criteria>
    ${testCase.solution_criteria}
    </criteria>

    Output Format
    Provide your evaluation as a structured JSON object with the following fields, in this specific order:
    - "strengths": An array of 1-3 key strengths
    - "weaknesses": An array of 1-3 key areas for improvement
    - "reasoning": A concise explanation of your overall assessment
    - "score": A number between 1-10

    Respond with JSON. Keep your response concise and direct. Don't use any markdown formatting.
    Example response shape:
    {{
        "strengths": string[],
        "weaknesses": string[],
        "reasoning": string,
        "score": number
    }}
  `;

  return runSinglePrompt({ prompt });
};

const runPrompt = async (test_case: TestCase) => {
  const prompt = `
    Please solve the following task
    Do not wrap it in \`\`\` or any other markdown. For example, do not respond with \`\`\`json { ... } \`\`\`, \`\`\`javascript etc. Respond with the raw json or code only, with no code fences. Give me the answer without markdown formatting such as \`\`\` or any other formatting.

    ${test_case["task"]}

    * Resond only snippet without markdown formatting
    * Respond only with JavaScript, JSON, or a plain Regex
    * Do not add any comments or commentary or explanation
  `;

  const promtResult = await runSinglePrompt({ prompt });

  return stripCodeFence(promtResult);
};

const runTestCase = async (test_case: TestCase) => {
  const output = await runPrompt(test_case);

  console.log(output);

  // Grading
  const modelGrade = JSON.parse(await gradeByModel(test_case, output));
  const syntaxScore = gradeSyntax(output, test_case.format);
  const modelScore = modelGrade.score;
  const modelReasoning = modelGrade.reasoning;
  const score = (modelScore + syntaxScore) / 2;

  return {
    output,
    test_case,
    score,
    reasoning: modelReasoning,
  };
};

const runEval = async (dataset: TestCase[]) => {
  const results = [];
  let totalScore = 0;

  for (const testCase of dataset) {
    const testCaseResult = await runTestCase(testCase);
    console.log("---Test Case Result--- ", testCaseResult);
    totalScore += testCaseResult.score;
    results.push(testCaseResult);
  }
  const averageScore = totalScore / dataset.length;
  console.log("---Average Score--- ", averageScore);
  return results;
};

runEval(JSON.parse(dataset));
