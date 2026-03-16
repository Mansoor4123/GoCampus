import { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Users, BookOpen, ClipboardCheck, Megaphone, TrendingUp, Award } from 'lucide-react';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    api.getStats().then((d) => setStats(d.data)).catch(() => {});
    api.getAnnouncements().then((d) => setAnnouncements(d.data?.slice(0, 3) || [])).catch(() => {});
  }, []);

  const statCards = [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users, color: 'from-primary to-cyan-400' },
    { label: 'Subjects', value: stats?.totalSubjects || 0, icon: BookOpen, color: 'from-accent to-purple-400' },
    { label: 'Avg Attendance', value: stats?.avgAttendance ? `${stats.avgAttendance.toFixed(0)}%` : '—', icon: ClipboardCheck, color: 'from-success to-emerald-400' },
    { label: 'Avg Grade', value: stats?.avgMarks ? `${stats.avgMarks.toFixed(1)}` : '—', icon: TrendingUp, color: 'from-warning to-amber-400' },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}</h1>
        <p className="text-slate-400 mt-1">Here&apos;s what&apos;s happening on campus today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((s) => (
          <div key={s.label} className="glass p-6 hover:glow-cyan transition-all duration-500 group">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity`}>
                <s.icon size={20} className="text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Announcements & Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone size={18} className="text-primary-light" />
            <h2 className="text-lg font-semibold text-white">Recent Announcements</h2>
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

        <div className="glass p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award size={18} className="text-accent-light" />
            <h2 className="text-lg font-semibold text-white">Class Overview</h2>
          </div>
          {stats?.totalSubjects > 0 ? (
            <div className="space-y-3">
              <div className="glass-light p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-white">Overall Performance</h3>
                  <span className="text-xs font-medium text-primary-light">{stats.avgMarks?.toFixed(1)}% avg</span>
                </div>
                <div className="w-full bg-surface rounded-full h-1.5 mt-2">
                  <div
                    className="bg-gradient-to-r from-primary to-accent h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(stats.avgMarks || 0, 100)}%` }}
                  />
                </div>
                </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm">No class statistics available.</p>
          )}
        </div>
      </div>
    </div>
  );
}
