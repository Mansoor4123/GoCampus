import { useState, useEffect } from 'react';
import { api } from '../api';
import { FileText, Plus, Loader2, Trash2 } from 'lucide-react';

export default function TeacherNotes() {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', subject_id: '', file: null });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    Promise.all([api.getNotes(), api.getSubjects()])
      .then(([n, s]) => {
        setNotes(n.data || []);
        setSubjects(s.data || []);
        if (s.data?.length) setForm((f) => ({ ...f, subject_id: s.data[0].id }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('content', form.content);
      formData.append('subjectId', form.subject_id);
      if (form.file) {
        formData.append('file', form.file);
      }

      await api.addNote(formData);
      setForm((f) => ({ ...f, title: '', content: '', file: null }));
      setShowForm(false);
      const n = await api.getNotes();
      setNotes(n.data || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const getSubject = (id) => subjects.find((s) => s.id === id)?.name || id;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setForm({ ...form, file: e.target.files[0] });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
            <FileText size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Notes</h1>
            <p className="text-sm text-slate-400">Create and share class notes</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"
        >
          <Plus size={16} />
          New Note
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass p-6 mb-6 glow-cyan">
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Note title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              className="px-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm placeholder:text-slate-600 focus:outline-none focus:border-primary/50"
            />
            <select
              value={form.subject_id}
              onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
              className="px-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
            >
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <textarea
            placeholder="Write your note content or context..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
            rows={5}
            className="w-full px-4 py-3 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm placeholder:text-slate-600 focus:outline-none focus:border-primary/50 resize-none mb-4"
          />
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-400 mb-2">Attach Document (PDF, PPT, Word)</label>
            <input 
              type="file" 
              onChange={handleFileChange}
              accept=".pdf,.ppt,.pptx,.doc,.docx"
              className="block w-full text-sm text-slate-400
                file:mr-4 file:py-2.5 file:px-6
                file:rounded-xl file:border-0
                file:text-sm file:font-semibold
                file:bg-primary/20 file:text-primary-light
                hover:file:bg-primary/30 file:transition-all
                cursor-pointer border border-surface-lighter rounded-xl bg-surface-light"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              Save Note
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 rounded-lg bg-surface-lighter text-slate-400 text-sm hover:text-white transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Notes Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {notes.map((note) => (
          <div key={note.id} className="glass p-5 hover:glow-cyan transition-all duration-500 group">
            <div className="flex items-start justify-between mb-3">
              <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary-light text-xs font-medium">
                {getSubject(note.subjectId)}
              </span>
              <span className="text-xs text-slate-600">{new Date(note.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 className="text-base font-semibold text-white mb-2">{note.title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed line-clamp-4 mb-4">{note.content}</p>
            {note.fileUrl && (
              <a 
                href={`http://localhost:8080${note.fileUrl}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center text-sm font-medium text-primary hover:text-cyan-400 transition-colors bg-primary/10 px-3 py-1.5 rounded-lg"
              >
                View Attached File
              </a>
            )}
          </div>
        ))}
        {notes.length === 0 && (
          <div className="col-span-full glass p-12 text-center">
            <FileText size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No notes yet. Create your first note!</p>
          </div>
        )}
      </div>
    </div>
  );
}
