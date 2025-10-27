// @ts-nocheck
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
        
        // Local LLM properties
        this.localLLM = null;
        this.isLocalLLMLoaded = false;
        this.currentModel = null;
        this.aiMode = localStorage.getItem('ai_mode') || 'openrouter';
        this.localSettings = {
            temperature: 0.7,
            maxTokens: 512
        };
        
        // Advanced OpenRouter features
        this.maxTokens = parseInt(localStorage.getItem('max_tokens')) || 1000;
        this.systemPrompt = localStorage.getItem('system_prompt') || 'hacker';
        this.customSystemPrompt = localStorage.getItem('custom_system_prompt') || '';
        this.streamingEnabled = localStorage.getItem('streaming_enabled') === 'true';
        this.contextMemory = localStorage.getItem('context_memory') === 'true';
        this.contextLength = parseInt(localStorage.getItem('context_length')) || 10;
        this.conversationContext = [];
        
        // Analytics tracking
        this.analytics = {
            totalTokens: parseInt(localStorage.getItem('total_tokens')) || 0,
            inputTokens: parseInt(localStorage.getItem('input_tokens')) || 0,
            outputTokens: parseInt(localStorage.getItem('output_tokens')) || 0,
            totalCost: parseFloat(localStorage.getItem('total_cost')) || 0,
            sessionCost: 0,
            totalMessages: parseInt(localStorage.getItem('total_messages')) || 0,
            modelUsage: JSON.parse(localStorage.getItem('model_usage')) || {},
            responseTimes: JSON.parse(localStorage.getItem('response_times')) || [],
            successCount: parseInt(localStorage.getItem('success_count')) || 0,
            errorCount: parseInt(localStorage.getItem('error_count')) || 0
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
        this.localLLMModal = document.getElementById('localLLMModal');
        
        // Local LLM elements
        this.localLLMBtn = document.getElementById('localLLMBtn');
        
        // Analytics elements
        this.analyticsBtn = document.getElementById('analyticsBtn');
        this.analyticsModal = document.getElementById('analyticsModal');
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
        this.localLLMBtn.addEventListener('click', () => this.openLocalLLMModal());
        this.analyticsBtn.addEventListener('click', () => this.openAnalyticsModal());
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

        if (this.aiMode === 'openrouter' && !this.apiKey) {
            this.showError('Please set your OpenRouter API key in settings first.');
            this.openSettings();
            return;
        }
        
        if (this.aiMode === 'local' && !this.isLocalLLMLoaded) {
            this.showError('Please load a local AI model first.');
            this.openLocalLLMModal();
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
            // Get AI response based on mode
            let response;
            if (this.aiMode === 'local') {
                response = await this.getLocalLLMResponse(message);
            } else if (this.aiMode === 'hybrid') {
                // Try local first, fallback to OpenRouter
                try {
                    response = await this.getLocalLLMResponse(message);
                } catch (localError) {
                    console.warn('Local LLM failed, falling back to OpenRouter:', localError);
                    response = await this.getAIResponse(message);
                }
            } else {
                response = await this.getAIResponse(message);
            }
            
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
        } catch (error) {
            this.hideTypingIndicator();
            this.showError(`Failed to get AI response: ${error.message}`);
            console.error('AI Response Error:', error);
        }
    }

    async getAIResponse(userMessage) {
        const startTime = Date.now();
        
        // Build conversation context with advanced system prompt
        const messages = this.buildConversationContext(userMessage);
        
        // Track analytics
        const inputTokens = this.estimateTokens(JSON.stringify(messages));
        
        try {
            let response;
            if (this.streamingEnabled) {
                response = await this.getStreamingResponse(messages);
            } else {
                response = await this.getStandardResponse(messages);
            }
            
            // Track successful response
            const responseTime = Date.now() - startTime;
            const outputTokens = this.estimateTokens(response);
            this.trackAnalytics(inputTokens, outputTokens, responseTime, true);
            
            return response;
            
        } catch (error) {
            // Track failed response
            const responseTime = Date.now() - startTime;
            this.trackAnalytics(inputTokens, 0, responseTime, false);
            throw error;
        }
    }

    buildConversationContext(userMessage) {
        const systemPrompt = this.getSystemPrompt();
        const messages = [{ role: 'system', content: systemPrompt }];
        
        // Add conversation context if enabled
        if (this.contextMemory && this.conversationContext.length > 0) {
            const contextMessages = this.conversationContext.slice(-this.contextLength * 2);
            messages.push(...contextMessages);
        } else {
            // Fallback to chat history
            const recentHistory = this.chatHistory.slice(-this.contextLength);
            recentHistory.forEach(msg => {
                messages.push({
                    role: msg.type === 'user' ? 'user' : 'assistant',
                    content: msg.text
                });
            });
        }
        
        messages.push({ role: 'user', content: userMessage });
        
        // Update conversation context
        if (this.contextMemory) {
            this.conversationContext.push({ role: 'user', content: userMessage });
        }
        
        return messages;
    }

    getSystemPrompt() {
        const prompts = {
            hacker: 'You are a helpful AI assistant in a cyberpunk hacker terminal. Keep responses concise, technical, and use hacker terminology. You are an expert in cybersecurity, programming, and digital forensics.',
            professional: 'You are a professional AI assistant. Provide clear, accurate, and well-structured responses. Maintain a formal but friendly tone.',
            creative: 'You are a creative AI assistant specializing in writing, storytelling, and artistic endeavors. Be imaginative, inspiring, and help with creative projects.',
            technical: 'You are a technical expert AI assistant. Provide detailed, accurate technical information. Focus on engineering, programming, and scientific topics.',
            friendly: 'You are a friendly and casual AI assistant. Be warm, conversational, and helpful. Use a relaxed tone and show personality.',
            academic: 'You are an academic research assistant. Provide scholarly, well-researched responses with proper reasoning and citations when relevant.',
            custom: this.customSystemPrompt || 'You are a helpful AI assistant.'
        };
        
        return prompts[this.systemPrompt] || prompts.hacker;
    }

    async getStandardResponse(messages) {
        const requestBody = {
            model: this.selectedModel,
            messages: messages,
            temperature: this.temperature,
            max_tokens: this.maxTokens,
            stream: false
        };

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Neural-Net AI Terminal'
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

        const content = data.choices[0].message.content;
        
        // Update conversation context
        if (this.contextMemory) {
            this.conversationContext.push({ role: 'assistant', content: content });
        }

        return content;
    }

    async getStreamingResponse(messages) {
        const requestBody = {
            model: this.selectedModel,
            messages: messages,
            temperature: this.temperature,
            max_tokens: this.maxTokens,
            stream: true
        };

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Neural-Net AI Terminal'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        return await this.handleStreamingResponse(response);
    }

    async handleStreamingResponse(response) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        // Create streaming message element
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        
        // Add streaming indicator
        const streamingIndicator = document.createElement('div');
        streamingIndicator.className = 'streaming-indicator';
        streamingIndicator.innerHTML = '<span>Streaming</span><div class="streaming-dot"></div><div class="streaming-dot"></div><div class="streaming-dot"></div>';
        textDiv.appendChild(streamingIndicator);
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.formatTime(new Date());
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') continue;

                        try {
                            const parsed = JSON.parse(data);
                            const delta = parsed.choices?.[0]?.delta?.content;
                            
                            if (delta) {
                                fullContent += delta;
                                
                                // Remove streaming indicator on first content
                                if (streamingIndicator && streamingIndicator.parentNode) {
                                    streamingIndicator.remove();
                                }
                                
                                // Update message content with markdown if enabled
                                if (this.markdownEnabled && typeof marked !== 'undefined' && typeof DOMPurify !== 'undefined') {
                                    const html = marked.parse(fullContent);
                                    const cleanHtml = DOMPurify.sanitize(html);
                                    textDiv.innerHTML = cleanHtml;
                                } else {
                                    textDiv.textContent = fullContent;
                                }
                                
                                this.scrollToBottom();
                            }
                        } catch (e) {
                            // Skip invalid JSON
                        }
                    }
                }
            }
        } finally {
            reader.releaseLock();
        }

        // Update conversation context
        if (this.contextMemory) {
            this.conversationContext.push({ role: 'assistant', content: fullContent });
        }

        return fullContent;
    }

    estimateTokens(text) {
        // Rough token estimation (1 token ≈ 4 characters)
        return Math.ceil(text.length / 4);
    }

    trackAnalytics(inputTokens, outputTokens, responseTime, success) {
        this.analytics.inputTokens += inputTokens;
        this.analytics.outputTokens += outputTokens;
        this.analytics.totalTokens += inputTokens + outputTokens;
        this.analytics.totalMessages++;
        this.analytics.responseTimes.push(responseTime);
        
        if (success) {
            this.analytics.successCount++;
        } else {
            this.analytics.errorCount++;
        }
        
        // Track model usage
        if (!this.analytics.modelUsage[this.selectedModel]) {
            this.analytics.modelUsage[this.selectedModel] = 0;
        }
        this.analytics.modelUsage[this.selectedModel]++;
        
        // Estimate cost (rough approximation)
        const cost = this.estimateCost(inputTokens, outputTokens);
        this.analytics.totalCost += cost;
        this.analytics.sessionCost += cost;
        
        // Save analytics
        this.saveAnalytics();
    }

    estimateCost(inputTokens, outputTokens) {
        // Rough cost estimation based on model (per 1K tokens)
        const costMap = {
            'openai/gpt-4o': { input: 0.005, output: 0.015 },
            'openai/gpt-4o-mini': { input: 0.00015, output: 0.0006 },
            'anthropic/claude-3.5-sonnet': { input: 0.003, output: 0.015 },
            'anthropic/claude-3-opus': { input: 0.015, output: 0.075 },
            'anthropic/claude-3-haiku': { input: 0.00025, output: 0.00125 },
            'google/gemini-pro-1.5': { input: 0.00125, output: 0.005 },
            'meta-llama/llama-3.1-405b-instruct': { input: 0.005, output: 0.005 },
            'meta-llama/llama-3.1-70b-instruct': { input: 0.0009, output: 0.0009 },
            'meta-llama/llama-3.1-8b-instruct': { input: 0.0002, output: 0.0002 }
        };
        
        const modelCost = costMap[this.selectedModel] || { input: 0.001, output: 0.002 };
        return (inputTokens / 1000 * modelCost.input) + (outputTokens / 1000 * modelCost.output);
    }

    saveAnalytics() {
        localStorage.setItem('total_tokens', this.analytics.totalTokens.toString());
        localStorage.setItem('input_tokens', this.analytics.inputTokens.toString());
        localStorage.setItem('output_tokens', this.analytics.outputTokens.toString());
        localStorage.setItem('total_cost', this.analytics.totalCost.toString());
        localStorage.setItem('total_messages', this.analytics.totalMessages.toString());
        localStorage.setItem('model_usage', JSON.stringify(this.analytics.modelUsage));
        localStorage.setItem('response_times', JSON.stringify(this.analytics.responseTimes.slice(-100))); // Keep last 100
        localStorage.setItem('success_count', this.analytics.successCount.toString());
        localStorage.setItem('error_count', this.analytics.errorCount.toString());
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

    // === LOCAL LLM FUNCTIONALITY ===

    openLocalLLMModal() {
        this.localLLMModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        this.updateLLMStatus();
        this.initializeLocalLLMEvents();
    }

    closeLocalLLMModal() {
        this.localLLMModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    initializeLocalLLMEvents() {
        // Close button
        document.getElementById('closeLocalLLM')?.addEventListener('click', () => this.closeLocalLLMModal());
        
        // Model loading buttons
        document.querySelectorAll('.model-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modelName = e.target.closest('.model-card').dataset.model;
                this.loadLocalModel(modelName);
            });
        });
        
        // Control events
        document.getElementById('aiModeSelect')?.addEventListener('change', (e) => {
            this.aiMode = e.target.value;
            localStorage.setItem('ai_mode', this.aiMode);
            this.updateLLMButtonState();
        });
        
        document.getElementById('localTemperature')?.addEventListener('input', (e) => {
            this.localSettings.temperature = parseFloat(e.target.value);
            document.getElementById('tempValue').textContent = e.target.value;
        });
        
        document.getElementById('maxTokens')?.addEventListener('input', (e) => {
            this.localSettings.maxTokens = parseInt(e.target.value);
        });
        
        // Action buttons
        document.getElementById('unloadModel')?.addEventListener('click', () => this.unloadLocalModel());
        document.getElementById('testModel')?.addEventListener('click', () => this.testLocalModel());
        document.getElementById('saveLocalSettings')?.addEventListener('click', () => this.saveLocalLLMSettings());
        
        // Set current values
        const aiModeSelect = document.getElementById('aiModeSelect');
        if (aiModeSelect) aiModeSelect.value = this.aiMode;
        
        const tempSlider = document.getElementById('localTemperature');
        if (tempSlider) {
            tempSlider.value = this.localSettings.temperature;
            document.getElementById('tempValue').textContent = this.localSettings.temperature;
        }
        
        const maxTokensInput = document.getElementById('maxTokens');
        if (maxTokensInput) maxTokensInput.value = this.localSettings.maxTokens;
    }

    async loadLocalModel(modelName) {
        try {
            // Update UI to loading state
            this.setModelLoadingState(modelName, true);
            this.showProgress('Initializing WebLLM...', 0);
            
            // Check if WebLLM is available
            if (typeof webllm === 'undefined') {
                throw new Error('WebLLM library not loaded. Please refresh the page.');
            }
            
            // Initialize WebLLM engine
            this.localLLM = new webllm.MLCEngine();
            
            // Set up progress callback
            this.localLLM.setInitProgressCallback((progress) => {
                const percent = Math.round(progress.progress * 100);
                this.updateProgress(
                    `Loading ${modelName}...`,
                    percent,
                    progress.text || 'Processing...'
                );
            });
            
            // Load the model
            await this.localLLM.reload(modelName);
            
            // Update state
            this.isLocalLLMLoaded = true;
            this.currentModel = modelName;
            
            // Update UI
            this.setModelLoadingState(modelName, false, true);
            this.hideProgress();
            this.updateLLMStatus();
            this.updateLLMButtonState();
            
            this.showSuccess(`Local AI model ${modelName} loaded successfully!`);
            this.addTerminalLine(`LOCAL_MODEL_LOADED: ${modelName}`);
            
        } catch (error) {
            console.error('Failed to load local model:', error);
            this.setModelLoadingState(modelName, false, false);
            this.hideProgress();
            this.showError(`Failed to load model: ${error.message}`);
            this.addTerminalLine(`MODEL_LOAD_FAILED: ${error.message}`);
        }
    }

    async unloadLocalModel() {
        try {
            if (this.localLLM) {
                await this.localLLM.unload();
                this.localLLM = null;
            }
            
            this.isLocalLLMLoaded = false;
            this.currentModel = null;
            
            // Update UI
            document.querySelectorAll('.model-card').forEach(card => {
                card.classList.remove('loaded', 'loading');
                const btn = card.querySelector('.model-btn');
                btn.textContent = 'LOAD';
                btn.disabled = false;
            });
            
            this.updateLLMStatus();
            this.updateLLMButtonState();
            
            this.showSuccess('Local AI model unloaded successfully!');
            this.addTerminalLine('LOCAL_MODEL_UNLOADED');
            
        } catch (error) {
            console.error('Failed to unload model:', error);
            this.showError(`Failed to unload model: ${error.message}`);
        }
    }

    async testLocalModel() {
        if (!this.isLocalLLMLoaded) {
            this.showError('No local model loaded');
            return;
        }
        
        try {
            const testMessage = 'Hello! Please respond with a brief greeting.';
            this.addCommandMessage('Testing local AI model...', 'bot');
            
            const response = await this.getLocalLLMResponse(testMessage);
            this.addCommandMessage(`Model Test Result: ${response}`, 'bot');
            this.addTerminalLine('MODEL_TEST_COMPLETED');
            
        } catch (error) {
            console.error('Model test failed:', error);
            this.showError(`Model test failed: ${error.message}`);
            this.addTerminalLine(`MODEL_TEST_FAILED: ${error.message}`);
        }
    }

    async getLocalLLMResponse(message) {
        if (!this.isLocalLLMLoaded || !this.localLLM) {
            throw new Error('Local LLM not loaded');
        }
        
        try {
            const messages = [
                { role: 'system', content: 'You are a helpful AI assistant in a cyberpunk hacker terminal. Keep responses concise and technical.' },
                { role: 'user', content: message }
            ];
            
            const response = await this.localLLM.chat.completions.create({
                messages: messages,
                temperature: this.localSettings.temperature,
                max_tokens: this.localSettings.maxTokens,
            });
            
            return response.choices[0].message.content;
            
        } catch (error) {
            console.error('Local LLM response error:', error);
            throw new Error(`Local AI error: ${error.message}`);
        }
    }

    setModelLoadingState(modelName, loading, loaded = false) {
        const modelCard = document.querySelector(`[data-model="${modelName}"]`);
        if (!modelCard) return;
        
        const btn = modelCard.querySelector('.model-btn');
        
        if (loading) {
            modelCard.classList.add('loading');
            modelCard.classList.remove('loaded');
            btn.textContent = 'LOADING...';
            btn.disabled = true;
            btn.classList.add('loading');
        } else if (loaded) {
            modelCard.classList.remove('loading');
            modelCard.classList.add('loaded');
            btn.textContent = 'LOADED';
            btn.disabled = true;
            btn.classList.remove('loading');
        } else {
            modelCard.classList.remove('loading', 'loaded');
            btn.textContent = 'LOAD';
            btn.disabled = false;
            btn.classList.remove('loading');
        }
    }

    showProgress(text, percent, details = '') {
        const progressDiv = document.getElementById('llmProgress');
        const progressText = document.getElementById('progressText');
        const progressPercent = document.getElementById('progressPercent');
        const progressFill = document.getElementById('progressBarFill');
        const progressDetails = document.getElementById('progressDetails');
        
        if (progressDiv) progressDiv.style.display = 'block';
        if (progressText) progressText.textContent = text;
        if (progressPercent) progressPercent.textContent = `${percent}%`;
        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressDetails) progressDetails.textContent = details;
    }

    updateProgress(text, percent, details = '') {
        this.showProgress(text, percent, details);
    }

    hideProgress() {
        const progressDiv = document.getElementById('llmProgress');
        if (progressDiv) progressDiv.style.display = 'none';
    }

    updateLLMStatus() {
        const statusDot = document.getElementById('llmStatusDot');
        const statusText = document.getElementById('llmStatusText');
        const modelName = document.getElementById('llmModelName');
        const memoryUsage = document.getElementById('llmMemoryUsage');
        
        if (this.isLocalLLMLoaded) {
            if (statusDot) {
                statusDot.classList.add('online');
                statusDot.style.background = '#00ff00';
            }
            if (statusText) statusText.textContent = 'ONLINE';
            if (modelName) modelName.textContent = this.currentModel || 'Unknown Model';
            if (memoryUsage) {
                // Estimate memory usage based on model
                const memoryEstimate = this.getModelMemoryEstimate(this.currentModel);
                memoryUsage.textContent = `~${memoryEstimate}GB`;
            }
        } else {
            if (statusDot) {
                statusDot.classList.remove('online');
                statusDot.style.background = '#ff0000';
            }
            if (statusText) statusText.textContent = 'OFFLINE';
            if (modelName) modelName.textContent = 'No Model Loaded';
            if (memoryUsage) memoryUsage.textContent = '0 MB';
        }
        
        // Update action buttons
        const unloadBtn = document.getElementById('unloadModel');
        const testBtn = document.getElementById('testModel');
        
        if (unloadBtn) unloadBtn.disabled = !this.isLocalLLMLoaded;
        if (testBtn) testBtn.disabled = !this.isLocalLLMLoaded;
    }

    updateLLMButtonState() {
        // Update the header button to show current AI mode
        if (this.localLLMBtn) {
            if (this.aiMode === 'local' && this.isLocalLLMLoaded) {
                this.localLLMBtn.style.background = 'rgba(0, 255, 0, 0.2)';
                this.localLLMBtn.title = 'LOCAL_AI_ENGINE [ACTIVE]';
            } else if (this.aiMode === 'hybrid') {
                this.localLLMBtn.style.background = 'rgba(255, 255, 0, 0.2)';
                this.localLLMBtn.title = 'LOCAL_AI_ENGINE [HYBRID]';
            } else {
                this.localLLMBtn.style.background = '';
                this.localLLMBtn.title = 'LOCAL_AI_ENGINE';
            }
        }
    }

    getModelMemoryEstimate(modelName) {
        const memoryMap = {
            'TinyLlama-1.1B-Chat-v0.4-q4f16_1': 1,
            'gemma-2b-it-q4f16_1': 2,
            'Llama-2-7b-chat-hf-q4f16_1': 4,
            'Mistral-7B-Instruct-v0.1-q4f16_1': 4
        };
        return memoryMap[modelName] || 2;
    }

    saveLocalLLMSettings() {
        localStorage.setItem('ai_mode', this.aiMode);
        localStorage.setItem('local_llm_settings', JSON.stringify(this.localSettings));
        this.showSuccess('Local AI settings saved successfully!');
    }

    // Add local LLM command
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
            case '/ai':
            case '/llm':
                this.openLocalLLMModal();
                break;
            default:
                this.addCommandMessage(`Unknown command: ${command}\\nType /help for available commands`, 'bot');
        }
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

    // === ANALYTICS FUNCTIONALITY ===

    openAnalyticsModal = () => {
        this.analyticsModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        this.updateAnalyticsDisplay();
        this.initializeAnalyticsEvents();
    };

    closeAnalyticsModal = () => {
        this.analyticsModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    };

    initializeAnalyticsEvents = () => {
        // Close button
        document.getElementById('closeAnalytics')?.addEventListener('click', () => this.closeAnalyticsModal());
        
        // Action buttons
        document.getElementById('exportAnalytics')?.addEventListener('click', () => this.exportAnalyticsData());
        document.getElementById('resetAnalytics')?.addEventListener('click', () => this.resetAnalyticsData());
        document.getElementById('refreshAnalytics')?.addEventListener('click', () => this.updateAnalyticsDisplay());
    };

    updateAnalyticsDisplay = () => {
        // Update token usage
        document.getElementById('totalTokens').textContent = this.analytics.totalTokens.toLocaleString();
        document.getElementById('inputTokens').textContent = this.analytics.inputTokens.toLocaleString();
        document.getElementById('outputTokens').textContent = this.analytics.outputTokens.toLocaleString();
        
        // Update cost estimates
        document.getElementById('totalCost').textContent = `$${this.analytics.totalCost.toFixed(4)}`;
        document.getElementById('sessionCost').textContent = `$${this.analytics.sessionCost.toFixed(4)}`;
        const avgCost = this.analytics.totalMessages > 0 ? this.analytics.totalCost / this.analytics.totalMessages : 0;
        document.getElementById('avgCost').textContent = `$${avgCost.toFixed(4)}`;
        
        // Update performance stats
        const avgResponseTime = this.analytics.responseTimes.length > 0 
            ? this.analytics.responseTimes.reduce((a, b) => a + b, 0) / this.analytics.responseTimes.length 
            : 0;
        document.getElementById('avgResponseTime').textContent = `${Math.round(avgResponseTime)}ms`;
        document.getElementById('totalMessages').textContent = this.analytics.totalMessages.toLocaleString();
        
        const successRate = this.analytics.totalMessages > 0 
            ? (this.analytics.successCount / (this.analytics.successCount + this.analytics.errorCount)) * 100 
            : 100;
        document.getElementById('successRate').textContent = `${successRate.toFixed(1)}%`;
        
        // Update model usage
        this.updateModelUsageDisplay();
    };

    updateModelUsageDisplay = () => {
        const modelStatsContainer = document.getElementById('modelStats');
        if (!modelStatsContainer) return;
        
        modelStatsContainer.innerHTML = '';
        
        Object.entries(this.analytics.modelUsage).forEach(([model, count]) => {
            const modelItem = document.createElement('div');
            modelItem.className = 'model-item';
            
            const modelName = document.createElement('span');
            modelName.className = 'model-name';
            modelName.textContent = model.split('/').pop() || model;
            
            const modelCount = document.createElement('span');
            modelCount.className = 'model-count';
            modelCount.textContent = count.toString();
            
            modelItem.appendChild(modelName);
            modelItem.appendChild(modelCount);
            modelStatsContainer.appendChild(modelItem);
        });
        
        if (Object.keys(this.analytics.modelUsage).length === 0) {
            modelStatsContainer.innerHTML = '<div class="model-item"><span class="model-name">No usage data</span></div>';
        }
    };

    exportAnalyticsData = () => {
        const analyticsData = {
            ...this.analytics,
            exportDate: new Date().toISOString(),
            sessionDuration: Date.now() - (this.sessionStartTime || Date.now())
        };
        
        const blob = new Blob([JSON.stringify(analyticsData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `neural-net-analytics-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showSuccess('Analytics data exported successfully!');
    };

    resetAnalyticsData = () => {
        if (!confirm('Are you sure you want to reset all analytics data? This cannot be undone.')) {
            return;
        }
        
        this.analytics = {
            totalTokens: 0,
            inputTokens: 0,
            outputTokens: 0,
            totalCost: 0,
            sessionCost: 0,
            totalMessages: 0,
            modelUsage: {},
            responseTimes: [],
            successCount: 0,
            errorCount: 0
        };
        
        // Clear localStorage
        const analyticsKeys = ['total_tokens', 'input_tokens', 'output_tokens', 'total_cost', 
                             'total_messages', 'model_usage', 'response_times', 'success_count', 'error_count'];
        analyticsKeys.forEach(key => localStorage.removeItem(key));
        
        this.updateAnalyticsDisplay();
        this.showSuccess('Analytics data reset successfully!');
    };
}

/**
 * Global function for toast close button
 * @returns {void}
 */
// @ts-ignore
function hideToast() {
    document.getElementById('errorToast').style.display = 'none';
}

/**
 * Page routing system for multi-page navigation
 * @class PageRouter
 */
// @ts-ignore
class PageRouter {
    constructor() {
        this.currentPage = 'home';
        this.pages = ['home', 'about', 'blogs', 'chat', 'login', 'signup'];
        this.initializeRouter();
    }

    initializeRouter() {
        // Initialize navigation events
        this.bindNavigationEvents();
        
        // Show home page by default
        this.showPage('home');
        
        // Handle mobile navigation toggle
        this.initializeMobileNav();
        
        // Handle form submissions
        this.initializeAuthForms();
    }

    bindNavigationEvents() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                this.showPage(page);
                this.setActiveNavLink(link);
            });
        });

        // Hero buttons
        document.querySelectorAll('[data-page]').forEach(button => {
            if (!button.classList.contains('nav-link')) {
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    const page = button.dataset.page;
                    this.showPage(page);
                    this.setActiveNavLink(document.querySelector(`[data-page="${page}"].nav-link`));
                });
            }
        });
    }

    showPage(pageId) {
        // Hide all pages
        this.pages.forEach(page => {
            const pageElement = document.getElementById(`${page}Page`);
            if (pageElement) {
                pageElement.style.display = 'none';
            }
        });

        // Show selected page
        const targetPage = document.getElementById(`${pageId}Page`);
        if (targetPage) {
            targetPage.style.display = 'block';
            this.currentPage = pageId;
            
            // Update page title
            this.updatePageTitle(pageId);
            
            // Handle special page logic
            if (pageId === 'chat') {
                // Initialize chatbot if not already done
                if (!window.chatbot) {
                    window.chatbot = new AgenticChatbot();
                }
            }
        }
    }

    setActiveNavLink(activeLink) {
        // Remove active class from all nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to clicked link
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    updatePageTitle(pageId) {
        const titles = {
            home: 'NEURAL-NET AI Terminal',
            about: 'About - NEURAL-NET AI Terminal',
            blogs: 'Blogs - NEURAL-NET AI Terminal',
            chat: 'AI Chat - NEURAL-NET AI Terminal',
            login: 'Login - NEURAL-NET AI Terminal',
            signup: 'Sign Up - NEURAL-NET AI Terminal'
        };
        
        document.title = titles[pageId] || 'NEURAL-NET AI Terminal';
    }

    initializeMobileNav() {
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
            
            // Close mobile menu when clicking on a link
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                });
            });
        }
    }

    initializeAuthForms() {
        // Login form
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Signup form
        const signupForm = document.getElementById('signupForm');
        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSignup();
            });
        }

        // Input focus effects
        document.querySelectorAll('.form-group input').forEach(input => {
            input.addEventListener('focus', () => {
                const inputLine = input.nextElementSibling;
                if (inputLine && inputLine.classList.contains('input-line')) {
                    inputLine.style.width = '100%';
                }
            });

            input.addEventListener('blur', () => {
                const inputLine = input.nextElementSibling;
                if (inputLine && inputLine.classList.contains('input-line')) {
                    inputLine.style.width = '0';
                }
            });
        });
    }

    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Simulate login process
        if (email && password) {
            this.showNotification('Login successful! Redirecting to AI Terminal...', 'success');
            
            setTimeout(() => {
                this.showPage('chat');
                this.setActiveNavLink(document.querySelector('[data-page="chat"].nav-link'));
            }, 1500);
        } else {
            this.showNotification('Please fill in all fields', 'error');
        }
    }

    handleSignup() {
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;
        
        if (!name || !email || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }
        
        if (!agreeTerms) {
            this.showNotification('Please agree to the Terms of Service', 'error');
            return;
        }
        
        // Simulate signup process
        this.showNotification('Account created successfully! Redirecting to login...', 'success');
        
        setTimeout(() => {
            this.showPage('login');
            this.setActiveNavLink(document.querySelector('[data-page="login"].nav-link'));
        }, 1500);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${type === 'success' ? 'rgba(0, 255, 0, 0.1)' : type === 'error' ? 'rgba(255, 0, 0, 0.1)' : 'rgba(0, 255, 255, 0.1)'};
            border: 1px solid ${type === 'success' ? '#00ff00' : type === 'error' ? '#ff0000' : '#00ffff'};
            color: ${type === 'success' ? '#00ff00' : type === 'error' ? '#ff0000' : '#00ffff'};
            padding: 15px 20px;
            border-radius: 8px;
            font-family: 'Fira Code', monospace;
            font-size: 14px;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: 0 0 20px ${type === 'success' ? 'rgba(0, 255, 0, 0.3)' : type === 'error' ? 'rgba(255, 0, 0, 0.3)' : 'rgba(0, 255, 255, 0.3)'};
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Add notification animations to CSS
// @ts-ignore
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

// Initialize router and chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize page router
    window.pageRouter = new PageRouter();
    
    // Initialize chatbot only when needed (when chat page is accessed)
    // This is handled in the router's showPage method
});
