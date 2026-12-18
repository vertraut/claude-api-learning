import { readFile } from "node:fs/promises";
import { runSinglePrompt, stripCodeFence } from "../utils/anthropic";
import { FinalTestCase } from "./types";
import evaluator from "./evaluator";

const DATASET_PATH = "data/scholarly_journal_dataset.json";

const runPrompt = async (testCase: FinalTestCase) => {
  const prompt = `
    Extract the main topics from the passage below.

    Rules:
    - Return only a JSON array of strings, with no text before or after it.
    - Each string is a single topic name, without explanations.
    - Include between 5 and 10 topics.
    - Do not list the same topic twice, and do not list a term together with its synonym (e.g. "AI" and "artificial intelligence").
    - Do not list statistical values or notation (p, M, SD, d).

    Passage:
    <content>
    ${testCase.prompt_inputs.content}
    </content>

    Here is an example with a sample input and an ideal output:
    <sample_input>
    Urban heat islands raise nighttime temperatures in dense cities because concrete and asphalt store more heat than vegetation. Green roofs and tree canopies reduce this effect, and their cooling benefits are strongest in neighborhoods with low income and limited access to parks.
    </sample_input>

    <ideal_output>
    ["urban heat islands", "nighttime temperatures", "concrete and asphalt", "green roofs", "tree canopies", "neighborhood income", "access to parks"]
    </ideal_output>
  `;

  const result = await runSinglePrompt({ prompt });
  return stripCodeFence(result);
};

const main = async () => {
  const dataset: FinalTestCase[] = JSON.parse(
    await readFile(DATASET_PATH, "utf8"),
  );

  await evaluator.runEvaluation<FinalTestCase>({
    runPromptFunction: runPrompt,
    dataset,
    extraCriteria: `
      - Contains a JSON array of strings, containing each topic mentioned in the article.
      - The strings should contain only a topic without any extra commentary
      - Response should contain the JSON array and nothing else
    `,
    jsonOutputFile: "data/final_eval_result_3.json",
  });
};

main().catch(console.error);
