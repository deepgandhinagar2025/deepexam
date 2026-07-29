import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/Button';
export default function ExamPage() {
  const { id } = useParams(); const [exam, setExam] = useState(null); const [answers, setAnswers] = useState({}); const [result, setResult] = useState(null); const [seconds, setSeconds] = useState(1800);
  useEffect(() => { api.get(`/exams/${id}`).then(r => { setExam(r.data); setSeconds((r.data.duration_minutes || 30) * 60); }); }, [id]);
  useEffect(() => { if (result) return; const timer = setInterval(() => setSeconds(s => s > 0 ? s - 1 : 0), 1000); return () => clearInterval(timer); }, [result]);
  useEffect(() => { if (seconds === 0 && exam && !result) submit(); }, [seconds]);
  async function submit() { const payload = { examId: Number(id), answers: Object.values(answers) }; const { data } = await api.post('/exams/submit', payload); setResult(data); }
  if (!exam) return <p>Loading...</p>; if (result) return <div className="rounded bg-white p-6 shadow"><h1 className="text-2xl font-bold">Result</h1><p>Theory: {result.theoryMarks}</p><p>Practical: {result.practicalMarks}</p><p>Total: {result.totalMarks}</p><p>Percentage: {result.percentage.toFixed(2)}%</p><p>Status: {result.status}</p></div>;
  return <div className="rounded bg-white p-6 shadow"><h1 className="text-2xl font-bold">{exam.title}</h1><p className="mb-4 text-blue-600">Time left: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</p><p className="mb-4 rounded bg-gray-100 p-3">Instructions: Answer all questions and submit before the timer ends.</p>{exam.questions.map(q => <div key={q.id} className="mb-5 rounded border p-4"><p className="font-semibold">{q.question_text}</p>{q.type === 'mcq' ? q.options.map(o => <label key={o.id} className="block"><input type="radio" name={`q${q.id}`} onChange={() => setAnswers({ ...answers, [q.id]: { questionId: q.id, selectedOptionId: o.id } })} /> {o.option_text}</label>) : <textarea className="mt-2 w-full rounded border p-2" onChange={e => setAnswers({ ...answers, [q.id]: { questionId: q.id, answerText: e.target.value } })} />}</div>)}<Button onClick={submit}>Submit Exam</Button></div>;
}
