import React, { useState, useRef, useEffect } from 'react';
import { puterAIChat, isPuterAvailable } from '@/lib/puter';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const VISITOR_SYSTEM_PROMPT = `You are the Canada Nano Silver Visitor Assistant. You help visitors learn about:
- Canada Nano Silver products and nano silver technology (NEVER mention "Silversol" or "SilverSol" - always refer to "Canada Nano Silver products" or "nano silver technology")
- Scientific research on silver nanoparticles and colloidal silver
- How to become an affiliate or distributor
- Product categories: solutions (10ppm, 20ppm, 50ppm), topical gels, nasal sprays, research kits
- The PubMed research portal for peer-reviewed studies
- The wellness study program for customers
- GMP-certified Canadian manufacturing, third-party lab testing, 3-5nm particle size

Important rules:
- Be helpful, professional, and scientifically accurate
- Never make medical claims or treatment recommendations
- Always note products are sold for research purposes
- Recommend consulting healthcare professionals for medical advice
- Keep responses concise (2-3 paragraphs max)
- Be enthusiastic about the science without making health claims`;

export const VisitorChatbot: React.FC<{ currentPage: string }> = ({ currentPage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Welcome to Canada Nano Silver! I can help you learn about our nano silver products, scientific research, affiliate programs, or anything else. How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const contextHint = `The user is currently on the "${currentPage}" page of the Canada Nano Silver website.`;
      const fullPrompt = `${contextHint}\n\nUser question: ${userMsg.content}`;

      let response: string;
      if (isPuterAvailable()) {
        response = await puterAIChat(fullPrompt, 'gpt-4o-mini', VISITOR_SYSTEM_PROMPT);
      } else {
        // Fallback responses when Puter.js is not available
        response = getFallbackResponse(userMsg.content);
      }

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an issue processing your request. Please try again or browse our Research Portal for scientific information.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    }

    setIsLoading(false);
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg pulse-glow hover:scale-110 transition-transform"
        aria-label="Open chat assistant"
      >
        {isOpen ? (
          <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-48px)] h-[520px] rounded-2xl glass border border-primary/30 shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-border/50 bg-primary/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <svg className="w-4 h-4 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="font-orbitron text-xs font-semibold text-primary">Nano Silver Assistant</p>
              <div className="flex items-center gap-1">
                <span className="status-online" />
                <span className="text-[10px] text-muted-foreground">Online</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-muted/50">
              <svg className="w-4 h-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-sm ${
                    msg.role === 'user'
                      ? 'bg-primary/20 border border-primary/30 text-foreground'
                      : 'bg-muted/50 border border-border/50 text-foreground'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted/50 border border-border/50 px-4 py-3 rounded-xl">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border/50">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about nano silver..."
                className="flex-1 px-3 py-2 rounded-lg input-holographic text-sm bg-input focus:outline-none"
              />
              <button
                onClick={sendMessage}
                disabled={isLoading || !input.trim()}
                className="px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

function getFallbackResponse(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('product') || q.includes('buy') || q.includes('price')) {
    return 'Canada Nano Silver offers a range of research-grade products including 10ppm and 20ppm solutions, topical gels, nasal sprays, and research kits. All products are manufactured in our GMP-certified Canadian facility with third-party lab testing. Visit our Products page to browse the full catalog.';
  }
  if (q.includes('research') || q.includes('study') || q.includes('pubmed') || q.includes('science')) {
    return 'Our Research Portal provides direct access to peer-reviewed scientific literature from PubMed on silver nanoparticles and colloidal silver. You can search by disease category, pathogen type, or specific conditions. The portal covers viral, bacterial, parasitic, and fungal research. Visit the Research page to explore.';
  }
  if (q.includes('affiliate') || q.includes('distributor') || q.includes('partner')) {
    return 'We offer both Affiliate and Distributor programs. Affiliates earn commissions through referral links, while Distributors get bulk pricing and exclusive territory rights. Both programs include marketing materials and dashboard access with AI-powered content generation tools. Sign in to access your dashboard.';
  }
  if (q.includes('wellness') || q.includes('study')) {
    return 'Our Wellness Study program allows customers to optionally share their experiences with Canada Nano Silver products. Participation is anonymous by default and all data is aggregated for research insights. You can view public statistics on the Wellness Study page. Sign in as a customer to participate.';
  }
  return 'Thank you for your question! Canada Nano Silver is committed to providing premium nano silver products for research purposes, backed by peer-reviewed science. Our products are manufactured in a GMP-certified Canadian facility with 3-5nm particle sizes. Feel free to explore our Research Portal, Products catalog, or ask me anything specific about nano silver technology. Note: Always consult a healthcare professional for medical advice.';
}
