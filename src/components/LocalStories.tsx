import { Quote } from 'lucide-react';
import { localStories } from '../data/culture';

export default function LocalStories() {
  return (
    <section className="py-28 px-8 bg-ink/[0.02]">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16 animate-fadeIn">
          <h2 className="font-serif text-3xl text-ink mb-3">当地人的故事</h2>
          <p className="text-ink-light/60 text-sm">听听这片土地上的烟火与传说</p>
          <div className="w-16 h-px mx-auto mt-4 bg-gradient-to-r from-transparent via-ink/20 to-transparent" />
        </div>

        <div className="space-y-8">
          {localStories.map((story, index) => (
            <div
              key={story.id}
              className="animate-fadeIn"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div className="bg-paper border border-ink/10 rounded-2xl p-8 hover:shadow-card transition-all duration-500">
                <div className="flex items-start gap-2 mb-4">
                  <span className="px-3 py-1 bg-moss/10 text-moss text-xs rounded-full font-serif">
                    {story.location}
                  </span>
                </div>

                <h3 className="font-serif text-xl text-ink mb-4">{story.title}</h3>
                
                <p className="text-ink-light/70 leading-relaxed text-sm mb-5">
                  {story.story}
                </p>

                {story.quote && (
                  <div className="flex items-start gap-3 p-4 bg-ink/5 rounded-xl">
                    <Quote size={16} className="text-ink-light/30 shrink-0 mt-0.5" />
                    <p className="text-ink-light/60 text-sm italic">
                      {story.quote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
