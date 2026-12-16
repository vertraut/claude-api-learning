export type PromptInputs = Record<string, string>;

export type BaseTestCase<I extends PromptInputs = PromptInputs> = {
  prompt_inputs: I;
  solution_criteria: string[];
  task_description: string;
  scenario: string;
};

// Конкретний тип для цього завдання (дієта)
export type TestCase = BaseTestCase<{
  height: string;
  weight: string;
  goal: string;
  restrictions: string;
}>;

export type FinalTestCase = BaseTestCase<{
  content: string;
}>;
