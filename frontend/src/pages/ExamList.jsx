import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
export default function ExamList() { const [exams, setExams] = useState([]); useEffect(() => { api.get('/exams').then(r => setExams(r.data)).catch(() => setExams([])); }, []); return <div className="rounded bg-white p-6 shadow"><h1 className="mb-4 text-2xl font-bold">Available Exams</h1><div className="grid gap-3">{exams.map(exam => <Link className="rounded border p-4 hover:border-blue-600" to={`/exams/${exam.id}`} key={exam.id}><b>{exam.title}</b><p>{exam.subject_name} • {exam.duration_minutes} minutes</p></Link>)}{exams.length === 0 && <p>No active exams yet.</p>}</div></div>; }
