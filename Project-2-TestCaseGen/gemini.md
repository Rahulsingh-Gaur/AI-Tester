# Project Constitution (gemini.md)

## Data Schemas

### 1. UserPayload (Input from UI)
```json
{
  "userInput": "string (The feature description or logic to test)",
  "templateName": "string (default: 'standard')",
  "timestamp": "ISO8601"
}
```

### 2. OllamaResponse (Internal/Output)
```json
{
  "status": "success|error",
  "generatedContent": "string (Markdown formatted test cases)",
  "modelUsed": "llama3.2",
  "metadata": {
    "duration_ms": "number"
  }
}
```

## Behavioral Rules
1. **Model Selection**: Exclusively use `llama3.2` via Ollama API.
2. **Template Enforcement**: All user input must be wrapped in a "Task: Generate Test Cases" template before being sent to the LLM.
3. **UI Tone**: Professional, clean, and developer-focused chat interface.
4. **Local-First**: No data should be sent to external cloud APIs; everything must remain local (Ollama).
5. **No Data Retention**: Do not persist chat history unless explicitly requested in future phases.

## Architectural Invariants
- Frontend: HTML/CSS/Vanilla JS (unless React/Next is requested).
- Backend: Direct Ollama API or simple Node.js/Python proxy.
- Port: Ollama defaults to `11434`.

