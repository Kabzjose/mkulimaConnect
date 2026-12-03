import { Link, NavLink } from 'react-router-dom';
import { Sprout, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return <header className="topbar"><Link to="/" className="brand"><span className="brand-icon"><Sprout size={21}/></span><span>Mkulima<span className="brand-light">Connect</span></span></Link>
    <nav><NavLink to="/">Marketplace</NavLink><NavLink to="/market-prices">Market prices</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}</nav>
    <div className="nav-actions">{user ? <><span className="user-chip"><UserRound size={15}/>{user.name}</span><button className="icon-button" onClick={logout} title="Log out"><LogOut size={17}/></button></> : <><Link className="login-link" to="/login">Log in</Link><Link className="button button-small" to="/register">Get started</Link></>}</div>
  </header>;
}
