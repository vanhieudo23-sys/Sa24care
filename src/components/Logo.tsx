import React from 'react';
import logoImg from '../assets/logo.jpg';

interface LogoProps {
  variant?: 'standard' | 'white' | 'minimal';
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ variant = 'standard', size = 'medium', className = '' }) => {
  const sizes = {
    small: { width: '100px' },
    medium: { width: '160px' },
    large: { width: '240px' },
  };

  const currentSize = sizes[size];

  // Apply a filter for the white variant to ensure visibility on dark backgrounds
  const filterStyle = variant === 'white' ? { filter: 'brightness(0) invert(1)' } : {};

  return (
    <div className={`brand-logo-container ${variant} ${className}`} style={{ ...currentSize, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <img 
        src={logoImg} 
        alt="Logo SA24" 
        style={{ 
          width: '100%', 
          height: 'auto', 
          display: 'block',
          ...filterStyle
        }} 
      />
    </div>
  );
};

export default Logo;
