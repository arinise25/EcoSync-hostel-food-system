import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BarChart3, TrendingUp, Brain, PlusCircle, Menu as MenuIcon, Leaf, BookOpen, Sun, Moon
} from 'lucide-react';
import { ToastProvider } from './components/Toast';

import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import Predictions from './pages/Predictions';
import AIInsights from './pages/AIInsights';
import AddRecord from './pages/AddRecord';
import Menu from './pages/Menu';
import OnboardingModal from './components/OnboardingModal';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/predictions', label: 'Predictions', icon: TrendingUp },
  { path: '/ai', label: 'AI Insights', icon: Brain },
  { path: '/menu', label: 'Menu Items', icon: BookOpen },
  { path: '/add', label: 'Add Record', icon: PlusCircle },
];

function Sidebar({ isOpen, onClose, isDesktop }) {
  const location = useLocation();

  return (
    <>
      {isOpen && !isDesktop && (
        <div className="mobile-backdrop" onClick={onClose} />
      )}
      <aside className={`sidebar ${isDesktop ? 'sidebar-desktop' : 'sidebar-mobile'} ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo">
          <h1 className="sidebar-title">
            <Leaf size={24} />
            <span>EcoSync</span>
          </h1>
          <p className="sidebar-subtitle">Predict. Reduce. Sustain.</p>
        </div>

        <nav className="sidebar-nav">
          <ul className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => { if (!isDesktop) onClose(); }}
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    <Icon size={24} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p>© 2026 EcoSync AI</p>
          <p>Next-Gen Sustainability</p>
        </div>
      </aside>
    </>
  );
}

function Header({ onMenuClick, isDesktop, theme, toggleTheme }) {
  return (
    <header className={`header ${isDesktop ? 'header-desktop' : 'header-mobile'}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
        {!isDesktop && (
          <button onClick={onMenuClick} className="menu-button" aria-label="Open menu">
            <MenuIcon size={22} />
          </button>
        )}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-4)' }}>
        <button 
          onClick={toggleTheme} 
          className="btn-ghost" 
          style={{ width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}

function AppContent() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('onboarded'));

  // Optimized Mouse Glow & Scroll Reveal Logic
  useEffect(() => {
    let rafId;
    const handleMouseMove = (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
        rafId = null;
      });
    };

    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // Performance: stop watching once revealed
        }
      });
    }, observerOptions);

    const check = () => {
      setIsDesktop(window.innerWidth >= 1024);
      // Re-observe after navigation/renders
      document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', check);
    check();

    // Initial observation
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', check);
      observer.disconnect();
    };
  }, [location.pathname]); // Re-run on route change

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
    } else {
      document.documentElement.classList.remove('light-mode');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboarded', 'true');
    setShowOnboarding(false);
  };

  return (
    <div className="app-container">
      {showOnboarding && <OnboardingModal onComplete={handleOnboardingComplete} />}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} isDesktop={isDesktop} />
      <Header 
        onMenuClick={() => setIsSidebarOpen(true)} 
        isDesktop={isDesktop} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />
      <main className={`main-content ${isDesktop ? 'main-desktop' : 'main-mobile'}`}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/predictions" element={<Predictions />} />
          <Route path="/ai" element={<AIInsights />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/add" element={<AddRecord />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </BrowserRouter>
  );
}