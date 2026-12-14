import React, { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';
import { Loader2 } from 'lucide-react';

const ChatWindow = ({ messages, isThinking, thinkingText }) => {
    const bottomRef = useRef(null);

    // Auto-scroll to bottom whenever messages or thinking state changes
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isThinking, thinkingText]);

    return (
        <div style={{ 
            flex: 1, 
            padding: '2rem 4rem', 
            background: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            width: '100%'
        }}>
            {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
            ))}

            {isThinking && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    background: 'white',
                    borderRadius: '12px',
                    color: '#64748b',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    border: '1px solid #e2e8f0',
                    maxWidth: 'fit-content',
                    marginBottom: '1rem'
                }}>
                    <Loader2 size={16} className="spinner" style={{ animation: 'spin 1s linear infinite' }} />
                    <span style={{ fontSize: '0.9rem' }}>{thinkingText || 'Thinking...'}</span>
                    
                    <style>{`
                        @keyframes spin { 100% { transform: rotate(360deg); } }
                    `}</style>
                </div>
            )}
            
            <div ref={bottomRef} />
        </div>
    );
};

export default ChatWindow;
