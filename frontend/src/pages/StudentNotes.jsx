import { useState, useEffect } from 'react';
import { api } from '../api';
import { FileText, Brain } from 'lucide-react';
import NotebookModal from '../components/NotebookModal';

export default function StudentNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState(null);

  useEffect(() => {
    api.getNotes()
      .then((d) => setNotes(d.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
          <FileText size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Class Notes</h1>
          <p className="text-sm text-slate-400">Notes shared by your teachers</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {notes.map((note) => (
          <div key={note.id} className="glass p-5 hover:glow-cyan transition-all duration-500">
            <div className="flex items-start justify-between mb-3">
              <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary-light text-xs font-medium">
                {note.subjectName || note.subjectId}
              </span>
              <span className="text-xs text-slate-600">{new Date(note.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">{note.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed whitespace-pre-wrap mb-4">{note.content}</p>
            
            <div className="flex flex-wrap gap-2 mt-auto pt-2">
              {note.fileUrl && (
                <a 
                  href={`http://localhost:8080${note.fileUrl}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center text-[13px] font-medium text-primary hover:text-cyan-400 transition-colors bg-primary/10 px-3 py-1.5 rounded-lg"
                >
                  View Attached File
                </a>
              )}
              
              <button 
                onClick={() => setSelectedNote(note)}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent-light hover:text-purple-300 transition-colors bg-accent/10 hover:bg-accent/20 px-3 py-1.5 rounded-lg"
              >
                <Brain size={14} />
                Ask AI Tutor
              </button>
            </div>
          </div>
        ))}
        {notes.length === 0 && (
          <div className="col-span-full glass p-12 text-center">
            <FileText size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No notes shared yet.</p>
          </div>
        )}
      </div>

      {selectedNote && (
        <NotebookModal 
          isOpen={!!selectedNote} 
          onClose={() => setSelectedNote(null)} 
          note={selectedNote} 
        />
      )}
    </div>
  );
}
