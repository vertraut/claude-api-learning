import { readFile } from "node:fs/promises";
import { runSinglePrompt, stripCodeFence } from "../utils/anthropic";
import { TestCase } from "./types";
import evaluator from "./evaluator";

const DATASET_PATH = "data/one_day_meal_plan_dataset.json";

const runPrompt = async (testCase: TestCase) => {
  const prompt = `
    Generate a one-day meal plan for an athlete that meets their dietary restrictions.

    <athlete_parameters>
      - Height: ${testCase.prompt_inputs.height}
      - Weight: ${testCase.prompt_inputs.weight}
      - Goal: ${testCase.prompt_inputs.goal}
      - Dietary restrictions: ${testCase.prompt_inputs.restrictions}
    </athlete_parameters>

     Guidelines:
    1. Include accurate daily calorie amount
    2. Show protein, fat, and carb amounts
    3. Specify when to eat each meal
    4. Use only foods that fit restrictions
    5. List all portion sizes in grams
    6. Keep budget-friendly if mentioned

    Here is an example with a sample input and an ideal output:
    <sample_input>
    height: 170
    weight: 70
    goal: Maintain fitness and improve cholesterol levels
    restrictions: High cholesterol
    </sample_input>
    <ideal_output>
    Here is a one-day meal plan for an athlete aiming to maintain fitness and improve cholesterol levels:

    *   **Calorie Target:** Approximately 2500 calories
    *   **Macronutrient Breakdown:** Protein (140g), Fat (70g), Carbs (340g)

    **Meal Plan:**

    *   **Breakfast (7:00 AM):** Oatmeal (80g dry weight) with berries (100g) and walnuts (15g). Skim milk (240g).
        *   Protein: 15g, Fat: 15g, Carbs: 60g
    *   **Mid-Morning Snack (10:00 AM):** Apple (150g) with almond butter (30g).
        *   Protein: 7g, Fat: 18g, Carbs: 25g
    *   **Lunch (1:00 PM):** Grilled chicken breast (120g) salad with mixed greens (150g), cucumber (50g), tomato (50g), and a light vinaigrette dressing (30g). Whole wheat bread (60g).
        *   Protein: 40g, Fat: 15g, Carbs: 70g
    *   **Afternoon Snack (4:00 PM):** Greek yogurt (170g, non-fat) with a banana (120g).
        *   Protein: 20g, Fat: 0g, Carbs: 40g
    *   **Dinner (7:00 PM):** Baked salmon (140g) with steamed broccoli (200g) and quinoa (75g dry weight).
        *   Protein: 40g, Fat: 20g, Carbs: 80g
    *   **Evening Snack (9:00 PM):** Small handful of almonds (20g).
        *   Protein: 8g, Fat: 12g, Carbs: 15g

    This meal plan prioritizes lean protein sources, whole grains, fruits, and vegetables, while limiting saturated and trans fats to support healthy cholesterol levels.
    </ideal_output>
    This example meal plan is well-structured, provides detailed information on food choices and quantities, and aligns with the athlete's goals and restrictions.
  `;

  const result = await runSinglePrompt({ prompt });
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
    jsonOutputFile: "data/evaluation_results_with_examples.json",
  });
};

main().catch(console.error);
