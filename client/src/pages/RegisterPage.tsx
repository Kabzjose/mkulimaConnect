import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register }=useAuth(); const navigate=useNavigate();
  const [form,setForm]=useState({name:'',email:'',password:'',role:'BUYER',location:'',phone:''}); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const change=(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>)=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{await register(form);navigate('/dashboard');}catch{setError('Registration failed. The email may already be registered.');}finally{setBusy(false);}};
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="auth-brand"><Sprout/> MkulimaConnect</div><div className="eyebrow dark">JOIN THE MARKETPLACE</div><h1>Create your account</h1><p>Start buying or selling fresh produce.</p>{error&&<div className="error-box">{error}</div>}<label>Full name<input name="name" required value={form.name} onChange={change}/></label><label>Email address<input name="email" type="email" required value={form.email} onChange={change}/></label><label>Password<input name="password" type="password" minLength={8} required value={form.password} onChange={change}/></label><label>I want to<select name="role" value={form.role} onChange={change}><option value="BUYER">Buy produce</option><option value="FARMER">Sell my produce</option></select></label><label>County / Location<input name="location" value={form.location} onChange={change} placeholder="e.g. Murang’a"/></label><label>Phone (optional)<input name="phone" value={form.phone} onChange={change}/></label><button className="button full" disabled={busy}>{busy?'Creating account…':'Create account'}</button><div className="auth-switch">Already registered? <Link to="/login">Log in</Link></div></form></main>;
}
