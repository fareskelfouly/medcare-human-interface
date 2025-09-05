# MedCare Human Agent Interface

This is the online human agent interface for the MedCare chat system. It allows human agents to respond to customer conversations that have been handed off from the AI assistant.

## Features

- **Real-time Connection**: Receives conversation data from local chat interface
- **Bilingual Support**: Quick responses in both Arabic and English
- **Customer Management**: Track customer information and issue types
- **Session Notes**: Add notes and escalate complex issues
- **Transfer Back**: Return conversations to AI when appropriate

## How It Works

1. Customer requests human assistance in the local chat
2. Conversation data is passed to this online interface
3. Human agent responds through this interface
4. Responses are sent back to the customer's local chat
5. Agent can transfer back to AI or escalate as needed

## Deployment

This interface is designed to be deployed on GitHub Pages for easy access by human agents.

## Files

- `online-human.html` - Main interface
- `online-human-styles.css` - Styling
- `online-human-script.js` - Functionality
- `index.html` - Landing page (optional)

## Usage

Human agents access this interface through the URL provided when a customer requests assistance. The interface automatically loads the conversation history and allows the agent to respond in real-time.
