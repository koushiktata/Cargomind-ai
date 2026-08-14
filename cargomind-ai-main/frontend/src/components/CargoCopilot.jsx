import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, User, Sparkles } from 'lucide-react';

export default function CargoCopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello. I am the CargoMind AI Agent. Ask me to query the PostgreSQL database or explain any forensic anomaly across the global fleet.' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');

    // Simulate AI thinking and responding
    setTimeout(() => {
      let aiResponse = "I have queried the database. There are no notable anomalies matching your criteria.";
      
      const lowerInput = userMsg.toLowerCase();
      if (lowerInput.includes('shp-8924') || lowerInput.includes('8924') || lowerInput.includes('trust')) {
        aiResponse = "I analyzed the forensic report for SHP-8924. The Trust Score dropped to 42.5 because the Isolation Forest ML model detected a 4.2G vibration spike, and the CV engine confirmed a 31.8% pixel deviation on the destination seal, confirming tampering.";
      } else if (lowerInput.includes('invoice') || lowerInput.includes('fraud')) {
        aiResponse = "Running NLP pipeline query... I found 1 high-risk invoice today. SHP-8924's commercial invoice requested 1,400 units, but the customs declaration only listed 1,200 units. The Zero-Shot transformer classified this as a 'forged document' with 85% confidence.";
      } else if (lowerInput.includes('fleet') || lowerInput.includes('status')) {
        aiResponse = "The global fleet trust index is currently at 96.4%. We are actively tracking 4,208 shipments. 14 exhibit behavioral anomalies, but only 2 require critical review.";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    }, 1200);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.4)] z-50 ${isOpen ? 'hidden' : ''}`}
      >
        <Sparkles className="text-white" size={24} />
      </motion.button>

      {/* Chat Window Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-8 right-8 w-96 h-[500px] glass-panel-highlight border border-primary/30 rounded-2xl flex flex-col z-50 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="bg-primary/20 backdrop-blur-md p-4 border-b border-primary/20 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot className="text-primary" size={20} />
                <h3 className="text-white font-bold text-sm tracking-wide">Cargo Copilot</h3>
                <span className="bg-success/20 text-success text-[10px] px-2 py-0.5 rounded-full border border-success/30 font-mono">ONLINE</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-textMuted hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/40">
              {messages.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${msg.role === 'user' ? 'bg-panelHighlight border-white/10 text-white' : 'bg-primary/20 border-primary/30 text-primary'}`}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={`p-3 rounded-xl max-w-[80%] text-sm leading-relaxed ${msg.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white/5 text-textMuted border border-white/5 rounded-tl-none'}`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 border-t border-white/10 bg-panel/50">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about anomalies, SHP-8924, etc..." 
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors placeholder:text-textMuted/50"
                />
                <button 
                  type="submit" 
                  disabled={!input.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary/20 hover:bg-primary/40 disabled:opacity-50 text-primary rounded-lg transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
