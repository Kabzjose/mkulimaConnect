import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate();
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const submit=async(e:React.FormEvent)=>{e.preventDefault();setError('');setBusy(true);try{await login(email,password);navigate('/dashboard');}catch{setError('Unable to log in. Check your details and ensure the API is running.');}finally{setBusy(false);}};
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="auth-brand"><Sprout/> MkulimaConnect</div><div className="eyebrow dark">WELCOME BACK</div><h1>Log in to your account</h1><p>Continue growing your connections.</p>{error&&<div className="error-box">{error}</div>}<label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></label><button className="button full" disabled={busy}>{busy?'Logging in…':'Log in'}</button><div className="auth-switch">New to MkulimaConnect? <Link to="/register">Create an account</Link></div></form></main>;
}
