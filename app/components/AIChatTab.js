"use client";
import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ThumbsUp, Eye, MousePointer, Share2, DollarSign } from 'lucide-react';

function AITab(){
  const newMessageRef = useRef(null); 
  const [isTyping, setIsTyping] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { 
      role: 'assistant', 
      text: 'Hello! I am your Meta Data AI. Ask me anything about your post engagement, ad spend, or content performance.',
      attachments: null
    }
  ]);

  // AUTO-SCROLL LOGIC
  useEffect(() => {
    if (newMessageRef.current) {
      newMessageRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const updatedHistory = [...chatHistory, { role: 'user', text: chatInput, attachments: null }];
    setChatHistory(updatedHistory);
    setChatInput('');
    setIsTyping(true);

    try{
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: chatInput }),
      });

      const data = await response.json();
      
      if (data.message) {
        setChatHistory(prev => [...prev, { 
          role: 'assistant', 
          text: data.message,
          // Attach results safely directly into this history item block if they exist
          attachments: data.results || null 
        }]);
      }
    } catch(error){
      console.error("AI Query failed:", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    /* AI INSIGHTS TAB */
    <div className="chat-tab flex flex-col bg-[#1C2541] rounded-xl border border-[#3A506B]/30 shadow-xl overflow-hidden">
        <div className="p-5 border-b border-[#3A506B]/30 bg-[#161D33] flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#E0A96D]" />
          <div>
            <h3 className="font-bold text-white">Meta AI Query Interface</h3>
            <p className="text-xs text-gray-400">Ask natural language questions to query your MongoDB documents</p>
          </div>
        </div>

      {/* Chat Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6">
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-2`}>
            <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xl rounded-xl p-4 text-sm shadow-md ${
                msg.role === 'user' 
                ? 'bg-[#E0A96D] text-[#0B132B] font-medium rounded-br-none' 
                : 'bg-[#0B132B] text-gray-200 border border-[#3A506B]/40 rounded-bl-none'
              }`}>
                {msg.text}
              </div>
            </div>

            {/* ATTACHMENT CARD RENDERING */}
            {msg.role === 'assistant' && msg.attachments && (
              <div className="w-full max-w-md bg-[#0B132B] rounded-xl border border-[#3A506B]/60 shadow-lg overflow-hidden ml-2 transition-all hover:border-[#E0A96D]/50">
                {/* Media Image / Fallback Container */}
                {msg.attachments.content?.media ? (
                  <img 
                    src={msg.attachments.content.media} 
                    alt="Post media attachment" 
                    className="w-full h-48 object-cover border-b border-[#3A506B]/40"
                    onError={(e) => { e.target.style.display = 'none'; }} // Gracefully hides broken links
                  />
                ) : (
                  <div className="w-full h-12 bg-[#161D33] border-b border-[#3A506B]/20 flex items-center px-4">
                    <span className="text-[10px] uppercase tracking-wider text-[#64DFDF] bg-[#64DFDF]/10 px-2 py-0.5 rounded-sm font-bold">
                      {msg.attachments.category || 'Data Node'}
                    </span>
                  </div>
                )}

                {/* Content Block */}
                <div className="p-4 space-y-3">
                  {msg.attachments.category && msg.attachments.content?.media && (
                    <span className="text-[10px] uppercase tracking-wider text-[#64DFDF] bg-[#64DFDF]/10 px-2 py-0.5 rounded-sm font-bold">
                      {msg.attachments.category}
                    </span>
                  )}
                  
                  {msg.attachments.content?.caption && (
                    <p className="text-xs text-gray-300 italic line-clamp-3 leading-relaxed">
                      "{msg.attachments.content.caption}"
                    </p>
                  )}

                  {/* Schema Metrics Summary Grid */}
                  {msg.attachments.metrics && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#3A506B]/30 text-xs text-gray-400">
                      <div className="flex items-center gap-1.5 bg-[#161D33] p-2 rounded-md">
                        <ThumbsUp className="h-3.5 w-3.5 text-blue-400" />
                        <span><strong>{msg.attachments.metrics.likes?.toLocaleString() || 0}</strong> Likes</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#161D33] p-2 rounded-md">
                        <Eye className="h-3.5 w-3.5 text-purple-400" />
                        <span><strong>{msg.attachments.metrics.impressions?.toLocaleString() || 0}</strong> Imps</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#161D33] p-2 rounded-md">
                        <MousePointer className="h-3.5 w-3.5 text-[#64DFDF]" />
                        <span><strong>{msg.attachments.metrics.clicks?.toLocaleString() || 0}</strong> Clicks</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#161D33] p-2 rounded-md">
                        <Share2 className="h-3.5 w-3.5 text-green-400" />
                        <span><strong>{msg.attachments.metrics.shares?.toLocaleString() || 0}</strong> Shares</span>
                      </div>
                      {msg.attachments.metrics.adSpend > 0 && (
                        <div className="flex items-center gap-1.5 bg-[#E0A96D]/10 p-2 rounded-md col-span-2 text-[#E0A96D] border border-[#E0A96D]/20">
                          <DollarSign className="h-3.5 w-3.5" />
                          <span>Ad Budget Spent: <strong>${msg.attachments.metrics.adSpend.toLocaleString()}</strong></span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Node Footer Info ID */}
                  {msg.attachments.postId && (
                    <div className="text-[10px] text-gray-500 font-mono text-right pt-1">
                      ID: {msg.attachments.postId}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Typing Loading Indicator Block */}
        {isTyping && (
          <div className="flex justify-start items-center space-x-2 bg-[#0B132B] border border-[#3A506B]/40 max-w-[80px] p-3 rounded-xl rounded-bl-none shadow-md">
            <span className="h-2 w-2 rounded-full bg-[#E0A96D] animate-bounce [animation-delay:-0.3s]"></span>
            <span className="h-2 w-2 rounded-full bg-[#E0A96D] animate-bounce [animation-delay:-0.15s]"></span>
            <span className="h-2 w-2 rounded-full bg-[#E0A96D] animate-bounce"></span>
          </div>
        )}
        
        <div ref={newMessageRef} />
      </div>

      {/* Chat Input form */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-[#3A506B]/30 bg-[#161D33] flex gap-3">
        <input 
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="e.g., Show me all fashion posts with over 1000 likes..."
          className="flex-1 bg-[#0B132B] border border-[#3A506B]/50 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#E0A96D] transition-colors"
        />
        <button 
          type="submit" 
          className="bg-[#E0A96D] text-[#0B132B] hover:bg-[#f1b87a] px-5 rounded-xl flex items-center justify-center transition-colors shadow-lg font-bold"
          >
            <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

export default AITab;