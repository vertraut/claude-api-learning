import { readFile } from "node:fs/promises";
import { runSinglePrompt, stripCodeFence } from "../utils/anthropic";
import { TestCase } from "./types";
import evaluator from "./evaluator";

const DATASET_PATH = "data/one_day_meal_plan_dataset.json";

// Промпт, який оцінюємо (навмисно слабкий)
const runPrompt = async (testCase: TestCase) => {
  const prompt = `
    Generate a one-day meal plan for an athlete that meets their dietary restrictions.

    - Height: ${testCase.prompt_inputs.height}
    - Weight: ${testCase.prompt_inputs.weight}
    - Goal: ${testCase.prompt_inputs.goal}
    - Dietary restrictions: ${testCase.prompt_inputs.restrictions}
  `;

  const result = await runSinglePrompt(prompt);
  return stripCodeFence(result);
};

const main = async () => {
  const dataset: TestCase[] = JSON.parse(await readFile(DATASET_PATH, "utf8"));

  await evaluator.runEvaluation({
    runPromptFunction: runPrompt,
    dataset,
    extraCriteria: `
      The output should include:
      - Daily caloric total
      - Macronutrient breakdown
      - Meals with exact foods, portions, and timing
    `,
    jsonOutputFile: "data/evaluation_results.json",
  });
};

main().catch(console.error);
