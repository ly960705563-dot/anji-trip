import { forwardRef } from 'react';
import { Clock, MapPin, Lightbulb, Car, Utensils, Compass } from 'lucide-react';
import { Activity } from '../data/itinerary';

interface ActivityCardProps {
  activity: Activity;
  index: number;
  isActive?: boolean;
  onClick?: () => void;
}

const typeIcons = {
  transport: Car,
  food: Utensils,
  activity: Compass,
  view: MapPin,
};

const typeColors = {
  transport: { bg: 'bg-water/5', border: 'border-water/15', icon: 'text-water' },
  food: { bg: 'bg-autumn/5', border: 'border-autumn/15', icon: 'text-autumn' },
  activity: { bg: 'bg-moss/5', border: 'border-moss/15', icon: 'text-moss' },
  view: { bg: 'bg-plum/5', border: 'border-plum/15', icon: 'text-plum' },
};

const ActivityCard = forwardRef<HTMLDivElement, ActivityCardProps>(
  ({ activity, index, isActive, onClick }, ref) => {
    const IconComponent = typeIcons[activity.type];
    const colors = typeColors[activity.type];

    return (
      <div 
        ref={ref}
        data-activity-id={activity.attractionId}
        onClick={onClick}
        className={`relative animate-fadeIn cursor-pointer transition-all duration-300 ${
          isActive ? 'scale-[1.02]' : 'scale-100'
        }`}
        style={{ animationDelay: `${index * 0.08}s` }}
      >
        <div className="flex gap-5">
          <div className="relative flex flex-col items-center">
            <div className={`w-11 h-11 rounded-xl ${colors.bg} border-2 ${isActive ? colors.border + ' shadow-card' : colors.border} flex items-center justify-center transition-all duration-300`}>
              <IconComponent size={18} className={colors.icon} />
            </div>
            <div className={`w-px flex-1 mt-3 transition-colors duration-300 ${isActive ? colors.icon.replace('text-', 'bg-') : 'bg-ink/5'}`} />
          </div>

          <div className={`flex-1 p-5 rounded-xl ${colors.bg} border-2 ${isActive ? colors.border + ' shadow-card' : colors.border} mb-5 hover:shadow-card transition-all duration-300`}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs text-ink-light/50 mb-2">
                  <Clock size={12} />
                  {activity.time}
                </span>
                <h4 className="font-serif text-lg text-ink">{activity.title}</h4>
              </div>
              {isActive && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-moss/10 text-moss text-[10px] font-serif">
                  <span className="w-1 h-1 rounded-full bg-moss animate-pulse" />
                  当前
                </span>
              )}
            </div>

            <p className="text-ink-light/70 leading-relaxed mb-3 whitespace-pre-line text-sm">
              {activity.description}
            </p>

            {activity.location && (
              <div className="flex items-center gap-1.5 text-xs text-ink-light/60 mb-3">
                <MapPin size={12} />
                <span>{activity.location}</span>
              </div>
            )}

            {activity.tips && (
              <div className={`flex items-start gap-2 p-3 rounded-lg bg-paper/80 border border-ink/5`}>
                <Lightbulb size={14} className="text-autumn shrink-0 mt-0.5" />
                <p className="text-xs text-ink-light/70">{activity.tips}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

ActivityCard.displayName = 'ActivityCard';
export default ActivityCard;
