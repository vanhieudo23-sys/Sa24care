import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function DarkModeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      className="dm-toggle"
      onClick={toggleTheme}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
      style={{
        width: 40, height: 40, borderRadius: 'var(--cf-radius-md)',
        border: '1px solid var(--cf-border)', background: 'var(--cf-white)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', color: 'var(--cf-text-sub)',
      }}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
