const validateJSON = (text: string): number => {
  try {
    JSON.parse(text.trim());
    return 10;
  } catch (error) {
    return 0;
  }
};

const validateJS = (code: string): number => {
  try {
    new Function(code);
    return 10;
  } catch {
    return 0;
  }
};

const validateRegex = (regex: string): number => {
  try {
    new RegExp(regex);
    return 10;
  } catch {
    return 0;
  }
};

const VALIDATORS: Record<string, (response: string) => number> = {
  json: validateJSON,
  javascript: validateJS,
  regex: validateRegex,
};

export const gradeSyntax = (response: string, format: string): number => {
  const validator = VALIDATORS[format];
  if (validator) {
    return validator(response);
  } else {
    throw new Error(`Unsupported format: ${format}`);
  }
};
