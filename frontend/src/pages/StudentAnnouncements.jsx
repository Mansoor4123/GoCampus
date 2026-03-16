import { useState, useEffect } from 'react';
import { api } from '../api';
import { Megaphone } from 'lucide-react';

export default function StudentAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnnouncements()
      .then((d) => setAnnouncements(d.data || []))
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
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warning to-amber-400 flex items-center justify-center">
          <Megaphone size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Announcements</h1>
          <p className="text-sm text-slate-400">Campus-wide announcements</p>
        </div>
      </div>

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
