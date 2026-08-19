import React from 'react';

interface BuddhistIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
  className?: string;
}

// Dharmachakra (8-Spoke Wheel of Dharma / Buddha's Teaching)
export const Dharmachakra: React.FC<BuddhistIconProps> = ({
  size = 20,
  strokeWidth = 2,
  className = '',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`lucide-dharmachakra ${className}`}
    aria-hidden="true"
    {...props}
  >
    {/* Outer Rim */}
    <circle cx="12" cy="12" r="9.5" />
    {/* Inner Hub */}
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="12" r="0.75" fill="currentColor" />
    
    {/* 8 Cardinal & Ordinal Spokes */}
    <line x1="12" y1="2.5" x2="12" y2="9" />
    <line x1="12" y1="15" x2="12" y2="21.5" />
    <line x1="2.5" y1="12" x2="9" y2="12" />
    <line x1="15" y1="12" x2="21.5" y2="12" />
    <line x1="14.12" y1="9.88" x2="18.72" y2="5.28" />
    <line x1="14.12" y1="14.12" x2="18.72" y2="18.72" />
    <line x1="9.88" y1="14.12" x2="5.28" y2="18.72" />
    <line x1="9.88" y1="9.88" x2="5.28" y2="5.28" />
  </svg>
);

// Lotus Flower (Padma - Purity & Awakening)
export const LotusIcon: React.FC<BuddhistIconProps> = ({
  size = 20,
  strokeWidth = 2,
  className = '',
  ...props
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`lucide-lotus ${className}`}
    aria-hidden="true"
    {...props}
  >
    {/* Central Lotus Petal */}
    <path d="M12 3c-2.5 4-3 8-3 12 0 2.5 1.3 4 3 5 1.7-1 3-2.5 3-5 0-4-.5-8-3-12z" />
    {/* Left Petal */}
    <path d="M9 15c-3-1-5.5-4-5-8 2.5 1 5.5 4 6 7" />
    {/* Right Petal */}
    <path d="M15 15c3-1 5.5-4 5-8-2.5 1-5.5 4-6 7" />
    {/* Base Water / Petal Pad */}
    <path d="M4 19c2.5 1.5 5 1.5 8 1 3 .5 5.5.5 8-1" />
  </svg>
);
