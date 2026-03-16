import { useState, useEffect } from 'react';
import { api } from '../api';
import { BookOpen, Plus, Loader2, Brain, Download } from 'lucide-react';
import StudentAnalyticsModal from '../components/StudentAnalyticsModal';

export default function TeacherMarks() {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [form, setForm] = useState({ student_id: '', subject_id: '', score: '', max_score: '100', exam_type: 'midterm' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [allAttendance, setAllAttendance] = useState([]);

  useEffect(() => {
    Promise.all([api.getStudents(), api.getSubjects(), api.getMarks()])
      .then(([s, sub, m]) => {
        setStudents(s.data || []);
        setSubjects(sub.data || []);
        setMarks(m.data || []);
        if (s.data?.length) setForm((f) => ({ ...f, student_id: s.data[0].id }));
        if (sub.data?.length) setForm((f) => ({ ...f, subject_id: sub.data[0].id }));
      })
      .catch(() => {});

    api.getAttendance().then((att) => setAllAttendance(att.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api.addMark({
        studentId: form.student_id,
        subjectId: form.subject_id,
        score: parseFloat(form.score),
        maxScore: parseFloat(form.max_score),
        examType: form.exam_type,
      });
      setMsg('Mark added!');
      setForm((f) => ({ ...f, score: '' }));
      const m = await api.getMarks();
      setMarks(m.data || []);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const getName = (id, list) => list.find((x) => x.id === id)?.name || id;

  const exportCSV = () => {
    const headers = ['Student Name', 'Subject', 'Exam Type', 'Score', 'Max Score', 'Grade'];
    const rows = marks.map(m => [
      getName(m.studentId, students),
      getName(m.subjectId, subjects),
      m.examType,
      m.score,
      m.maxScore,
      m.grade || 'N/A'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `marks_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center">
          <BookOpen size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Marks</h1>
          <p className="text-sm text-slate-400">Add and manage student marks</p>
        </div>
      </div>

      {/* Add Form */}
      <form onSubmit={handleSubmit} className="glass p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Plus size={16} className="text-primary-light" />
          <h2 className="text-sm font-semibold text-white">Add Mark</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <select
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            className="px-3 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
          >
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select
            value={form.subject_id}
            onChange={(e) => setForm({ ...form, subject_id: e.target.value })}
            className="px-3 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
          >
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input
            type="number"
            placeholder="Score"
            value={form.score}
            onChange={(e) => setForm({ ...form, score: e.target.value })}
            required
            min="0"
            className="px-3 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
          />
          <select
            value={form.exam_type}
            onChange={(e) => setForm({ ...form, exam_type: e.target.value })}
            className="px-3 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm focus:outline-none focus:border-primary/50"
          >
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
            <option value="quiz">Quiz</option>
            <option value="assignment">Assignment</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            Add
          </button>
        </div>
        {msg && <p className={`text-xs mt-2 ${msg.includes('added') ? 'text-success' : 'text-danger'}`}>{msg}</p>}
      </form>

      {/* Marks Table header with export */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Recorded Marks</h2>
        <button 
          onClick={exportCSV} 
          disabled={!marks.length}
          className="px-4 py-2.5 rounded-lg bg-surface-light border border-surface-lighter text-slate-200 text-sm font-medium hover:bg-surface-lighter transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Download size={16} /> Export to CSV
        </button>
      </div>

      <div className="glass overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cyan-500/10">
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Student</th>
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Subject</th>
              <th className="text-left px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Exam</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">AI Insight</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Score</th>
              <th className="text-center px-6 py-4 text-xs font-medium text-slate-400 uppercase tracking-wider">Grade</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((m, i) => {
              const pct = m.maxScore > 0 ? ((m.score / m.maxScore) * 100) : 0;
              return (
                <tr key={m.id || i} className="border-b border-cyan-500/5 hover:bg-white/[0.02]">
                  <td className="px-6 py-3 text-sm text-slate-200">{getName(m.studentId, students)}</td>
                  <td className="px-6 py-3 text-sm text-slate-400">{getName(m.subjectId, subjects)}</td>
                  <td className="px-6 py-3">
                    <span className="px-2 py-1 rounded-md bg-accent/10 text-accent-light text-xs capitalize">{m.examType}</span>
                  </td>
                  <td className="px-6 py-3 text-center">
                    <button
                      onClick={() => setSelectedStudent(students.find(s => s.id === m.studentId))}
                      className="w-8 h-8 rounded-lg bg-surface-light text-primary-light hover:bg-primary/20 flex items-center justify-center transition-colors mx-auto shadow-sm shadow-primary/10"
                      title="Run AI Prediction"
                    >
                      <Brain size={16} />
                    </button>
                  </td>
                  <td className="px-6 py-3 text-center text-sm text-white font-medium">{m.score}/{m.maxScore}</td>
                  <td className="px-6 py-3 text-center">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      pct >= 85 ? 'bg-success/15 text-success' :
                      pct >= 60 ? 'bg-warning/15 text-warning' :
                      'bg-danger/15 text-danger'
                    }`}>
                      {m.grade || '—'}
                    </span>
                  </td>
                </tr>
              );
            })}
            {marks.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-500 text-sm">No marks recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedStudent && (
        <StudentAnalyticsModal 
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          student={selectedStudent}
          attendance={allAttendance}
          marks={marks}
          subjects={subjects}
        />
      )}
    </div>
  );
}
