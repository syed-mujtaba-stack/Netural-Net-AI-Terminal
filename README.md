# 🔥 NEURAL-NET AI TERMINAL

<div align="center">

![Neural-Net AI Terminal](https://img.shields.io/badge/Neural--Net-AI%20Terminal-00ff00?style=for-the-badge&logo=brain&logoColor=white)
![Version](https://img.shields.io/badge/version-2.0.0-00ffff?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-ff0080?style=for-the-badge)
![Status](https://img.shields.io/badge/status-Production%20Ready-00ff00?style=for-the-badge)

**🚀 The Ultimate Cyberpunk AI Chat Experience**

*A cutting-edge multi-page AI terminal with advanced features, local LLM support, and immersive hacker aesthetics*

[🎮 Live Demo](#) • [📖 Documentation](#) • [🐛 Report Bug](#) • [✨ Request Feature](#)

</div>

---

A revolutionary AI chat terminal featuring a complete multi-page website with cyberpunk aesthetics, 20+ AI models, local LLM support, real-time streaming, and comprehensive analytics dashboard.

## ✨ Features

### Core Features
- **🎨 Modern UI/UX**: Beautiful gradient design with smooth animations
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **🤖 Multiple AI Models**: Support for Claude, GPT-4, Llama, Gemini, and more
- **💬 Real-time Chat**: Instant messaging with typing indicators
- **🧠 Context Awareness**: Maintains conversation history for better responses
- **💾 Persistent Storage**: Chat history saved locally in browser
- **🔒 Secure**: API keys stored locally, never transmitted to external servers

### Advanced Features
- **🎤 Voice Input/Output**: Speak to the AI and hear responses back
- **🔍 Message Search**: Find any message in your chat history instantly
- **📤 Export/Import**: Save conversations as JSON, TXT, or Markdown
- **🌙 Dark/Light Theme**: Toggle between beautiful themes
- **📝 Markdown Support**: Rich text formatting with code blocks, links, and more
- **⚡ Quick Prompts**: Pre-built templates for common tasks
- **⌨️ Typing Simulation**: Realistic typing animation for AI responses
- **📋 Message Actions**: Copy or speak any message with one click
- **⚙️ Advanced Settings**: Customize voice, formatting, and behavior
- **⌨️ Keyboard Shortcuts**: Enhanced productivity with hotkeys

## 🚀 Quick Start

### 1. Get Your OpenRouter API Key

1. Visit [OpenRouter.ai](https://openrouter.ai/)
2. Sign up for an account
3. Go to your [API Keys page](https://openrouter.ai/keys)
4. Create a new API key
5. Copy the key (it should start with `sk-or-`)

### 2. Setup the Chatbot
1. **Download/Clone** this repository
2. **Open** `index.html` in your web browser
3. **Click the settings icon** (⚙️) in the top-right corner
4. **Enter your OpenRouter API key** in the settings modal
5. **Choose your preferred AI model** (default: Claude 3.5 Sonnet)
6. **Adjust creativity level** if desired (default: 0.7)
7. **Click "Save Settings"**

### 3. Start Chatting!

- Type your message in the input field
- Press **Enter** or click the send button
- Watch the AI respond with intelligent, contextual answers

## 🛠️ Technical Details

### File Structure
```
mubashir-portfolio/
├── index.html          # Main HTML structure
├── styles.css          # Modern CSS styling with animations
├── script.js           # JavaScript functionality and API integration
└── README.md           # This file
```

### Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **API**: OpenRouter API for AI model access
- **Styling**: Custom CSS with gradients, animations, and responsive design
- **Icons**: Font Awesome 6.0
- **Fonts**: Inter font family from Google Fonts
- **Storage**: localStorage for settings and chat history

### Supported AI Models

- **Anthropic Claude 3.5 Sonnet** (Recommended)
- **OpenAI GPT-4 Turbo**
- **OpenAI GPT-3.5 Turbo**
- **Meta Llama 3.1 8B Instruct**
- **Google Gemini Pro**

## ⌨️ Keyboard Shortcuts

- **Ctrl/Cmd + K**: Focus on message input
- **Enter**: Send message
- **Shift + Enter**: New line in message
- **Escape**: Close any open modal
- **Double-click message**: Copy message to clipboard

## 🎤 Voice Features

### Voice Input
- Click the microphone button or use voice button in header
- Speak clearly and the AI will transcribe your speech
- Works in most modern browsers (Chrome, Firefox, Safari, Edge)

### Voice Output
- Enable in settings to hear AI responses spoken aloud
- Click the speaker icon on any message to hear it
- Adjustable voice settings and natural speech synthesis

## 🔍 Search & Organization

### Message Search
- Click the search button in header to open search
- Type to find messages instantly with highlighting
- Click results to navigate to messages

### Export Options
- **JSON**: Complete chat data with timestamps and settings
- **Text**: Simple readable format for sharing
- **Markdown**: Formatted text with headers and styling

### Import
- Import previously exported JSON chat files
- Merge conversations from different sessions
- Backup and restore your chat history

## 🎛️ Settings & Configuration

### API Key Management
- Keys are stored securely in your browser's localStorage
- Never transmitted to external servers except OpenRouter
- Can be updated anytime through the settings panel

### Model Selection
Choose from various AI models based on your needs:
- **Claude 3.5 Sonnet**: Best overall performance, great for complex tasks
- **GPT-4 Turbo**: Excellent reasoning and code generation
- **GPT-3.5 Turbo**: Fast and cost-effective for simple queries
- **Llama 3.1**: Open-source alternative with good performance
- **Gemini Pro**: Google's multimodal AI model

### Temperature Control
Adjust the creativity level of AI responses:
- **0.0-0.3**: Focused, deterministic responses
- **0.4-0.7**: Balanced creativity and accuracy (recommended)
- **0.8-1.0**: Highly creative and varied responses

## 🔧 Customization

### Styling
The chatbot uses CSS custom properties for easy theming. Key variables include:
- Primary colors: `#4f46e5` (indigo) and `#7c3aed` (purple)
- Background gradient: `#667eea` to `#764ba2`
- Message bubbles with custom border-radius and shadows

### Adding New Features
The modular JavaScript structure makes it easy to add new features:
- Extend the `AgenticChatbot` class
- Add new methods for additional functionality
- Modify the HTML structure as needed

## 🐛 Troubleshooting

### Common Issues

**"Please set your OpenRouter API key"**
- Ensure you've entered a valid API key in settings
- API key should start with `sk-or-`
- Check that you have credits in your OpenRouter account

**"Failed to get AI response"**
- Check your internet connection
- Verify your API key is correct and has sufficient credits
- Try switching to a different AI model

**Messages not saving**
- Ensure your browser supports localStorage
- Check if you're in private/incognito mode (may limit storage)

**UI not responsive**
- Clear your browser cache
- Ensure JavaScript is enabled
- Try refreshing the page

### Browser Compatibility
- **Chrome**: Full support ✅
- **Firefox**: Full support ✅
- **Safari**: Full support ✅
- **Edge**: Full support ✅
- **Mobile browsers**: Responsive design ✅

## 🔐 Privacy & Security

- **No data collection**: All data stays in your browser
- **Local storage only**: Chat history stored locally
- **Secure API calls**: Direct communication with OpenRouter only
- **No tracking**: No analytics or tracking scripts

## 📝 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📞 Support

If you encounter any issues or have questions:
1. Check the troubleshooting section above
2. Review the [OpenRouter documentation](https://openrouter.ai/docs)
3. Open an issue in this repository

## 🎉 Enjoy Your AI Assistant!

Your Agentic AI Chatbot is now ready to help with:
- ❓ Answering questions
- 💡 Brainstorming ideas
- 📝 Writing assistance
- 🧮 Problem solving
- 💬 General conversation
- 🎓 Learning and education

Happy chatting! 🚀
