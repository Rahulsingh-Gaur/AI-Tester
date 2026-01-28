const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// Auto-expand textarea
userInput.addEventListener('input', function () {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    if (this.value === '') this.style.height = '50px';
});

// Handle Enter key
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Add user message
    addMessage(text, 'user');
    userInput.value = '';
    userInput.style.height = '50px';

    // Show loading state
    const loadingId = addLoadingMessage();

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prompt: text })
        });

        const data = await response.json();

        // Remove loading message
        document.getElementById(loadingId).remove();

        if (data.success) {
            addMessage(data.data.raw_output, 'ai');
        } else {
            addMessage(`Error: ${data.error || 'Unknown error occurred'}`, 'ai', true);
        }

    } catch (error) {
        document.getElementById(loadingId).remove();
        addMessage(`Connection Error: ${error.message}. Is the server running?`, 'ai', true);
    }
}

function addMessage(text, sender, isError = false) {
    const div = document.createElement('div');
    div.className = `message ${sender}`;

    // Basic markdown parsing for tables (simple replacement for newlines mostly)
    // For a real app, use a library like marked.js. Here we'll treat it as pre-formatted text if it looks like code/table.

    let formattedText = text;
    if (sender === 'ai') {
        // Convert Markdown tables to HTML roughly or nice plain text
        // For now, let's wrap strictly
        formattedText = `<pre style="white-space: pre-wrap; font-family: inherit;">${text}</pre>`;
    }

    if (isError) {
        div.style.color = '#ef4444';
    }

    div.innerHTML = `
        <div class="avatar">${sender === 'ai' ? 'AI' : 'You'}</div>
        <div class="content">${formattedText}</div>
    `;

    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addLoadingMessage() {
    const id = 'loading-' + Date.now();
    const div = document.createElement('div');
    div.id = id;
    div.className = 'message ai';
    div.innerHTML = `
        <div class="avatar">AI</div>
        <div class="content">
            <div class="typing-dots">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>
    `;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return id;
}
