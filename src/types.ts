import { Type } from "@google/genai";

/** Structured output returned by the code explainer agent */
export interface CodeExplanation {
  language: string;
  purpose: string;
  components: {
    name: string;
    type: string;
    description: string;
  }[];
  complexity: "simple" | "moderate" | "complex";
  suggestions: string[];
}

/** The tool definition exposed to Gemini for reading files */
export const READ_FILE_DECLARATION = {
  name: "read_file",
  description:
    "Reads the contents of a source code file from the local filesystem.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      file_path: {
        type: Type.STRING,
        description: "The path to the file to read",
      },
    },
    required: ["file_path"],
  },
};
