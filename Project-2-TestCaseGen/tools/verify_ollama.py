import requests
import json
import os
from dotenv import load_dotenv

load_dotenv()

OLLAMA_URL = os.getenv("OLLAMA_API_URL", "http://localhost:11434")
MODEL_NAME = os.getenv("MODEL_NAME", "llama3.2")

def verify_ollama():
    print(f"--- Verifying Ollama Connection ---")
    print(f"Target URL: {OLLAMA_URL}")
    print(f"Target Model: {MODEL_NAME}")
    
    try:
        # Check if Ollama is running
        response = requests.get(f"{OLLAMA_URL}/api/tags")
        if response.status_code == 200:
            models = response.json().get("models", [])
            model_names = [m["name"] for m in models]
            print(f"Successfully connected to Ollama.")
            print(f"Available models: {', '.join(model_names)}")
            
            if any(MODEL_NAME in name for name in model_names):
                print(f"[SUCCESS]: Model '{MODEL_NAME}' is available.")
                return True
            else:
                print(f"[ERROR]: Model '{MODEL_NAME}' not found. Please run 'ollama pull {MODEL_NAME}'")
                return False
        else:
            print(f"[ERROR]: Ollama returned status code {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print(f"[ERROR]: Could not connect to Ollama at {OLLAMA_URL}. Is it running?")
        return False

if __name__ == "__main__":
    if verify_ollama():
        # Optional: Try a small handshake generate call
        print("\n--- Performing Handshake Generate Call ---")
        payload = {
            "model": MODEL_NAME,
            "prompt": "Hello",
            "stream": False
        }
        try:
            resp = requests.post(f"{OLLAMA_URL}/api/generate", json=payload)
            if resp.status_code == 200:
                print("[SUCCESS]: Handshake successful! Response received.")
            else:
                print(f"[ERROR]: Handshake failed with status {resp.status_code}")
        except Exception as e:
            print(f"[ERROR]: Handshake failed: {str(e)}")
