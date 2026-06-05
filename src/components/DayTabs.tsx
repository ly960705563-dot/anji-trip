import { itineraryData } from '../data/itinerary';

interface DayTabsProps {
  selectedDay: number;
  onDayChange: (day: number) => void;
}

export default function DayTabs({ selectedDay, onDayChange }: DayTabsProps) {
  return (
    <div className="relative flex gap-1 mb-8 p-1 bg-ink/5 rounded-xl w-fit">
      {itineraryData.map((day) => (
        <button
          key={day.day}
          onClick={() => onDayChange(day.day)}
          className={`relative px-6 py-2.5 rounded-lg font-serif text-sm transition-colors duration-300 ${
            selectedDay === day.day
              ? 'text-paper'
              : 'text-ink-light hover:text-ink'
          }`}
        >
          {selectedDay === day.day && (
            <div 
              className="absolute inset-0 bg-ink rounded-lg z-0 animate-inkBloom pointer-events-none" 
              style={{ boxShadow: '0 4px 12px rgba(31,31,31,0.15)' }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5">
            <span className="text-[10px] opacity-60">第</span>
            <span>{day.day}</span>
            <span className="text-[10px] opacity-60">天</span>
          </span>
        </button>
      ))}
    </div>
  );
}
