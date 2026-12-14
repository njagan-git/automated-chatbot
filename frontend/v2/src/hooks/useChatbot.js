import { useState, useCallback, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export const useChatbot = () => {
    const { user } = useAuth();
    const CHAT_STORAGE_KEY = `gov_chatbot_messages_${user?.id || 'guest'}`;

    const [messages, setMessages] = useState(() => {
        const savedMessages = localStorage.getItem(CHAT_STORAGE_KEY);
        if (savedMessages) {
            try {
                return JSON.parse(savedMessages);
            } catch (e) {
                console.error("Failed to parse saved chat history", e);
            }
        }
        return [
            {
                id: Date.now().toString(),
                type: 'bot',
                text: 'Hello! I am your Government Services Assistant. I can help you with VAHAN vehicle searches, vehicle registrations, ownership transfers, E-ID registration, and E-ID searches. How can I help you today?',
                isHtml: false,
                imageUrl: null
            }
        ];
    });

    useEffect(() => {
        localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    }, [messages, CHAT_STORAGE_KEY]);
    const [isThinking, setIsThinking] = useState(false);
    const [thinkingText, setThinkingText] = useState('');
    const [currentTaskState, setCurrentTaskState] = useState('idle');
    const [sessionData, setSessionData] = useState({});

    const addMessage = useCallback((text, type = 'bot', isHtml = false, imageUrl = null) => {
        setMessages(prev => [...prev, {
            id: Date.now().toString() + Math.random().toString(),
            text,
            type,
            isHtml,
            imageUrl
        }]);
    }, []);

    const callAutomation = async (taskType, data) => {
        try {
            const response = await api.post(`/automation/execute`, { taskType, ...data });
            return response.data;
        } catch (error) {
            console.error(`Automation Error [${taskType}]:`, error);
            throw new Error(error.response?.data?.message || `Failed to execute ${taskType}`);
        }
    };

    const processSduiResponse = (result) => {
        const displayMessage = result.message || result.reply;
        if (displayMessage) {
            addMessage(displayMessage, 'bot', true);
        }

        if (result.status === 'requires_input' && result.fields && result.fields.length > 0) {
            setCurrentTaskState('awaiting_sdui_form');
            setSessionData(prev => ({
                ...prev,
                ...result.sessionData,
                sduiFields: result.fields,
                currentTask: result.task
            }));
        } 
        else if (result.status === 'ready_for_automation') {
            setSessionData(result.sessionData);
            executeAutomation(result.task, result.sessionData);
        }
        else if (result.status === 'completed') {
            if (result.screenshot) {
                 addMessage(`<img src="${result.screenshot}" alt="result" style="width: 100%; border-radius: 8px;" />`, 'bot', true);
            }
            setCurrentTaskState('idle');
            setSessionData({});
        }
        else {
            setCurrentTaskState('idle');
            setSessionData({});
        }
    };

    const executeAutomation = async (task, payload) => {
        setIsThinking(true);
        setThinkingText('Executing automation...');
        try {
            const result = await callAutomation(task, payload);
            processSduiResponse(result);
        } catch (error) {
            addMessage(`Automation Failed: ${error.message}`, 'error');
            setCurrentTaskState('idle');
            setSessionData({});
        } finally {
            setIsThinking(false);
            setThinkingText('');
        }
    };

    const handleSduiFormSubmit = async (formData) => {
        const userSummary = Object.entries(formData).map(([k,v]) => `**${k}:** ${v}`).join(', ');
        addMessage(`[Form Submitted]<br>${userSummary}`, 'user', true);

        const payload = {
            ...sessionData,
            ...formData
        };

        setCurrentTaskState('executing');
        setSessionData(prev => ({ ...prev, sduiFields: null }));

        executeAutomation(sessionData.currentTask, payload);
    };

    const sendMessage = async (text) => {
        if (!text.trim()) return;

        addMessage(text, 'user');

        if (text.trim().toUpperCase() === 'QUIT') {
            resetChat();
            return;
        }
        
        if (currentTaskState !== 'idle') {
            addMessage(`Please fill out the form below to continue. Or type 'QUIT' to cancel.`, 'bot');
            return;
        }

        setIsThinking(true);
        setThinkingText('AI is thinking...');

        try {
            const response = await api.post('/brain/process', { text });
            processSduiResponse(response.data);
        } catch (error) {
            console.error("Chatbot Error:", error);
            addMessage(` **Something went wrong:** ${error.message}`, 'error', true);
            setCurrentTaskState('idle');
            setSessionData({});
        } finally {
            setIsThinking(false);
            setThinkingText('');
        }
    };

    const resetChat = () => {
        setCurrentTaskState('idle');
        setSessionData({});
        setMessages([{
            id: Date.now().toString(),
            type: 'bot',
            text: 'Chat has been reset. How can I help you?',
            isHtml: false
        }]);
    };

    return {
        messages,
        isThinking,
        thinkingText,
        sendMessage,
        handleSduiFormSubmit,
        resetChat,
        sessionData,
        currentTaskState
    };
};
