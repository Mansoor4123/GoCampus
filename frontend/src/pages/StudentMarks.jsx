import { useState, useEffect } from 'react';
import { api } from '../api';
import { BookOpen } from 'lucide-react';

export default function StudentMarks() {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyMarks()
      .then((d) => setMarks(d.data || []))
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
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center">
          <BookOpen size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">My Marks</h1>
          <p className="text-sm text-slate-400">Your exam scores and grades</p>
        </div>
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cyan-500/10">
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Subject</th>
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Exam</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Score</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Percentage</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Grade</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((m, i) => {
              const pct = m.maxScore > 0 ? ((m.score / m.maxScore) * 100) : 0;
              return (
                <tr key={i} className="border-b border-cyan-500/5 hover:bg-white/[0.02]">
                  <td className="px-6 py-4 text-sm text-slate-200">{m.subjectName || m.subjectId}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md bg-accent/10 text-accent-light text-xs capitalize">{m.examType}</span>
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-white font-medium">{m.score}/{m.maxScore}</td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-16 bg-surface rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${pct >= 75 ? 'bg-success' : pct >= 50 ? 'bg-warning' : 'bg-danger'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{pct.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      m.grade?.startsWith('A') ? 'bg-success/15 text-success' :
                      m.grade?.startsWith('B') ? 'bg-primary/15 text-primary-light' :
                      m.grade?.startsWith('C') ? 'bg-warning/15 text-warning' :
                      'bg-danger/15 text-danger'
                    }`}>
                      {m.grade || '—'}
                    </span>
                  </td>
                </tr>
              );
            })}
            {marks.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-500 text-sm">No marks recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
