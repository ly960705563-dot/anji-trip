import { Sunrise, Sun, Moon } from 'lucide-react';

type TimeSlot = 'morning' | 'afternoon' | 'evening';

interface TimeSlotTabsProps {
  selectedSlot: TimeSlot;
  onSlotChange: (slot: TimeSlot) => void;
}

const slots: { key: TimeSlot; label: string; icon: typeof Sunrise }[] = [
  { key: 'morning', label: '清晨', icon: Sunrise },
  { key: 'afternoon', label: '午后', icon: Sun },
  { key: 'evening', label: '夜晚', icon: Moon },
];

export default function TimeSlotTabs({ selectedSlot, onSlotChange }: TimeSlotTabsProps) {
  return (
    <div className="relative flex gap-1.5 p-1.5 bg-ink/5 rounded-xl mb-8">
      {slots.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onSlotChange(key)}
          className={`relative flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-serif text-sm transition-colors duration-300 ${
            selectedSlot === key
              ? 'text-paper'
              : 'text-ink-light hover:text-ink'
          }`}
        >
          {selectedSlot === key && (
            <div 
              className="absolute inset-0 bg-ink rounded-lg z-0 animate-inkBloom pointer-events-none"
              style={{ boxShadow: '0 4px 12px rgba(31,31,31,0.15)' }}
            />
          )}
          <Icon size={16} className="relative z-10" />
          <span className="relative z-10">{label}</span>
        </button>
      ))}
    </div>
  );
}
