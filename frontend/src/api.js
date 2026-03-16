const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...options.headers };
  
  if (token) headers['Authorization'] = `Bearer ${token}`;
  
  // Set default Content-Type to JSON unless we are sending FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request('/login', { method: 'POST', body: JSON.stringify({ email, password }) }),

  getProfile: () => request('/profile'),
  getSubjects: () => request('/subjects'),
  getStudents: () => request('/students'),

  // Attendance
  getAttendance: () => request('/attendance'),
  markAttendance: (data) =>
    request('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  getMyAttendance: () => request('/my/attendance'),

  // Marks
  getMarks: () => request('/marks'),
  addMark: (mark) =>
    request('/marks', { method: 'POST', body: JSON.stringify(mark) }),
  getMyMarks: () => request('/my/marks'),

  // Notes
  getNotes: () => request('/notes'),
  addNote: (noteData) =>
    request('/notes', { 
      method: 'POST', 
      body: noteData instanceof FormData ? noteData : JSON.stringify(noteData) 
    }),

  // Announcements
  getAnnouncements: () => request('/announcements'),
  addAnnouncement: (a) =>
    request('/announcements', { method: 'POST', body: JSON.stringify(a) }),

  // Stats
  getStats: () => request('/stats'),
};
