import React, { useState, useRef, useEffect } from 'react';
import { getChatResponse } from '../services/geminiService';
import { Message } from '../types';
import { useDarkMode } from '../contexts/DarkModeContext';

interface ChatScreenProps {
  onBack: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ onBack }) => {
  const { darkMode } = useDarkMode();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hi there! 🌱 I'm Flora, your AI plant expert. Ask me anything about plant care, identification, or gardening tips!", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = { role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await getChatResponse(
        messages.map(m => ({ role: m.role, content: m.content })),
        input
      );
      setMessages(prev => [...prev, { role: 'model', content: response, timestamp: Date.now() }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I'm having trouble connecting right now. Please try again.", timestamp: Date.now() }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickQuestions = [
    "How often should I water my plants?",
    "Why are my plant leaves turning yellow?",
    "Best indoor plants for beginners",
  ];

  return (
    <div className={`min-h-screen flex flex-col pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 pt-12 pb-6 px-5 shrink-0">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack} 
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center btn-icon-fluid"
          >
            <i className="fas fa-arrow-left text-white"></i>
          </button>
          <div className="flex items-center gap-3 flex-1">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <i className="fas fa-robot text-white"></i>
            </div>
            <div>
              <h1 className="text-white font-bold">Flora</h1>
              <p className="text-emerald-100 text-xs">AI Plant Expert</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <span className="text-emerald-100 text-xs">Online</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex mb-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 shrink-0 self-end ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
                <i className="fas fa-leaf text-emerald-600 text-xs"></i>
              </div>
            )}
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-br-sm' 
                : darkMode ? 'bg-gray-800 text-gray-200 rounded-bl-sm' : 'bg-white text-gray-700 rounded-bl-sm shadow-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex mb-4 justify-start">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 shrink-0 self-end ${darkMode ? 'bg-emerald-900' : 'bg-emerald-100'}`}>
              <i className="fas fa-leaf text-emerald-600 text-xs"></i>
            </div>
            <div className={`px-4 py-3 rounded-2xl rounded-bl-sm flex gap-1.5 ${darkMode ? 'bg-gray-800' : 'bg-white shadow-sm'}`}>
              <div className={`w-2 h-2 rounded-full animate-bounce ${darkMode ? 'bg-gray-500' : 'bg-gray-300'}`}></div>
              <div className={`w-2 h-2 rounded-full animate-bounce [animation-delay:0.15s] ${darkMode ? 'bg-gray-500' : 'bg-gray-300'}`}></div>
              <div className={`w-2 h-2 rounded-full animate-bounce [animation-delay:0.3s] ${darkMode ? 'bg-gray-500' : 'bg-gray-300'}`}></div>
            </div>
          </div>
        )}

        {/* Quick Questions - show only at start */}
        {messages.length === 1 && (
          <div className="mt-4">
            <p className={`text-xs text-center mb-3 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Quick questions</p>
            <div className="space-y-2">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => setInput(q)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm quick-q-fluid border ${darkMode ? 'bg-gray-800 text-gray-300 border-gray-700' : 'bg-white text-gray-600 shadow-sm border-gray-100'}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={`sticky bottom-20 left-0 right-0 p-4 border-t ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-50 border-gray-100'}`}>
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your plants..."
            className={`flex-1 px-4 py-3 border rounded-full text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none ${darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-200'}`}
          />
          <button 
            type="submit"
            disabled={!input.trim()}
            className="w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-200 disabled:opacity-50 disabled:shadow-none send-btn-fluid"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  );
};
