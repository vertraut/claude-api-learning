import evaluator from "./evaluator";

const promptInputSpec = {
  height: "Height of the athlete in centimeters",
  weight: "Weight of the athlete in kilograms",
  goal: "The athlete's goal, e.g., 'lose weight', 'gain muscle', 'maintain weight'",
  restrictions:
    "Any dietary restrictions or preferences, e.g., 'vegetarian', 'gluten-free', 'no dairy'",
};

const main = async () => {
  await evaluator.generateDataset({
    taskDescription:
      "Write a compact, concise 1 day meal plan for a single athlete",
    promptInputsSpec: promptInputSpec,
    numCases: 7,
    path: "data/one_day_meal_plan_dataset.json",
  });
};

main().catch(console.error);
