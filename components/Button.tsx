import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-2xl font-black text-lg transition-all transform chunky-shadow chunky-shadow-active disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-kid-green text-white hover:bg-green-400 border-b-4 border-green-600 active:border-b-0",
    secondary: "bg-kid-yellow text-slate-800 hover:bg-yellow-300 border-b-4 border-yellow-600 active:border-b-0",
    danger: "bg-kid-pink text-white hover:bg-pink-400 border-b-4 border-pink-700 active:border-b-0",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};