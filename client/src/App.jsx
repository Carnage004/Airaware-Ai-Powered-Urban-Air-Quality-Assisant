import { useState, useEffect, useRef, Suspense, lazy } from 'react';
import SkipLink from './components/SkipLink.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Disclaimer from './components/Disclaimer.jsx';
import LocationSearch from './components/LocationSearch.jsx';
import AQIDashboard from './components/AQIDashboard.jsx';
import ProfileForm from './components/ProfileForm.jsx';
import PlanView from './components/PlanView.jsx';
import ImpactSummary from './components/ImpactSummary.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { fetchAQI, generatePlan } from './services/api.js';

// Code splitting: lazy load the chat panel
const ChatPanel = lazy(() => import('./components/ChatPanel.jsx'));

export function App() {
  const [showWelcomeLoader, setShowWelcomeLoader] = useState(true);
  const [location, setLocation] = useState(null);
  const [aqiData, setAqiData] = useState(null);
  const [aqiLoading, setAqiLoading] = useState(false);
  const [aqiError, setAqiError] = useState(null);

  const [planResult, setPlanResult] = useState(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState(null);
  const [activeProfile, setActiveProfile] = useState(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const aqiRequestRef = useRef(null);
  const planRequestRef = useRef(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShowWelcomeLoader(false), 1500);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => () => {
    aqiRequestRef.current?.abort();
    planRequestRef.current?.abort();
    aqiRequestRef.current = null;
    planRequestRef.current = null;
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load default location (e.g. New Delhi as an urban center demo) or wait for user
  const handleLocationSelect = async (selectedLocation) => {
    aqiRequestRef.current?.abort();
    planRequestRef.current?.abort();
    const requestController = new AbortController();
    aqiRequestRef.current = requestController;
    planRequestRef.current = null;

    setLocation(selectedLocation);
    setAqiLoading(true);
    setAqiError(null);
    setPlanResult(null); // Reset previous plan
    setPlanError(null);
    setPlanLoading(false);
    setActiveProfile(null);

    try {
      const data = await fetchAQI(selectedLocation.latitude, selectedLocation.longitude, requestController.signal);
      if (aqiRequestRef.current === requestController) setAqiData(data);
    } catch (err) {
      if (err.name !== 'AbortError' && aqiRequestRef.current === requestController) {
        setAqiError(err.message || 'Unable to retrieve air quality telemetry.');
      }
    } finally {
      if (aqiRequestRef.current === requestController) {
        aqiRequestRef.current = null;
        setAqiLoading(false);
      }
    }
  };

  const handleGeneratePlan = async (profileData) => {
    if (!location) return;

    setPlanLoading(true);
    setPlanError(null);
    setPlanResult(null);
    setActiveProfile(profileData);
    planRequestRef.current?.abort();
    const requestController = new AbortController();
    planRequestRef.current = requestController;

    try {
      const fullPayload = {
        ...profileData,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        cityName: location.cityName,
      };

      const result = await generatePlan(fullPayload, requestController.signal);
      if (planRequestRef.current === requestController) setPlanResult(result);
    } catch (err) {
      if (err.name !== 'AbortError' && planRequestRef.current === requestController) {
        setPlanError(err.message || 'Plan generation failed. Please try again.');
      }
    } finally {
      if (planRequestRef.current === requestController) {
        planRequestRef.current = null;
        setPlanLoading(false);
      }
    }
  };

  return (
    <div className="app-layout">
      {showWelcomeLoader && (
        <div className="welcome-loader" role="status" aria-live="polite" aria-label="Loading AirAware">
          <div className="welcome-loader__content">
            <div className="welcome-loader__brand"><span aria-hidden="true">✦</span> AirAware</div>
            <div className="loading-track" aria-hidden="true"><span className="loading-track__fill"></span></div>
            <p className="welcome-loader__message">A clearer view of the air around you is on its way.</p>
          </div>
        </div>
      )}
      <SkipLink />
      <Header />

      <main id="main-content" className="main-content">
        <ErrorBoundary>
          {!isOnline && (
            <div className="error-banner" role="alert" aria-live="assertive">
              <p><strong>Offline Notice:</strong> You are currently offline. Please check your internet connection.</p>
            </div>
          )}

          {/* Location Picker */}
          <LocationSearch
            onLocationSelect={handleLocationSelect}
            initialLocationName={location?.cityName || ''}
          />

          {/* Error Banner for AQI */}
          {aqiError && (
            <div className="error-banner" role="alert">
              <p>{aqiError}</p>
            </div>
          )}

          {/* Real-time AQI Metrics */}
          <AQIDashboard
            aqiData={aqiData}
            loading={aqiLoading}
            cityName={location?.cityName}
          />

          {/* Medical Notice / Advisory */}
          <Disclaimer aqi={aqiData?.current?.aqi} />

          {/* Household & Habit Profile Form */}
          <ProfileForm
            onSubmit={handleGeneratePlan}
            loading={planLoading}
            hasLocation={!!location}
          />

          {/* Error Banner for Plan */}
          {planError && (
            <div className="error-banner" role="alert">
              <p>{planError}</p>
            </div>
          )}

          {/* Personalized Low-Emission Plan View */}
          <PlanView
            planData={planResult?.plan}
            source={planResult?.source}
            loading={planLoading}
          />

          {/* Quantitative Impact Comparison Card */}
          {planResult && (
            <ImpactSummary impact={planResult.impact} planSource={planResult.source} />
          )}

          {/* Lazy-loaded Assistant Chat Widget */}
          <Suspense fallback={null}>
            <ChatPanel
              location={location}
              profile={activeProfile}
            />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
export default App;
