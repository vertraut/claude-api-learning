import evaluator from "./evaluator";

const promptInputSpec = {
  content: "One paragraph of text from a scholarly journal written in English",
};

const main = async () => {
  await evaluator.generateDataset({
    taskDescription: `Extract topics out of a passage of text from a scholarly article into a JSON array of strings`,
    promptInputsSpec: promptInputSpec,
    numCases: 7,
    path: "data/scholarly_journal_dataset.json",
  });
};

main().catch(console.error);
