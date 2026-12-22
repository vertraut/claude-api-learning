import type { Anthropic } from "@anthropic-ai/sdk";

export function getCurrentDateTime(
  format: string = "YYYY-MM-DD HH:mm:ss",
): string {
  const date: Date = new Date();

  if (format.trim() === "") {
    throw Error("Date format cannot be emty");
  }

  const pad = (n: number): string => String(n).padStart(2, "0");

  const tokens: Record<string, string> = {
    YYYY: String(date.getFullYear()),
    MM: pad(date.getMonth() + 1),
    DD: pad(date.getDate()),
    HH: pad(date.getHours()),
    mm: pad(date.getMinutes()),
    ss: pad(date.getSeconds()),
  };

  return format.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => tokens[token]);
}

export const getCurrentDateTimeSchema: Anthropic.Tool = {
  name: "getCurrentDateTime",
  description:
    "Returns the current local date and time as a string, formatted according to a token-based pattern. Supported tokens: YYYY (4-digit year), MM (2-digit month), DD (2-digit day of month), HH (2-digit hour, 24-hour clock), mm (2-digit minute), and ss (2-digit second). Any characters that are not tokens are copied through unchanged, so separators such as '-', ':', '.', and spaces are preserved. Use this tool whenever the current date or time is needed, since the model has no reliable access to the present moment. Do not use it for dates in the past or future; it always returns the time at which it is called.",
  input_schema: {
    type: "object",
    properties: {
      format: {
        type: "string",
        description:
          "A non-empty date/time pattern built from the tokens YYYY, MM, DD, HH, mm, and ss. Example: 'YYYY-MM-DD HH:mm:ss' produces '2026-12-16 14:05:09', and 'DD.MM.YYYY' produces '16.12.2026'. Defaults to 'YYYY-MM-DD HH:mm:ss' when omitted.",
        default: "YYYY-MM-DD HH:mm:ss",
        minLength: 1,
        examples: ["YYYY-MM-DD HH:mm:ss", "DD.MM.YYYY", "HH:mm"],
      },
    },
    required: [],
    additionalProperties: false,
  },
  strict: true,
};
