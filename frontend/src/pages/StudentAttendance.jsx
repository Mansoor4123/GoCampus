import { useState, useEffect } from 'react';
import { api } from '../api';
import { ClipboardCheck, TrendingUp } from 'lucide-react';

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyAttendance()
      .then((d) => setAttendance(d.data?.summary || []))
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

  const totalClasses = attendance.reduce((s, a) => s + a.total, 0);
  const totalPresent = attendance.reduce((s, a) => s + a.present, 0);
  const overallRate = totalClasses > 0 ? ((totalPresent / totalClasses) * 100).toFixed(1) : 0;

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-cyan-400 flex items-center justify-center">
          <ClipboardCheck size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">My Attendance</h1>
          <p className="text-sm text-slate-400">Your attendance across all subjects</p>
        </div>
      </div>

      {/* Overall */}
      <div className="glass p-6 mb-6 glow-cyan">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">Overall Attendance</p>
            <p className="text-4xl font-black text-white mt-1">{overallRate}%</p>
          </div>
          <div className="w-20 h-20 rounded-full border-4 border-primary/30 flex items-center justify-center relative">
            <svg className="absolute w-20 h-20 -rotate-90">
              <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(6,182,212,0.15)" strokeWidth="4" />
              <circle
                cx="40" cy="40" r="36" fill="none" stroke="#06b6d4" strokeWidth="4"
                strokeDasharray={`${(overallRate / 100) * 226} 226`}
                strokeLinecap="round"
              />
            </svg>
            <TrendingUp size={20} className="text-primary-light" />
          </div>
        </div>
        <div className="flex gap-6 mt-4 pt-4 border-t border-cyan-500/10">
          <div>
            <p className="text-xs text-slate-500">Total Classes</p>
            <p className="text-lg font-bold text-white">{totalClasses}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Present</p>
            <p className="text-lg font-bold text-success">{totalPresent}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Absent</p>
            <p className="text-lg font-bold text-danger">{totalClasses - totalPresent}</p>
          </div>
        </div>
      </div>

      {/* Subject-wise */}
      <div className="grid md:grid-cols-2 gap-5">
        {attendance.map((a) => {
          const pct = a.total > 0 ? ((a.present / a.total) * 100) : 0;
          return (
            <div key={a.subjectId} className="glass p-5 hover:glow-cyan transition-all duration-500">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-white">{a.subjectName}</h3>
                <span className={`text-sm font-bold ${pct >= 75 ? 'text-success' : pct >= 50 ? 'text-warning' : 'text-danger'}`}>
                  {pct.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-surface rounded-full h-2 mb-2">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${pct >= 75 ? 'bg-success' : pct >= 50 ? 'bg-warning' : 'bg-danger'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>{a.present} / {a.total} classes</span>
                <span>{pct < 75 ? '⚠ Low Attendance' : '✓ Good'}</span>
              </div>
            </div>
          );
        })}
        {attendance.length === 0 && (
          <div className="col-span-full glass p-12 text-center">
            <ClipboardCheck size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-500">No attendance records yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
