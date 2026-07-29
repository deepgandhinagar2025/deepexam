import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function MainLayout({ children }) {
  const { user, logout } = useAuth();
  return <><nav className="bg-white shadow"><div className="mx-auto flex max-w-6xl items-center justify-between p-4"><Link to="/" className="text-xl font-bold text-blue-600">DeepExam</Link><div className="flex gap-4">{user ? <><span>{user.name}</span><button onClick={logout} className="text-blue-600">Logout</button></> : <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}</div></div></nav><main className="mx-auto max-w-6xl p-4">{children}</main></>;
}
