import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Waves, TreeDeciduous, Zap, Flame, CloudLightning } from 'lucide-react';
import './ThemeSelector.css';

const THEMES = [
  { id: 'light', label: 'Clair', icon: Sun, color: '#2563eb' },
  { id: 'dark', label: 'Sombre', icon: Moon, color: '#1a1b1e' },
  { id: 'ocean', label: 'Océan', icon: Waves, color: '#0078d4' },
  { id: 'forest', label: 'Forêt', icon: TreeDeciduous, color: '#107c10' },
  { id: 'mystical', label: 'Mystique', icon: Zap, color: '#5c2d91' },
  { id: 'fire', label: 'Feu', icon: Flame, color: '#d13438' },
  { id: 'stormy', label: 'Orageux', icon: CloudLightning, color: '#1b1a19' },
] as const;

const ThemeSelector: React.FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-selector-v7">
      <div className="theme-grid">
        {THEMES.map((t) => (
          <button
            key={t.id}
            className={`theme-swatch ${theme === t.id ? 'active' : ''}`}
            onClick={() => setTheme(t.id)}
            title={t.label}
            style={{ '--theme-color': t.color } as React.CSSProperties}
          >
            <t.icon size={14} />
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;
