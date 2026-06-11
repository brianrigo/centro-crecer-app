import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon' | 'white-icon';
}

export const CentroCrecerLogo: React.FC<LogoProps> = ({ 
  className = '', 
  size = 'md',
  variant = 'full'
}) => {
  // Size mapping
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-24 h-24',
    xl: 'w-36 h-36'
  };

  const dimensions = sizeMap[size];

  const svgIcon = (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full"
    >
      {/* Circle Background for standard full/icon */}
      {variant === 'full' && (
        <circle cx="50" cy="50" r="48" fill="#2ebae6" />
      )}
      
      {/* Lightbulb shape outline */}
      <path 
        d="M50 20C36.7 20 28.5 29.5 28.5 41.5C28.5 49 32.5 54.5 37.5 58.5C40.5 61 41.5 64 41.5 68.5H58.5C58.5 64 59.5 61 62.5 58.5C67.5 54.5 71.5 49 71.5 41.5C71.5 29.5 63.3 20 50 20Z" 
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        strokeWidth="4.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      
      {/* Inner stems and growth leaves */}
      {/* Main leaf center stem */}
      <path 
        d="M50 64.5V47.5" 
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        strokeWidth="4" 
        strokeLinecap="round" 
      />
      
      {/* Right Leaf (main leaf) */}
      <path 
        d="M50 48.5C50 48.5 54 36.5 64 34.5C65 42.5 56 49.5 50 51.5" 
        fill={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        fillOpacity="0.25"
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        strokeWidth="3.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Left Leaf (smaller auxiliary leaf) */}
      <path 
        d="M50 51.5C50 51.5 43.5 43.5 37.5 44.5C37.5 50.5 44.5 53.5 50 54.5" 
        fill={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        fillOpacity="0.25"
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'} 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      
      {/* Lightbulb Thread / Base lines (bottom horizontal steps) */}
      <line 
        x1="43.5" 
        y1="73.5" 
        x2="56.5" 
        y2="73.5" 
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'}  
        strokeWidth="4.5" 
        strokeLinecap="round" 
      />
      <line 
        x1="46" 
        y1="78.5" 
        x2="54" 
        y2="78.5" 
        stroke={variant === 'white-icon' || variant === 'full' ? 'white' : '#2ebae6'}  
        strokeWidth="4.5" 
        strokeLinecap="round" 
      />
    </svg>
  );

  return (
    <div className={`inline-block ${dimensions} ${className}`} id="centro-crecer-logo-comp">
      {svgIcon}
    </div>
  );
};
