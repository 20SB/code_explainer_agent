import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { readFile } from "./tools/readFile";
import { CodeExplanation, READ_FILE_DECLARATION } from "./types";

const apiKey = process.env.GOOGLE_API_KEY;
if (!apiKey) {
  console.error("Missing GOOGLE_API_KEY in .env file");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

const SYSTEM_PROMPT = `You are a code explainer. When given a file path, use the read_file tool to read it, then return a JSON explanation.

Respond with ONLY valid JSON matching this schema — no markdown, no explanation:
{
  "language": "programming language used",
  "purpose": "2-3 sentence description of what the code does",
  "components": [
    { "name": "component name", "type": "function|class|variable|import|interface", "description": "what it does" }
  ],
  "complexity": "simple|moderate|complex",
  "suggestions": ["improvement suggestion 1", "improvement suggestion 2"]
}`;

/** Dispatch a tool call to the matching local function */
async function executeTool(
  name: string,
  args: Record<string, string>
): Promise<Record<string, unknown>> {
  if (name === "read_file") {
    const content = await readFile(args.file_path);
    return { result: content };
  }
  throw new Error(`Unknown tool: ${name}`);
}

/** Validate that parsed JSON conforms to the CodeExplanation shape */
function validateExplanation(data: unknown): CodeExplanation {
  const obj = data as Record<string, unknown>;

  if (typeof obj.language !== "string")
    throw new Error("Missing field: language");
  if (typeof obj.purpose !== "string")
    throw new Error("Missing field: purpose");
  if (!Array.isArray(obj.components))
    throw new Error("Missing field: components");
  if (
    obj.complexity !== "simple" &&
    obj.complexity !== "moderate" &&
    obj.complexity !== "complex"
  )
    throw new Error('Missing field: complexity (must be "simple"|"moderate"|"complex")');
  if (!Array.isArray(obj.suggestions))
    throw new Error("Missing field: suggestions");

  return obj as unknown as CodeExplanation;
}

async function run(filePath: string): Promise<void> {
  // -- Step 1: Create a chat session with tools and system instruction
  const chat = ai.chats.create({
    model: "gemini-2.0-flash",
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ functionDeclarations: [READ_FILE_DECLARATION] }],
    },
  });

  // -- Step 2: Send the initial user message
  let response = await chat.sendMessage({
    message: `Explain this code file: ${filePath}`,
  });

  // -- Step 3: Agentic loop — keep processing tool calls until Gemini returns text
  while (response.functionCalls && response.functionCalls.length > 0) {
    const functionResponses = [];

    for (const call of response.functionCalls) {
      console.log(`  Tool call: ${call.name}(${JSON.stringify(call.args)})`);

      try {
        const result = await executeTool(
          call.name!,
          call.args as Record<string, string>
        );
        functionResponses.push({
          functionResponse: {
            name: call.name!,
            response: result,
          },
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        functionResponses.push({
          functionResponse: {
            name: call.name!,
            response: { error: msg },
          },
        });
      }
    }

    // -- Step 4: Send tool results back so Gemini can continue
    response = await chat.sendMessage({
      message: functionResponses,
    });
  }

  // -- Step 5: Extract the final text and parse as JSON
  const text = response.text;
  if (!text) {
    throw new Error("No text response received from Gemini.");
  }

  // Strip markdown code fences if present
  const cleaned = text.replace(/^```(?:json)?\s*\n?/i, "").replace(/\n?```\s*$/i, "");

  const parsed = JSON.parse(cleaned);
  const explanation = validateExplanation(parsed);

  console.log(JSON.stringify(explanation, null, 2));
}

// --- CLI entry point ---
const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: npx ts-node src/agent.ts <file-path>");
  process.exit(1);
}

run(filePath).catch((err) => {
  console.error("Error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
