import React, { useState } from 'react';

/**
 * CompanyLogo Component
 * Renders the official farm vector template logo from:
 * https://icon-icons.com/icon/free-farm-icons-vector-template/153809
 * With automatic SVG fallback for offline / robust rendering.
 */
export default function CompanyLogo({ 
  className = 'w-9 h-9', 
  alt = 'PT Cahya Agro Niaga Tumbuh Indah Kurnia' 
}) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <svg 
        viewBox="0 0 100 100" 
        className={`${className} shrink-0`}
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="50" cy="50" r="48" fill="#15803d" />
        <circle cx="50" cy="50" r="43" fill="#ffffff" />
        <circle cx="50" cy="50" r="39" fill="#22c55e" />
        <circle cx="50" cy="35" r="14" fill="#fbbf24" />
        <path d="M15 65 Q 50 48 85 65 L85 85 Q 50 90 15 85 Z" fill="#15803d" />
        <path d="M25 68 Q 50 56 75 68 L75 82 Q 50 86 25 82 Z" fill="#16a34a" />
        <path d="M50 72 V 42" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 52 C 40 44 32 48 35 56 C 42 58 48 54 50 52 Z" fill="#ffffff" />
        <path d="M50 46 C 60 38 68 42 65 50 C 58 52 52 48 50 46 Z" fill="#ffffff" />
      </svg>
    );
  }

  return (
    <img 
      src="/logo-farm.png" 
      alt={alt} 
      onError={() => setImgError(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
}
