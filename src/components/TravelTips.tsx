import { Compass } from 'lucide-react';
import { travelTips } from '../data/culture';

export default function TravelTips() {
  return (
    <section className="py-28 px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16 animate-fadeIn">
          <h2 className="font-serif text-3xl text-ink mb-3">实用锦囊</h2>
          <p className="text-ink-light/60 text-sm">来自老司机的贴心建议</p>
          <div className="w-16 h-px mx-auto mt-4 bg-gradient-to-r from-transparent via-ink/20 to-transparent" />
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {travelTips.map((tip, index) => (
            <div
              key={tip.category}
              className="animate-fadeIn"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="bg-paper border border-ink/10 rounded-2xl p-6 hover:shadow-card transition-all duration-500">
                <div className="flex items-center gap-2 mb-3">
                  <Compass size={16} className="text-autumn" />
                  <h3 className="font-serif text-base text-ink">{tip.category}</h3>
                </div>
                <p className="text-ink-light/60 text-sm leading-relaxed">
                  {tip.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
