import { useState, useRef, useEffect } from 'react';
import type { Message, ChatState } from '../types/chat';
import { sendMessage, isConfigured, getMissingConfig } from '../services/azureAgent';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ConfigWarning } from './ConfigWarning';
import './Chat.css';

export function Chat() {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    error: null,
    threadId: null,
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const configured = isConfigured();
  const missingConfig = getMissingConfig();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages]);

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    try {
      const response = await sendMessage(content, state.threadId);

      const assistantMessage: Message = {
        id: response.id,
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, assistantMessage],
        isLoading: false,
        threadId: response.threadId,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  };

  const handleNewChat = () => {
    setState({
      messages: [],
      isLoading: false,
      error: null,
      threadId: null,
    });
  };

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="header-content">
          <h1>🤖 Azure AI Agent Chat</h1>
          <p>Powered by Azure AI Foundry</p>
        </div>
        <button className="new-chat-button" onClick={handleNewChat}>
          + New Chat
        </button>
      </header>

      {!configured ? (
        <ConfigWarning missingVars={missingConfig} />
      ) : (
        <>
          <div className="messages-container">
            {state.messages.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">💬</div>
                <h2>Start a conversation</h2>
                <p>Send a message to begin chatting with your Azure AI Agent</p>
              </div>
            ) : (
              <>
                {state.messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {state.isLoading && (
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                )}
              </>
            )}
            {state.error && (
              <div className="error-message">
                <span>⚠️</span> {state.error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <ChatInput onSend={handleSend} disabled={state.isLoading} />
        </>
      )}
    </div>
  );
}
