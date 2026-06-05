import { useState } from 'react';
import { ArrowLeft, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import AnjiMap from '../components/AnjiMap';
import { attractions } from '../data/itinerary';

export default function MapPage() {
  const [selectedDay, setSelectedDay] = useState<number | undefined>(undefined);

  const days = [
    { value: undefined, label: '全部' },
    { value: 1, label: 'Day 1' },
    { value: 2, label: 'Day 2' },
  ];

  const filteredAttractions = selectedDay 
    ? attractions.filter(a => a.day === selectedDay)
    : attractions;

  return (
    <div className="min-h-screen bg-paper">
      <section className="pt-28 pb-8 px-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-8 animate-fadeIn">
            <div>
              <h1 className="font-serif text-4xl text-ink mb-2">景点地图</h1>
              <p className="text-ink-light/60 text-sm">点击标记查看景点详情，规划你的行程路线</p>
            </div>
            <Link
              to="/"
              className="flex items-center gap-2 text-ink-light hover:text-ink transition-colors group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="font-serif text-sm">返回</span>
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-6 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
            <Filter size={16} className="text-ink-light/50" />
            <div className="flex gap-2">
              {days.map(({ value, label }) => (
                <button
                  key={label}
                  onClick={() => setSelectedDay(value)}
                  className={`px-4 py-2 rounded-lg font-serif text-sm transition-all duration-300 ${
                    selectedDay === value
                      ? 'bg-ink text-paper'
                      : 'bg-ink/5 text-ink-light hover:text-ink hover:bg-ink/8'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 pb-24">
        <div className="max-w-5xl mx-auto">
          <div 
            className="h-[calc(100vh-280px)] min-h-[450px] rounded-2xl overflow-hidden border border-ink/10 shadow-subtle animate-fadeIn"
            style={{ animationDelay: '0.2s' }}
          >
            <AnjiMap selectedDay={selectedDay} />
          </div>

          <div className="mt-8 animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <h3 className="font-serif text-lg text-ink mb-4">景点列表</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredAttractions.map((attraction, index) => (
                <div
                  key={attraction.id}
                  className="p-4 bg-paper border border-ink/10 rounded-xl hover:border-ink/20 hover:shadow-card transition-all duration-300 cursor-pointer animate-fadeIn"
                  style={{ animationDelay: `${0.35 + index * 0.05}s` }}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-moss/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-serif text-moss">{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-serif text-ink text-sm">{attraction.name}</h4>
                      <p className="text-xs text-ink-light/60 mt-1 line-clamp-2">
                        {attraction.description}
                      </p>
                      {attraction.day && (
                        <span className="inline-block mt-2 text-xs text-moss">
                          Day {attraction.day}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
