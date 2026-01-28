# Findings

## Research
## Discovery Answers
- **North Star**: Local LLM Test Case Generator using Ollama API (llama3.2) with a stored template.
- **Integrations**: Ollama (Local API).
- **Source of Truth**: NA (Direct user input via UI).
- **Delivery Payload**: A UI chat interface where users enter input and receive generated test cases.
- **Behavioral Rules**: Respond to user input by processing it through a local LLM (llama3.2) using a predefined template.

## Research
... (previous research)


## Discoveries
- **Ollama Libraries**: Official `ollama-python` and `ollama-js` libraries are available for seamless integration.
- **Competitors/Tools**: 
    - `iytfut/ai-test-case`: A full-stack app that generates unit, integration, and edge-case tests for JS, Python, and TypeScript.
    - `ts-genai-test`: A Jest test case generator using configurable AI providers.
- **Workflow**: Successful AI test generation requires effective "Prompt Engineering" (providing context from requirements/Jira) and "Strict Output Formatting" (e.g., JSON) for further automation.
- **Models**: `Llama3`, `Mistral`, and `Codellama` are popular for this use case. `DeepSeek-Coder` is also highly recommended for code-related tasks.


## Constraints
- [ ] [Pending Constraints]
