import { runSinglePrompt } from "./utils/anthropic";
import { writeFile } from "node:fs/promises";

const generateDataset = async (prompt: string) => {
  const res = await runSinglePrompt(prompt);
  await writeFile("data/prompt_evals_dataset.json", JSON.stringify(res));
  console.log("Збережено в data/prompt_evals_dataset.json");
};

const evaluator = {
  generateDataset,
};

export default evaluator;
