import type { Anthropic } from "@anthropic-ai/sdk";

export function getCurrentDateTime(
  format: string = "YYYY-MM-DD HH:mm:ss",
): string {
  const date: Date = new Date();

  if (format.trim() === "") {
    throw Error("Date format cannot be empty");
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
      },
    },
    required: [],
    additionalProperties: false,
  },
  strict: true,
};

const UNIT_MS = {
  seconds: 1_000,
  minutes: 60_000,
  hours: 3_600_000,
  days: 86_400_000,
  weeks: 604_800_000,
};

export type TimeUnit = keyof typeof UNIT_MS | "months" | "years";

const UNITS: TimeUnit[] = [
  "seconds",
  "minutes",
  "hours",
  "days",
  "weeks",
  "months",
  "years",
];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "2-digit",
  year: "numeric",
});

// YYYY-MM-DD або YYYY-MM-DDTHH:mm[:ss], рахуємо в UTC
function parseIso(value: string): Date {
  const match = /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(:\d{2})?)?$/.exec(value);
  const date = new Date(match ? `${match[1]}${match[2] ?? "T00:00"}Z` : NaN);

  // відсікає 2025-02-30, яке Date тихо переносить на березень
  if (
    !match ||
    Number.isNaN(date.getTime()) ||
    !date.toISOString().startsWith(match[1])
  ) {
    throw Error(`Invalid ISO 8601 datetime: ${value}`);
  }
  return date;
}

function addMonths(date: Date, months: number): void {
  const day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + months, 1);

  const last = new Date(date);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(day, last.getUTCDate()));
}

export function addDurationToDatetime(
  datetime: string = "",
  duration: number = 0,
  unit: TimeUnit = "days",
): string {
  let date = parseIso(datetime);

  if (unit === "months" || unit === "years") {
    if (!Number.isInteger(duration)) {
      throw Error("Months and years must be integers");
    }
    addMonths(date, unit === "years" ? duration * 12 : duration);
  } else if (Object.hasOwn(UNIT_MS, unit)) {
    date = new Date(date.getTime() + duration * UNIT_MS[unit]);
  } else {
    throw Error(`Unsupported time unit: ${unit}`);
  }

  return `${dateFormat.format(date)} (${date.toISOString().slice(0, 19)})`;
}

export const addDurationToDatetimeSchema: Anthropic.Tool = {
  name: "addDurationToDatetime",
  description:
    "Adds a duration to a date or datetime and returns the result like 'Thursday, April 03, 2025 (2025-04-03T10:30:00)', with 24-hour time. Use it for any date arithmetic. Adding months or years clamps to the last day of the month.",
  input_schema: {
    type: "object",
    properties: {
      datetime: {
        type: "string",
        description:
          "Start point as 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm:ss', without a time zone.",
      },
      duration: {
        type: "number",
        description:
          "Amount to add, negative to subtract. Must be an integer for months and years. Defaults to 0.",
      },
      unit: {
        type: "string",
        enum: UNITS,
        description: "Unit of the duration. Defaults to 'days'.",
      },
    },
    required: ["datetime"],
    additionalProperties: false,
  },
  strict: true,
};
