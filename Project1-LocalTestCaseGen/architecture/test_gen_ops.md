# Technical SOP: Test Case Generation

## 1. Goal
Generate detailed, structured QA test cases from a natural language requirement using a local LLM via Ollama.

## 2. Inputs
- `prompt`: String - The user's feature description or requirement.
- `model`: String - The Ollama model to use (default: `llama3.2:3b`).

## 3. Tool Logic (`tools/generate_test_case.py`)
1.  **Validate Input**: Ensure prompt is not empty.
2.  **Construct Payload**:
    - System Prompt: "You are a QA Specialist..." (Strict Markdown Table format).
    - User Prompt: The input requirement.
3.  **Call Ollama API**:
    - Endpoint: `http://localhost:11434/api/chat`
    - Method: POST
    - JSON Body: `{ model, messages: [...], stream: false }`
4.  **Process Response**:
    - Extract `message.content`.
    - Validate that it contains a Markdown table.
5.  **Output**: Print the generated content to STDOUT.

## 4. Edge Cases
- **Ollama Offline**: Catch connection errors and return a user-friendly message.
- **Model Not Found**: If `llama3.2:3b` is missing, error out suggesting `ollama pull`.
- **Empty/Garbage Output**: If LLM returns non-table data, wrap it or flag it.
