import { useState, useEffect } from 'react';
import { api } from '../api';
import { BarChart3, Users, TrendingUp, Award } from 'lucide-react';

export default function TeacherStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats()
      .then((d) => setStats(d.data))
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

  const overview = [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users, color: 'from-primary to-cyan-400' },
    { label: 'Total Subjects', value: stats?.totalSubjects || 0, icon: Award, color: 'from-accent to-purple-400' },
    { label: 'Avg Attendance', value: stats?.avgAttendance ? `${stats.avgAttendance.toFixed(1)}%` : '—', icon: TrendingUp, color: 'from-success to-emerald-400' },
    { label: 'Avg Marks', value: stats?.avgMarks ? `${stats.avgMarks.toFixed(1)}%` : '—', icon: BarChart3, color: 'from-warning to-amber-400' },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <BarChart3 size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Statistics</h1>
          <p className="text-sm text-slate-400">Campus-wide analytics overview</p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {overview.map((o) => (
          <div key={o.label} className="glass p-6 group hover:glow-cyan transition-all duration-500">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${o.color} flex items-center justify-center mb-4 opacity-80 group-hover:opacity-100`}>
              <o.icon size={20} className="text-white" />
            </div>
            <p className="text-2xl font-bold text-white">{o.value}</p>
            <p className="text-sm text-slate-400 mt-1">{o.label}</p>
          </div>
        ))}
      </div>

      {/* Class Stats */}
      <div className="glass p-6">
        <h2 className="text-lg font-semibold text-white mb-6">Subject-wise Performance</h2>
        {stats?.totalSubjects > 0 ? (
          <div className="space-y-5">
            <div className="glass-light p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-medium text-white">Overall</h3>
                  <p className="text-xs text-slate-500">{stats.totalStudents} students, {stats.totalSubjects} subjects</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary-light">{stats.avgMarks?.toFixed(1)}%</p>
                  <p className="text-xs text-slate-500">Avg Marks</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-3 pt-3 border-t border-cyan-500/5">
                <div>
                  <p className="text-xs text-slate-500">Attendance</p>
                  <p className="text-sm font-semibold text-success">{stats.avgAttendance?.toFixed(1)}%</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Notes</p>
                  <p className="text-sm font-semibold text-primary-light">{stats.totalNotes}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Announcements</p>
                  <p className="text-sm font-semibold text-warning">{stats.announcements}</p>
                </div>
              </div>
              <div className="w-full bg-surface rounded-full h-2 mt-3">
                <div
                  className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(stats.avgMarks || 0, 100)}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-sm text-center py-8">No statistics available yet.</p>
        )}
      </div>
    </div>
  );
}
