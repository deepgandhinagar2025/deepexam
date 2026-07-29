import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState(''); const { login } = useAuth(); const navigate = useNavigate();
  async function submit(e) { e.preventDefault(); setError(''); try { const user = await login(form.email, form.password); navigate(user.role === 'admin' ? '/admin' : '/student'); } catch (err) { setError(err.response?.data?.message || 'Login failed.'); } }
  return <div className="mx-auto max-w-md rounded bg-white p-6 shadow"><h1 className="mb-4 text-2xl font-bold">Login</h1>{error && <p className="mb-3 text-red-600">{error}</p>}<form onSubmit={submit} className="space-y-3"><Input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /><Input type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><Button type="submit">Login</Button></form></div>;
}
