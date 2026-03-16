import { Link } from 'react-router-dom';
import { GraduationCap, Zap, Shield, BarChart3, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Real-time Tracking',
    desc: 'Monitor attendance, grades, and performance in real-time with live updates.',
  },
  {
    icon: Shield,
    title: 'Secure & Reliable',
    desc: 'Role-based access control keeps your data safe and private.',
  },
  {
    icon: BarChart3,
    title: 'Smart Analytics',
    desc: 'Comprehensive statistics and grade analysis for informed decisions.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-cyan-500/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <GraduationCap size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-light to-accent-light bg-clip-text text-transparent">
              Go Campus
            </span>
          </div>
          <Link
            to="/login"
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-primary to-primary-dark text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all duration-300"
          >
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        {/* Background orbs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-light text-xs text-primary-light font-medium mb-8">
            <Zap size={14} /> Next-Gen Campus Management
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Campus Life,
            </span>
            <br />
            <span className="bg-gradient-to-r from-primary-light via-primary to-accent bg-clip-text text-transparent glow-text">
              Reimagined
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            A futuristic campus management platform built with Go and React.
            Manage attendance, grades, notes, and announcements — all in one sleek interface.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-lg hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5"
            >
              Get Started
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4 text-white">
            Powerful Features
          </h2>
          <p className="text-center text-slate-400 mb-12 max-w-xl mx-auto">
            Everything you need to manage a modern campus, powered by Go&apos;s speed and React&apos;s flexibility.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="glass p-8 hover:glow-cyan transition-all duration-500 group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-5 group-hover:from-primary/30 group-hover:to-accent/30 transition-all">
                  <f.icon size={24} className="text-primary-light" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      <section className="py-16 px-6">
        <div className="max-w-2xl mx-auto glass p-8 text-center glow-cyan">
          <h3 className="text-xl font-bold text-white mb-4">Try It Out</h3>
          <p className="text-slate-400 text-sm mb-6">Use these demo credentials to explore the platform:</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="glass-light p-4">
              <p className="text-primary-light font-semibold text-sm mb-1">Teacher Account</p>
              <p className="text-xs text-slate-400">sarah@campus.edu</p>
              <p className="text-xs text-slate-500">teacher123</p>
            </div>
            <div className="glass-light p-4">
              <p className="text-accent-light font-semibold text-sm mb-1">Student Account</p>
              <p className="text-xs text-slate-400">mansoor@campus.edu</p>
              <p className="text-xs text-slate-500">student123</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-cyan-500/10">
        <div className="max-w-7xl mx-auto text-center text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} Go Campus. Built with Go + React + Tailwind CSS.
        </div>
      </footer>
    </div>
  );
}
