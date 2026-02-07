# 📋 AI Test Plan Generator 3.0

> Generate comprehensive, IEEE 829-compliant test plans using local AI (Ollama)

![Version](https://img.shields.io/badge/version-3.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Ollama](https://img.shields.io/badge/Ollama-llama3.2-orange)

## ✨ Features

- 🤖 **Local AI Generation** - Uses Ollama (llama3.2:3b) for complete privacy
- 📋 **IEEE 829 Compliant** - Professional, industry-standard test plans
- 🎨 **Multiple Templates** - Comprehensive, Agile, Security, Performance
- 🚀 **BLAST Protocol Mode** - Structured, deterministic test planning
- 🎯 **Multiple Testing Scopes** - Unit, Integration, System, Acceptance
- 💾 **Export Options** - Markdown, JSON, PDF (coming soon)
- 🌈 **8 Premium Themes** - Beautiful dark themes
- 📊 **History Management** - Save and reload previous test plans
- ⚡ **Real-time Generation** - Live progress tracking

## 🚀 Quick Start

### Prerequisites

1. **Ollama** - Install from [ollama.ai](https://ollama.ai)
2. **Node.js** - Version 14 or higher
3. **llama3.2 model** - Pull with: `ollama pull llama3.2:3b`

### Installation

```bash
# Clone or navigate to the project
cd Project-3-TestPlanGen

# Start Ollama (in a separate terminal)
ollama serve

# Start the web server
npm start
```

### Usage

1. Open your browser to `http://localhost:3000`
2. Describe your feature or requirement
3. Select template and testing scope
4. Click "Generate Test Plan"
5. Export as Markdown or JSON

## 📚 Templates

### 1. Comprehensive (IEEE 829)
Full test plan with all IEEE 829 sections:
- Overview & Scope
- Test Objectives & Strategy
- Test Items & Features
- Schedule & Resources
- Risk Assessment
- Exit Criteria

### 2. Agile Test Plan
Sprint-focused test planning:
- User Stories & Acceptance Criteria
- Test Scenarios (Given-When-Then)
- Automation Candidates
- Definition of Done

### 3. Security Test Plan
Security-focused testing:
- Authentication & Authorization
- Input Validation (SQL Injection, XSS)
- Data Protection & Encryption
- OWASP Top 10 Coverage

### 4. Performance Test Plan
Performance testing strategy:
- Load, Stress, Endurance Testing
- Performance Metrics & KPIs
- Test Scenarios & Success Criteria
- Tools & Environment Setup

## 🎯 Testing Scopes

- **All Levels** - Comprehensive coverage
- **Unit Testing** - Component-level tests
- **Integration Testing** - Module interaction tests
- **System Testing** - End-to-end scenarios
- **Acceptance Testing** - User acceptance criteria

## 🚀 BLAST Protocol Mode

Enable BLAST mode for structured test planning following the BLAST protocol:

- **B (Blueprint)** - Clear vision and objectives
- **L (Link)** - Dependencies and integrations
- **A (Architect)** - Systematic test approach
- **S (Stylize)** - Professional presentation
- **T (Trigger)** - Execution triggers and schedules

## 🎨 Themes

8 premium dark themes:
- Default Dark
- One Dark
- Monokai
- Cyberpunk
- Midnight
- Emerald
- Sunset
- VS Code Dark+

## 📁 Project Structure

```
Project-3-TestPlanGen/
├── index.html              # Main UI
├── style.css               # Styling & themes
├── main.js                 # Core functionality
├── server.js               # HTTP server
├── package.json            # Dependencies
├── .env                    # Configuration
├── tools/                  # Python tools
│   └── ollama_handshake.py # Connection test
├── architecture/           # SOPs (coming soon)
├── .tmp/                   # Temporary files
├── gemini.md              # Project Constitution
├── task_plan.md           # Phase tracking
├── findings.md            # Research & discoveries
├── progress.md            # Execution log
└── README.md              # This file
```

## ⚙️ Configuration

Edit `.env` to customize:

```env
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
OLLAMA_TEMPERATURE=0.7
OLLAMA_TOP_P=0.9
OLLAMA_MAX_TOKENS=4096
```

## 🔧 Troubleshooting

### Ollama Not Connecting
```bash
# Check if Ollama is running
ollama list

# Start Ollama service
ollama serve

# Test connection
curl http://localhost:11434/api/tags
```

### Model Not Found
```bash
# Pull the model
ollama pull llama3.2:3b

# Verify installation
ollama list
```

## 📊 Example Usage

```
Input:
"Create a test plan for a user authentication feature with email/password login, 
password reset, and remember me functionality"

Output:
Comprehensive IEEE 829 test plan with:
- Scope definition
- Test objectives
- Test strategy (unit, integration, system, security)
- Detailed test scenarios
- Risk assessment
- Resource requirements
- Exit criteria
```

## 🛠️ Development

Built with BLAST Protocol:
- **Phase 0:** Initialization ✅
- **Phase 1:** Blueprint ✅
- **Phase 2:** Link ✅
- **Phase 3:** Architect ✅
- **Phase 4:** Stylize (In Progress)
- **Phase 5:** Trigger (Pending)

## 📝 License

MIT License - Feel free to use and modify

## 🙏 Acknowledgments

- Built with [Ollama](https://ollama.ai)
- Powered by Meta's Llama 3.2
- Follows IEEE 829 standards
- Implements BLAST Protocol

## 📧 Support

For issues or questions, check:
- Ollama documentation
- Project issues
- BLAST.md for protocol details

---

**Built with ❤️ | Test Plan Generator 3.0 | IEEE 829 Compliant | Local AI**
