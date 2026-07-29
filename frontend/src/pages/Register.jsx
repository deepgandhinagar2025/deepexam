import { useState } from 'react';
import api from '../services/api';
import Button from '../components/Button';
import Input from '../components/Input';
export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' }); const [message, setMessage] = useState('');
  async function submit(e) { e.preventDefault(); try { await api.post('/auth/register', form); setMessage('Registration successful. Please login.'); } catch (err) { setMessage(err.response?.data?.message || 'Registration failed.'); } }
  return <div className="mx-auto max-w-md rounded bg-white p-6 shadow"><h1 className="mb-4 text-2xl font-bold">Student Registration</h1>{message && <p className="mb-3 text-blue-600">{message}</p>}<form onSubmit={submit} className="space-y-3">{['name','email','password','phone','address'].map(field => <Input key={field} type={field === 'password' ? 'password' : 'text'} placeholder={field} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />)}<Button type="submit">Register</Button></form></div>;
}
