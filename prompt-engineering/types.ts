export type TestCase = {
  prompt_inputs: {
    height: string;
    weight: string;
    goal: string;
    restrictions: string;
  };
  solution_criteria: string[];
  task_description: string;
  scenario: string;
};
