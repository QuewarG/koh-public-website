import { useEffect, useRef, useState } from 'react';
import { Music2, Volume2, VolumeX } from 'lucide-react';

const AUDIO_URL = '/audio/simon-ambient.mp3';

type AssetState = 'checking' | 'available' | 'missing';
type PlaybackState = 'idle' | 'playing' | 'needs-gesture';

export default function AmbientAudioControl({ visible }: { visible: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [assetState, setAssetState] = useState<AssetState>('checking');
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.28);

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    const audio = audioRef.current;

    fetch(AUDIO_URL, { method: 'HEAD', signal: controller.signal })
      .then((response) => {
        if (!mounted) return;
        if (!response.ok || !audio) {
          setAssetState('missing');
          return;
        }
        audio.src = AUDIO_URL;
        audio.volume = volume;
        setAssetState('available');
        void audio.play().then(() => {
          if (mounted) setPlaybackState('playing');
        }).catch(() => {
          if (mounted) setPlaybackState('needs-gesture');
        });
      })
      .catch(() => {
        if (mounted && !controller.signal.aborted) setAssetState('missing');
      });

    return () => {
      mounted = false;
      controller.abort();
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, []);

  const activateAudio = async () => {
    const audio = audioRef.current;
    if (!audio || assetState !== 'available') return;
    if (playbackState === 'playing' && !muted) {
      audio.muted = true;
      setMuted(true);
      return;
    }
    audio.muted = false;
    setMuted(false);
    try {
      await audio.play();
      setPlaybackState('playing');
    } catch {
      setPlaybackState('needs-gesture');
    }
  };

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    setMuted(false);
    if (audioRef.current) {
      audioRef.current.volume = value;
      audioRef.current.muted = false;
    }
  };

  const statusText = assetState === 'checking'
    ? 'Buscando pista ambiental…'
    : assetState === 'missing'
      ? 'Agrega la pista en public/audio/simon-ambient.mp3.'
      : playbackState === 'needs-gesture'
        ? 'El navegador requiere un clic para activar el audio.'
        : playbackState === 'playing' && !muted
          ? 'Música ambiental activa.'
          : 'Música ambiental silenciada.';

  return (
    <>
      <audio ref={audioRef} loop preload="none" onError={() => setAssetState('missing')} />
      {visible && <aside className="experience-audio" aria-label="Control de música ambiental">
      <span className="experience-audio-icon"><Music2 size={16} aria-hidden="true" /></span>
      <div className="experience-audio-copy"><strong>Música ambiental</strong><small>{statusText}</small></div>
      <button
        className="experience-audio-toggle"
        type="button"
        disabled={assetState !== 'available'}
        onClick={() => void activateAudio()}
        aria-label={playbackState === 'needs-gesture' ? 'Activar música ambiental' : muted ? 'Activar música ambiental' : 'Silenciar música ambiental'}
      >
        {playbackState === 'playing' && !muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
        <span>{playbackState === 'needs-gesture' ? 'Activar' : muted || playbackState !== 'playing' ? 'Activar' : 'Silenciar'}</span>
      </button>
      <label className="experience-audio-volume">
        <span className="sr-only">Volumen ambiental</span>
        <input type="range" min="0" max="1" step="0.05" value={volume} disabled={assetState !== 'available'} onChange={(event) => handleVolumeChange(Number(event.target.value))} />
      </label>
      {assetState === 'missing' && <span className="sr-only">La pista requerida es {AUDIO_URL}.</span>}
      </aside>}
    </>
  );
}
