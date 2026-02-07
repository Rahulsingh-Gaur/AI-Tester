"""
Ollama Handshake Script
Tests connectivity to Ollama API and verifies model availability
"""

import requests
import json
import os
import sys
from datetime import datetime

# Fix Windows console encoding
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

# Configuration
OLLAMA_HOST = os.getenv('OLLAMA_HOST', 'http://localhost:11434')
OLLAMA_MODEL = os.getenv('OLLAMA_MODEL', 'llama3.2:3b')

def test_ollama_connection():
    """Test basic connectivity to Ollama service"""
    print("=" * 60)
    print("OLLAMA HANDSHAKE TEST")
    print("=" * 60)
    print(f"Timestamp: {datetime.now().isoformat()}")
    print(f"Host: {OLLAMA_HOST}")
    print(f"Model: {OLLAMA_MODEL}")
    print("-" * 60)
    
    try:
        # Test 1: Check if Ollama is running
        print("\n[TEST 1] Checking Ollama service...")
        response = requests.get(f"{OLLAMA_HOST}/api/tags", timeout=5)
        
        if response.status_code == 200:
            print("[OK] Ollama service is running")
            models_data = response.json()
            available_models = [model['name'] for model in models_data.get('models', [])]
            print(f"[OK] Available models: {', '.join(available_models)}")
        else:
            print(f"[FAIL] Ollama service returned status code: {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("[FAIL] Cannot connect to Ollama service")
        print("       Make sure Ollama is running on port 11434")
        return False
    except Exception as e:
        print(f"[FAIL] Error: {str(e)}")
        return False
    
    try:
        # Test 2: Check if specified model is available
        print(f"\n[TEST 2] Checking model '{OLLAMA_MODEL}'...")
        if OLLAMA_MODEL in available_models:
            print(f"[OK] Model '{OLLAMA_MODEL}' is available")
        else:
            print(f"[WARN] Model '{OLLAMA_MODEL}' not found")
            print(f"       Available models: {', '.join(available_models)}")
            return False
            
    except Exception as e:
        print(f"[FAIL] Error checking model: {str(e)}")
        return False
    
    try:
        # Test 3: Send a simple test prompt
        print(f"\n[TEST 3] Testing generation with '{OLLAMA_MODEL}'...")
        test_payload = {
            "model": OLLAMA_MODEL,
            "prompt": "Say 'Hello, Test Plan Generator!' in exactly 5 words.",
            "stream": False,
            "options": {
                "temperature": 0.7,
                "num_predict": 50
            }
        }
        
        print("   Sending test prompt...")
        response = requests.post(
            f"{OLLAMA_HOST}/api/generate",
            json=test_payload,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            generated_text = result.get('response', '').strip()
            print(f"[OK] Generation successful!")
            print(f"     Response: {generated_text}")
            print(f"     Tokens: {result.get('eval_count', 'N/A')}")
            print(f"     Duration: {result.get('total_duration', 0) / 1e9:.2f}s")
        else:
            print(f"[FAIL] Generation failed with status code: {response.status_code}")
            return False
            
    except requests.exceptions.Timeout:
        print("[FAIL] Request timed out")
        print("       The model might be loading for the first time")
        return False
    except Exception as e:
        print(f"[FAIL] Error during generation: {str(e)}")
        return False
    
    # All tests passed
    print("\n" + "=" * 60)
    print("[SUCCESS] ALL TESTS PASSED - Ollama is ready!")
    print("=" * 60)
    return True

def get_model_info():
    """Get detailed information about the model"""
    try:
        response = requests.post(
            f"{OLLAMA_HOST}/api/show",
            json={"name": OLLAMA_MODEL},
            timeout=10
        )
        
        if response.status_code == 200:
            info = response.json()
            print("\n[MODEL INFO]")
            print(f"Name: {info.get('modelfile', 'N/A')}")
            print(f"Parameters: {info.get('parameters', 'N/A')}")
            return info
        else:
            print(f"[WARN] Could not retrieve model info (status: {response.status_code})")
            return None
            
    except Exception as e:
        print(f"[WARN] Error getting model info: {str(e)}")
        return None

if __name__ == "__main__":
    # Run handshake test
    success = test_ollama_connection()
    
    if success:
        # Get additional model info
        get_model_info()
        
        # Save result to .tmp
        result = {
            "timestamp": datetime.now().isoformat(),
            "status": "success",
            "host": OLLAMA_HOST,
            "model": OLLAMA_MODEL,
            "message": "Ollama handshake successful"
        }
        
        with open('.tmp/handshake_result.json', 'w') as f:
            json.dump(result, f, indent=2)
        
        print("\n[OK] Handshake result saved to .tmp/handshake_result.json")
        exit(0)
    else:
        # Save error result
        result = {
            "timestamp": datetime.now().isoformat(),
            "status": "failed",
            "host": OLLAMA_HOST,
            "model": OLLAMA_MODEL,
            "message": "Ollama handshake failed"
        }
        
        with open('.tmp/handshake_result.json', 'w') as f:
            json.dump(result, f, indent=2)
        
        print("\n[FAIL] Handshake failed. Check the errors above.")
        exit(1)

