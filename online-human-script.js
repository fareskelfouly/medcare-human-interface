class OnlineHumanInterface {
    constructor() {
        this.sessionId = null;
        this.messages = [];
        this.customerInfo = {};
        this.isConnected = false;
        this.initializeElements();
        this.attachEventListeners();
        this.checkForIncomingData();
    }

    initializeElements() {
        // Connection status
        this.connectionStatus = document.getElementById('connectionStatus');
        
        // Session info
        this.sessionIdDisplay = document.getElementById('sessionIdDisplay');
        this.sessionTime = document.getElementById('sessionTime');
        this.sessionStatus = document.getElementById('sessionStatus');
        this.messageCount = document.getElementById('messageCount');
        
        // Chat elements
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.sessionNotes = document.getElementById('sessionNotes');
        
        // Customer info fields
        this.customerName = document.getElementById('customerName');
        this.customerPhone = document.getElementById('customerPhone');
        this.customerEmail = document.getElementById('customerEmail');
        this.issueType = document.getElementById('issueType');
        
        // Buttons
        this.refreshConnection = document.getElementById('refreshConnection');
        this.endSession = document.getElementById('endSession');
        this.transferBackBtn = document.getElementById('transferBackBtn');
        this.saveNotesBtn = document.getElementById('saveNotesBtn');
        this.escalateBtn = document.getElementById('escalateBtn');
        
        // Data panel
        this.dataPanel = document.getElementById('dataPanel');
        this.dataDisplay = document.getElementById('dataDisplay');
        
        // Modal elements
        this.escalationModal = document.getElementById('escalationModal');
        this.confirmEscalation = document.getElementById('confirmEscalation');
        this.cancelEscalation = document.getElementById('cancelEscalation');
        this.escalationReason = document.getElementById('escalationReason');
    }

    attachEventListeners() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        this.refreshConnection.addEventListener('click', () => this.checkForIncomingData());
        this.endSession.addEventListener('click', () => this.endSession());
        this.transferBackBtn.addEventListener('click', () => this.transferBackToAI());
        this.saveNotesBtn.addEventListener('click', () => this.saveNotes());
        this.escalateBtn.addEventListener('click', () => this.showEscalationModal());
        
        // Quick response buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const response = e.target.getAttribute('data-response');
                this.messageInput.value = response;
                this.messageInput.focus();
            });
        });
        
        // Modal events
        document.querySelector('.close').addEventListener('click', () => this.hideEscalationModal());
        this.cancelEscalation.addEventListener('click', () => this.hideEscalationModal());
        this.confirmEscalation.addEventListener('click', () => this.confirmEscalationAction());
        
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.escalationModal) {
                this.hideEscalationModal();
            }
        });
        
        // Auto-save customer info
        [this.customerName, this.customerPhone, this.customerEmail, this.issueType].forEach(field => {
            field.addEventListener('input', () => this.saveCustomerInfo());
        });
        
        // Auto-save notes
        this.sessionNotes.addEventListener('input', () => this.saveNotes());
    }

    checkForIncomingData() {
        // Check URL parameters for incoming data
        const urlParams = new URLSearchParams(window.location.search);
        const sessionData = urlParams.get('data');
        
        if (sessionData) {
            try {
                const data = JSON.parse(decodeURIComponent(sessionData));
                this.processIncomingData(data);
            } catch (error) {
                console.error('Error parsing incoming data:', error);
                this.showError('Invalid data received');
            }
        } else {
            // Check localStorage for data (fallback method)
            this.checkLocalStorageForData();
        }
        
        // Auto-refresh every 5 seconds to check for new data
        setTimeout(() => this.checkForIncomingData(), 5000);
    }

    checkLocalStorageForData() {
        // This is a fallback method - check if there's data in localStorage
        // that was set by the local chat interface
        const pendingData = localStorage.getItem('pendingHumanHandoff');
        if (pendingData) {
            try {
                const data = JSON.parse(pendingData);
                this.processIncomingData(data);
                localStorage.removeItem('pendingHumanHandoff');
            } catch (error) {
                console.error('Error processing localStorage data:', error);
            }
        }
    }

    processIncomingData(data) {
        console.log('Processing incoming data:', data);
        
        // Update connection status
        this.updateConnectionStatus(true);
        
        // Store session data
        this.sessionId = data.sessionId;
        this.messages = data.messages || [];
        this.customerInfo = data.customerInfo || {};
        
        // Update UI
        this.updateSessionInfo();
        this.renderMessages();
        this.updateCustomerInfo();
        
        // Enable controls
        this.enableControls();
        
        // Show data panel for debugging
        this.showDataPanel(data);
        
        // Clear URL parameters
        this.clearURLParameters();
    }

    updateConnectionStatus(connected) {
        this.isConnected = connected;
        const statusElement = this.connectionStatus.querySelector('.status-indicator');
        const statusText = this.connectionStatus.querySelector('span:last-child');
        
        if (connected) {
            statusElement.className = 'status-indicator online';
            statusText.textContent = 'Connected to customer';
        } else {
            statusElement.className = 'status-indicator offline';
            statusText.textContent = 'Waiting for connection...';
        }
    }

    updateSessionInfo() {
        this.sessionIdDisplay.textContent = this.sessionId || 'Not connected';
        this.sessionTime.textContent = new Date().toLocaleString();
        this.sessionStatus.textContent = 'Active';
        this.messageCount.textContent = this.messages.length;
    }

    updateCustomerInfo() {
        this.customerName.value = this.customerInfo.name || '';
        this.customerPhone.value = this.customerInfo.phone || '';
        this.customerEmail.value = this.customerInfo.email || '';
        this.issueType.value = this.customerInfo.issueType || '';
    }

    renderMessages() {
        this.chatMessages.innerHTML = '';
        
        if (this.messages.length === 0) {
            this.chatMessages.innerHTML = `
                <div class="welcome-message">
                    <i class="fas fa-info-circle"></i>
                    <p>No previous conversation found.</p>
                </div>
            `;
            return;
        }

        this.messages.forEach(message => {
            this.addMessage(message.content, message.sender);
        });
    }

    addMessage(content, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        
        let icon = '';
        switch(sender) {
            case 'bot':
                icon = '<i class="fas fa-user-md"></i>';
                break;
            case 'user':
                icon = '<i class="fas fa-user"></i>';
                break;
            case 'admin':
            case 'agent':
                icon = '<i class="fas fa-user-tie"></i>';
                break;
        }
        avatar.innerHTML = icon;

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        const messageText = document.createElement('p');
        messageText.textContent = content;
        
        const messageTime = document.createElement('span');
        messageTime.className = 'message-time';
        messageTime.textContent = this.getCurrentTime();

        messageContent.appendChild(messageText);
        messageContent.appendChild(messageTime);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);

        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || !this.isConnected) return;

        // Add agent message to chat
        this.addMessage(message, 'agent');
        this.messageInput.value = '';
        
        // Store message
        this.messages.push({
            content: message,
            sender: 'agent',
            timestamp: new Date().toISOString()
        });
        
        this.updateMessageCount();
        this.scrollToBottom();
        
        // Send response back to local chat (this would need to be implemented)
        this.sendResponseToLocalChat(message);
    }

    sendResponseToLocalChat(message) {
        // This would send the response back to the local chat interface
        // For now, we'll store it in localStorage as a simple method
        const responseData = {
            sessionId: this.sessionId,
            message: message,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('humanResponse', JSON.stringify(responseData));
        
        // Show confirmation
        this.showSuccess('Response sent to customer');
    }

    updateMessageCount() {
        this.messageCount.textContent = this.messages.length;
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    enableControls() {
        this.sendButton.disabled = false;
        this.transferBackBtn.disabled = false;
        this.escalateBtn.disabled = false;
    }

    disableControls() {
        this.sendButton.disabled = true;
        this.transferBackBtn.disabled = true;
        this.escalateBtn.disabled = true;
    }

    endSession() {
        if (confirm('Are you sure you want to end this session?')) {
            this.updateConnectionStatus(false);
            this.disableControls();
            this.clearSession();
            this.showSuccess('Session ended');
        }
    }

    transferBackToAI() {
        if (confirm('Transfer this conversation back to the AI assistant?')) {
            // Send transfer signal back to local chat
            const transferData = {
                sessionId: this.sessionId,
                action: 'transfer_to_ai',
                timestamp: new Date().toISOString()
            };
            
            localStorage.setItem('humanTransfer', JSON.stringify(transferData));
            
            this.updateConnectionStatus(false);
            this.disableControls();
            this.showSuccess('Transferred back to AI');
        }
    }

    saveNotes() {
        const notes = this.sessionNotes.value;
        localStorage.setItem('humanNotes', notes);
        this.showSuccess('Notes saved');
    }

    saveCustomerInfo() {
        this.customerInfo = {
            name: this.customerName.value,
            phone: this.customerPhone.value,
            email: this.customerEmail.value,
            issueType: this.issueType.value
        };
        localStorage.setItem('humanCustomerInfo', JSON.stringify(this.customerInfo));
    }

    showEscalationModal() {
        this.escalationModal.style.display = 'block';
    }

    hideEscalationModal() {
        this.escalationModal.style.display = 'none';
        this.escalationReason.value = '';
    }

    confirmEscalationAction() {
        const reason = this.escalationReason.value;
        if (!reason) {
            alert('Please select a reason for escalation.');
            return;
        }
        
        // Save escalation data
        const escalationData = {
            sessionId: this.sessionId,
            reason: reason,
            timestamp: new Date().toISOString(),
            customerInfo: this.customerInfo,
            messages: this.messages,
            notes: this.sessionNotes.value
        };
        
        localStorage.setItem('escalationData', JSON.stringify(escalationData));
        
        this.showSuccess('Session escalated successfully');
        this.hideEscalationModal();
    }

    showDataPanel(data) {
        this.dataDisplay.textContent = JSON.stringify(data, null, 2);
        this.dataPanel.style.display = 'block';
        
        // Hide after 10 seconds
        setTimeout(() => {
            this.dataPanel.style.display = 'none';
        }, 10000);
    }

    clearURLParameters() {
        // Remove data parameter from URL
        const url = new URL(window.location);
        url.searchParams.delete('data');
        window.history.replaceState({}, document.title, url.pathname);
    }

    clearSession() {
        this.sessionId = null;
        this.messages = [];
        this.customerInfo = {};
        this.sessionIdDisplay.textContent = 'Not connected';
        this.sessionTime.textContent = '-';
        this.sessionStatus.textContent = 'Waiting';
        this.messageCount.textContent = '0';
        
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <i class="fas fa-info-circle"></i>
                <p>Waiting for a customer to request human assistance...</p>
            </div>
        `;
        
        // Clear form fields
        this.customerName.value = '';
        this.customerPhone.value = '';
        this.customerEmail.value = '';
        this.issueType.value = '';
        this.sessionNotes.value = '';
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showError(message) {
        this.showNotification(message, 'error');
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 4000;
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new OnlineHumanInterface();
});

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);
