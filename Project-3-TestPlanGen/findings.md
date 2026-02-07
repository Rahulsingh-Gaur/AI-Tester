# 🔍 Findings - Test Plan Generator

## Research & Discoveries

### Date: 2026-01-29

#### Initial Setup
- Project initialized following BLAST protocol
- Focus: Test Plan Generation using Ollama (local AI)

---

## Constraints

### Technical Constraints
- Must use Ollama for local AI inference
- Need to ensure deterministic output where possible
- Must handle Ollama API connectivity

### Business Constraints
- TBD - Pending discovery questions

---

## External Resources

### Ollama
- **Official Site:** https://ollama.ai/
- **API Endpoint:** http://localhost:11434/api/generate
- **Recommended Model:** llama3.2 (proven for test generation)
- **Alternative Models:** llama3, codellama

### Research Findings
1. **AI Test Generation Trends:**
   - LLMs with Ollama are increasingly used for automated test generation
   - Local execution offers privacy, cost-effectiveness, and reduced latency
   - Prompt engineering is crucial for quality output

2. **Best Practices:**
   - Use few-shot prompting for consistent output
   - Structure prompts with detailed instruction sets
   - Target JSON or Markdown for structured outputs
   - Temperature 0.7-0.8 balances creativity and consistency

3. **Test Plan Standards:**
   - IEEE 829 standard for software test documentation
   - Key sections: Scope, Objectives, Strategy, Resources, Risks, Exit Criteria
   - Multi-level testing approach (unit, integration, system, acceptance)

### Similar Projects
- **Unit Test Generators:** Using Code Llama with Ollama for JUnit tests
- **Azure DevOps Integration:** Analyzing work items to generate test cases
- **Jira/Figma Integration:** Deriving test cases from tickets and designs

---

## Learnings

### Phase 1 Discoveries
1. **Test Plan Structure:** IEEE 829 provides comprehensive framework
2. **Prompt Engineering:** Critical for deterministic AI output
3. **Local AI Benefits:** Privacy, cost savings, faster iteration
4. **Model Selection:** llama3.2 proven effective for test generation tasks
5. **Output Format:** Markdown preferred for readability and portability

---

## Discovery Questions - ANSWERED ✅

### 1. North Star
**What is the singular desired outcome?**
- Generate comprehensive, IEEE 829-compliant test plans from feature descriptions using local AI (Ollama)

### 2. Integrations
**Which external services do we need?**
- Ollama (local AI service) - Port 11434
- Model: llama3.2
- No external cloud APIs required

### 3. Source of Truth
**Where does the primary data live?**
- User input via web UI (feature descriptions, project context)
- Similar to Project-2-TestCaseGen architecture

### 4. Delivery Payload
**How and where should the final result be delivered?**
- Markdown-formatted test plan displayed in web UI
- Downloadable as .md file
- Structured JSON response for programmatic access

### 5. Behavioral Rules
**How should the system act?**
- **Tone:** Professional, technical, action-oriented
- **Logic Constraints:** 
  - Must include all IEEE 829 sections
  - No generic placeholders allowed
  - Multi-level testing strategy required
- **"Do Not" Rules:**
  - No external API calls (local-only)
  - No incomplete test plans
  - No vague or generic content

---

## Updates Log

### 2026-01-29 22:47
- Created findings.md
- Documented initial constraints and questions
