import { useState, useEffect } from 'react';
import { api } from '../api';
import { ClipboardCheck, Check, X, Loader2, Calendar, Brain, Download } from 'lucide-react';
import StudentAnalyticsModal from '../components/StudentAnalyticsModal';

export default function TeacherAttendance() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [allMarks, setAllMarks] = useState([]);

  useEffect(() => {
    Promise.all([api.getStudents(), api.getSubjects(), api.getAttendance()])
      .then(([s, sub, att]) => {
        setStudents(s.data || []);
        setSubjects(sub.data || []);
        setRecords(att.data || []);
        if (sub.data?.length) setSelectedSubject(sub.data[0].id);
      })
      .catch(() => {});

    api.getMarks().then(m => setAllMarks(m.data || [])).catch(() => {});
  }, []);

  // Pre-fill from existing records for the selected date and subject
  useEffect(() => {
    const existing = {};
    records
      .filter((r) => r.subjectId === selectedSubject && r.date === date)
      .forEach((r) => (existing[r.studentId] = r.status === 'present'));
    setAttendance(existing);
  }, [selectedSubject, date, records]);

  const toggleAttendance = (id) => {
    setAttendance((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const markAll = (val) => {
    const updated = {};
    students.forEach((s) => (updated[s.id] = val));
    setAttendance(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const data = {
        subjectId: selectedSubject,
        date,
        records: students.map((s) => ({
          studentId: s.id,
          status: attendance[s.id] ? 'present' : 'absent',
        })),
      };
      await api.markAttendance(data);
      setMsg('Attendance saved successfully!');
      // Refresh records
      const att = await api.getAttendance();
      setRecords(att.data || []);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const exportCSV = () => {
    const headers = ['Student Name', 'Email', 'Subject', 'Date', 'Status'];
    const subjectName = subjects.find(s => s.id === selectedSubject)?.name || 'Subject';
    const rows = students.map(s => [
      s.name,
      s.email,
      subjectName,
      date,
      attendance[s.id] ? 'Present' : 'Absent'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <ClipboardCheck size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance</h1>
          <p className="text-sm text-slate-400">Mark daily attendance for your students</p>
        </div>
      </div>

      {/* Controls */}
      <div className="glass p-6 mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50 min-w-[180px]"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Date</label>
            <div className="relative">
              <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-9 pr-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => markAll(true)} className="px-4 py-2.5 rounded-lg bg-success/15 text-success text-sm font-medium hover:bg-success/25 transition-all">
              All Present
            </button>
            <button onClick={() => markAll(false)} className="px-4 py-2.5 rounded-lg bg-danger/15 text-danger text-sm font-medium hover:bg-danger/25 transition-all">
              All Absent
            </button>
          </div>
        </div>
      </div>

      {/* Student List */}
      <div className="glass overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cyan-500/10">
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Student</th>
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Email</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Attendance %</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">AI Insight</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s, i) => (
              <tr
                key={s.id}
                className={`border-b border-cyan-500/5 hover:bg-white/[0.02] transition-all ${i % 2 === 0 ? 'bg-white/[0.01]' : ''}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-xs font-bold text-primary-light">
                      {s.name[0]}
                    </div>
                    <span className="text-sm text-slate-200">{s.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-400">{s.email}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    (() => {
                      const studentAtt = records.filter(r => r.studentId === s.id && r.subjectId === selectedSubject);
                      if (studentAtt.length === 0) return 'bg-slate-800 text-slate-400';
                      const present = studentAtt.filter(r => r.status === 'present').length;
                      const pct = (present / studentAtt.length) * 100;
                      if (pct >= 75) return 'bg-success/20 text-success glow-cyan';
                      if (pct >= 50) return 'bg-warning/20 text-warning';
                      return 'bg-danger/20 text-danger';
                    })()
                  }`}>
                    {(() => {
                      const studentAtt = records.filter(r => r.studentId === s.id && r.subjectId === selectedSubject);
                      if (studentAtt.length === 0) return 'N/A';
                      const present = studentAtt.filter(r => r.status === 'present').length;
                      return `${Math.round((present / studentAtt.length) * 100)}%`;
                    })()}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => setSelectedStudent(s)}
                    className="w-8 h-8 rounded-lg bg-surface-light text-primary-light hover:bg-primary/20 flex items-center justify-center transition-colors mx-auto shadow-sm shadow-primary/10"
                    title="Run AI Prediction"
                  >
                    <Brain size={16} />
                  </button>
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => toggleAttendance(s.id)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-300 ${
                      attendance[s.id]
                        ? 'bg-success/20 text-success glow-cyan'
                        : 'bg-danger/20 text-danger'
                    }`}
                  >
                    {attendance[s.id] ? <Check size={18} /> : <X size={18} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Save and Export */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving || !students.length}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-accent text-white font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <Loader2 size={18} className="animate-spin" />}
            Save Attendance
          </button>
          {msg && (
            <span className={`text-sm ${msg.includes('success') ? 'text-success' : 'text-danger'}`}>
              {msg}
            </span>
          )}
        </div>
        
        <button 
          onClick={exportCSV} 
          disabled={!students.length}
          className="px-5 py-3 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm font-medium hover:bg-surface-lighter transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Download size={18} /> Export to CSV
        </button>
      </div>

      {selectedStudent && (
        <StudentAnalyticsModal 
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          student={selectedStudent}
          attendance={records}
          marks={allMarks}
          subjects={subjects}
        />
      )}
    </div>
  );
}
