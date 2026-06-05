import { Link, useLocation } from 'react-router-dom';
import { Map, Home } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

const navItems = [
  { path: '/', label: '首页', icon: Home },
  { path: '/trip/1', label: '行程', icon: Map },
  { path: '/map', label: '地图', icon: Map },
];

export default function Header() {
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-paper/95 backdrop-blur-md border-b border-ink/5">
      <div className="max-w-5xl mx-auto px-8 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full bg-ink flex items-center justify-center group-hover:bg-ink-light transition-colors duration-300">
            <span className="text-paper font-serif text-base">竹</span>
          </div>
          <span className="font-serif text-lg text-ink tracking-wide">安吉攻略</span>
        </Link>

        <nav className="flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path || 
              (path !== '/' && location.pathname.startsWith(path));
            return (
              <Link
                key={path}
                to={path}
                className={`px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all duration-300 font-serif text-sm ${
                  isActive
                    ? 'bg-ink text-paper'
                    : 'text-ink-light hover:text-ink hover:bg-ink/5'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </Link>
            );
          })}
          <div className="ml-2 pl-2 border-l border-ink/10">
            <LanguageSwitcher />
          </div>
        </nav>
      </div>
    </header>
  );
}
