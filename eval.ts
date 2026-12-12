import Anthropic from "@anthropic-ai/sdk";
import {
  addMessage,
  createMessage,
  getTextFromMessage,
} from "./utils/anthropic";

import dataset from "./data/prompt_evals_dataset.json";

type TestCase = { task: string };

const runPrompt = async (test_case: TestCase) => {
  const prompt = `
    Please solve the following task
    ${test_case["task"]}
  `;

  const messages: Anthropic.MessageParam[] = [];

  addMessage({ messages, role: "user", text: prompt });

  const res = await createMessage({ messages });

  return getTextFromMessage(res);
};

const runTestCase = async (test_case: TestCase) => {
  const output = await runPrompt(test_case);

  // TODO - Grading
  const score = 10;
  return {
    output,
    test_case,
    score,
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
  for (const testCase of dataset) {
    const testCaseResult = await runTestCase(testCase);
    console.log("---Test Case Result--- ", testCaseResult);
    results.push(testCaseResult);
  }
  return results;
};

runEval(JSON.parse(dataset));
