import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, MessageSquarePlus, UserCircle } from 'lucide-react';
import { useChatbot } from '../hooks/useChatbot';
import ChatWindow from '../components/Chat/ChatWindow';
import ChatInput from '../components/Chat/ChatInput';
import DynamicForm from '../components/ui/DynamicForm';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const { messages, isThinking, thinkingText, sendMessage, handleSduiFormSubmit, resetChat, sessionData } = useChatbot();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: '#0f172a', color: '#f8fafc', overflow: 'hidden' }}>
            {/* Top Header */}
            <div style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2rem', background: 'rgba(30, 41, 59, 0.5)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }}>
                {/* Logo */}
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0, background: 'linear-gradient(to right, #818cf8, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '0.5px' }}>
                    Gov AI Portal
                </h2>

                {/* Right Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button 
                        onClick={resetChat}
                        style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: '8px', cursor: 'pointer', color: '#818cf8', fontWeight: '600', transition: 'all 0.2s' }}
                        onMouseOver={(e) => e.target.style.background = 'rgba(99, 102, 241, 0.2)'}
                        onMouseOut={(e) => e.target.style.background = 'rgba(99, 102, 241, 0.1)'}
                    >
                        <MessageSquarePlus size={18} /> New Chat
                    </button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)', color: 'white', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1rem', boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)' }} title={user?.email}>
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '0.9rem' }}>
                            {user?.name || 'User'}
                        </div>
                        <button 
                            onClick={handleLogout}
                            style={{ padding: '0.4rem', marginLeft: '0.5rem', display: 'flex', alignItems: 'center', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', color: '#ef4444', cursor: 'pointer', transition: 'all 0.2s' }}
                            onMouseOver={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.2)'}
                            onMouseOut={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.1)'}
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                    <ChatWindow 
                        messages={messages} 
                        isThinking={isThinking} 
                        thinkingText={thinkingText} 
                    />
                    
                    {/* SDUI Dynamic Form Rendering */}
                    {sessionData?.sduiFields && (
                        <div style={{ padding: '0 4rem 2rem 4rem', flexShrink: 0, width: '100%' }}>
                            <DynamicForm 
                                fields={sessionData.sduiFields} 
                                onSubmit={handleSduiFormSubmit} 
                                loading={isThinking}
                            />
                        </div>
                    )}
                </div>

                <ChatInput onSend={sendMessage} disabled={isThinking} />
            </div>
        </div>
    );
};

export default Dashboard;
