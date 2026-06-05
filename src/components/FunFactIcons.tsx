// 毛笔风手绘 SVG 图标集
// 风格：墨线 + 淡填充，与"水墨丹青"主题统一

interface IconProps {
  size?: number;
  className?: string;
}

export function BambooIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <line x1="20" y1="8" x2="20" y2="58" stroke="#5a8a5a" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="20" y1="22" x2="20" y2="22" stroke="#5a8a5a" strokeWidth="0.5" />
      <line x1="18" y1="22" x2="22" y2="22" stroke="#5a8a5a" strokeWidth="2.5" />
      <line x1="18" y1="36" x2="22" y2="36" stroke="#5a8a5a" strokeWidth="2.5" />
      <line x1="18" y1="50" x2="22" y2="50" stroke="#5a8a5a" strokeWidth="2.5" />
      <line x1="44" y1="14" x2="44" y2="58" stroke="#5a8a5a" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="42" y1="26" x2="46" y2="26" stroke="#5a8a5a" strokeWidth="2.5" />
      <line x1="42" y1="40" x2="46" y2="40" stroke="#5a8a5a" strokeWidth="2.5" />
      <path d="M 12 14 Q 6 18 8 26" stroke="#5a8a5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 52 20 Q 58 24 56 32" stroke="#5a8a5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M 14 30 Q 8 32 10 38" stroke="#5a8a5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TeaIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M 16 28 L 48 28 L 46 50 Q 46 54 42 54 L 22 54 Q 18 54 18 50 Z" 
            stroke="#5a8a5a" strokeWidth="2" fill="rgba(90, 138, 90, 0.08)" />
      <path d="M 48 32 Q 56 32 56 38 Q 56 44 48 44" stroke="#5a8a5a" strokeWidth="2" fill="none" />
      <path d="M 24 14 Q 28 18 24 22" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
      <path d="M 32 12 Q 36 18 32 22" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
      <path d="M 40 14 Q 44 18 40 22" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
      <ellipse cx="32" cy="10" rx="14" ry="2" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function SwordIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <line x1="32" y1="8" x2="32" y2="44" stroke="#1f1f1f" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 32 8 L 30 14 L 34 14 Z" fill="#1f1f1f" />
      <line x1="22" y1="44" x2="42" y2="44" stroke="#1f1f1f" strokeWidth="3" strokeLinecap="round" />
      <line x1="32" y1="44" x2="32" y2="54" stroke="#1f1f1f" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="48" r="2" fill="#b85656" />
      <path d="M 14 18 Q 8 24 12 30" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
      <path d="M 50 18 Q 56 24 52 30" stroke="#5a8a5a" strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function PandaIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <circle cx="32" cy="34" r="18" stroke="#1f1f1f" strokeWidth="2" fill="rgba(31,31,31,0.05)" />
      <circle cx="32" cy="14" r="8" stroke="#1f1f1f" strokeWidth="2" fill="rgba(31,31,31,0.05)" />
      <ellipse cx="24" cy="13" rx="3.5" ry="5" fill="#1f1f1f" />
      <ellipse cx="40" cy="13" rx="3.5" ry="5" fill="#1f1f1f" />
      <circle cx="27" cy="32" r="3" fill="#1f1f1f" />
      <circle cx="37" cy="32" r="3" fill="#1f1f1f" />
      <ellipse cx="32" cy="38" rx="2" ry="1.5" fill="#1f1f1f" />
      <circle cx="18" cy="50" r="5" stroke="#1f1f1f" strokeWidth="1.5" fill="rgba(31,31,31,0.05)" />
      <circle cx="46" cy="50" r="5" stroke="#1f1f1f" strokeWidth="1.5" fill="rgba(31,31,31,0.05)" />
    </svg>
  );
}

export function MountainIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M 6 50 L 22 22 L 32 38 L 42 18 L 58 50 Z" 
            stroke="#5a8a5a" strokeWidth="2" fill="rgba(90, 138, 90, 0.08)" strokeLinejoin="round" />
      <path d="M 22 22 L 26 30 L 18 30 Z" fill="rgba(255,255,255,0.5)" />
      <path d="M 42 18 L 46 26 L 38 26 Z" fill="rgba(255,255,255,0.5)" />
      <circle cx="48" cy="14" r="4" fill="#c4854a" opacity="0.6" />
    </svg>
  );
}

export function FoodIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
      <ellipse cx="32" cy="46" rx="22" ry="6" stroke="#c4854a" strokeWidth="2" fill="rgba(196, 133, 74, 0.08)" />
      <path d="M 18 46 Q 16 30 22 24 Q 28 30 26 46" stroke="#c4854a" strokeWidth="1.5" fill="rgba(196, 133, 74, 0.15)" />
      <path d="M 30 46 Q 28 32 32 22 Q 36 32 34 46" stroke="#c4854a" strokeWidth="1.5" fill="rgba(196, 133, 74, 0.15)" />
      <path d="M 38 46 Q 36 28 42 22 Q 48 28 46 46" stroke="#c4854a" strokeWidth="1.5" fill="rgba(196, 133, 74, 0.15)" />
      <line x1="22" y1="32" x2="22" y2="32" stroke="#5a8a5a" strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="30" x2="32" y2="30" stroke="#5a8a5a" strokeWidth="2" strokeLinecap="round" />
      <line x1="42" y1="32" x2="42" y2="32" stroke="#5a8a5a" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FunFactIcon({ type, size = 48 }: { type: string; size?: number }) {
  switch (type) {
    case 'bamboo': return <BambooIcon size={size} />;
    case 'tea': return <TeaIcon size={size} />;
    case 'sword': return <SwordIcon size={size} />;
    case 'panda': return <PandaIcon size={size} />;
    case 'mountain': return <MountainIcon size={size} />;
    case 'food': return <FoodIcon size={size} />;
    default: return <BambooIcon size={size} />;
  }
}
