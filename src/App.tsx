import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import InkCanvas from './components/InkCanvas';
import LoadingScreen from './components/LoadingScreen';
import StampCollection from './components/StampCollection';
import TripCustomizer from './components/TripCustomizer';
import AITripPlanner from './components/AITripPlanner';
import SoundToggle from './components/SoundToggle';
import CountdownChecklist from './components/CountdownChecklist';
import SmartAlternatives from './components/SmartAlternatives';
import MemoryMode from './components/MemoryMode';
import TimeBasedTheme from './components/TimeBasedTheme';
import CompanionLink from './components/CompanionLink';
import { UserMenu } from './components/AuthModal';
import Home from './pages/Home';
import TripDetail from './pages/TripDetail';
import MapPage from './pages/MapPage';
import { StampsProvider } from './hooks/useStamps';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <StampsProvider>
        <Router>
          <a href="#main-content" className="skip-link">跳到主要内容</a>
          <LoadingScreen />
          <InkCanvas />
          <Header />
          <UserMenu />
          <CountdownChecklist />
          <SmartAlternatives />
          <MemoryMode />
          <CompanionLink />
          <TimeBasedTheme />
          <main id="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/trip/:day" element={<TripDetail />} />
              <Route path="/map" element={<MapPage />} />
            </Routes>
          </main>
          <StampCollection />
          <TripCustomizer />
          <AITripPlanner />
          <SoundToggle />
        </Router>
      </StampsProvider>
    </AuthProvider>
  );
}
