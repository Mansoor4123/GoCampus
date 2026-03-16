import { useState, useRef, useEffect } from 'react';
import { X, Brain, Send, Loader2, User, BookOpen } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

export default function NotebookModal({ isOpen, onClose, note }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pdfVectors, setPdfVectors] = useState([]); // [{ text, embedding }]
  const [extracting, setExtracting] = useState(true);
  const [indexingProgress, setIndexingProgress] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    
    // Reset state on open
    setMessages([{ 
      role: 'assistant', 
      content: `Hi! I'm your AI tutor for **${note.title}**. What would you like to know about it? Try asking me to summarize it, or to give you a pop quiz!` 
    }]);
    setExtracting(true);

    async function extractContext() {
      let combinedText = note.content || ''; // Always include the text content written by the teacher

      // If there is an attached PDF file, extract it
      if (note.fileUrl && note.fileUrl.endsWith('.pdf')) {
        try {
          const loadingTask = pdfjsLib.getDocument(`http://localhost:8080${note.fileUrl}`);
          const pdf = await loadingTask.promise;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            combinedText += '\n' + textContent.items.map(item => item.str).join(' ');
          }
        } catch (err) {
          console.error("Failed to load PDF context inline:", err);
          combinedText += "\n[Failed to extract text from attached PDF.]";
        }
      }
      
      const rawChunks = combinedText.split(/\n\s*\n/).filter(c => c.trim().length > 20);
      const refinedChunks = [];
      for (const chunk of rawChunks) {
          if (chunk.length > 500) {
              const subChunks = chunk.match(/[^.?!]+[.?!]+[\])'"`’”]*|.+/g) || [chunk];
              let currentStr = '';
              for (const sc of subChunks) {
                  if ((currentStr + sc).length > 400) { refinedChunks.push(currentStr.trim()); currentStr = sc; } 
                  else { currentStr += ' ' + sc; }
              }
              if (currentStr.trim()) refinedChunks.push(currentStr.trim());
          } else { refinedChunks.push(chunk.trim()); }
      }

      const finalVectors = [];
      for (let i = 0; i < refinedChunks.length; i++) {
          setIndexingProgress(Math.round(((i + 1) / refinedChunks.length) * 100));
          try {
              const res = await fetch('http://localhost:11434/api/embeddings', {
                  method: 'POST',
                  body: JSON.stringify({ model: 'mxbai-embed-large', prompt: refinedChunks[i] })
              });
              if (res.ok) {
                  const { embedding } = await res.json();
                  finalVectors.push({ text: refinedChunks[i], embedding });
              }
          } catch (e) { console.error(e); }
      }
      
      setPdfVectors(finalVectors);
      setExtracting(false);
    }

    extractContext();
  }, [isOpen, note]);

  const cosineSimilarity = (vecA, vecB) => {
    let dotProduct = 0, normA = 0, normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  };

  const getSemanticChunks = async (query, vectors) => {
    try {
        const res = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            body: JSON.stringify({ model: 'mxbai-embed-large', prompt: query })
        });
        if (!res.ok) return [];
        const { embedding: qVec } = await res.json();
        const scored = vectors.map(v => ({ text: v.text, score: cosineSimilarity(qVec, v.embedding) }));
        scored.sort((a,b) => b.score - a.score);
        return scored.slice(0, 5).map(s => s.text);
    } catch(e) { return []; }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading || extracting) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const topChunks = await getSemanticChunks(userMsg, pdfVectors);
      const combinedContext = topChunks.join('\n\n---\n\n');

      const systemPrompt = `You are a Senior Academic Tutor for the course: ${note.title}.
Your goal is to help the student master the material provided below.

--- DOCUMENT SOURCE CONTEXT ---
${combinedContext || "[The document is empty or unreadable]"}
--------------------------------

Rules:
1. Answer strictly based on the provided context. If information is missing, admit it.
2. If asked for a "quiz", provide 3 challenging multiple-choice questions with answers hidden at the bottom.
3. Use a nurturing, academic tone. Use markdown for lists and bold text.`;

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMsg }
      ];

      const res = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama3.2', // Strict offline requirement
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
        content: '*⚠️ Could not connect to local Ollama (llama3.2).* Make sure the server is running on localhost:11434 with CORS enabled.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
      <div className="mesh-gradient border border-white/10 rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col shadow-[0_30px_60px_rgba(0,0,0,0.6)] overflow-hidden animate-in zoom-in-95 duration-500">
        
        {/* Header with Premium Glass Effect */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between glass-morphism relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-accent/10 to-primary/10 opacity-50"></div>
          <div className="flex items-center gap-5 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center shadow-[0_0_25px_rgba(139,92,246,0.4)] animate-float">
              <BookOpen size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white leading-tight tracking-tight">AI Learning Lab</h2>
              <div className="text-sm text-slate-400 mt-1 flex items-center gap-3">
                <span className="bg-white/5 px-3 py-1 rounded-full border border-white/10 text-slate-200 font-medium">{note.title}</span>
                {extracting && (
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-warning/10 border border-warning/20">
                    <Loader2 size={12} className="animate-spin text-warning" />
                    <span className="text-[10px] text-warning font-bold uppercase tracking-widest">Indexing Knowledge: {indexingProgress}%</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-all hover:rotate-90 bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5">
            <X size={24} />
          </button>
        </div>

        {/* Main Content Area: Split 50/50 Document View and Chat View */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          
          {/* Document Content View (Left Side) */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-white/5 bg-black/20 flex flex-col relative">
            <div className="p-4 border-b border-white/5 glass-morphism shrink-0 z-10">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Document Workspace</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
              {note.fileUrl && note.fileUrl.endsWith('.pdf') ? (
                 <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                    <iframe 
                      src={`http://localhost:8080${note.fileUrl}`} 
                      className="w-full h-full bg-white"
                      title="PDF Viewer"
                    />
                 </div>
              ) : (
                <div className="bg-white/5 rounded-3xl p-8 border border-white/10 h-full card-shine">
                   <h1 className="text-2xl font-black text-white mb-6 glow-text tracking-tight">{note.title}</h1>
                   <div className="prose prose-invert prose-base max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap">
                     {note.content}
                   </div>
                   {note.fileUrl && (
                     <div className="mt-12 p-5 bg-primary/10 rounded-2xl flex items-center justify-between border border-primary/20 hover:bg-primary/20 transition-colors">
                       <span className="text-sm text-slate-200 font-bold">Supplemental Resource Detected</span>
                       <a href={`http://localhost:8080${note.fileUrl}`} target="_blank" rel="noreferrer" className="px-5 py-2.5 bg-primary text-white text-xs rounded-xl font-black hover:scale-105 transition-transform shadow-lg shadow-primary/30">DOWNLOAD PDF</a>
                     </div>
                   )}
                </div>
              )}
            </div>
          </div>

          {/* Chat View (Right Side) */}
          <div className="w-full md:w-1/2 flex flex-col h-full bg-black/40 relative">
            <div className="p-4 border-b border-white/5 glass-morphism shrink-0 z-10 flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Neural Interaction</h3>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" style={{ animationDelay: '200ms' }}></div>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-5 duration-500`}>
                  <div className={`max-w-[90%] rounded-2xl p-5 text-[15px] leading-relaxed shadow-xl relative group ${msg.role === 'user' ? 'bg-gradient-to-br from-accent to-purple-600 text-white rounded-tr-none glow-purple' : 'bg-white/5 backdrop-blur-md text-slate-200 border border-white/10 rounded-tl-none card-shine'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0 mb-3">
                        <Brain size={18} className="text-accent-light" />
                      </div>
                    )}
                    
                    <div className="prose prose-invert prose-sm prose-p:leading-relaxed prose-pre:bg-black/50 max-w-none w-full">
                      {msg.content}
                    </div>
                    
                    {msg.role === 'user' && (
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0 mb-3 ml-auto">
                        <User size={18} className="text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {loading && (
                 <div className="flex justify-start">
                   <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center gap-2 backdrop-blur-md">
                     <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }}></span>
                     <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }}></span>
                     <span className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }}></span>
                   </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-8 border-t border-white/10 glass-morphism shrink-0">
              <div className="relative flex items-center gap-4 group">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={extracting ? "Tutor is synchronizing..." : "Ask your neural tutor..."}
                    className="w-full bg-white/5 border border-white/10 text-white text-sm rounded-2xl pl-6 pr-14 py-4.5 focus:outline-none focus:border-accent/50 placeholder-slate-500 transition-all focus:bg-white/10 focus:ring-8 focus:ring-accent/5"
                    disabled={loading || extracting}
                  />
                  <div className="absolute inset-0 rounded-2xl border border-accent/20 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>
                </div>
                <button
                  type="submit"
                  disabled={!input.trim() || loading || extracting}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center text-white shadow-lg shadow-accent/30 disabled:opacity-20 hover:scale-105 active:scale-95 transition-all"
                >
                  {loading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} className="ml-1" />}
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
