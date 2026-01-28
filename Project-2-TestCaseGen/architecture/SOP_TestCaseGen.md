# Standard Operating Procedure: Test Case Generation

## Goal
Generate comprehensive, structured test cases based on user-provided feature descriptions or code snippets using a local Ollama model.

## Input
- `userInput`: Plain text description of the feature or code.
- `model`: `llama3.2:3b`

## Logic Flow
1. **User Input Collection**: Retrieve input from the UI chat.
2. **Prompt Construction**: Wrap the input in a predefined system template.
3. **Ollama Call**: Send a POST request to `http://localhost:11434/api/generate`.
4. **Parsing**: Extract the `response` field from Ollama's JSON.
5. **Display**: Render the result in the UI chat as formatted Markdown.

## Edge Cases
- **No Input**: Return a friendly reminder to provide details.
- **Ollama Offline**: Show an error suggesting the user starts Ollama.
- **Model Missing**: Alert the user if `llama3.2:3b` is not installed.
- **Malformed Input**: LLM might return generic results; prompt user for more detail if output is too short.

## Verification
- Output must contain: Test Title, Pre-conditions, Steps, and Expected Results.
