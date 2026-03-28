
import React from 'react';
import { Play, Mic, ArrowLeft, Heart } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  isLoading,
  ...props 
}) => {
  const baseStyles = "rounded-full font-bold transition-all duration-300 transform active:scale-95 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-orange-400 hover:bg-orange-500 text-white shadow-lg hover:shadow-xl",
    secondary: "bg-sky-300 hover:bg-sky-400 text-white shadow-md",
    outline: "border-2 border-slate-300 hover:border-slate-400 text-slate-600 bg-white",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-600"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-xl"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <span className="animate-spin">🌀</span> : children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string; color?: string }> = ({ 
  children, 
  className = '',
  color = 'bg-white'
}) => (
  <div className={`${color} rounded-3xl shadow-xl p-6 ${className} transition-all duration-300 hover:shadow-2xl border-b-4 border-black/5`}>
    {children}
  </div>
);

export const Logo: React.FC<{ className?: string }> = ({ className = "h-16" }) => (
  <div className={`flex items-center justify-center ${className}`}>
    <svg viewBox="0 0 800 400" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      {/* 1. BRAND NAME: Think (Pink) Nest (Yellow) */}
      <text x="380" y="210" fontFamily="'Quicksand', sans-serif" fontWeight="400" fontSize="72" textAnchor="end">
        <tspan fill="#f176b6">Think</tspan>
        <tspan fill="#ffce4c">Nest</tspan>
      </text>

      {/* 2. CHARACTER GROUP */}
      <g transform="translate(400, 150)">
        {/* Pink Mat */}
        <ellipse cx="25" cy="115" rx="75" ry="22" fill="#f176b6" />
        
        {/* Boy Character */}
        <g transform="translate(0, 20)">
            {/* Hair (Black) */}
            <path d="M -15 10 Q 25 -30 65 10 L 65 45 L -15 45 Z" fill="#000" />
            <path d="M -15 35 Q 25 20 65 35" fill="#000" /> 
            
            {/* Face (Pale Skin) */}
            <path d="M 0 35 Q 25 80 50 35 Z" fill="#fff" />
            <circle cx="25" cy="40" r="30" fill="#fff" />
            
            {/* Eyes (Closed) */}
            <path d="M 10 45 Q 15 48 20 45" stroke="#333" fill="none" strokeWidth="2" />
            <path d="M 30 45 Q 35 48 40 45" stroke="#333" fill="none" strokeWidth="2" />
            
            {/* Cheeks (Blush) */}
            <circle cx="8" cy="55" r="4" fill="#ffb6c1" opacity="0.5" />
            <circle cx="42" cy="55" r="4" fill="#ffb6c1" opacity="0.5" />

            {/* Shirt (Yellow) */}
            <path d="M 5 70 L 45 70 C 60 70 60 105 45 105 L 5 105 C -10 105 -10 70 5 70" fill="#ffce4c" />
            
            {/* Book (White Open) */}
            <path d="M 5 95 L 25 85 L 45 95 L 25 110 Z" fill="#fff" stroke="#999" strokeWidth="1" />
            <line x1="25" y1="85" x2="25" y2="110" stroke="#999" strokeWidth="1" />
            
            {/* Hands */}
            <circle cx="5" cy="98" r="4" fill="#fff" />
            <circle cx="45" cy="98" r="4" fill="#fff" />
        </g>
      </g>
      
      {/* 3. SLOGAN (Serif) */}
      {/* FIX: Removed invalid 'leading' attribute to fix TypeScript error in SVG text element */}
      <text x="500" y="185" fontFamily="Georgia, serif" fontSize="26" fill="#444">
        <tspan x="500" dy="0">Learning</tspan>
        <tspan x="500" dy="32">beyond</tspan>
        <tspan x="500" dy="32">answers</tspan>
      </text>
    </svg>
  </div>
);

export const Mascot: React.FC<{ mood?: 'happy' | 'thinking' | 'sleepy' }> = ({ mood = 'happy' }) => {
  return (
    <div className="w-24 h-24 md:w-32 md:h-32 relative animate-float">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <circle cx="50" cy="50" r="45" fill="#FFD54F" />
        {/* Eyes */}
        <circle cx="35" cy="40" r="5" fill="#3E2723" />
        <circle cx="65" cy="40" r="5" fill="#3E2723" />
        {/* Blush */}
        <circle cx="25" cy="55" r="5" fill="#FFAB91" opacity="0.6" />
        <circle cx="75" cy="55" r="5" fill="#FFAB91" opacity="0.6" />
        {/* Mouth */}
        {mood === 'happy' && (
          <path d="M 30 65 Q 50 80 70 65" stroke="#3E2723" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
        {mood === 'thinking' && (
          <circle cx="50" cy="70" r="5" fill="#3E2723" />
        )}
        {mood === 'sleepy' && (
           <path d="M 30 65 Q 50 60 70 65" stroke="#3E2723" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};

export const BackButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button 
    onClick={onClick}
    className="absolute top-4 left-4 p-3 bg-white/80 backdrop-blur rounded-full shadow-md text-slate-600 hover:bg-white transition-all z-50"
  >
    <ArrowLeft size={24} />
  </button>
);
