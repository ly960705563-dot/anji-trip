import { BookOpen, Landmark, TreePine } from 'lucide-react';
import { cultureSections } from '../data/culture';

const icons = [Landmark, TreePine, BookOpen];

export default function CultureSection() {
  return (
    <section className="py-28 px-8 bg-ink/[0.02]">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16 animate-fadeIn">
          <h2 className="font-serif text-3xl text-ink mb-3">人文安吉</h2>
          <p className="text-ink-light/60 text-sm">读懂这片土地的前世今生</p>
          <div className="w-16 h-px mx-auto mt-4 bg-gradient-to-r from-transparent via-ink/20 to-transparent" />
        </div>

        <div className="space-y-12">
          {cultureSections.map((section, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div 
                key={section.id}
                className="animate-fadeIn"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="bg-paper border border-ink/10 rounded-2xl p-8 hover:shadow-card transition-all duration-500">
                  <div className="flex items-start gap-5">
                    <div className="w-12 h-12 rounded-xl bg-moss/10 flex items-center justify-center shrink-0">
                      <Icon size={22} className="text-moss" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-serif text-xl text-ink mb-1">{section.title}</h3>
                      <p className="text-ink-light/50 text-sm mb-4">{section.subtitle}</p>
                      
                      <div className="space-y-3">
                        {section.content.map((paragraph, i) => (
                          <p key={i} className="text-ink-light/70 leading-relaxed text-sm">
                            {paragraph}
                          </p>
                        ))}
                      </div>

                      {section.highlight && (
                        <div className="mt-5 p-4 bg-moss/5 border border-moss/15 rounded-xl">
                          <p className="text-moss text-sm font-serif">
                            {section.highlight}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
