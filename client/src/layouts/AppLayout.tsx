import type { ReactNode } from 'react';
import Navbar from '../components/Navbar';
export default function AppLayout({ children }: { children: ReactNode }) { return <><Navbar/>{children}<footer className="footer"><div className="brand"><span className="brand-icon">🌱</span>MkulimaConnect</div><span>Growing stronger connections from farm to market.</span><span>© {new Date().getFullYear()} MkulimaConnect</span></footer></>; }
