import { Fragment, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext.js';
import { ToastContext } from '../context/ToastContext.js';
import { PROMPT_SUGGESTIONS } from '../data/options.js';
import { getAIResponseAsync } from '../utils/ai.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

const HEADER_STYLE = {
  borderBottom: '1px solid var(--line)',
  paddingBottom: 16,
  marginBottom: 16,
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

// Shows "\n" in a reply as a line break.
function ChatText({ text }) {
  return text.split('\n').map((line, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {line}
    </Fragment>
  ));
}

export default function AIAssistant() {
  usePageTitle('AI Assistant — StudyFlow');
  const { tasks, firstName, setTaskSubtasks } = useContext(StoreContext);
  const { showToast } = useContext(ToastContext);
  const [searchParams, setSearchParams] = useSearchParams();

  const [messages, setMessages] = useState(() => [
    { id: 0, role: 'assistant', text: `Hello ${firstName}! ✦ I'm your StudyFlow assistant. What can I help you work on today?` },
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const nextId = useRef(1);
  const busy = useRef(false); // blocks a second question while one is being answered
  const refocusInput = useRef(false);
  const handledPrompt = useRef(false);
  const messageList = useRef(null);
  const inputBox = useRef(null);

  const addMessage = useCallback((role, text) => {
    const id = nextId.current;
    nextId.current += 1;
    setMessages((prev) => [...prev, { id, role, text }]);
  }, []);

  const sendMessage = useCallback(
    (rawText) => {
      const text = rawText.trim();
      if (!text || busy.current) return;
      busy.current = true;
      addMessage('user', text);
      setInput('');
      setIsThinking(true);

      // getAIResponseAsync returns a Promise that resolves after a short "thinking" delay.
      getAIResponseAsync(text, tasks)
        .then((result) => {
          addMessage('assistant', result.reply);
          if (result.breakdown) setTaskSubtasks(result.breakdown.taskId, result.breakdown.steps);
          if (result.toast) showToast(result.toast);
        })
        .catch(() => addMessage('assistant', 'Sorry, I could not process that right now. Please try again.'))
        .finally(() => {
          busy.current = false;
          refocusInput.current = true;
          setIsThinking(false);
        });
    },
    [tasks, addMessage, setTaskSubtasks, showToast],
  );

  // Arriving from "Break into steps" on the Tasks page (/ai?prompt=...): ask that question once,
  // then remove it from the address so a refresh doesn't ask again. The handledPrompt flag stops
  // it being asked twice before the address has been cleared.
  useEffect(() => {
    const prompt = searchParams.get('prompt');
    if (!prompt) {
      handledPrompt.current = false;
      return;
    }
    if (handledPrompt.current) return;
    handledPrompt.current = true;
    setSearchParams({}, { replace: true });
    sendMessage(prompt);
  }, [searchParams, setSearchParams, sendMessage]);

  // Keep the newest message in view.
  useEffect(() => {
    if (messageList.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [messages, isThinking]);

  // Put the cursor back in the box once the answer arrives.
  useEffect(() => {
    if (!isThinking && refocusInput.current) {
      refocusInput.current = false;
      inputBox.current?.focus();
    }
  }, [isThinking]);

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <div className="chat-card">
        <div style={HEADER_STYLE}>
          <span style={{ fontSize: 24, color: 'var(--blue)' }}>✦</span>
          <div>
            <h3 style={{ font: '700 20px Outfit, sans-serif', margin: 0, color: 'var(--ink)' }}>StudyFlow AI Assistant</h3>
            <small style={{ color: 'var(--muted)' }}>Smart suggestions based on your deadlines &amp; priorities</small>
          </div>
        </div>

        <div className="chat-messages" ref={messageList} aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`chat-bubble ${message.role}`}>
              <ChatText text={message.text} />
            </div>
          ))}
          {isThinking && (
            <div className="chat-bubble assistant" aria-label="Assistant is typing">
              <div className="typing-dots"><span /><span /><span /></div>
            </div>
          )}
        </div>

        <div className="prompt-suggestions">
          {PROMPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.label}
              type="button"
              className="prompt-chip"
              disabled={isThinking}
              onClick={() => sendMessage(suggestion.prompt)}
            >
              {suggestion.label}
            </button>
          ))}
        </div>

        <form className="chat-input-bar" onSubmit={handleSubmit}>
          <input
            ref={inputBox}
            type="text"
            className="chat-input"
            placeholder="Ask what to work on next..."
            aria-label="Message the assistant"
            required
            disabled={isThinking}
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button className="button button-primary button-small" type="submit">Send <span>→</span></button>
        </form>
      </div>
    </>
  );
}
