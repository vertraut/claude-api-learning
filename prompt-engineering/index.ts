import evaluator from "./evaluator";
import { runSinglePrompt, stripCodeFence } from "../utils/anthropic";

type TestCase = {
  height: number;
  weight: number;
  goal: string;
  restrictions: string;
};

const taskDescription = `
Write a compact, concise 1 day meal plan for a single athlete
`;

const promptInputSpec = {
  height: "Height of the athlete in centimeters",
  weight: "Weight of the athlete in kilograms",
  goal: "The athlete's goal, e.g., 'lose weight', 'gain muscle', 'maintain weight'",
  restrictions:
    "Any dietary restrictions or preferences, e.g., 'vegetarian', 'gluten-free', 'no dairy'",
};

evaluator.generateDataset({
  taskDescription,
  promptInputsSpec: promptInputSpec,
  numCases: 3,
  path: "data/one_day_meal_plan_dataset3.json",
});

// await generateDataset(prompt);

const runPrompt = async (testCase: TestCase) => {
  const prompt = `
   What should this person eat?

   - Height: ${testCase.height}
   - Weight: ${testCase.weight}
   - Goal: ${testCase.goal}
   - Dietary restrictions: ${testCase.restrictions}
  `;

  const promtResult = await runSinglePrompt(prompt);

  return stripCodeFence(promtResult);
};

// const runEval = async (dataset: TestCase[]) => {
//   const results = [];
//   let totalScore = 0;

//   for (const testCase of dataset) {
//     const testCaseResult = await runTestCase(testCase);
//     console.log("---Test Case Result--- ", testCaseResult);
//     totalScore += testCaseResult.score;
//     results.push(testCaseResult);
//   }
//   const averageScore = totalScore / dataset.length;
//   console.log("---Average Score--- ", averageScore);
//   return results;
// };
