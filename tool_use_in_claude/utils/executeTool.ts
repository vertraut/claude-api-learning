import Anthropic from "@anthropic-ai/sdk";
import {
  addDurationToDatetime,
  getCurrentDateTime,
  TimeUnit,
} from "./date_and_time";
import { setReminder } from "./reminder";

type ToolInput = Record<string, unknown>;

const tools: Record<string, (input: ToolInput) => string> = {
  getCurrentDateTime: (input) =>
    getCurrentDateTime(input.format as string | undefined),
  addDurationToDatetime: (input) =>
    addDurationToDatetime(
      input.datetime as string | undefined,
      input.duration as number | undefined,
      input.unit as TimeUnit | undefined,
    ),
  setReminder: (input) =>
    setReminder(
      input.content as string | undefined,
      input.timestamp as string | undefined,
    ),
};

const runTool = (name: string, input: ToolInput): string => {
  const handler = tools[name];

  if (!handler) {
    return `Unknown tool: ${name}`;
  }
  const toolResult = handler(input);
  return toolResult;
};

export default function runTools(
  message: Anthropic.Message,
): Anthropic.ToolResultBlockParam[] {
  const results: Anthropic.ToolResultBlockParam[] = [];

  for (const block of message.content) {
    if (block.type !== "tool_use") continue;

    try {
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: runTool(block.name, block.input as ToolInput),
      });
    } catch (error) {
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: `Error: ${error}`,
        is_error: true,
      });
    }
  }

  return results;
}
