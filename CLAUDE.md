# Code Explainer Agent — Project Context

## What This Is

An agentic code explainer that uses Google Gemini's function calling to read and analyze source code files. It returns structured JSON with language, purpose, components, complexity, and suggestions.

## Architecture

- **Agentic loop pattern**: Send prompt → Gemini requests `read_file` tool → agent executes locally → sends result back → Gemini returns structured JSON
- **Model**: `gemini-2.0-flash` via `@google/genai` SDK
- **Chat API**: Uses `ai.chats.create()` for automatic conversation history management
- **Tool responses**: Sent as `functionResponse` parts in the message array

## Key Files

- `src/agent.ts` — Main entry point, agentic loop, CLI handling
- `src/types.ts` — `CodeExplanation` interface and `READ_FILE_DECLARATION` tool definition
- `src/tools/readFile.ts` — File reading utility (resolves paths, checks existence)
- `samples/` — 5 sample files (Python, TypeScript, Go, Java, Rust) for testing

## Important Patterns

- **Tool declarations** use `Type.OBJECT` / `Type.STRING` from `@google/genai` (not raw string literals)
- **Function responses** are sent as `{ functionResponse: { name, response } }` part objects directly in the message array (NOT wrapped in `{ role, parts }`)
- **Markdown stripping**: Gemini sometimes wraps JSON in code fences — `agent.ts` strips these before parsing
- **Validation**: `validateExplanation()` checks all required fields before returning

## Commands

```bash
npm install                              # Install dependencies
npx tsc --noEmit                         # Type-check
npx ts-node src/agent.ts <file-path>     # Run the agent
```

## Environment

- Requires `GOOGLE_API_KEY` in `.env` (get from https://aistudio.google.com/apikey)
- Node.js + TypeScript (ES2022, CommonJS)

## Sibling Project

- `../file-summarizer-agent/` — Same agentic pattern but uses Anthropic Claude API instead of Gemini
