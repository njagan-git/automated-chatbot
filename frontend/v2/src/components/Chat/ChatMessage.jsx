import React from 'react';
import DOMPurify from 'dompurify';

const ChatMessage = ({ message }) => {
    const isUser = message.type === 'user';
    const isError = message.type === 'error';
    const isSystem = message.type === 'system';

    const getBackground = () => {
        if (isUser) return '#047857'; // Emerald
        if (isError) return '#fee2e2'; // Light Red
        if (isSystem) return '#f1f5f9'; // Slate
        return '#E8EEEC'; // Bot Soft Grey
    };

    const getTextColor = () => {
        if (isUser) return 'white';
        if (isError) return '#ef4444';
        if (isSystem) return '#64748b';
        return '#1e293b';
    };

    return (
        <div style={{ 
            display: 'flex', 
            justifyContent: isUser ? 'flex-end' : 'flex-start',
            marginBottom: '1rem',
            width: '100%'
        }}>
            <div style={{
                maxWidth: '75%',
                padding: '1rem',
                borderRadius: '12px',
                background: getBackground(),
                color: getTextColor(),
                boxShadow: isUser || isSystem ? 'none' : '0 2px 4px rgba(0,0,0,0.05)',
                border: isUser ? 'none' : '1px solid #e2e8f0',
                lineHeight: '1.5'
            }}>
                {/* Text Content */}
                {message.isHtml ? (
                    <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(message.text) }} />
                ) : (
                    <div>{message.text}</div>
                )}

                {/* Captcha Image if present */}
                {message.imageUrl && (
                    <div style={{ marginTop: '0.75rem', padding: '0.5rem', background: '#f8fafc', borderRadius: '8px', display: 'inline-block' }}>
                        <img 
                            src={message.imageUrl} 
                            alt="Captcha" 
                            style={{ display: 'block', borderRadius: '4px' }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatMessage;
