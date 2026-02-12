# Code Explainer Agent

An agentic code explainer powered by **Google Gemini**. Give it any source code file and it returns a structured JSON explanation — language, purpose, components, complexity, and improvement suggestions.

## How It Works

This agent uses the same **agentic tool-use loop** pattern used in production AI systems:

1. Sends a prompt to Gemini with a `read_file` tool available
2. Gemini requests the tool to read the file contents
3. The agent executes the tool locally and sends results back
4. Gemini analyzes the code and returns a structured JSON explanation
5. The agent validates the output against the `CodeExplanation` schema

```
User ──► Agent ──► Gemini
                     │
                     ▼
               "call read_file"
                     │
          Agent executes tool ◄──┘
                     │
                     ▼
               Sends result back ──► Gemini
                                       │
                                       ▼
                                 JSON explanation
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Add your Google API key**

   Get a free key at [Google AI Studio](https://aistudio.google.com/apikey), then add it to `.env`:

   ```
   GOOGLE_API_KEY=your-key-here
   ```

3. **Run**

   ```bash
   npx ts-node src/agent.ts <file-path>
   ```

## Example

```bash
npx ts-node src/agent.ts samples/todo.py
```

Output:

```json
{
  "language": "python",
  "purpose": "A command-line to-do list manager that persists tasks to a JSON file, supporting add, complete, and show operations.",
  "components": [
    { "name": "load_todos", "type": "function", "description": "Reads todos from the JSON file" },
    { "name": "save_todos", "type": "function", "description": "Writes todos to the JSON file" },
    { "name": "add", "type": "function", "description": "Adds a new todo item" },
    { "name": "complete", "type": "function", "description": "Marks a todo as done by ID" },
    { "name": "show", "type": "function", "description": "Displays all todos with status" }
  ],
  "complexity": "simple",
  "suggestions": [
    "Add error handling for malformed JSON files",
    "Use argparse instead of manual sys.argv parsing"
  ]
}
```

## Sample Files

The `samples/` folder contains code in 5 languages for testing:

| File | Language | Description |
|------|----------|-------------|
| `todo.py` | Python | CLI to-do list manager with JSON persistence |
| `stack.ts` | TypeScript | Generic min-stack data structure |
| `fibonacci.go` | Go | Concurrent Fibonacci generator with goroutines |
| `LinkedList.java` | Java | Singly linked list with reverse and delete |
| `cache.rs` | Rust | In-memory TTL cache with expiration |

## Output Schema

```typescript
interface CodeExplanation {
  language: string;
  purpose: string;
  components: {
    name: string;
    type: "function" | "class" | "variable" | "import" | "interface";
    description: string;
  }[];
  complexity: "simple" | "moderate" | "complex";
  suggestions: string[];
}
```

## Project Structure

```
code-explainer-agent/
├── src/
│   ├── agent.ts           # Main agent with agentic loop
│   ├── types.ts           # CodeExplanation interface + Gemini tool declaration
│   └── tools/
│       └── readFile.ts    # File reading tool
├── samples/               # Sample code files for testing
├── package.json
├── tsconfig.json
├── CLAUDE.md              # Project context for Claude Code
└── .env                   # GOOGLE_API_KEY goes here
```

## Tech Stack

- **Google Gemini** (`gemini-2.0-flash`) via `@google/genai` SDK
- **TypeScript** + `ts-node`
- **Function calling** for the agentic tool-use loop
