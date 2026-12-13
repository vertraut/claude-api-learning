import { runSinglePrompt } from "./utils/anthropic";
import { writeFile } from "node:fs/promises";

const generateDataset = async (prompt: string, path: string) => {
  const res = await runSinglePrompt(prompt);
  await writeFile(path, JSON.stringify(res));
  console.log(`Збережено в ${path}`);
};

const evaluator = {
  generateDataset,
};

export default evaluator;
