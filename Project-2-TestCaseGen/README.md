# 🤖 Smart AI Test Case Gen 2.0

> **Locally Powered. AI-Driven. QA-Ready.**

Smart AI Test Case Gen 2.0 is a premium, high-performance web application designed to generate comprehensive test cases instantly using local LLMs via Ollama. No data ever leaves your machine, making it the most secure choice for enterprise quality assurance.

![Smart AI Logo](path/to/icon.png)

## ✨ Key Features

- 🔒 **100% Local & Secure**: Powered by Ollama. Your requirements and test cases stay on your hardware.
- 📂 **Multi-Format Upload**: Drop in **PDFs**, **Jira Tickets (Images)**, or **Word Docs**. The AI reads and analyzes them instantly.
- ⏹️ **Stop & Control**: Instant generation control with a dedicated Abort/Stop button.
- 🎨 **Premium Themes**: Includes **VS Code Dark+**, **Midnight**, **Cyberpunk**, and more. 
- 📊 **Rich Exporting**: One-click export to **JSON**, **CSV**, or professional **PDF Reports**.
- 💬 **Compressive UI**: Optimized chat flow designed for reviewing high-density test data.

## 🚀 Getting Started

### Prerequisites
1.  **[Ollama](https://ollama.com/)** must be installed and running.
2.  Pull the required model (Llama 3.2 is recommended):
    ```bash
    ollama pull llama3.2:3b
    ```

### Running Locally
1. Clone this repository.
2. Open `index.html` in any modern web browser.
3. Ensure Ollama is running on `http://localhost:11434`.

## 🛠️ Technology Stack
- **Frontend**: Vanilla HTML5, CSS3 (Custom Glass-morphism), and JavaScript (ES6+).
- **AI Backend**: Ollama API.
- **Parsing**: `pdf.js` for PDFs, `mammoth.js` for Word documents.
- **Exporting**: `jsPDF` for PDF reports.

## 🛡️ Security & Privacy
This application is designed with a **Privacy-First** approach. By leveraging local AI, it avoids the risks associated with sending proprietary logic or requirements to cloud-based LLM providers.

---
*Build and Design with ❤️ Gen 2.0 • Safe & Secure*
