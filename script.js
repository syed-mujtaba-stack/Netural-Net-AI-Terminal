class AgenticChatbot {
    constructor() {
        this.apiKey = localStorage.getItem('openrouter_api_key') || '';
        this.selectedModel = localStorage.getItem('selected_model') || 'anthropic/claude-3.5-sonnet';
        this.temperature = parseFloat(localStorage.getItem('temperature')) || 0.7;
        this.chatHistory = JSON.parse(localStorage.getItem('chat_history')) || [];
        this.isTyping = false;
        this.isDarkTheme = localStorage.getItem('dark_theme') === 'true';
        this.voiceOutput = localStorage.getItem('voice_output') === 'true';
        this.markdownEnabled = localStorage.getItem('markdown_enabled') !== 'false';
        this.typingSimulation = localStorage.getItem('typing_simulation') !== 'false';
        this.isRecording = false;
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.commandHistory = JSON.parse(localStorage.getItem('command_history')) || [];
        this.dashboardVisible = false;
        this.systemStats = {
            cpu: 45,
            ram: 67,
            net: 23
        };
        
        this.initializeElements();
        this.bindEvents();
        this.loadChatHistory();
        this.checkApiKey();
    }

    initializeElements() {
        // Chat elements
        this.chatMessages = document.getElementById('chatMessages');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.typingIndicator = document.getElementById('typingIndicator');
        this.charCount = document.querySelector('.char-count');
        
        // Header elements
        this.clearChatBtn = document.getElementById('clearChat');
        this.settingsBtn = document.getElementById('settingsBtn');
        
        // Modal elements
        this.settingsModal = document.getElementById('settingsModal');
        this.closeSettingsBtn = document.getElementById('closeSettings');
        this.saveSettingsBtn = document.getElementById('saveSettings');
        this.apiKeyInput = document.getElementById('apiKey');
        this.modelSelect = document.getElementById('modelSelect');
        this.temperatureSlider = document.getElementById('temperature');
        
        // Toast elements
        this.errorToast = document.getElementById('errorToast');
        this.errorMessage = document.getElementById('errorMessage');
        
        // New feature elements
        this.searchBtn = document.getElementById('searchBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.voiceBtn = document.getElementById('voiceBtn');
        this.themeBtn = document.getElementById('themeBtn');
        this.searchContainer = document.getElementById('searchContainer');
        this.searchInput = document.getElementById('searchInput');
        this.searchCloseBtn = document.getElementById('searchCloseBtn');
        this.searchResults = document.getElementById('searchResults');
        this.quickPrompts = document.getElementById('quickPrompts');
        this.attachBtn = document.getElementById('attachBtn');
        this.voiceInputBtn = document.getElementById('voiceInputBtn');
        this.formatBtn = document.getElementById('formatBtn');
        
        // New modals
        this.formatModal = document.getElementById('formatModal');
        this.closeFormatBtn = document.getElementById('closeFormat');
        this.exportModal = document.getElementById('exportModal');
        this.closeExportBtn = document.getElementById('closeExport');
        this.voiceStatus = document.getElementById('voiceStatus');
        
        // New settings
        this.voiceOutputCheck = document.getElementById('voiceOutput');
        this.markdownEnabledCheck = document.getElementById('markdownEnabled');
        this.typingSimulationCheck = document.getElementById('typingSimulation');
        
        // Advanced feature elements
        this.dashboardBtn = document.getElementById('dashboardBtn');
        this.systemDashboard = document.getElementById('systemDashboard');
        this.terminalOutput = document.getElementById('terminalOutput');
        
        // New modals
        this.codeModal = document.getElementById('codeModal');
        this.encryptModal = document.getElementById('encryptModal');
        this.asciiModal = document.getElementById('asciiModal');
    }

    bindEvents() {
        // Message input events
        this.messageInput.addEventListener('input', () => this.handleInputChange());
        this.messageInput.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // Header button events
        this.clearChatBtn.addEventListener('click', () => this.clearChat());
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.searchBtn.addEventListener('click', () => this.toggleSearch());
        this.exportBtn.addEventListener('click', () => this.openExportModal());
        this.voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
        this.dashboardBtn.addEventListener('click', () => this.toggleDashboard());
        this.themeBtn.addEventListener('click', () => this.toggleTheme());
        
        // Modal events
        this.closeSettingsBtn.addEventListener('click', () => this.closeSettings());
        this.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) this.closeSettings();
        });
        
        // New modal events
        this.closeFormatBtn.addEventListener('click', () => this.closeFormatModal());
        this.closeExportBtn.addEventListener('click', () => this.closeExportModal());
        this.formatModal.addEventListener('click', (e) => {
            if (e.target === this.formatModal) this.closeFormatModal();
        });
        this.exportModal.addEventListener('click', (e) => {
            if (e.target === this.exportModal) this.closeExportModal();
        });
        
        // Search events
        this.searchInput.addEventListener('input', () => this.performSearch());
        this.searchCloseBtn.addEventListener('click', () => this.toggleSearch());
        
        // Input enhancement events
        this.formatBtn.addEventListener('click', () => this.openFormatModal());
        this.voiceInputBtn.addEventListener('click', () => this.toggleVoiceInput());
        this.attachBtn.addEventListener('click', () => this.openImportDialog());
        
        // Quick prompts
        this.quickPrompts.addEventListener('click', (e) => {
            if (e.target.classList.contains('prompt-btn')) {
                if (e.target.dataset.prompt) {
                    this.insertPrompt(e.target.dataset.prompt);
                } else if (e.target.dataset.command) {
                    this.executeCommand(e.target.dataset.command);
                }
            }
        });
        
        // Export buttons
        document.getElementById('exportJSON').addEventListener('click', () => this.exportChat('json'));
        document.getElementById('exportTXT').addEventListener('click', () => this.exportChat('txt'));
        document.getElementById('exportMD').addEventListener('click', () => this.exportChat('md'));
        document.getElementById('importBtn').addEventListener('click', () => this.openImportDialog());
        document.getElementById('hiddenFileInput').addEventListener('change', (e) => this.importChat(e));
        
        // Settings form events
        this.temperatureSlider.addEventListener('input', (e) => {
            const value = e.target.value;
            e.target.style.setProperty('--value', `${(value - e.target.min) / (e.target.max - e.target.min) * 100}%`);
        });
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => this.autoResizeTextarea());
        
        // Initialize features
        this.initializeVoiceRecognition();
        this.applyTheme();
        this.updateSettingsUI();
        this.initializeAdvancedFeatures();
        this.startSystemMonitoring();
    }

    handleInputChange() {
        const text = this.messageInput.value;
        const charCount = text.length;
        
        // Update character count
        this.charCount.textContent = `${charCount}/2000`;
        
        // Enable/disable send button
        this.sendButton.disabled = !text.trim() || this.isTyping;
        
        // Update character count color
        if (charCount > 1800) {
            this.charCount.style.color = '#ef4444';
        } else if (charCount > 1500) {
            this.charCount.style.color = '#f59e0b';
        } else {
            this.charCount.style.color = '#64748b';
        }
    }

    handleKeyDown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!this.sendButton.disabled) {
                this.sendMessage();
            }
        }
    }

    autoResizeTextarea() {
        this.messageInput.style.height = 'auto';
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 120) + 'px';
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isTyping) return;

        // Check if it's a terminal command
        if (message.startsWith('/')) {
            this.executeCommand(message);
            this.messageInput.value = '';
            this.messageInput.style.height = 'auto';
            this.handleInputChange();
            return;
        }

        if (!this.apiKey) {
            this.showError('Please set your OpenRouter API key in settings first.');
            this.openSettings();
            return;
        }

        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Clear input and reset height
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        this.handleInputChange();
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Get AI response
            const response = await this.getAIResponse(message);
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
        } catch (error) {
            this.hideTypingIndicator();
            this.showError(`Failed to get AI response: ${error.message}`);
            console.error('AI Response Error:', error);
        }
    }

    async getAIResponse(userMessage) {
        // Prepare conversation history for context
        const messages = [
            {
                role: "system",
                content: "You are a helpful, knowledgeable, and friendly AI assistant. Provide clear, accurate, and engaging responses. Be conversational but professional. If you're unsure about something, say so honestly."
            }
        ];

        // Add recent chat history for context (last 10 messages)
        const recentHistory = this.chatHistory.slice(-10);
        recentHistory.forEach(msg => {
            messages.push({
                role: msg.type === 'user' ? 'user' : 'assistant',
                content: msg.text
            });
        });

        // Add current user message
        messages.push({
            role: 'user',
            content: userMessage
        });

        const requestBody = {
            model: this.selectedModel,
            messages: messages,
            temperature: this.temperature,
            max_tokens: 1000,
            stream: false
        };

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Agentic AI Chatbot'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            throw new Error('Invalid response format from API');
        }

        return data.choices[0].message.content;
    }

    addMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        
        // Apply markdown formatting if enabled
        if (this.markdownEnabled && typeof marked !== 'undefined' && typeof DOMPurify !== 'undefined') {
            const htmlContent = marked.parse(text);
            const sanitizedContent = DOMPurify.sanitize(htmlContent);
            textDiv.innerHTML = sanitizedContent;
        } else {
            textDiv.textContent = text;
        }
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.formatTime(new Date());
        
        // Add message actions
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'message-actions';
        actionsDiv.innerHTML = `
            <button class="message-action-btn" onclick="window.chatbot.copyMessage(this)" title="Copy">
                <i class="fas fa-copy"></i>
            </button>
            <button class="message-action-btn" onclick="window.chatbot.speakMessage(this)" title="Speak">
                <i class="fas fa-volume-up"></i>
            </button>
        `;
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        contentDiv.appendChild(actionsDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        // Remove welcome message if it exists and this is the first user message
        if (type === 'user' && this.chatHistory.length === 0) {
            const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
            if (welcomeMessage) {
                welcomeMessage.remove();
            }
        }
        
        // Add with typing simulation for bot messages
        if (type === 'bot' && this.typingSimulation) {
            this.addMessageWithTyping(messageDiv, text);
        } else {
            this.chatMessages.appendChild(messageDiv);
            this.scrollToBottom();
        }
        
        // Speak the message if voice output is enabled and it's a bot message
        if (type === 'bot' && this.voiceOutput) {
            this.speakText(text);
        }
        
        // Save to history
        this.chatHistory.push({
            text: text,
            type: type,
            timestamp: new Date().toISOString()
        });
        this.saveChatHistory();
    }

    showTypingIndicator() {
        this.isTyping = true;
        this.typingIndicator.style.display = 'flex';
        this.sendButton.disabled = true;
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        this.typingIndicator.style.display = 'none';
        this.handleInputChange(); // Re-enable send button if input has text
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    formatTime(date) {
        return date.toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    clearChat() {
        if (confirm('Are you sure you want to clear the chat history?')) {
            this.chatHistory = [];
            this.saveChatHistory();
            
            // Clear messages except keep one welcome message
            this.chatMessages.innerHTML = `
                <div class="message bot-message welcome-message">
                    <div class="message-avatar">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="message-content">
                        <div class="message-text">
                            Hello! I'm your Agentic AI Assistant. I can help you with various tasks, answer questions, and engage in meaningful conversations. How can I assist you today?
                        </div>
                        <div class="message-time">Just now</div>
                    </div>
                </div>
            `;
        }
    }

    openSettings() {
        // Populate current settings
        this.apiKeyInput.value = this.apiKey;
        this.modelSelect.value = this.selectedModel;
        this.temperatureSlider.value = this.temperature;
        
        // Update slider visual
        const slider = this.temperatureSlider;
        slider.style.setProperty('--value', `${(this.temperature - slider.min) / (slider.max - slider.min) * 100}%`);
        
        this.settingsModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeSettings() {
        this.settingsModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    saveSettings() {
        const newApiKey = this.apiKeyInput.value.trim();
        const newModel = this.modelSelect.value;
        const newTemperature = parseFloat(this.temperatureSlider.value);

        // Validate API key format (basic check)
        if (newApiKey && !newApiKey.startsWith('sk-or-')) {
            this.showError('Invalid API key format. OpenRouter API keys should start with "sk-or-"');
            return;
        }

        // Save settings
        this.apiKey = newApiKey;
        this.selectedModel = newModel;
        this.temperature = newTemperature;

        // Persist to localStorage
        localStorage.setItem('openrouter_api_key', this.apiKey);
        localStorage.setItem('selected_model', this.selectedModel);
        localStorage.setItem('temperature', this.temperature.toString());

        this.closeSettings();
        
        // Show success message
        this.showSuccess('Settings saved successfully!');
    }

    checkApiKey() {
        if (!this.apiKey) {
            setTimeout(() => {
                this.showError('Please configure your OpenRouter API key to start chatting.');
            }, 1000);
        }
    }

    loadChatHistory() {
        if (this.chatHistory.length > 0) {
            // Remove welcome message
            const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
            if (welcomeMessage) {
                welcomeMessage.remove();
            }

            // Load messages
            this.chatHistory.forEach(msg => {
                this.addMessageToDOM(msg.text, msg.type, new Date(msg.timestamp));
            });
        }
    }

    addMessageToDOM(text, type, timestamp) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        textDiv.textContent = text;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.formatTime(timestamp);
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
    }

    saveChatHistory() {
        localStorage.setItem('chat_history', JSON.stringify(this.chatHistory));
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorToast.style.display = 'flex';
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideToast();
        }, 5000);
    }

    showSuccess(message) {
        // Create success toast (reuse error toast but change styling)
        const toast = this.errorToast.cloneNode(true);
        toast.id = 'successToast';
        toast.style.background = '#10b981';
        toast.querySelector('i').className = 'fas fa-check-circle';
        toast.querySelector('#errorMessage').textContent = message;
        
        document.body.appendChild(toast);
        toast.style.display = 'flex';
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    hideToast() {
        this.errorToast.style.display = 'none';
    }

    // === NEW ADVANCED FEATURES ===

    // Theme Management
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        this.applyTheme();
        localStorage.setItem('dark_theme', this.isDarkTheme.toString());
    }

    applyTheme() {
        if (this.isDarkTheme) {
            document.body.classList.add('dark-theme');
            this.themeBtn.innerHTML = '<i class="fas fa-sun"></i>';
            this.themeBtn.title = 'Light Mode';
        } else {
            document.body.classList.remove('dark-theme');
            this.themeBtn.innerHTML = '<i class="fas fa-moon"></i>';
            this.themeBtn.title = 'Dark Mode';
        }
    }

    // Search Functionality
    toggleSearch() {
        const isVisible = this.searchContainer.style.display !== 'none';
        this.searchContainer.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            this.searchInput.focus();
        } else {
            this.searchInput.value = '';
            this.searchResults.innerHTML = '';
        }
    }

    performSearch() {
        const query = this.searchInput.value.toLowerCase().trim();
        this.searchResults.innerHTML = '';
        
        if (query.length < 2) return;
        
        const results = this.chatHistory.filter(msg => 
            msg.text.toLowerCase().includes(query)
        ).slice(-10); // Show last 10 matches
        
        results.forEach((msg, index) => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'search-result-item';
            resultDiv.innerHTML = `
                <div class="search-result-text">${this.highlightText(msg.text, query)}</div>
                <div class="search-result-meta">${msg.type} • ${this.formatTime(new Date(msg.timestamp))}</div>
            `;
            resultDiv.addEventListener('click', () => {
                this.scrollToMessage(msg.timestamp);
                this.toggleSearch();
            });
            this.searchResults.appendChild(resultDiv);
        });
        
        if (results.length === 0) {
            this.searchResults.innerHTML = '<div class="search-result-item">No messages found</div>';
        }
    }

    highlightText(text, query) {
        const regex = new RegExp(`(${query})`, 'gi');
        return text.substring(0, 100).replace(regex, '<mark>$1</mark>') + (text.length > 100 ? '...' : '');
    }

    scrollToMessage(timestamp) {
        // This would require message IDs to implement properly
        // For now, just scroll to bottom
        this.scrollToBottom();
    }

    // Voice Recognition
    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            
            this.recognition.onstart = () => {
                this.isRecording = true;
                this.voiceInputBtn.classList.add('recording');
                this.voiceBtn.classList.add('recording');
                this.voiceStatus.style.display = 'block';
            };
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.messageInput.value = transcript;
                this.handleInputChange();
                this.messageInput.focus();
            };
            
            this.recognition.onend = () => {
                this.isRecording = false;
                this.voiceInputBtn.classList.remove('recording');
                this.voiceBtn.classList.remove('recording');
                this.voiceStatus.style.display = 'none';
            };
            
            this.recognition.onerror = (event) => {
                this.showError(`Voice recognition error: ${event.error}`);
                this.isRecording = false;
                this.voiceInputBtn.classList.remove('recording');
                this.voiceBtn.classList.remove('recording');
                this.voiceStatus.style.display = 'none';
            };
        } else {
            // Hide voice buttons if not supported
            this.voiceBtn.style.display = 'none';
            this.voiceInputBtn.style.display = 'none';
        }
    }

    toggleVoiceInput() {
        if (!this.recognition) {
            this.showError('Voice recognition not supported in this browser');
            return;
        }
        
        if (this.isRecording) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }

    // Text-to-Speech
    speakText(text) {
        if (!this.synthesis) return;
        
        // Stop any ongoing speech
        this.synthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 0.8;
        
        this.synthesis.speak(utterance);
    }

    speakMessage(button) {
        const messageText = button.closest('.message-content').querySelector('.message-text');
        const text = messageText.textContent || messageText.innerText;
        this.speakText(text);
    }

    // Message Actions
    copyMessage(button) {
        const messageText = button.closest('.message-content').querySelector('.message-text');
        const text = messageText.textContent || messageText.innerText;
        
        navigator.clipboard.writeText(text).then(() => {
            // Visual feedback
            const originalIcon = button.innerHTML;
            button.innerHTML = '<i class="fas fa-check"></i>';
            button.style.color = '#10b981';
            
            setTimeout(() => {
                button.innerHTML = originalIcon;
                button.style.color = '';
            }, 1000);
        }).catch(() => {
            this.showError('Failed to copy message');
        });
    }

    // Quick Prompts
    insertPrompt(prompt) {
        this.messageInput.value = prompt + ' ';
        this.messageInput.focus();
        this.handleInputChange();
        this.autoResizeTextarea();
    }

    // Export/Import Functionality
    openExportModal() {
        this.exportModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeExportModal() {
        this.exportModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    exportChat(format) {
        let content = '';
        let filename = `chat-export-${new Date().toISOString().split('T')[0]}`;
        let mimeType = 'text/plain';
        
        switch (format) {
            case 'json':
                content = JSON.stringify({
                    exportDate: new Date().toISOString(),
                    chatHistory: this.chatHistory,
                    settings: {
                        model: this.selectedModel,
                        temperature: this.temperature
                    }
                }, null, 2);
                filename += '.json';
                mimeType = 'application/json';
                break;
                
            case 'txt':
                content = this.chatHistory.map(msg => 
                    `[${new Date(msg.timestamp).toLocaleString()}] ${msg.type.toUpperCase()}: ${msg.text}`
                ).join('\n\n');
                filename += '.txt';
                break;
                
            case 'md':
                content = `# Chat Export\n\nExported on: ${new Date().toLocaleString()}\n\n`;
                content += this.chatHistory.map(msg => {
                    const time = new Date(msg.timestamp).toLocaleString();
                    const sender = msg.type === 'user' ? '**You**' : '**AI Assistant**';
                    return `## ${sender} - ${time}\n\n${msg.text}\n`;
                }).join('\n');
                filename += '.md';
                mimeType = 'text/markdown';
                break;
        }
        
        this.downloadFile(content, filename, mimeType);
        this.closeExportModal();
        this.showSuccess(`Chat exported as ${format.toUpperCase()}`);
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    openImportDialog() {
        document.getElementById('hiddenFileInput').click();
    }

    importChat(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                let importedData;
                
                if (file.name.endsWith('.json')) {
                    importedData = JSON.parse(content);
                    if (importedData.chatHistory) {
                        this.chatHistory = [...this.chatHistory, ...importedData.chatHistory];
                        this.saveChatHistory();
                        this.loadChatHistory();
                        this.showSuccess(`Imported ${importedData.chatHistory.length} messages`);
                    }
                } else {
                    this.showError('Only JSON files are supported for import');
                }
            } catch (error) {
                this.showError('Failed to import chat: Invalid file format');
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }

    // Formatting Help
    openFormatModal() {
        this.formatModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeFormatModal() {
        this.formatModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    // Typing Simulation
    addMessageWithTyping(messageDiv, text) {
        this.chatMessages.appendChild(messageDiv);
        const textDiv = messageDiv.querySelector('.message-text');
        const originalContent = textDiv.innerHTML;
        textDiv.innerHTML = '';
        
        let index = 0;
        const speed = Math.max(20, 100 - text.length / 10); // Adaptive speed
        
        const typeChar = () => {
            if (index < originalContent.length) {
                textDiv.innerHTML = originalContent.substring(0, index + 1);
                index++;
                setTimeout(typeChar, speed);
                this.scrollToBottom();
            }
        };
        
        typeChar();
    }

    // Settings Enhancement
    updateSettingsUI() {
        if (this.voiceOutputCheck) this.voiceOutputCheck.checked = this.voiceOutput;
        if (this.markdownEnabledCheck) this.markdownEnabledCheck.checked = this.markdownEnabled;
        if (this.typingSimulationCheck) this.typingSimulationCheck.checked = this.typingSimulation;
    }

    saveSettings() {
        const newApiKey = this.apiKeyInput.value.trim();
        const newModel = this.modelSelect.value;
        const newTemperature = parseFloat(this.temperatureSlider.value);
        const newVoiceOutput = this.voiceOutputCheck.checked;
        const newMarkdownEnabled = this.markdownEnabledCheck.checked;
        const newTypingSimulation = this.typingSimulationCheck.checked;

        // Validate API key format (basic check)
        if (newApiKey && !newApiKey.startsWith('sk-or-')) {
            this.showError('Invalid API key format. OpenRouter API keys should start with "sk-or-"');
            return;
        }

        // Save settings
        this.apiKey = newApiKey;
        this.selectedModel = newModel;
        this.temperature = newTemperature;
        this.voiceOutput = newVoiceOutput;
        this.markdownEnabled = newMarkdownEnabled;
        this.typingSimulation = newTypingSimulation;

        // Persist to localStorage
        localStorage.setItem('openrouter_api_key', this.apiKey);
        localStorage.setItem('selected_model', this.selectedModel);
        localStorage.setItem('temperature', this.temperature.toString());
        localStorage.setItem('voice_output', this.voiceOutput.toString());
        localStorage.setItem('markdown_enabled', this.markdownEnabled.toString());
        localStorage.setItem('typing_simulation', this.typingSimulation.toString());

        this.closeSettings();
        
        // Show success message
        this.showSuccess('Settings saved successfully!');
    }

    // === ADVANCED HACKER FEATURES ===

    // System Dashboard
    toggleDashboard() {
        this.dashboardVisible = !this.dashboardVisible;
        this.systemDashboard.style.display = this.dashboardVisible ? 'block' : 'none';
        
        if (this.dashboardVisible) {
            this.dashboardBtn.style.background = 'rgba(0, 255, 0, 0.2)';
            this.updateSystemStats();
        } else {
            this.dashboardBtn.style.background = '';
        }
    }

    updateSystemStats() {
        // Simulate dynamic system stats
        this.systemStats.cpu = Math.floor(Math.random() * 40) + 30;
        this.systemStats.ram = Math.floor(Math.random() * 30) + 50;
        this.systemStats.net = Math.floor(Math.random() * 50) + 10;

        const cpuBar = document.querySelector('.status-item:nth-child(1) .progress-fill');
        const ramBar = document.querySelector('.status-item:nth-child(2) .progress-fill');
        const netBar = document.querySelector('.status-item:nth-child(3) .progress-fill');

        if (cpuBar) cpuBar.style.width = this.systemStats.cpu + '%';
        if (ramBar) ramBar.style.width = this.systemStats.ram + '%';
        if (netBar) netBar.style.width = this.systemStats.net + '%';

        const cpuText = document.querySelector('.status-item:nth-child(1) span:last-child');
        const ramText = document.querySelector('.status-item:nth-child(2) span:last-child');
        const netText = document.querySelector('.status-item:nth-child(3) span:last-child');

        if (cpuText) cpuText.textContent = this.systemStats.cpu + '%';
        if (ramText) ramText.textContent = this.systemStats.ram + '%';
        if (netText) netText.textContent = this.systemStats.net + '%';
    }

    startSystemMonitoring() {
        setInterval(() => {
            if (this.dashboardVisible) {
                this.updateSystemStats();
            }
        }, 3000);
    }

    // Terminal Command System
    executeCommand(command) {
        const cmd = command.toLowerCase().trim();
        this.commandHistory.push(command);
        localStorage.setItem('command_history', JSON.stringify(this.commandHistory));

        // Add command to chat
        this.addCommandMessage(command, 'user');

        // Add to terminal log
        this.addTerminalLine(`> ${command}`);

        // Execute command
        switch (cmd) {
            case '/help':
                this.showHelp();
                break;
            case '/status':
                this.showSystemStatus();
                break;
            case '/scan':
                this.performNetworkScan();
                break;
            case '/encrypt':
                this.openEncryptModal();
                break;
            case '/ascii':
                this.openAsciiModal();
                break;
            case '/clear':
                this.clearChat();
                break;
            case '/dashboard':
                this.toggleDashboard();
                break;
            case '/code':
                this.openCodeModal();
                break;
            default:
                this.addCommandMessage(`Unknown command: ${command}\\nType /help for available commands`, 'bot');
        }
    }

    addCommandMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = type === 'user' ? 'message-text terminal-command' : 'message-text command-output';
        textDiv.innerHTML = text.replace(/\\n/g, '<br>');
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.formatTime(new Date());
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    addTerminalLine(line) {
        if (this.terminalOutput) {
            const lineDiv = document.createElement('div');
            lineDiv.className = 'terminal-line';
            lineDiv.textContent = line;
            this.terminalOutput.appendChild(lineDiv);
            this.terminalOutput.scrollTop = this.terminalOutput.scrollHeight;
        }
    }

    showHelp() {
        const helpText = `NEURAL-NET TERMINAL COMMANDS:
/help     - Show this help message
/status   - Display system status
/scan     - Perform network scan
/encrypt  - Open encryption suite
/ascii    - Generate ASCII art
/code     - Open code executor
/clear    - Clear chat history
/dashboard - Toggle system dashboard

Type any command or chat normally with the AI.`;
        
        this.addCommandMessage(helpText, 'bot');
        this.addTerminalLine('HELP_DISPLAYED');
    }

    showSystemStatus() {
        const statusText = `SYSTEM STATUS REPORT:
CPU Usage: ${this.systemStats.cpu}%
RAM Usage: ${this.systemStats.ram}%
Network: ${this.systemStats.net}%
Uptime: ${Math.floor(Date.now() / 1000 / 60)} minutes
Status: OPERATIONAL
Security: SECURE`;
        
        this.addCommandMessage(statusText, 'bot');
        this.addTerminalLine('STATUS_REPORTED');
    }

    performNetworkScan() {
        this.addCommandMessage('Initiating network scan...', 'bot');
        this.addTerminalLine('NETWORK_SCAN_INITIATED');
        
        setTimeout(() => {
            const scanResult = `NETWORK SCAN RESULTS:
192.168.1.1    - Gateway Router [ACTIVE]
192.168.1.100  - Local Host [SECURE]
192.168.1.101  - Device Alpha [ONLINE]
192.168.1.102  - Device Beta [ONLINE]
192.168.1.255  - Broadcast [OPEN]

Scan completed. 5 devices found.
Network security: NOMINAL`;
            
            this.addCommandMessage(scanResult, 'bot');
            this.addTerminalLine('NETWORK_SCAN_COMPLETE');
        }, 2000);
    }

    // Advanced Modal Functions
    initializeAdvancedFeatures() {
        // Code execution modal
        document.getElementById('closeCode')?.addEventListener('click', () => this.closeCodeModal());
        document.getElementById('executeCode')?.addEventListener('click', () => this.executeCode());
        
        // Encryption modal
        document.getElementById('closeEncrypt')?.addEventListener('click', () => this.closeEncryptModal());
        document.getElementById('encryptBtn')?.addEventListener('click', () => this.encryptText());
        document.getElementById('decryptBtn')?.addEventListener('click', () => this.decryptText());
        document.getElementById('generateHash')?.addEventListener('click', () => this.generateHash());
        
        // ASCII modal
        document.getElementById('closeAscii')?.addEventListener('click', () => this.closeAsciiModal());
        document.getElementById('generateAscii')?.addEventListener('click', () => this.generateAsciiArt());
    }

    // Code Execution
    openCodeModal() {
        this.codeModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeCodeModal() {
        this.codeModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    executeCode() {
        const code = document.getElementById('codeInput').value;
        const language = document.getElementById('languageSelect').value;
        const output = document.getElementById('codeOutput');
        
        try {
            if (language === 'javascript') {
                // Capture console output
                const originalLog = console.log;
                let result = '';
                console.log = (...args) => {
                    result += args.join(' ') + '\\n';
                };
                
                eval(code);
                console.log = originalLog;
                output.textContent = result || 'Code executed successfully (no output)';
            } else {
                output.textContent = `Code execution for ${language} is simulated.\\nCode would be executed on server.\\n\\nYour code:\\n${code}`;
            }
        } catch (error) {
            output.textContent = `Error: ${error.message}`;
        }
    }

    // Encryption Tools
    openEncryptModal() {
        this.encryptModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeEncryptModal() {
        this.encryptModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    encryptText() {
        const plainText = document.getElementById('plainText').value;
        const key = document.getElementById('encryptKey').value;
        
        if (!plainText || !key) {
            this.showError('Please enter both text and encryption key');
            return;
        }
        
        // Simple Caesar cipher for demonstration
        const encrypted = this.caesarCipher(plainText, key.length);
        document.getElementById('encryptedText').value = btoa(encrypted);
    }

    decryptText() {
        const encryptedText = document.getElementById('encryptedText').value;
        const key = document.getElementById('encryptKey').value;
        
        if (!encryptedText || !key) {
            this.showError('Please enter both encrypted text and key');
            return;
        }
        
        try {
            const decoded = atob(encryptedText);
            const decrypted = this.caesarCipher(decoded, -key.length);
            document.getElementById('plainText').value = decrypted;
        } catch (error) {
            this.showError('Invalid encrypted text format');
        }
    }

    caesarCipher(text, shift) {
        return text.replace(/[a-zA-Z]/g, char => {
            const start = char <= 'Z' ? 65 : 97;
            return String.fromCharCode(((char.charCodeAt(0) - start + shift + 26) % 26) + start);
        });
    }

    generateHash() {
        const input = document.getElementById('hashInput').value;
        const hashType = document.getElementById('hashType').value;
        
        if (!input) {
            this.showError('Please enter text to hash');
            return;
        }
        
        // Simulate hash generation (in real app, use crypto library)
        let hash = '';
        for (let i = 0; i < input.length; i++) {
            hash += input.charCodeAt(i).toString(16);
        }
        
        // Pad to appropriate length
        const lengths = { md5: 32, sha1: 40, sha256: 64 };
        hash = hash.padEnd(lengths[hashType], '0').substring(0, lengths[hashType]);
        
        document.getElementById('hashOutput').value = hash;
    }

    // ASCII Art Generator
    openAsciiModal() {
        this.asciiModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    closeAsciiModal() {
        this.asciiModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    generateAsciiArt() {
        const text = document.getElementById('asciiText').value;
        const style = document.getElementById('asciiStyle').value;
        
        if (!text) {
            this.showError('Please enter text for ASCII art');
            return;
        }
        
        const ascii = this.createAsciiArt(text, style);
        document.getElementById('asciiOutput').textContent = ascii;
        
        // Also add to chat
        this.addAsciiToChat(ascii);
    }

    createAsciiArt(text, style) {
        const fonts = {
            standard: {
                height: 5,
                chars: {
                    'A': ['  ██  ', ' ████ ', '██  ██', '██████', '██  ██'],
                    'B': ['██████', '██  ██', '██████', '██████', '██████'],
                    'C': [' █████', '██    ', '██    ', '██    ', ' █████'],
                    // Add more characters as needed
                }
            }
        };
        
        // Simple ASCII art generation
        let result = '';
        const chars = text.toUpperCase().split('');
        
        for (let line = 0; line < 5; line++) {
            for (let char of chars) {
                if (fonts.standard.chars[char]) {
                    result += fonts.standard.chars[char][line] + ' ';
                } else {
                    result += '      '; // Space for unknown chars
                }
            }
            result += '\\n';
        }
        
        return result || this.generateSimpleAscii(text);
    }

    generateSimpleAscii(text) {
        // Fallback simple ASCII
        const lines = [
            '█'.repeat(text.length * 6),
            '█' + ' '.repeat(text.length * 6 - 2) + '█',
            '█  ' + text.toUpperCase() + '  █',
            '█' + ' '.repeat(text.length * 6 - 2) + '█',
            '█'.repeat(text.length * 6)
        ];
        return lines.join('\\n');
    }

    addAsciiToChat(ascii) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text ascii-art';
        textDiv.textContent = ascii;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.formatTime(new Date());
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
}

// Global function for toast close button
function hideToast() {
    document.getElementById('errorToast').style.display = 'none';
}

// Initialize the chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.chatbot = new AgenticChatbot();
});

// Add some utility functions for enhanced functionality
document.addEventListener('DOMContentLoaded', () => {
    // Add CSS custom property for range slider
    const style = document.createElement('style');
    style.textContent = `
        input[type="range"] {
            -webkit-appearance: none;
            appearance: none;
            background: transparent;
            cursor: pointer;
        }
        
        input[type="range"]::-webkit-slider-track {
            background: #e2e8f0;
            height: 6px;
            border-radius: 3px;
        }
        
        input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #4f46e5;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }
        
        input[type="range"]::-moz-range-track {
            background: #e2e8f0;
            height: 6px;
            border-radius: 3px;
            border: none;
        }
        
        input[type="range"]::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #4f46e5;
            cursor: pointer;
            border: 2px solid white;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }
    `;
    document.head.appendChild(style);
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus on input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('messageInput').focus();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('settingsModal');
        if (modal.style.display === 'flex') {
            window.chatbot.closeSettings();
        }
    }
});

// Add copy message functionality
document.addEventListener('click', (e) => {
    if (e.target.closest('.message-text')) {
        const messageText = e.target.closest('.message-text');
        
        // Add copy button on hover (you can enhance this)
        messageText.style.position = 'relative';
        
        // Double click to copy
        messageText.addEventListener('dblclick', () => {
            navigator.clipboard.writeText(messageText.textContent).then(() => {
                // Show brief success indicator
                const originalBg = messageText.style.background;
                messageText.style.background = '#10b981';
                setTimeout(() => {
                    messageText.style.background = originalBg;
                }, 200);
            });
        });
    }
});
