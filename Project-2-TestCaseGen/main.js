const CONFIG = {
    OLLAMA_URL: 'http://localhost:11434',
    DEFAULT_MODEL: 'llama3.2:3b',
    TEMPLATES: {
        standard: `Task: Generate POSITIVE and NEGATIVE test cases.
Output format:
### POSITIVE_TEST_CASES
| ID | Description | Priority | Steps | Expected Result |

### NEGATIVE_TEST_CASES
| ID | Description | Priority | Steps | Expected Result |`,
        gherkin: `Task: Generate test cases in Gherkin (Given/When/Then) format.
Output format:
### POSITIVE_TEST_CASES
Feature: ...
  Scenario: ...
    Given ...
    When ...
    Then ...

### NEGATIVE_TEST_CASES
Scenario: ...`,
        unit: `Task: Generate executable unit tests (Python Pytest or JS Jest).
Output format:
### POSITIVE_TEST_CASES
\`\`\`javascript
test('...', () => { ... })
\`\`\`

### NEGATIVE_TEST_CASES
\`\`\`javascript
test('should fail when...', () => { ... })
\`\`\``
    }
};

let currentSession = {
    history: JSON.parse(localStorage.getItem('blast_history')) || [],
    settings: {
        model: localStorage.getItem('blast_model') || CONFIG.DEFAULT_MODEL,
        temp: parseFloat(localStorage.getItem('blast_temp')) || 0.7,
        template: 'standard'
    }
};

const dom = {
    messages: document.getElementById('messages'),
    userInput: document.getElementById('user-input'),
    sendBtn: document.getElementById('send-btn'),
    clearBtn: document.getElementById('clear-btn'),
    historyList: document.getElementById('history-list'),
    modelSelect: document.getElementById('model-select'),
    tempSlider: document.getElementById('temp-slider'),
    tempVal: document.getElementById('temp-val'),
    templateSelect: document.getElementById('template-select'),
    themeBtns: document.querySelectorAll('.theme-btn'),
    connectionDot: document.getElementById('connection-dot'),
    connectionText: document.getElementById('connection-text'),
    chatMain: document.getElementById('chat-container'),
    newChatBtn: document.getElementById('new-chat-btn'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    stopBtn: document.getElementById('stop-btn'),
    exportJson: document.getElementById('export-json'),
    exportCsv: document.getElementById('export-csv'),
    exportPdf: document.getElementById('export-pdf'),
    progressContainer: document.getElementById('progress-container'),
    progressBar: document.getElementById('progress-bar'),
    statusText: document.getElementById('status-text'),
    progressPercent: document.getElementById('progress-percent'),
    fileInput: document.getElementById('file-input'),
    uploadBtn: document.getElementById('upload-btn'),
    fileStatus: document.getElementById('file-status'),
    selectedFileName: document.getElementById('selected-file-name'),
    removeFileMini: document.getElementById('remove-file-mini')
};

let abortController = null;
let attachedFile = {
    name: null,
    content: null,
    type: null // 'text' or 'image'
};

// Configure PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// --- CONFIG HELPERS ---
function updateProgress(percent, text) {
    dom.progressBar.style.width = `${percent}%`;
    dom.progressPercent.textContent = `${percent}%`;
    if (text) dom.statusText.textContent = text;
}

async function simulateProgress() {
    dom.progressContainer.classList.remove('hidden');
    updateProgress(10, "Initializing model...");
    await new Promise(r => setTimeout(r, 600));
    updateProgress(30, "Analyzing requirements...");
    await new Promise(r => setTimeout(r, 1000));
    updateProgress(50, "Drafting Positive Test Cases...");
    await new Promise(r => setTimeout(r, 1500));
    updateProgress(75, "Drafting Negative Test Cases...");
}

// --- INITIALIZATION ---
function init() {
    dom.modelSelect.value = currentSession.settings.model;
    dom.tempSlider.value = currentSession.settings.temp;
    dom.tempVal.textContent = currentSession.settings.temp;
    renderHistory();
    applyTheme(localStorage.getItem('blast_theme') || 'default');
    checkConnection();
    setInterval(checkConnection, 5000);
    clearAttachedFile();
}

// --- CORE AI LOGIC ---
async function generateTestCases() {
    const text = dom.userInput.value.trim();
    if (!text && !attachedFile.content) return;

    let userDisplayMessage = text;
    if (attachedFile.name) {
        userDisplayMessage = `📎 [File: ${attachedFile.name}]\n${text}`;
    }

    addMessage('user', userDisplayMessage);

    // Preparation
    const contextText = text;
    const fileContent = attachedFile.content;
    const fileType = attachedFile.type;

    dom.userInput.value = '';
    dom.userInput.style.height = 'auto';
    clearAttachedFile();

    dom.sendBtn.disabled = true;
    dom.sendBtn.querySelector('.spinner').classList.remove('hidden');
    dom.stopBtn.classList.remove('hidden');

    // Start progress simulation
    simulateProgress();

    abortController = new AbortController();

    const templateContent = CONFIG.TEMPLATES[currentSession.settings.template];
    let prompt = `${templateContent}\n\n`;

    if (fileContent && fileType === 'text') {
        prompt += `Document Content:\n${fileContent}\n\n`;
    }

    prompt += `User Instructions: ${contextText}\n\nReturn ONLY the structured test cases.`;

    const requestBody = {
        model: currentSession.settings.model,
        prompt: prompt,
        options: { temperature: currentSession.settings.temp },
        stream: false
    };

    // If it's an image, send it in the images array (Vision models)
    if (fileContent && fileType === 'image') {
        requestBody.images = [fileContent.split(',')[1]]; // Remove data:image/png;base64,
    }

    try {
        const response = await fetch(`${CONFIG.OLLAMA_URL}/api/generate`, {
            method: 'POST',
            signal: abortController.signal,
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();
        const aiMessage = data.response;

        // Complete progress
        updateProgress(100, "Finalizing results...");
        await new Promise(r => setTimeout(r, 500));

        addMessage('assistant', aiMessage);
        saveToHistory(text, aiMessage);

    } catch (error) {
        if (error.name === 'AbortError') {
            addMessage('assistant', "⏹️ Generation stopped by user.");
            updateProgress(0, "Stopped");
        } else {
            addMessage('assistant', `Error: ${error.message}. Is Ollama running?`);
        }
    } finally {
        dom.sendBtn.disabled = false;
        dom.sendBtn.querySelector('.spinner').classList.add('hidden');
        dom.stopBtn.classList.add('hidden');
        abortController = null;
        setTimeout(() => {
            dom.progressContainer.classList.add('hidden');
            updateProgress(0, "");
        }, 1000);
    }
}

// --- UI HELPERS ---
function addMessage(role, content) {
    const div = document.createElement('div');
    div.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'content';

    if (role === 'assistant') {
        renderStructuredContent(content, contentDiv);
    } else {
        contentDiv.textContent = content;
    }

    div.appendChild(avatar);
    div.appendChild(contentDiv);
    dom.messages.appendChild(div);
    dom.chatMain.scrollTop = dom.chatMain.scrollHeight;
}

function renderStructuredContent(content, container) {
    const positiveMark = "### POSITIVE_TEST_CASES";
    const negativeMark = "### NEGATIVE_TEST_CASES";

    // Only render structured table sections if the specific marks are present
    if (!content.includes(positiveMark) && !content.includes(negativeMark)) {
        container.innerHTML = marked.parse(content);
        return;
    }

    const parts = content.split(negativeMark);
    const positivePart = parts[0].replace(positiveMark, "").trim();
    const negativePart = parts[1] ? parts[1].trim() : "";

    if (positivePart) {
        const pDiv = createSection("✅ Positive Cases", positivePart, "positive-cases");
        container.appendChild(pDiv);
    }
    if (negativePart) {
        const nDiv = createSection("❌ Negative Cases", negativePart, "negative-cases");
        container.appendChild(nDiv);
    }
}

function createSection(title, rawBody, className) {
    const section = document.createElement('div');
    section.className = `test-section ${className}`;

    const header = document.createElement('div');
    header.className = 'section-title';
    header.innerHTML = `<span>${title}</span> <button class="copy-btn" onclick="window.copyText(this)">Copy</button>`;

    const body = document.createElement('div');
    body.innerHTML = marked.parse(rawBody);

    section.appendChild(header);
    section.appendChild(body);
    return section;
}

// --- UTILS ---
window.copyText = (btn) => {
    const text = btn.closest('.test-section').querySelector('table, pre')?.innerText || "";
    navigator.clipboard.writeText(text);
    btn.textContent = "Copied!";
    setTimeout(() => btn.textContent = "Copy", 2000);
};

function saveToHistory(query, result) {
    currentSession.history.unshift({ query, result, date: new Date().toISOString() });
    if (currentSession.history.length > 10) currentSession.history.pop();
    localStorage.setItem('blast_history', JSON.stringify(currentSession.history));
    renderHistory();
}

function renderHistory() {
    dom.historyList.innerHTML = currentSession.history.length ? "" : '<div class="empty-history">No conversations yet</div>';
    currentSession.history.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.textContent = item.query;
        div.onclick = () => {
            dom.messages.innerHTML = "";
            addMessage('user', item.query);
            addMessage('assistant', item.result);
        };
        dom.historyList.appendChild(div);
    });
}

function applyTheme(theme) {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('blast_theme', theme);
    dom.themeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
}

async function checkConnection() {
    try {
        const res = await fetch(`${CONFIG.OLLAMA_URL}/api/tags`);
        if (res.ok) {
            const data = await res.json();
            const exists = data.models?.some(m => m.name.includes(currentSession.settings.model));
            dom.connectionDot.className = `dot ${exists ? 'online' : 'offline'}`;
            dom.connectionText.textContent = exists ? `Connected: ${currentSession.settings.model}` : "Model Missing";
            dom.sendBtn.disabled = !exists;
        }
    } catch {
        dom.connectionDot.className = "dot offline";
        dom.connectionText.textContent = "Ollama Offline";
        dom.sendBtn.disabled = true;
    }
}

// --- EXPORT LOGIC ---
dom.exportJson.onclick = () => {
    const blob = new Blob([JSON.stringify(currentSession.history, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blast_test_cases.json';
    a.click();
};

dom.exportCsv.onclick = () => {
    if (!currentSession.history.length) return alert("No test cases to export!");

    let csv = "Section,ID,Description,Priority,Steps,Expected Result\n";
    const recentResult = currentSession.history[0]; // Export only most recent
    const tableData = parseMarkdownTables(recentResult.result);

    tableData.forEach(row => {
        const escaped = row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(",");
        csv += escaped + "\n";
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test_cases_${new Date().getTime()}.csv`;
    a.click();
};

function parseMarkdownTables(content) {
    const rows = [];
    let currentSection = "";

    // Split content into lines to parse tables
    const lines = content.split('\n');
    lines.forEach(line => {
        if (line.includes("POSITIVE_TEST_CASES")) currentSection = "Positive";
        if (line.includes("NEGATIVE_TEST_CASES")) currentSection = "Negative";

        if (line.includes('|') && !line.includes('---')) {
            const cells = line.split('|')
                .map(c => c.trim())
                .filter((c, i, arr) => i !== 0 && i !== arr.length - 1);

            // Skip header rows if they contain standard headers
            if (cells.length >= 3 && !cells[0].toLowerCase().includes("id")) {
                rows.push([currentSection, ...cells]);
            }
        }
    });
    return rows;
}

dom.exportPdf.onclick = () => {
    if (!currentSession.history.length) return alert("No test cases to export!");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const recentResult = currentSession.history[0]; // Export only most recent

    doc.setFontSize(20);
    doc.text("BLAST Gen Test Case Report", 14, 15);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

    let startY = 30;
    doc.setFontSize(14);
    doc.setTextColor(88, 166, 255);
    doc.text(`Query: ${recentResult.query.substring(0, 80)}...`, 14, startY);
    startY += 7;

    const tableData = parseMarkdownTables(recentResult.result);
    if (tableData.length > 0) {
        doc.autoTable({
            startY: startY,
            head: [['Type', 'ID', 'Description', 'Priority', 'Steps', 'Expected Result']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [88, 166, 255] },
            margin: { top: 10 },
            styles: { fontSize: 8, cellPadding: 2 }
        });
    } else {
        doc.setFontSize(10);
        doc.setTextColor(150, 150, 150);
        doc.text("Manual formatting detected - see raw output", 14, startY);
    }

    doc.save(`test_report_${new Date().getTime()}.pdf`);
};

// --- FILE HANDLERS ---
dom.uploadBtn.onclick = () => dom.fileInput.click();

dom.fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    attachedFile.name = file.name;
    dom.selectedFileName.textContent = file.name;
    dom.fileStatus.classList.remove('hidden');

    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            attachedFile.content = e.target.result;
            attachedFile.type = 'image';
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/pdf') {
        attachedFile.content = await extractTextFromPDF(file);
        attachedFile.type = 'text';
    } else if (file.name.endsWith('.docx')) {
        attachedFile.content = await extractTextFromDocx(file);
        attachedFile.type = 'text';
    } else {
        const reader = new FileReader();
        reader.onload = (e) => {
            attachedFile.content = e.target.result;
            attachedFile.type = 'text';
        };
        reader.readAsText(file);
    }

    dom.sendBtn.disabled = false;
};


// Setup click listener for the cross icon (using a more robust approach)
document.addEventListener('click', (e) => {
    if (e.target.id === 'remove-file-mini' || e.target.closest('#remove-file-mini')) {
        e.preventDefault();
        e.stopPropagation();
        clearAttachedFile();
    }
});

function clearAttachedFile() {
    attachedFile = { name: null, content: null, type: null };
    dom.fileStatus.classList.add('hidden');
    dom.fileInput.value = '';
    dom.selectedFileName.textContent = '';

    // Check if we should disable send button
    if (dom.connectionDot.classList.contains('online')) {
        dom.sendBtn.disabled = !dom.userInput.value.trim();
    }
}

async function extractTextFromPDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map(item => item.str).join(" ") + "\n";
    }
    return fullText;
}

async function extractTextFromDocx(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
}

// --- EVENT LISTENERS ---
dom.modelSelect.onchange = (e) => {
    currentSession.settings.model = e.target.value;
    localStorage.setItem('blast_model', e.target.value);
    checkConnection();
};

dom.tempSlider.oninput = (e) => {
    const val = e.target.value;
    currentSession.settings.temp = parseFloat(val);
    dom.tempVal.textContent = val;
    localStorage.setItem('blast_temp', val);
};

dom.templateSelect.onchange = (e) => {
    currentSession.settings.template = e.target.value;
};

dom.themeBtns.forEach(btn => {
    btn.onclick = () => applyTheme(btn.dataset.theme);
});

dom.clearBtn.onclick = () => {
    dom.messages.innerHTML = "";
    addMessage('assistant', "Chat is Cleared, please enter your test case Requirments");
};

dom.clearHistoryBtn.onclick = () => {
    dom.clearHistoryBtn.classList.add('danger-active');
    setTimeout(() => {
        if (confirm("Are you sure you want to clear all session history?")) {
            currentSession.history = [];
            localStorage.removeItem('blast_history');
            renderHistory();
        }
        dom.clearHistoryBtn.classList.remove('danger-active');
    }, 50);
};

dom.stopBtn.onclick = () => {
    if (abortController) {
        abortController.abort();
    }
};

dom.newChatBtn.onclick = () => dom.clearBtn.click();

dom.sendBtn.onclick = generateTestCases;
dom.userInput.oninput = () => {
    const hasInput = dom.userInput.value.trim().length > 0 || attachedFile.content !== null;
    // We only enable if it has input AND we're not currently generating (sendBtn is disabled during generation)
    // Actually, keep it simple for now as it was before
    if (dom.connectionDot.classList.contains('online')) {
        dom.sendBtn.disabled = !hasInput;
    }

    // Auto-resize textarea
    dom.userInput.style.height = 'auto';
    dom.userInput.style.height = dom.userInput.scrollHeight + 'px';
};

dom.userInput.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !dom.sendBtn.disabled) {
        e.preventDefault();
        generateTestCases();
    }
};

init();
