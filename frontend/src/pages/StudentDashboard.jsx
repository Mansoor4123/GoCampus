import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { BookOpen, ClipboardCheck, Megaphone, TrendingUp } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [marks, setMarks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    Promise.all([api.getMyMarks(), api.getMyAttendance(), api.getAnnouncements()])
      .then(([m, a, ann]) => {
        setMarks(m.data || []);
        setAttendance(a.data?.summary || []);
        setAnnouncements(ann.data?.slice(0, 3) || []);
      })
      .catch(() => {});
  }, []);

  // Compute overall attendance rate
  const totalClasses = attendance.reduce((s, a) => s + a.total, 0);
  const totalPresent = attendance.reduce((s, a) => s + a.present, 0);
  const attendanceRate = totalClasses > 0 ? ((totalPresent / totalClasses) * 100).toFixed(0) : '—';

  // Compute average mark
  const avgMark = marks.length > 0
    ? (marks.reduce((s, m) => s + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0), 0) / marks.length).toFixed(1)
    : '—';

  const statCards = [
    { label: 'Attendance Rate', value: attendanceRate !== '—' ? `${attendanceRate}%` : '—', icon: ClipboardCheck, color: 'from-primary to-cyan-400' },
    { label: 'Average Score', value: avgMark !== '—' ? `${avgMark}%` : '—', icon: TrendingUp, color: 'from-accent to-purple-400' },
    { label: 'Total Courses', value: attendance.length || 0, icon: BookOpen, color: 'from-success to-emerald-400' },
    { label: 'Exams Taken', value: marks.length, icon: TrendingUp, color: 'from-warning to-amber-400' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Hello, {user?.name?.split(' ')[0]}</h1>
        <p className="text-slate-400 mt-1">Here&apos;s your academic overview.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="glass p-6 hover:glow-cyan transition-all duration-500 group">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-4 opacity-80 group-hover:opacity-100`}>
              <s.icon size={20} className="text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Marks */}
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={18} className="text-accent-light" />
            <h2 className="text-lg font-semibold text-white">Recent Marks</h2>
          </div>
          {marks.length === 0 ? (
            <p className="text-slate-500 text-sm">No marks recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {marks.slice(0, 5).map((m, i) => (
                <div key={i} className="glass-light p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{m.subjectName || m.subjectId}</p>
                    <p className="text-xs text-slate-500 capitalize">{m.examType}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-white">{m.score}/{m.maxScore}</p>
                    <span className={`text-xs font-bold ${
                      m.grade?.startsWith('A') ? 'text-success' :
                      m.grade?.startsWith('B') ? 'text-primary-light' :
                      m.grade?.startsWith('C') ? 'text-warning' :
                      'text-danger'
                    }`}>{m.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone size={18} className="text-warning" />
            <h2 className="text-lg font-semibold text-white">Announcements</h2>
          </div>
          {announcements.length === 0 ? (
            <p className="text-slate-500 text-sm">No announcements yet.</p>
          ) : (
            <div className="space-y-3">
              {announcements.map((a) => (
                <div key={a.id} className="glass-light p-4">
                  <h3 className="text-sm font-medium text-white">{a.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-slate-600 mt-2">{new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
