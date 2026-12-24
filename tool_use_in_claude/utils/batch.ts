import type { Anthropic } from "@anthropic-ai/sdk";

export const batchToolSchema: Anthropic.Tool = {
  name: "batchTool",
  description: "Invokes multiple other tool calls simultaneously.",
  input_schema: {
    type: "object",
    properties: {
      invocations: {
        type: "array",
        description: "The tool calls to invoke.",
        items: {
          type: "object",
          properties: {
            name: { type: "string", description: "Name of the tool." },
            arguments: {
              type: "string",
              description: "Arguments as a JSON string.",
            },
          },
          required: ["name", "arguments"],
          additionalProperties: false,
        },
      },
    },
    required: ["invocations"],
    additionalProperties: false,
  },
  strict: true,
};
