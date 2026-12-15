import React, { useState } from 'react';

const ChatInput = ({ onSend, disabled }) => {
    const [input, setInput] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim() && !disabled) {
            onSend(input);
            setInput('');
        }
    };

    return (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', background: '#181C20' }}>
            <form onSubmit={handleSubmit} className="chat-input-form" style={{ display: 'flex', gap: '0.5rem', padding: '1.5rem 4rem', width: '100%' }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={disabled}
                    placeholder={disabled ? "Please wait..." : "Ask me anything... (type 'QUIT' to cancel)"}
                    style={{ flex: 1, padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', outline: 'none', background: '#242B30', color: '#f8fafc', fontSize: '1rem' }}
                    autoComplete="off"
                />
                <button 
                    type="submit" 
                    disabled={disabled || !input.trim()}
                    style={{ padding: '0.85rem 1.5rem', background: '#047857', color: 'white', border: 'none', borderRadius: '10px', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1, fontWeight: '600', transition: 'all 0.2s' }}
                    onMouseOver={(e) => !disabled && (e.target.style.background = '#065F46')}
                    onMouseOut={(e) => !disabled && (e.target.style.background = '#047857')}
                >
                    Send ➤
                </button>
            </form>
        </div>
    );
};

export default ChatInput;
