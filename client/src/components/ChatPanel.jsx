import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/api.js';

export function ChatPanel({ location, profile, aqiData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am your AirAware Assistant. Feel free to ask specific questions about your daily plan, such as "Is it safe for my toddler to play outside this evening?" or "What ventilation window is best today?".',
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || loading || !location) return;

    const userText = inputVal.trim();
    setInputVal('');
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(userText, location, profile);
      let assistantText = res.response || 'Guidance received.';
      if (typeof assistantText === 'string') {
        try {
          const parsed = JSON.parse(assistantText);
          assistantText = parsed.answer || assistantText;
        } catch {
          // Fallback and plain-text responses are already display-ready.
        }
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: assistantText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `The assistant could not respond: ${err.message || 'Please check your connection and try again.'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="chat-widget" aria-label="Air Quality Assistant Q&A">
      {!isOpen && (
        <button
          type="button"
          className="chat-toggle-btn btn btn--primary"
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          Ask Assistant
        </button>
      )}

      {isOpen && (
        <div className="chat-window" role="dialog" aria-labelledby="chat-heading">
          <div className="chat-window__header">
            <h3 id="chat-heading">AirAware Assistant</h3>
            <button
              type="button"
              className="chat-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close Assistant Panel"
            >
              ✕
            </button>
          </div>

          <div className="chat-messages" role="log" aria-live="polite">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`chat-bubble chat-bubble--${m.role}`}
              >
                <span className="sr-only">{m.role === 'user' ? 'You:' : 'Assistant:'}</span>
                <p>{m.text}</p>
              </div>
            ))}
            {loading && (
              <div className="chat-bubble chat-bubble--assistant chat-bubble--loading">
                <span>Assistant is evaluating current AQI...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="chat-input-bar" autoComplete="off">
            <label htmlFor="chat-input" className="sr-only">Type your question</label>
            <input
              id="chat-input"
              name="airaware-question"
              type="text"
              autoComplete="off"
              placeholder={location ? "Ask a question..." : "Select location first..."}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={loading || !location}
            />
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading || !inputVal.trim() || !location}
            >
              Send
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}
export default ChatPanel;
