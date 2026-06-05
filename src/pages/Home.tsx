import HeroSection from '../components/HeroSection';
import TripCard from '../components/TripCard';
import CultureSection from '../components/CultureSection';
import FunFacts from '../components/FunFacts';
import LocalStories from '../components/LocalStories';
import TravelTips from '../components/TravelTips';
import Scrollytelling from '../components/Scrollytelling';
import { itineraryData } from '../data/itinerary';

export default function Home() {
  return (
    <div className="min-h-screen bg-paper">
      <Scrollytelling />
      <section id="hero">
        <HeroSection />
      </section>

      <section id="trip-overview" className="py-28 px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16 animate-fadeIn">
            <h2 className="font-serif text-4xl text-ink mb-4">行程概览</h2>
            <p className="text-ink-light/60 text-sm">两天一夜，遇见最美安吉</p>
            <div className="w-16 h-px mx-auto mt-4 bg-gradient-to-r from-transparent via-ink/20 to-transparent" />
          </div>

          <div className="space-y-5">
            {itineraryData.map((itinerary, index) => (
              <TripCard key={itinerary.day} itinerary={itinerary} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section id="culture">
        <CultureSection />
      </section>
      <section id="fun-facts">
        <FunFacts />
      </section>
      <section id="stories">
        <LocalStories />
      </section>
      <section id="tips">
        <TravelTips />
      </section>

      <footer className="py-10 px-8 border-t border-ink/5 pb-24 lg:pb-10">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-ink-light/40 text-sm font-serif">
            安吉两日游攻略 · 水墨竹海之旅
          </p>
        </div>
      </footer>
    </div>
  );
}
