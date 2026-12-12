import Anthropic from "@anthropic-ai/sdk";
import {
  addMessage,
  createMessage,
  getTextFromMessage,
  runSinglePrompt,
} from "./utils/anthropic";

import dataset from "./data/prompt_evals_dataset.json";

type TestCase = { task: string; formats: string };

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

  return runSinglePrompt(prompt);
};

const runPrompt = async (test_case: TestCase) => {
  const prompt = `
    Please solve the following task
    ${test_case["task"]}
  `;

  return runSinglePrompt(prompt);
};

const runTestCase = async (test_case: TestCase) => {
  const output = await runPrompt(test_case);

  //Grading
  const modelGrade = await gradeByModel(test_case, output);
  const { reasoning, score } = JSON.parse(modelGrade);

  return {
    output,
    test_case,
    score,
    reasoning,
  };
};

const runEval = async (dataset: TestCase[]) => {
  // const result = await Promise.all(
  //   dataset.map(async (testCase) => {
  //     const testCaseResult = await runTestCase(testCase);
  //     return testCaseResult;
  //   }),
  // );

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
