// src/context/AudioGlobalContext.tsx
// مشغّل صوتي عالمي مستمرّ عبر جميع الشاشات (نمط Spotify، 100% دون اتصال).
// يضمن استمرار تشغيل كبسولات «صوت المستكشف» وملخّصات الدروس عند التنقّل بين الخرائط الذهنية،
// كراس الجيب، الوحدات، أو وضع الإنقاذ، مع احترام قفل الصوت الوحيد.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  VITESSES_AUDIO,
  activerLecteurAudio,
  libererLecteurAudio,
} from '../utils/audioUrl';
import { arreterVoixArabe, lireVoixArabe, paroleDisponible } from '../utils/paroleAr';

export interface PisteAudioGlobale {
  id: string;
  url: string;
  titreAr: string;
  sousTitreAr?: string;
  dureeEstimee?: number;
  texteFallbackAr?: string;
}

export interface AudioGlobalApi {
  piste: PisteAudioGlobale | null;
  enLecture: boolean;
  enLectureVoix: boolean;
  position: number;
  duree: number;
  vitesse: (typeof VITESSES_AUDIO)[number];
  erreur: boolean;
  chargerEtLire: (piste: PisteAudioGlobale) => void;
  basculerLecture: () => void;
  pause: () => void;
  reculer10: () => void;
  deplacer: (secondes: number) => void;
  cyclerVitesse: () => void;
  fermer: () => void;
}

const AudioGlobalContext = createContext<AudioGlobalApi | null>(null);

export function AudioGlobalProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [piste, setPiste] = useState<PisteAudioGlobale | null>(null);
  const [enLecture, setEnLecture] = useState(false);
  const [enLectureVoix, setEnLectureVoix] = useState(false);
  const [position, setPosition] = useState(0);
  const [duree, setDuree] = useState(0);
  const [indexVitesse, setIndexVitesse] = useState(0);
  const [erreur, setErreur] = useState(false);

  const vitesse = VITESSES_AUDIO[indexVitesse];

  const arreterRef = useRef<() => void>(() => {
    const el = audioRef.current;
    if (el && typeof el.pause === 'function') el.pause();
    arreterVoixArabe();
    setEnLecture(false);
    setEnLectureVoix(false);
  });

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = vitesse;
    }
  }, [vitesse]);

  useEffect(() => {
    const arret = arreterRef.current;
    return () => {
      arreterVoixArabe();
      libererLecteurAudio(arret);
    };
  }, []);

  const lancerLectureElement = useCallback(
    (cible: PisteAudioGlobale, vit: number) => {
      const el = audioRef.current;
      if (!el) return;
      arreterVoixArabe();
      setEnLectureVoix(false);
      setErreur(false);
      try {
        activerLecteurAudio(arreterRef.current);
        el.playbackRate = vit;
        const promesse = el.play();
        if (promesse && typeof promesse.then === 'function') {
          void promesse
            .then(() => {
              setEnLecture(true);
              setErreur(false);
            })
            .catch(() => {
              libererLecteurAudio(arreterRef.current);
              setEnLecture(false);
              setErreur(true);
              // في حال تعذّر تشغيل MP3 محليًّا (مثلاً في متصفح بدون ملفّ أو دون اتصال قبل الكاش)،
              // نبقي الشريط المصغّر ظاهرًا مع إمكانية القراءة الفورية بالنصّ إن توفّرت.
              if (cible.texteFallbackAr && paroleDisponible()) {
                lireVoixArabe(cible.texteFallbackAr, {
                  vitesse: vit,
                  onDebut: () => setEnLectureVoix(true),
                  onFin: () => setEnLectureVoix(false),
                });
              }
            });
        } else {
          setEnLecture(true);
        }
      } catch {
        libererLecteurAudio(arreterRef.current);
        setEnLecture(false);
        setErreur(true);
      }
    },
    [],
  );

  const chargerEtLire = useCallback(
    (nouvelle: PisteAudioGlobale) => {
      const el = audioRef.current;
      const memePiste = piste?.id === nouvelle.id && piste?.url === nouvelle.url;

      if (memePiste && el) {
        if (enLecture) {
          el.pause();
          libererLecteurAudio(arreterRef.current);
          setEnLecture(false);
        } else {
          lancerLectureElement(nouvelle, vitesse);
        }
        return;
      }

      setPiste(nouvelle);
      setPosition(0);
      setDuree(nouvelle.dureeEstimee ?? 0);
      setErreur(false);
      arreterVoixArabe();
      setEnLectureVoix(false);

      if (el) {
        el.src = nouvelle.url;
        el.currentTime = 0;
        el.playbackRate = vitesse;
        lancerLectureElement(nouvelle, vitesse);
      }
    },
    [enLecture, lancerLectureElement, piste, vitesse],
  );

  const pause = useCallback(() => {
    const el = audioRef.current;
    if (el && typeof el.pause === 'function') {
      el.pause();
    }
    arreterVoixArabe();
    libererLecteurAudio(arreterRef.current);
    setEnLecture(false);
    setEnLectureVoix(false);
  }, []);

  const basculerLecture = useCallback(() => {
    if (!piste) return;
    if (enLecture || enLectureVoix) {
      pause();
      return;
    }
    lancerLectureElement(piste, vitesse);
  }, [enLecture, enLectureVoix, lancerLectureElement, pause, piste, vitesse]);

  const reculer10 = useCallback(() => {
    const cible = Math.max(0, position - 10);
    setPosition(cible);
    if (audioRef.current) {
      audioRef.current.currentTime = cible;
    }
  }, [position]);

  const deplacer = useCallback((secondes: number) => {
    setPosition(secondes);
    if (audioRef.current) {
      audioRef.current.currentTime = secondes;
    }
  }, []);

  const cyclerVitesse = useCallback(() => {
    setIndexVitesse((i) => (i + 1) % VITESSES_AUDIO.length);
  }, []);

  const fermer = useCallback(() => {
    pause();
    if (audioRef.current) {
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    setPiste(null);
    setPosition(0);
    setDuree(0);
    setErreur(false);
  }, [pause]);

  const valeur = useMemo<AudioGlobalApi>(
    () => ({
      piste,
      enLecture,
      enLectureVoix,
      position,
      duree,
      vitesse,
      erreur,
      chargerEtLire,
      basculerLecture,
      pause,
      reculer10,
      deplacer,
      cyclerVitesse,
      fermer,
    }),
    [
      piste,
      enLecture,
      enLectureVoix,
      position,
      duree,
      vitesse,
      erreur,
      chargerEtLire,
      basculerLecture,
      pause,
      reculer10,
      deplacer,
      cyclerVitesse,
      fermer,
    ],
  );

  return (
    <AudioGlobalContext.Provider value={valeur}>
      <audio
        ref={audioRef}
        preload="none"
        className="hidden"
        onPlay={() => {
          activerLecteurAudio(arreterRef.current);
          setEnLecture(true);
        }}
        onPause={() => {
          libererLecteurAudio(arreterRef.current);
          setEnLecture(false);
        }}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          e.currentTarget.playbackRate = vitesse;
          if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setDuree(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          libererLecteurAudio(arreterRef.current);
          setEnLecture(false);
        }}
        onError={() => {
          libererLecteurAudio(arreterRef.current);
          setEnLecture(false);
          setErreur(true);
        }}
      />
      {children}
    </AudioGlobalContext.Provider>
  );
}

export function useAudioGlobalOptional(): AudioGlobalApi | null {
  return useContext(AudioGlobalContext);
}
