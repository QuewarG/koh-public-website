import { useCallback, useEffect, useState } from 'react';
import { clearSimonWorldModelCache, preloadSimonWorldModel } from '../features/experience3d/components/SimonWorldModel';
import ExperiencePage from '../features/experience3d/pages/ExperiencePage';
import LandingPage from '../features/landing/pages/LandingPage';

const EXPERIENCE_PATH = '/experiencia';

type WorldLoadState = 'loading' | 'ready' | 'error';

function isExperiencePath() {
  return window.location.pathname === EXPERIENCE_PATH;
}

export default function App() {
  const [showExperience, setShowExperience] = useState(isExperiencePath);
  const [worldLoadState, setWorldLoadState] = useState<WorldLoadState>('loading');
  const [retryAttempt, setRetryAttempt] = useState(0);

  useEffect(() => {
    preloadSimonWorldModel();
  }, [retryAttempt]);

  useEffect(() => {
    const handlePopState = () => setShowExperience(isExperiencePath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleWorldReady = useCallback(() => setWorldLoadState('ready'), []);
  const handleWorldError = useCallback((error: Error) => {
    console.error('No se pudo preparar el mundo 3D de KOH.', error);
    setWorldLoadState('error');
  }, []);

  const retryWorldLoad = () => {
    clearSimonWorldModelCache();
    setWorldLoadState('loading');
    setRetryAttempt((attempt) => attempt + 1);
  };

  const startExperience = () => {
    window.history.pushState({ kohExperienceFromLanding: true }, '', EXPERIENCE_PATH);
    setShowExperience(true);
  };

  const returnToLanding = () => {
    if (window.history.state?.kohExperienceFromLanding) {
      window.history.back();
      return;
    }

    window.history.replaceState(null, '', '/');
    setShowExperience(false);
  };

  return (
    <>
      {showExperience ? (
        <ExperiencePage
          key={`experience-${retryAttempt}`}
          onReturn={returnToLanding}
          onWorldReady={handleWorldReady}
          onWorldError={handleWorldError}
        />
      ) : (
        <LandingPage
          key={`landing-${retryAttempt}`}
          onStartExperience={startExperience}
          onWorldReady={handleWorldReady}
          onWorldError={handleWorldError}
        />
      )}
      {worldLoadState !== 'ready' ? (
        <div className="world-loading-screen" role={worldLoadState === 'error' ? 'alert' : 'status'} aria-live="polite">
          <div className="world-loading-card">
            {worldLoadState === 'loading' ? <span className="world-loading-spinner" aria-hidden="true" /> : null}
            <span className="world-loading-brand">KOH <i /> SIMON</span>
            <h1>{worldLoadState === 'error' ? 'No se pudo cargar el mundo 3D' : 'Preparando el mundo SIMON'}</h1>
            <p>
              {worldLoadState === 'error'
                ? 'Revisa tu conexión e inténtalo de nuevo.'
                : 'Estamos cargando el escenario para mostrar la experiencia completa. Puede tardar según tu conexión.'}
            </p>
            {worldLoadState === 'error' ? (
              <button className="world-loading-retry" type="button" onClick={retryWorldLoad}>
                Reintentar carga
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
