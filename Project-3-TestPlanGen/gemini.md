# 🧬 Project Constitution - Test Plan Generator

**Last Updated:** 2026-01-29 22:47  
**Status:** Phase 0 - Initialization

---

## 📐 Data Schemas

### Input Schema (User Payload)
```json
{
  "featureDescription": "string (The feature/requirement to create a test plan for)",
  "projectContext": "string (Optional: Additional project context)",
  "testingScope": "string (Optional: unit|integration|system|acceptance|all)",
  "templateType": "string (default: 'comprehensive')",
  "timestamp": "ISO8601"
}
```

### Output Schema (Test Plan)
```json
{
  "status": "success|error",
  "testPlan": {
    "title": "string",
    "overview": "string",
    "scope": {
      "inScope": ["string"],
      "outOfScope": ["string"]
    },
    "testObjectives": ["string"],
    "testStrategy": {
      "testLevels": ["unit", "integration", "system", "acceptance"],
      "testTypes": ["functional", "non-functional", "regression"],
      "approach": "string"
    },
    "testItems": ["string"],
    "features": [
      {
        "featureName": "string",
        "priority": "high|medium|low",
        "testScenarios": ["string"]
      }
    ],
    "schedule": {
      "phases": [
        {
          "phase": "string",
          "duration": "string",
          "activities": ["string"]
        }
      ]
    },
    "resources": {
      "roles": ["string"],
      "tools": ["string"],
      "environments": ["string"]
    },
    "riskAssessment": [
      {
        "risk": "string",
        "impact": "high|medium|low",
        "mitigation": "string"
      }
    ],
    "deliverables": ["string"],
    "exitCriteria": ["string"]
  },
  "modelUsed": "llama3.2",
  "metadata": {
    "generatedAt": "ISO8601",
    "duration_ms": "number"
  }
}
```

### Ollama Request Schema
```json
{
  "model": "llama3.2",
  "prompt": "string (Engineered prompt with test plan template)",
  "stream": false,
  "options": {
    "temperature": 0.7,
    "top_p": 0.9,
    "num_predict": 4096
  }
}
```

### Ollama Response Schema
```json
{
  "model": "string",
  "created_at": "string",
  "response": "string (Markdown-formatted test plan)",
  "done": "boolean",
  "total_duration": "number",
  "load_duration": "number",
  "prompt_eval_count": "number",
  "eval_count": "number"
}
```

---

## 🎯 Behavioral Rules

### Core Principles
1. **Comprehensive Coverage:** Test plans must include all IEEE 829 standard sections
2. **Structured Format:** Generate consistent, well-formatted markdown test plans
3. **Local Processing:** All AI inference happens locally via Ollama (llama3.2)
4. **Deterministic Prompting:** Use engineered prompts with few-shot examples for consistency
5. **Quality Over Speed:** Prioritize complete, actionable test plans over quick generation

### Test Plan Requirements
- **Scope Definition:** Clear in-scope and out-of-scope items
- **Test Objectives:** Specific, measurable testing goals
- **Test Strategy:** Multi-level approach (unit, integration, system, acceptance)
- **Risk Assessment:** Identify risks with impact levels and mitigation strategies
- **Resource Planning:** Roles, tools, and environments needed
- **Exit Criteria:** Clear conditions for test completion

### Tone & Style
- Professional and technical language
- Action-oriented and specific (avoid vague statements)
- Structured with clear hierarchies
- Developer and QA-friendly terminology

### "Do Not" Rules
- Do NOT send data to external APIs (Ollama runs locally only)
- Do NOT generate test plans without clear feature descriptions
- Do NOT skip critical sections (scope, objectives, strategy, risks)
- Do NOT use generic placeholders (e.g., "TBD", "To be determined")
- Do NOT proceed with code generation until schemas are approved
- Do NOT create test plans that lack actionable test scenarios

---

## 🏛️ Architectural Invariants

### Layer 1: Architecture (`architecture/`)
- All SOPs must be in Markdown format
- SOPs must define: Goals, Inputs, Logic, Edge Cases
- **Golden Rule:** Update SOP before updating code

### Layer 2: Navigation (Decision Making)
- Route data between SOPs and Tools
- Do not perform complex tasks directly
- Call execution tools in the right order

### Layer 3: Tools (`tools/`)
- All scripts must be deterministic Python
- Environment variables stored in `.env`
- Use `.tmp/` for all intermediate files
- Each tool must be atomic and testable

### File Structure
```
Project-3-TestPlanGen/
├── gemini.md          # This file - Project Constitution
├── task_plan.md       # Phases, goals, checklists
├── findings.md        # Research, discoveries, constraints
├── progress.md        # Execution log
├── .env               # API Keys/Secrets (if needed)
├── architecture/      # Layer 1: SOPs
├── tools/             # Layer 3: Python Scripts
└── .tmp/              # Temporary files
```

---

## 🔧 Technical Configuration

### Ollama Configuration
- **Service:** Local Ollama instance
- **Default Port:** 11434 (standard)
- **Model:** llama3.2 (primary), fallback to llama3 if unavailable
- **API Endpoint:** http://localhost:11434/api/generate
- **Temperature:** 0.7 (balanced creativity and consistency)
- **Top P:** 0.9 (nucleus sampling)
- **Max Tokens:** 4096 (for comprehensive test plans)

### Environment Variables
```
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2
OLLAMA_TEMPERATURE=0.7
OLLAMA_TOP_P=0.9
OLLAMA_MAX_TOKENS=4096
```

---

## 📝 Maintenance Log

### 2026-01-29 22:59 - Phase 2 COMPLETED ✅
- **Action:** Link (Connectivity) phase completed
- **Changes:**
  - Verified Ollama installation (v0.15.2)
  - Confirmed llama3.2:3b model availability (2.0 GB)
  - Tested API connectivity successfully
  - Created handshake script in `tools/ollama_handshake.py`
  - Created project directories: `tools/`, `architecture/`, `.tmp/`
  - Created `.env` configuration file
  - All 3 handshake tests passed
- **Status:** Phase 3 (Architect) - Ready to build SOPs and tools
- **Next:** Create architecture SOPs and test plan generation tools

### 2026-01-29 22:51 - Phase 1 COMPLETED ✅
- **Action:** Blueprint phase completed
- **Changes:**
  - Defined complete input/output JSON schemas
  - Answered all 5 discovery questions
  - Completed research on AI test generation and IEEE 829 standards
  - Established behavioral rules and architectural invariants
  - Configured Ollama settings (llama3.2, temp 0.7, top_p 0.9)
- **Status:** Phase 2 (Link) - Ready to verify Ollama connectivity
- **Next:** Test Ollama API connection and model availability

### 2026-01-29 22:47 - Phase 0 Initialization
- **Action:** Project Constitution initialized
- **Status:** Phase 0 - Awaiting discovery questions and data schema definition
- **Next:** Present discovery questions to user

---

## 🚨 Critical Notes

⚠️ **HALT CONDITION CLEARED**
- ✅ Discovery Questions are answered
- ✅ Data Schema is defined in this file
- ✅ `task_plan.md` has an approved Blueprint

**Ready to proceed to Phase 2: Link (Connectivity)**

---

## Schema Evolution History

### Version 1.0 (2026-01-29 22:51) - Phase 1 Complete
- Complete input schema with feature description, context, scope, template type
- Comprehensive output schema following IEEE 829 standard
- Full test plan structure: scope, objectives, strategy, resources, risks, exit criteria
- Ollama request/response schemas finalized
- Configuration: llama3.2, temperature 0.7, top_p 0.9, max_tokens 4096

### Version 0.1 (2026-01-29 22:47) - Initial
- Initial schema placeholders created
- Awaiting user input for schema definition
