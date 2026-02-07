// Test Plan Generator - Main JavaScript
// Configuration
const CONFIG = {
    OLLAMA_HOST: 'http://localhost:11434',
    DEFAULT_MODEL: 'llama3.2:3b',
    DEFAULT_TEMPERATURE: 0.7,
    DEFAULT_TEMPLATE: 'comprehensive',
    DEFAULT_SCOPE: 'all'
};

// State Management
const state = {
    model: CONFIG.DEFAULT_MODEL,
    temperature: CONFIG.DEFAULT_TEMPERATURE,
    template: CONFIG.DEFAULT_TEMPLATE,
    scope: CONFIG.DEFAULT_SCOPE,
    blastMode: false,
    isGenerating: false,
    currentTestPlan: null,
    history: []
};

// DOM Elements
const elements = {
    userInput: document.getElementById('user-input'),
    sendBtn: document.getElementById('send-btn'),
    stopBtn: document.getElementById('stop-btn'),
    clearBtn: document.getElementById('clear-btn'),
    messages: document.getElementById('messages'),
    connectionDot: document.getElementById('connection-dot'),
    connectionText: document.getElementById('connection-text'),
    modelSelect: document.getElementById('model-select'),
    tempSlider: document.getElementById('temp-slider'),
    tempVal: document.getElementById('temp-val'),
    templateSelect: document.getElementById('template-select'),
    scopeSelect: document.getElementById('scope-select'),
    protocolToggle: document.getElementById('protocol-toggle'),
    progressContainer: document.getElementById('progress-container'),
    progressBar: document.getElementById('progress-bar'),
    statusText: document.getElementById('status-text'),
    progressPercent: document.getElementById('progress-percent'),
    historyList: document.getElementById('history-list'),
    newPlanBtn: document.getElementById('new-plan-btn'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    exportMd: document.getElementById('export-md'),
    exportJson: document.getElementById('export-json'),
    exportJson: document.getElementById('export-json'),
    exportPdf: document.getElementById('export-pdf'),
    uploadBtn: document.getElementById('upload-btn'),
    fileUpload: document.getElementById('file-upload')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    checkOllamaConnection();
    loadHistory();
    initializeThemes();
});

// Event Listeners
function initializeEventListeners() {
    // Input handling
    elements.userInput.addEventListener('input', handleInputChange);
    elements.userInput.addEventListener('keydown', handleKeyDown);

    // Button clicks
    elements.sendBtn.addEventListener('click', handleGenerate);
    elements.stopBtn.addEventListener('click', handleStop);
    elements.clearBtn.addEventListener('click', handleClear);
    elements.newPlanBtn.addEventListener('click', handleNewPlan);
    elements.clearHistoryBtn.addEventListener('click', handleClearHistory);

    // Settings
    elements.modelSelect.addEventListener('change', (e) => state.model = e.target.value);
    elements.tempSlider.addEventListener('input', (e) => {
        state.temperature = parseFloat(e.target.value);
        elements.tempVal.textContent = e.target.value;
    });
    elements.templateSelect.addEventListener('change', (e) => state.template = e.target.value);
    elements.scopeSelect.addEventListener('change', (e) => state.scope = e.target.value);
    elements.protocolToggle.addEventListener('change', (e) => state.blastMode = e.target.checked);

    // Export buttons
    elements.exportMd.addEventListener('click', () => exportTestPlan('md'));
    elements.exportJson.addEventListener('click', () => exportTestPlan('json'));
    elements.exportPdf.addEventListener('click', () => exportTestPlan('pdf'));

    // File Upload
    elements.uploadBtn.addEventListener('click', () => elements.fileUpload.click());
    elements.fileUpload.addEventListener('change', handleFileUpload);
}

// Input Handling
function handleInputChange() {
    const hasText = elements.userInput.value.trim().length > 0;
    elements.sendBtn.disabled = !hasText || state.isGenerating;

    // Auto-resize textarea
    elements.userInput.style.height = 'auto';
    elements.userInput.style.height = elements.userInput.scrollHeight + 'px';
}

function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!elements.sendBtn.disabled) {
            handleGenerate();
        }
    }
}

// File Upload Handling
async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const originalText = elements.uploadBtn.innerHTML;
    elements.uploadBtn.innerHTML = '<div class="spinner"></div>';
    elements.uploadBtn.disabled = true;

    try {
        let text = '';
        const fileType = file.name.split('.').pop().toLowerCase();

        if (fileType === 'pdf') {
            text = await readPdfFile(file);
        } else if (fileType === 'docx') {
            text = await readDocxFile(file);
        } else {
            // Text based files
            text = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = (e) => reject(e);
                reader.readAsText(file);
            });
        }

        if (text) {
            const currentContent = elements.userInput.value;
            const separator = currentContent ? '\n\n' : '';
            elements.userInput.value = `${currentContent}${separator}--- Content from ${file.name} ---\n${text}\n--- End of file content ---`;
            handleInputChange();
            addMessage('assistant', `✅ File parsed successfully: **${file.name}**`);
        }
    } catch (error) {
        console.error('File read error:', error);
        addMessage('assistant', `❌ Error reading file: ${error.message}`);
    } finally {
        elements.uploadBtn.innerHTML = originalText;
        elements.uploadBtn.disabled = false;
        elements.fileUpload.value = ''; // Reset input
    }
}

async function readPdfFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map(item => item.str);
        text += strings.join(' ') + '\n';
    }
    return text;
}

async function readDocxFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
    return result.value;
}

// Ollama Connection Check
async function checkOllamaConnection() {
    try {
        const response = await fetch(`${CONFIG.OLLAMA_HOST}/api/tags`);
        if (response.ok) {
            elements.connectionDot.classList.remove('offline');
            elements.connectionDot.classList.add('online');
            elements.connectionText.textContent = 'Ollama Online';
            return true;
        }
    } catch (error) {
        elements.connectionDot.classList.remove('online');
        elements.connectionDot.classList.add('offline');
        elements.connectionText.textContent = 'Ollama Offline';
        return false;
    }
}

// Message Display
function addMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? '👤' : '📋';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'content';

    if (role === 'assistant') {
        contentDiv.innerHTML = marked.parse(content);
    } else {
        contentDiv.textContent = content;
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    elements.messages.appendChild(messageDiv);

    // Scroll to bottom
    elements.messages.scrollTop = elements.messages.scrollHeight;

    return contentDiv;
}

// Generate Test Plan
async function handleGenerate() {
    const userInput = elements.userInput.value.trim();
    if (!userInput || state.isGenerating) return;

    // Check connection
    const isConnected = await checkOllamaConnection();
    if (!isConnected) {
        alert('Ollama is not running. Please start Ollama and try again.');
        return;
    }

    // Add user message
    addMessage('user', userInput);

    // Clear input
    elements.userInput.value = '';
    handleInputChange();

    // Update UI
    state.isGenerating = true;
    elements.sendBtn.disabled = true;
    elements.stopBtn.classList.remove('hidden');
    elements.progressContainer.classList.remove('hidden');

    // Generate test plan
    try {
        await generateTestPlan(userInput);
    } catch (error) {
        console.error('Generation error:', error);
        addMessage('assistant', `❌ Error generating test plan: ${error.message}`);
    } finally {
        state.isGenerating = false;
        elements.sendBtn.disabled = false;
        elements.stopBtn.classList.add('hidden');
        elements.progressContainer.classList.add('hidden');
    }
}

// Generate Test Plan with Ollama
async function generateTestPlan(userInput) {
    updateProgress(10, 'Building prompt...');

    // Build prompt based on template and mode
    const prompt = buildPrompt(userInput);

    updateProgress(20, 'Sending to Ollama...');

    // Call Ollama API
    const response = await fetch(`${CONFIG.OLLAMA_HOST}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: state.model,
            prompt: prompt,
            stream: false,
            options: {
                temperature: state.temperature,
                num_predict: 4096
            }
        })
    });

    if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
    }

    updateProgress(60, 'Generating test plan...');

    const data = await response.json();
    const testPlan = data.response;

    updateProgress(90, 'Formatting output...');

    // Store in state
    state.currentTestPlan = {
        input: userInput,
        output: testPlan,
        timestamp: new Date().toISOString(),
        template: state.template,
        scope: state.scope
    };

    // Add to history
    addToHistory(state.currentTestPlan);

    updateProgress(100, 'Complete!');

    // Display test plan
    addMessage('assistant', testPlan);
}

// Build Prompt
function buildPrompt(userInput) {
    const templates = {
        comprehensive: getComprehensiveTemplate(userInput),
        agile: getAgileTemplate(userInput),
        security: getSecurityTemplate(userInput),
        performance: getPerformanceTemplate(userInput)
    };

    let prompt = templates[state.template] || templates.comprehensive;

    // Add BLAST mode instructions if enabled
    if (state.blastMode) {
        prompt = addBlastInstructions(prompt);
    }

    return prompt;
}

// Template: Comprehensive (IEEE 829)
function getComprehensiveTemplate(userInput) {
    return `You are a professional QA engineer creating an IEEE 829-compliant test plan.

Feature/Requirement:
${userInput}

Testing Scope: ${state.scope === 'all' ? 'All testing levels' : state.scope + ' testing'}

Generate a comprehensive test plan with the following structure:

# Test Plan: [Feature Name]

## 1. Overview
Brief description of what will be tested

## 2. Scope
### In Scope
- List items to be tested

### Out of Scope
- List items NOT to be tested

## 3. Test Objectives
- Specific, measurable testing goals

## 4. Test Strategy
### Test Levels
- Unit Testing
- Integration Testing
- System Testing
- Acceptance Testing

### Test Types
- Functional Testing
- Non-Functional Testing (Performance, Security, Usability)
- Regression Testing

### Approach
Describe the overall testing approach

## 5. Test Items
- List of features/components to test

## 6. Features to be Tested
For each major feature:
- **Feature Name** (Priority: High/Medium/Low)
  - Test Scenario 1
  - Test Scenario 2
  - Test Scenario 3

## 7. Test Schedule
| Phase | Duration | Activities |
|-------|----------|------------|
| Test Planning | X days | Define strategy, create test cases |
| Test Execution | X days | Run tests, log defects |
| Test Closure | X days | Final reports, retrospective |

## 8. Resources
### Roles
- Test Manager
- QA Engineers
- Automation Engineers

### Tools
- Test management tools
- Automation frameworks
- Performance testing tools

### Environments
- Development
- QA/Staging
- Production

## 9. Risk Assessment
| Risk | Impact | Mitigation |
|------|--------|------------|
| [Risk 1] | High/Medium/Low | [Strategy] |

## 10. Deliverables
- Test plan document
- Test cases
- Test execution reports
- Defect reports

## 11. Exit Criteria
- All critical test cases passed
- No high-priority defects open
- Code coverage > X%
- Performance benchmarks met

Generate a detailed, professional test plan following this structure. Be specific and actionable.`;
}

// Template: Agile
function getAgileTemplate(userInput) {
    return `You are a QA engineer in an Agile team creating a sprint test plan.

User Story/Feature:
${userInput}

Testing Scope: ${state.scope === 'all' ? 'All testing levels' : state.scope + ' testing'}

Generate an Agile test plan with:

# Sprint Test Plan: [Feature Name]

## User Story
[Restate the user story]

## Acceptance Criteria
- Criterion 1
- Criterion 2
- Criterion 3

## Test Approach
Brief description of testing strategy

## Test Scenarios
### Scenario 1: [Name]
- **Given:** [Precondition]
- **When:** [Action]
- **Then:** [Expected Result]

### Scenario 2: [Name]
- **Given:** [Precondition]
- **When:** [Action]
- **Then:** [Expected Result]

## Automation Candidates
- List scenarios suitable for automation

## Testing Tasks
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## Definition of Done
- All acceptance criteria met
- All tests passed
- Code reviewed
- No critical bugs

## Risks
- Risk 1: [Mitigation]
- Risk 2: [Mitigation]

Generate a concise, sprint-focused test plan.`;
}

// Template: Security
function getSecurityTemplate(userInput) {
    return `You are a security testing specialist creating a security test plan.

Feature/System:
${userInput}

Generate a security-focused test plan covering:

# Security Test Plan: [Feature Name]

## 1. Security Objectives
- Identify vulnerabilities
- Verify security controls
- Ensure compliance

## 2. Scope
### In Scope
- Authentication & Authorization
- Data Protection
- Input Validation
- Session Management
- API Security

### Out of Scope
- [Items not covered]

## 3. Security Test Types
### Authentication Testing
- Test scenarios for login, logout, password policies

### Authorization Testing
- Role-based access control
- Privilege escalation

### Input Validation
- SQL Injection
- XSS (Cross-Site Scripting)
- Command Injection

### Data Protection
- Encryption at rest
- Encryption in transit
- Sensitive data exposure

### Session Management
- Session timeout
- Session fixation
- CSRF protection

## 4. Test Scenarios
[Detailed security test scenarios]

## 5. Tools
- OWASP ZAP
- Burp Suite
- Security scanners

## 6. Risk Assessment
[Security risks and mitigations]

## 7. Compliance Requirements
- OWASP Top 10
- GDPR/Privacy requirements
- Industry standards

Generate a thorough security test plan.`;
}

// Template: Performance
function getPerformanceTemplate(userInput) {
    return `You are a performance testing engineer creating a performance test plan.

System/Feature:
${userInput}

Generate a performance test plan covering:

# Performance Test Plan: [Feature Name]

## 1. Performance Objectives
- Response time targets
- Throughput requirements
- Scalability goals

## 2. Scope
### In Scope
- Load Testing
- Stress Testing
- Endurance Testing
- Spike Testing

## 3. Performance Metrics
- Response Time (avg, p95, p99)
- Throughput (requests/sec)
- Error Rate
- Resource Utilization (CPU, Memory, Disk, Network)

## 4. Test Scenarios
### Load Test
- **Users:** [Number]
- **Duration:** [Time]
- **Expected:** [Metrics]

### Stress Test
- **Users:** [Number]
- **Duration:** [Time]
- **Expected:** [Breaking point]

### Endurance Test
- **Users:** [Number]
- **Duration:** [Hours]
- **Expected:** [Stability metrics]

## 5. Test Environment
- Hardware specifications
- Network configuration
- Database setup

## 6. Tools
- JMeter / Gatling / K6
- Monitoring tools
- APM tools

## 7. Success Criteria
- Response time < X ms
- Throughput > Y req/sec
- Error rate < Z%
- No memory leaks

## 8. Risks
[Performance risks and mitigations]

Generate a detailed performance test plan.`;
}

// Add BLAST Instructions
function addBlastInstructions(prompt) {
    return `${prompt}

IMPORTANT: Follow the BLAST Protocol structure:
- **B (Blueprint):** Define the vision and objectives clearly
- **L (Link):** Identify dependencies and integrations
- **A (Architect):** Structure the test approach systematically
- **S (Stylize):** Present in a professional, polished format
- **T (Trigger):** Define clear execution triggers and schedules

Apply BLAST principles to create a deterministic, comprehensive test plan.`;
}

// Progress Updates
function updateProgress(percent, status) {
    elements.progressBar.style.width = `${percent}%`;
    elements.progressPercent.textContent = `${percent}%`;
    elements.statusText.textContent = status;
}

// History Management
function addToHistory(testPlan) {
    state.history.unshift(testPlan);
    if (state.history.length > 10) {
        state.history = state.history.slice(0, 10);
    }
    saveHistory();
    renderHistory();
}

function saveHistory() {
    localStorage.setItem('testPlanHistory', JSON.stringify(state.history));
}

function loadHistory() {
    const saved = localStorage.getItem('testPlanHistory');
    if (saved) {
        state.history = JSON.parse(saved);
        renderHistory();
    }
}

function renderHistory() {
    if (state.history.length === 0) {
        elements.historyList.innerHTML = '<div class="empty-history">No test plans yet</div>';
        return;
    }

    elements.historyList.innerHTML = state.history.map((item, index) => {
        const preview = item.input.substring(0, 40) + (item.input.length > 40 ? '...' : '');
        return `<div class="history-item" data-index="${index}">${preview}</div>`;
    }).join('');

    // Add click handlers
    document.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            loadHistoryItem(index);
        });
    });
}

function loadHistoryItem(index) {
    const item = state.history[index];
    if (item) {
        addMessage('user', item.input);
        addMessage('assistant', item.output);
        state.currentTestPlan = item;
    }
}

// Clear Functions
function handleClear() {
    elements.messages.innerHTML = '';
    addMessage('assistant', '<strong>Welcome to AI Test Plan Generator!</strong><br><br>I\'ll help you create comprehensive, IEEE 829-compliant test plans using local AI.<br><br><strong>How to use:</strong><br>• Describe your feature or requirement<br>• Select testing scope and template<br>• Generate a professional test plan instantly<br><br>Let\'s create your first test plan!');
}

function handleNewPlan() {
    handleClear();
    elements.userInput.value = '';
    handleInputChange();
}

function handleClearHistory() {
    if (confirm('Clear all test plan history?')) {
        state.history = [];
        saveHistory();
        renderHistory();
    }
}

function handleStop() {
    state.isGenerating = false;
    elements.stopBtn.classList.add('hidden');
    elements.progressContainer.classList.add('hidden');
    addMessage('assistant', '⚠️ Generation stopped by user.');
}

// Export Functions
function exportTestPlan(format) {
    if (!state.currentTestPlan) {
        alert('No test plan to export. Generate one first!');
        return;
    }

    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `test-plan-${timestamp}`;

    switch (format) {
        case 'md':
            exportMarkdown(filename);
            break;
        case 'json':
            exportJSON(filename);
            break;
        case 'pdf':
            exportPDF(filename);
            break;
    }
}

function exportMarkdown(filename) {
    const content = state.currentTestPlan.output;
    const blob = new Blob([content], { type: 'text/markdown' });
    downloadFile(blob, `${filename}.md`);
}

function exportJSON(filename) {
    const content = JSON.stringify(state.currentTestPlan, null, 2);
    const blob = new Blob([content], { type: 'application/json' });
    downloadFile(blob, `${filename}.json`);
}

function exportPDF(filename) {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        // Page settings
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const maxWidth = pageWidth - (margin * 2);
        let yPosition = margin;

        // Colors
        const primaryColor = [88, 166, 255]; // Accent blue
        const textColor = [50, 50, 50];
        const headerColor = [30, 30, 30];
        const tableHeaderBg = [240, 245, 250];

        // Helper function to add new page if needed
        function checkPageBreak(requiredSpace = 20) {
            if (yPosition + requiredSpace > pageHeight - margin) {
                doc.addPage();
                yPosition = margin;
                return true;
            }
            return false;
        }

        // Helper function to add footer
        function addFooter(pageNum) {
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(
                `Test Plan Generator 3.0 | Page ${pageNum}`,
                pageWidth / 2,
                pageHeight - 10,
                { align: 'center' }
            );
        }

        // Parse markdown content
        const content = state.currentTestPlan.output;
        const lines = content.split('\n');
        let pageNum = 1;
        let inTable = false;
        let tableData = [];
        let tableHeaders = [];

        // Add header
        doc.setFillColor(...primaryColor);
        doc.rect(0, 0, pageWidth, 40, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text('Test Plan Document', margin, 25);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, 33);
        doc.text(`Template: ${state.template}`, pageWidth - margin, 33, { align: 'right' });

        yPosition = 50;

        // Process content
        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();

            // Skip empty lines
            if (!line) {
                yPosition += 3;
                continue;
            }

            checkPageBreak();

            // Handle headers
            if (line.startsWith('# ')) {
                checkPageBreak(15);
                doc.setFontSize(20);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...headerColor);
                const text = line.replace(/^#\s+/, '');
                doc.text(text, margin, yPosition);
                yPosition += 12;

                // Add underline
                doc.setDrawColor(...primaryColor);
                doc.setLineWidth(0.5);
                doc.line(margin, yPosition - 2, pageWidth - margin, yPosition - 2);
                yPosition += 5;

            } else if (line.startsWith('## ')) {
                checkPageBreak(12);
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...primaryColor);
                const text = line.replace(/^##\s+/, '');
                doc.text(text, margin, yPosition);
                yPosition += 10;

            } else if (line.startsWith('### ')) {
                checkPageBreak(10);
                doc.setFontSize(13);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...headerColor);
                const text = line.replace(/^###\s+/, '');
                doc.text(text, margin, yPosition);
                yPosition += 8;

            } else if (line.startsWith('#### ')) {
                checkPageBreak(8);
                doc.setFontSize(11);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...textColor);
                const text = line.replace(/^####\s+/, '');
                doc.text(text, margin, yPosition);
                yPosition += 7;

            } else if (line.startsWith('|') && line.endsWith('|')) {
                // Handle tables
                const cells = line.split('|').filter(cell => cell.trim()).map(cell => cell.trim());

                // Check if it's a separator line
                if (cells.every(cell => /^[-:]+$/.test(cell))) {
                    inTable = true;
                    continue;
                }

                if (!inTable) {
                    // This is the header row
                    tableHeaders = cells;
                } else {
                    // This is a data row
                    tableData.push(cells);
                }

                // Check if next line is not a table row
                if (i + 1 >= lines.length || !lines[i + 1].trim().startsWith('|')) {
                    // Render the table
                    if (tableHeaders.length > 0 && tableData.length > 0) {
                        checkPageBreak(tableData.length * 10 + 20);

                        const tableWidth = maxWidth;
                        const colWidth = tableWidth / tableHeaders.length;
                        const rowHeight = 8;

                        // Draw header
                        doc.setFillColor(...tableHeaderBg);
                        doc.rect(margin, yPosition, tableWidth, rowHeight, 'F');
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(10);
                        doc.setTextColor(...headerColor);

                        tableHeaders.forEach((header, idx) => {
                            doc.text(
                                header,
                                margin + (idx * colWidth) + 2,
                                yPosition + 5
                            );
                        });

                        yPosition += rowHeight;

                        // Draw data rows
                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(9);
                        doc.setTextColor(...textColor);

                        tableData.forEach((row, rowIdx) => {
                            checkPageBreak(rowHeight + 5);

                            // Alternate row colors
                            if (rowIdx % 2 === 0) {
                                doc.setFillColor(250, 250, 250);
                                doc.rect(margin, yPosition, tableWidth, rowHeight, 'F');
                            }

                            row.forEach((cell, colIdx) => {
                                const cellText = doc.splitTextToSize(cell, colWidth - 4);
                                doc.text(
                                    cellText,
                                    margin + (colIdx * colWidth) + 2,
                                    yPosition + 5
                                );
                            });

                            yPosition += rowHeight;
                        });

                        // Draw table border
                        doc.setDrawColor(200, 200, 200);
                        doc.setLineWidth(0.1);
                        doc.rect(margin, yPosition - (tableData.length * rowHeight) - rowHeight, tableWidth, (tableData.length + 1) * rowHeight);

                        yPosition += 5;
                    }

                    // Reset table state
                    inTable = false;
                    tableData = [];
                    tableHeaders = [];
                }

            } else if (line.startsWith('- ') || line.startsWith('* ')) {
                // Handle bullet points
                checkPageBreak(8);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...textColor);

                const text = line.replace(/^[-*]\s+/, '');
                const bulletText = doc.splitTextToSize(text, maxWidth - 10);

                // Draw bullet
                doc.circle(margin + 2, yPosition - 1, 0.8, 'F');

                // Draw text
                doc.text(bulletText, margin + 6, yPosition);
                yPosition += bulletText.length * 5 + 2;

            } else if (line.match(/^\d+\.\s/)) {
                // Handle numbered lists
                checkPageBreak(8);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...textColor);

                const match = line.match(/^(\d+)\.\s(.+)/);
                if (match) {
                    const number = match[1];
                    const text = match[2];
                    const numberedText = doc.splitTextToSize(text, maxWidth - 10);

                    doc.text(`${number}.`, margin, yPosition);
                    doc.text(numberedText, margin + 8, yPosition);
                    yPosition += numberedText.length * 5 + 2;
                }

            } else if (line.startsWith('**') && line.endsWith('**')) {
                // Handle bold text
                checkPageBreak(8);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...textColor);
                const text = line.replace(/\*\*/g, '');
                const wrappedText = doc.splitTextToSize(text, maxWidth);
                doc.text(wrappedText, margin, yPosition);
                yPosition += wrappedText.length * 5 + 2;

            } else if (line.startsWith('```')) {
                // Skip code blocks for now (or handle them)
                continue;

            } else {
                // Regular paragraph
                checkPageBreak(8);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(...textColor);

                // Remove markdown formatting
                let cleanText = line
                    .replace(/\*\*(.+?)\*\*/g, '$1')  // Bold
                    .replace(/\*(.+?)\*/g, '$1')      // Italic
                    .replace(/`(.+?)`/g, '$1');       // Code

                const wrappedText = doc.splitTextToSize(cleanText, maxWidth);
                doc.text(wrappedText, margin, yPosition);
                yPosition += wrappedText.length * 5 + 2;
            }
        }

        // Add footer to all pages
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
            doc.setPage(i);
            addFooter(i);
        }

        // Save the PDF
        doc.save(`${filename}.pdf`);

        // Show success message
        console.log('PDF exported successfully!');

    } catch (error) {
        console.error('PDF export error:', error);
        alert(`Error exporting PDF: ${error.message}`);
    }
}

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Theme Management
function initializeThemes() {
    const themeButtons = document.querySelectorAll('.theme-btn');
    const savedTheme = localStorage.getItem('theme') || 'default';

    document.body.className = `theme-${savedTheme}`;
    themeButtons.forEach(btn => {
        if (btn.dataset.theme === savedTheme) {
            btn.classList.add('active');
        }

        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            document.body.className = `theme-${theme}`;
            localStorage.setItem('theme', theme);

            themeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

// Check connection periodically
setInterval(checkOllamaConnection, 30000);
