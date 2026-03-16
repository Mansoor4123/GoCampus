import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Brain, User, Loader2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Use the local worker file copied from node_modules, ensuring 100% offline functionality
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am the Go Campus Academic Advisor. I am trained on the 2025-2026 Academic Calendar. Ask me anything!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pdfText, setPdfText] = useState('');
  const [pdfReady, setPdfReady] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Extract text from the PDF precisely once on mount
  useEffect(() => {
    async function loadPDF() {
      try {
        const loadingTask = pdfjsLib.getDocument('/ACADEMIC CALENDAR 2025-2026_20250618110640.pdf');
        const pdf = await loadingTask.promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          fullText += pageText + ' \n';
        }
        
        setPdfText(fullText.trim());
        setPdfReady(true);
      } catch (err) {
        console.error("Failed to load PDF context:", err);
      }
    }
    loadPDF();
  }, []);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const systemPrompt = `You are the Senior Go Campus Academic Advisor. 
You are acting as a multimodal AI agent analyzing the following complete Academic Calendar document context.

--- FULL DOCUMENT CONTEXT ---
${pdfText}
-----------------------------

Rules:
1. "ETE" means End Term Examination. "MTE" means Mid Term Examination. "MST" means Mid Semester Test.
2. Answer the user's question based strictly on the full document context provided above.
3. If the information is not present, clearly state that the calendar does not provide those details.
4. Keep your responses professional, authoritative, and helpful. 
5. Bold key dates or terms using **markdown**.
6. Do NOT mention being an AI or how you process data. Just answer the query.`;

      // Build message array for Ollama API
      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMsg }
      ];

      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2', // Updated to match the user's local model
          messages: apiMessages,
          stream: false,
          options: { temperature: 0 }
        })
      });

      if (!res.ok) throw new Error('Ollama API Error');
      const data = await res.json();
      
      setMessages(prev => [...prev, { role: 'assistant', content: data.message.content }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: '⚠️ Sorry, I am having trouble connecting to my local AI brain (Ollama). Make sure it is running locally with CORS enabled: `OLLAMA_ORIGINS="*" ollama serve`' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 hover:shadow-cyan-500/40 transition-all hover:scale-110 z-50 ${isOpen ? 'scale-0 opacity-0 pointer-events-none' : 'scale-100 opacity-100'}`}
      >
        <MessageCircle size={24} className="text-white" />
      </button>

      {/* Chat Window */}
      <div className={`fixed bottom-24 right-6 w-[400px] h-[600px] max-h-[80vh] mesh-gradient border border-white/10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col z-50 overflow-hidden transition-all duration-500 origin-bottom-right ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-10 pointer-events-none'}`}>
        
        {/* Header with Glass Effect */}
        <div className="p-5 border-b border-white/5 flex justify-between items-center glass-morphism relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-50"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)] animate-float">
              <Brain size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Campus AI Dean</h3>
              <p className="text-[10px] text-primary-light flex items-center gap-1.5 font-medium uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse shadow-[0_0_8px_#10b981]"></span>
                Neural Engine Active
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/10 transition-all hover:rotate-90 duration-300"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Layout */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 scroll-smooth custom-scrollbar">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`max-w-[85%] rounded-2xl p-4 text-[14px] leading-relaxed shadow-lg relative group ${msg.role === 'user' ? 'bg-gradient-to-br from-primary to-neon-blue text-white rounded-tr-sm glow-cyan' : 'bg-white/5 backdrop-blur-md text-slate-200 border border-white/10 rounded-tl-sm card-shine'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 mb-2">
                    <Brain size={16} className="text-primary-light" />
                  </div>
                )}
                
                <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-strong:text-cyan-400">
                  {msg.content}
                </div>
                
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0 mb-2 ml-auto">
                    <User size={16} className="text-white" />
                  </div>
                )}
                
                {/* Micro-interaction: Timestamp hint on hover */}
                <div className="absolute -bottom-5 right-0 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-slate-500 font-medium">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-in fade-in duration-300">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl rounded-tl-sm p-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSend} className="p-6 glass-morphism border-t border-white/10 shrink-0">
          <div className="relative flex items-center gap-3">
            <div className="flex-1 relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Query the campus brain..."
                className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-2xl pl-5 pr-4 py-4 focus:outline-none focus:border-primary/50 placeholder-slate-500 transition-all focus:bg-white/10 focus:ring-4 focus:ring-primary/5 shadow-inner"
                disabled={loading}
              />
              <div className="absolute inset-0 rounded-2xl border border-primary/20 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || loading || !pdfReady}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white disabled:opacity-30 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-cyan-400/40 shrink-0"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} className="ml-0.5" />}
            </button>
          </div>
          {!pdfReady && (
            <p className="text-[10px] text-center text-warning mt-3 font-bold uppercase tracking-tighter animate-pulse">
              System Initialization: Mapping Document Nodes...
            </p>
          )}
        </form>
      </div>
    </>
  );
}
