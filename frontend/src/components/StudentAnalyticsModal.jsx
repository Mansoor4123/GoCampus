import { useState, useEffect } from 'react';
import { Sparkles, X, Brain, AlertTriangle } from 'lucide-react';

export default function StudentAnalyticsModal({ isOpen, onClose, student, marks, attendance, subjects }) {
  const [loading, setLoading] = useState(false);
  const [selectedModel] = useState('llama3.2');
  const [prediction, setPrediction] = useState('');
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!selectedModel) {
      setError('No Ollama model selected.');
      return;
    }
    setLoading(true);
    setPrediction('');
    setError('');

    // Format data for the prompt
    const attData = attendance.filter(a => a.studentId === student.id);
    const markData = marks.filter(m => m.studentId === student.id);

    // Calculate sumary
    const totalClasses = attData.length;
    const attended = attData.filter(a => a.status === 'present').length;
    const attPct = totalClasses > 0 ? ((attended / totalClasses) * 100).toFixed(1) : 'N/A';

    // --- SENIOR ENGINEER ENHANCEMENT: DATA CATEGORIZATION ---
    const recentMarks = markData.map(m => {
        const subject = subjects.find(s => s.id === m.subjectId)?.name || m.subjectId;
        const pct = (m.score / m.maxScore) * 100;
        let trend = 'Neutral';
        if (pct < 40) trend = 'CRITICAL FAIL';
        else if (pct < 60) trend = 'BELOW AVERAGE';
        return { subject, type: m.examType, score: `${m.score}/${m.maxScore}`, grade: m.grade, trend };
    });

    const attStatus = attPct < 75 ? 'CRITICAL (Below 75%)' : 'STABLE';

    const prompt = `
You are the Senior Academic Dean of Go Campus. Your task is to perform a deep-dive performance audit on the following student data.

--- STUDENT AUDIT DATA ---
Student Name: ${student.name}
Attendance Metric: ${attPct}% (${attended}/${totalClasses} classes) -> STATUS: ${attStatus}

Performance Records:
${recentMarks.length > 0 ? recentMarks.map(m => `- [${m.trend}] ${m.subject} | ${m.type}: ${m.score} (${m.grade})`).join('\n') : '- No academic history available.'}
--------------------------

Audit Instructions:
1. Step-by-Step Analysis: First, evaluate the attendance impact on learning. Second, evaluate the grade consistency.
2. Categorization: Assign a final Risk Level (High, Medium, Minimal).
3. Intervention: Provide exactly 3 actionable steps the local faculty should take.

Response Format (Markdown):
### 🛡️ Dean's Audit: ${student.name}

**Performance Summary:**
(2 sentence assessment)

**Risk Assessment:**
- **Status:** (High/Medium/Minimal)
- **Justification:** (Logic behind the status)

**Actionable Interventions:**
1. ...
2. ...
3. ...
`;

    try {
      const res = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          prompt: prompt,
          stream: false,
          options: { temperature: 0 }
        }),
      });
      
      if (!res.ok) throw new Error('Ollama API error');
      const data = await res.json();
      setPrediction(data.response);
    } catch (err) {
      setError('Failed to generate prediction. Check if Ollama is running and CORS is enabled via OLLAMA_ORIGINS="*"');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-500">
      <div className="mesh-gradient border border-white/10 rounded-3xl w-full max-w-3xl h-[85vh] flex flex-col shadow-[0_30px_60px_rgba(0,0,0,0.6)] overflow-hidden animate-in zoom-in-95 duration-500">
        
        {/* Header with Premium Glass Effect */}
        <div className="p-8 border-b border-white/5 flex items-center justify-between glass-morphism relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-50"></div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.4)] animate-float">
              <Sparkles size={32} className="text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white leading-tight tracking-tight uppercase">Neural Performance Audit</h2>
              <div className="text-sm text-slate-400 mt-1 flex items-center gap-2">
                Predictor Active for: <span className="bg-white/10 px-3 py-1 rounded-full text-white font-bold tracking-wide">{student?.name}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-all hover:rotate-90 bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5">
            <X size={24} />
          </button>
        </div>
        {/* Content */}
        <div className="p-10 flex-1 overflow-y-auto custom-scrollbar bg-black/20">
          {error && (
            <div className="mb-8 p-6 rounded-2xl bg-danger/10 border border-danger/20 flex items-start gap-4 text-danger text-sm animate-in shake duration-500">
              <AlertTriangle size={24} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold uppercase tracking-widest mb-1 text-xs text-danger-light">System Error</p>
                <p className="leading-relaxed font-medium">{error}</p>
              </div>
            </div>
          )}

          {!prediction && !loading && (
            <div className="text-center py-20 px-8 max-w-xl mx-auto">
              <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10 shadow-inner relative group">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl group-hover:blur-3xl transition-all opacity-50"></div>
                <Brain size={60} className="text-slate-200 relative z-10 animate-float" />
              </div>
              <h3 className="text-3xl font-black text-white mb-4 tracking-tight">Ready for Logical Audit</h3>
              <p className="text-base text-slate-400 mb-12 leading-relaxed font-medium">
                Our neural engine will cross-reference grades, attendance consistency, and historical performance to generate a deterministic risk profile.
              </p>
              
              <button 
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full group relative overflow-hidden px-8 py-5 rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-black uppercase tracking-widest hover:scale-[1.02] transition-all shadow-[0_20px_40px_rgba(6,182,212,0.3)] flex items-center justify-center gap-3"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                <Sparkles size={20} className="relative z-10" />
                <span className="relative z-10">Initialize Deep Audit</span>
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-32">
              <div className="relative w-28 h-28 mb-10">
                <div className="absolute inset-0 border-[6px] border-white/5 rounded-full shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]"></div>
                <div className="absolute inset-0 border-[6px] border-primary rounded-full border-t-transparent animate-spin shadow-[0_0_30px_rgba(6,182,212,0.5)]"></div>
                <Brain size={40} className="absolute inset-0 m-auto text-accent animate-pulse" />
              </div>
              <p className="text-2xl text-white font-black tracking-tight mb-2 uppercase">Synthesizing Data</p>
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/5 rounded-full backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                <p className="text-xs text-slate-300 font-bold tracking-widest uppercase">
                  Local Inference via <span className="text-primary font-black">{selectedModel}</span>
                </p>
              </div>
            </div>
          )}

          {prediction && !loading && (
            <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-2xl mx-auto">
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl relative overflow-hidden card-shine">
                <div className="absolute top-0 right-0 p-4">
                  <div className="px-3 py-1 bg-white/10 border border-white/10 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">Signed By: Dean's Office</div>
                </div>
                <div className="prose prose-invert prose-base max-w-none prose-p:text-slate-300 prose-headings:text-white prose-strong:text-primary prose-headings:font-black prose-headings:tracking-tight prose-headings:uppercase prose-headings:text-sm prose-p:leading-loose">
                  {prediction}
                </div>
              </div>
              
              <div className="mt-10 flex justify-center">
                <button 
                  onClick={() => { setPrediction(''); }}
                  className="px-8 py-3 rounded-2xl text-xs font-black text-slate-500 uppercase tracking-[0.2em] border border-white/5 hover:border-white/10 hover:text-white hover:bg-white/5 transition-all active:scale-95"
                >
                  Terminate Audit Session
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
