import sys
import json
import argparse
import urllib.request
import urllib.error

# Configuration
OLLAMA_URL = "http://localhost:11434/api/chat"
DEFAULT_MODEL = "llama3.2:3b"

SYSTEM_PROMPT = """
You are a QA Specialist. Generate detailed test cases based on the user's requirements.
Output ONLY a Markdown table with the following columns:
| Test Case ID | Test Scenario | Pre-conditions | Test Steps | Expected Result | Priority |

Ensure the output is strictly Markdown. No conversational filler.
"""

def generate_test_case(prompt, model=DEFAULT_MODEL):
    headers = {"Content-Type": "application/json"}
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": prompt}
        ],
        "stream": False
    }

    try:
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(OLLAMA_URL, data=data, headers=headers, method='POST')
        
        with urllib.request.urlopen(req) as response:
            response_data = json.loads(response.read().decode('utf-8'))
            
        content = response_data.get("message", {}).get("content", "")
        
        if not content:
            result = {"error": "Empty response from Ollama"}
        else:
             result = {"success": True, "data": content}
             
        # Print JSON to stdout for the capturing process
        print(json.dumps(result))

    except urllib.error.URLError as e:
        print(json.dumps({"error": f"Could not connect to Ollama: {e}"}))
    except Exception as e:
        print(json.dumps({"error": str(e)}))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate Test Cases via Ollama")
    parser.add_argument("prompt", help="The user requirement prompt")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="Ollama model to use")
    
    args = parser.parse_args()
    
    generate_test_case(args.prompt, args.model)
