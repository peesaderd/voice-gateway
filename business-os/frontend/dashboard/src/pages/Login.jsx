import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Sparkles, LogIn } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();

  const handleQuickLogin = () => {
    // Auto-login with demo account - no backend needed
    const token = 'demo_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    const user = {
      id: 1,
      name: 'ผู้ใช้',
      email: 'demo@business-os.com',
      role: 'admin',
    };
    localStorage.setItem('bos_token', token);
    localStorage.setItem('bos_user', JSON.stringify(user));
    navigate('/app');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <div className="os-window p-8 text-center">
          {/* Logo */}
          <div className="inline-flex w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 items-center justify-center mb-6 shadow-xl shadow-indigo-500/20">
            <Bot size={40} className="text-white" />
          </div>

          <h1 className="text-2xl font-bold mb-2">Business OS</h1>
          <p className="text-muted-foreground text-sm mb-8">
            All-in-One AI Platform สำหรับธุรกิจคุณ
          </p>

          {/* Quick Login Button */}
          <button
            onClick={handleQuickLogin}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium hover:from-indigo-500 hover:to-purple-500 transition shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 text-base"
          >
            <Sparkles size={20} />
            เข้าใช้งานทันที
          </button>

          <p className="text-xs text-muted-foreground mt-6 leading-relaxed">
            ระบบจัดการธุรกิจครบวงจร<br />
            AI Chat · POS · Booking · Payment · Social · Website · Image Gen · Video Gen
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Business OS v1.0
        </p>
      </div>
    </div>
  );
}
