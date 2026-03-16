import { useState, useEffect } from 'react';
import { api } from '../api';
import { Megaphone, Plus, Loader2 } from 'lucide-react';

export default function TeacherAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.getAnnouncements().then((d) => setAnnouncements(d.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.addAnnouncement(form);
      setForm({ title: '', content: '' });
      setShowForm(false);
      const d = await api.getAnnouncements();
      setAnnouncements(d.data || []);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warning to-amber-400 flex items-center justify-center">
            <Megaphone size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Announcements</h1>
            <p className="text-sm text-slate-400">Post campus-wide announcements</p>
          </div>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"
        >
          <Plus size={16} />
          New Announcement
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass p-6 mb-6 glow-purple">
          <input
            type="text"
            placeholder="Announcement title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="w-full px-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm placeholder:text-slate-600 focus:outline-none focus:border-primary/50 mb-4"
          />
          <textarea
            placeholder="Announcement content..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
            rows={4}
            className="w-full px-4 py-3 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm placeholder:text-slate-600 focus:outline-none focus:border-primary/50 resize-none mb-4"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              Post Announcement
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

      {/* List */}
      <div className="space-y-4">
        {announcements.map((a) => (
          <div key={a.id} className="glass p-6 hover:glow-purple transition-all duration-500">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-white">{a.title}</h3>
              <span className="text-xs text-slate-500 whitespace-nowrap ml-4">
                {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">{a.content}</p>
          </div>
        ))}
        {announcements.length === 0 && (
          <div className="glass p-12 text-center">
            <Megaphone size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No announcements yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
