interface BrushDividerProps {
  className?: string;
  color?: string;
}

export default function BrushDivider({ className = '', color = 'currentColor' }: BrushDividerProps) {
  return (
    <svg 
      className={`mx-auto ${className}`} 
      width="240" 
      height="20" 
      viewBox="0 0 240 20" 
      fill="none" 
      style={{ overflow: 'visible' }}
    >
      <path 
        d="M5 10 Q30 6, 60 10 T120 10 T180 10 T235 10" 
        stroke={color} 
        strokeWidth="1.5" 
        strokeLinecap="round"
        strokeDasharray="300"
        style={{
          strokeDashoffset: 0,
          animation: 'drawBrush 1.2s ease-out forwards',
        }}
      />
      <circle cx="120" cy="10" r="2" fill={color} />
      <style>{`
        @keyframes drawBrush {
          from { stroke-dashoffset: 300; opacity: 0; }
          to { stroke-dashoffset: 0; opacity: 0.5; }
        }
      `}</style>
    </svg>
  );
}
