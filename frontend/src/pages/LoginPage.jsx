import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const field = (key, label, type = 'text') => (
    <label>{label}
      <input type={type} required value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) await api('/auth/register', { method: 'POST', body: form });
      const data = await api('/auth/login', { method: 'POST', body: form });
      login(data);
      navigate(data.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="auth-card" onSubmit={submit}>
      <h1>{isRegister ? 'Create account' : 'Log in'}</h1>
      <p className="form-intro">Welcome to SwiftParcel. Sign in to manage your deliveries.</p>
      {isRegister && <>{field('name', 'Name')}{field('phone', 'Phone', 'tel')}</>}
      {field('email', 'Email', 'email')}
      {field('password', 'Password', 'password')}
      {error && <p role="alert">{error}</p>}
      <button className="button-primary">{isRegister ? 'Create account' : 'Log in'}</button>
      <button className="button-text" type="button" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'I already have an account' : 'New customer? Register'}
      </button>
    </form>
  );
}
