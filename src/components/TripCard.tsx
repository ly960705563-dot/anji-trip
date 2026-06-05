import { Link } from 'react-router-dom';
import { Car, Utensils, MapPin } from 'lucide-react';
import { DayItinerary } from '../data/itinerary';

interface TripCardProps {
  itinerary: DayItinerary;
  index: number;
}

const typeIcons = {
  transport: Car,
  food: Utensils,
  activity: MapPin,
  view: MapPin,
};

const typeColors = {
  transport: { bg: 'bg-water/8', border: 'border-water/20', text: 'text-water' },
  food: { bg: 'bg-autumn/8', border: 'border-autumn/20', text: 'text-autumn' },
  activity: { bg: 'bg-moss/8', border: 'border-moss/20', text: 'text-moss' },
  view: { bg: 'bg-plum/8', border: 'border-plum/20', text: 'text-plum' },
};

export default function TripCard({ itinerary, index }: TripCardProps) {
  const allActivities = [...itinerary.morning, ...itinerary.afternoon, ...itinerary.evening];
  const firstActivity = allActivities[0];
  const IconComponent = firstActivity ? typeIcons[firstActivity.type] : MapPin;

  return (
    <div 
      className="animate-fadeIn" 
      style={{ animationDelay: `${index * 0.12}s` }}
    >
      <Link
        to={`/trip/${itinerary.day}`}
        className="block group"
      >
        <div className="relative bg-paper border border-ink/10 rounded-2xl overflow-hidden hover:border-ink/20 transition-all duration-500 hover:shadow-card">
          <div className="absolute inset-0 bg-gradient-to-br from-ink/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative p-8">
            <div className="flex items-start gap-6">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center border ${firstActivity ? typeColors[firstActivity.type].bg : ''} ${firstActivity ? typeColors[firstActivity.type].border : 'border-ink/10'} shrink-0`}>
                <span className="font-serif text-2xl text-ink">{itinerary.day}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1.5">
                  <h3 className="font-serif text-xl text-ink group-hover:text-ink-light transition-colors">
                    Day {itinerary.day}
                  </h3>
                  <span className="text-ink-light/30 text-sm">·</span>
                  <span className="text-ink-light font-serif text-base">{itinerary.theme}</span>
                </div>
                
                <p className="text-ink-light/60 text-sm mb-4">{itinerary.subtitle}</p>

                <div className="flex items-center gap-2">
                  <IconComponent size={14} className="text-ink-light/40" />
                  <span className="text-ink-light/50 text-sm">
                    {allActivities.length} 个活动
                  </span>
                </div>
              </div>

              <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-ink-light/60">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-ink/5">
              <div className="flex flex-wrap gap-2">
                {allActivities.slice(0, 3).map((activity, i) => (
                  <span
                    key={i}
                    className={`px-3 py-1 text-xs rounded-full border ${typeColors[activity.type].bg} ${typeColors[activity.type].border} ${typeColors[activity.type].text}`}
                  >
                    {activity.title}
                  </span>
                ))}
                {allActivities.length > 3 && (
                  <span className="px-3 py-1 text-xs rounded-full border border-ink/10 text-ink-light/60">
                    +{allActivities.length - 3} 更多
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
