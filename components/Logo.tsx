import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-48 h-48'
  };

  return (
    <div className={`relative flex items-center justify-center ${sizes[size]} ${className}`}>
      <div className="absolute inset-0 bg-brand-gold/15 blur-xl rounded-full scale-110" />
      <img
        src="/logo.png"
        alt="K ProfitLens Logo"
        className="w-full h-full object-contain relative z-10 drop-shadow-2xl"
      />
    </div>
  );
};

export default Logo;
