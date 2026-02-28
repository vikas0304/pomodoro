"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import TimerCard from "./components/TimerCard";

type Mode = "focus" | "short" | "long";
type Ambient = "rain" | "forest" | "lofi";

const DURATIONS: Record<Mode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

const AMBIENT_AUDIO_SRC: Record<Ambient, string> = {
  rain: "/sounds/rain.webm",
  forest: "/sounds/forest.webm",
  lofi: "/sounds/lofi.mp4",
};
const STREAK_STORAGE_KEY = "pomodoro_streak_v1";

const getStoredStreak = () => {
  if (typeof window === "undefined") {
    return 0;
  }

  const raw = localStorage.getItem(STREAK_STORAGE_KEY);
  if (!raw) {
    return 0;
  }

  try {
    const parsed = JSON.parse(raw) as { count?: number; lastCompletedDate?: string };
    const count = Number.isFinite(parsed.count) ? Number(parsed.count) : 0;
    const lastCompletedDate = parsed.lastCompletedDate ?? "";

    if (!lastCompletedDate) {
      return Math.max(0, count);
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const lastDate = new Date(`${lastCompletedDate}T00:00:00`);
    const currentDate = new Date(`${todayKey}T00:00:00`);
    const dayDiff = Math.floor((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    return dayDiff > 1 ? 0 : Math.max(0, count);
  } catch {
    return 0;
  }
};

const AMBIENT_THEME: Record<
  Ambient,
  {
    pageBg: string;
    cardBg: string;
    cardBorder: string;
    activePill: string;
    inactivePill: string;
    startButton: string;
    progressColor: string;
    soundThumbOn: string;
    soundThumbOff: string;
  }
> = {
  rain: {
    pageBg: "from-sky-200 via-blue-200 to-indigo-200",
    cardBg: "bg-sky-50/55",
    cardBorder: "border-sky-100/80",
    activePill: "bg-sky-500 text-white shadow",
    inactivePill: "bg-sky-100/70 text-sky-900 hover:bg-sky-200/80",
    startButton: "bg-sky-500 hover:bg-sky-600",
    progressColor: "rgba(14,165,233,0.85)",
    soundThumbOn: "bg-sky-100",
    soundThumbOff: "bg-sky-50",
  },
  forest: {
    pageBg: "from-emerald-200 via-green-200 to-lime-200",
    cardBg: "bg-emerald-50/55",
    cardBorder: "border-emerald-100/80",
    activePill: "bg-emerald-600 text-white shadow",
    inactivePill: "bg-emerald-100/70 text-emerald-900 hover:bg-emerald-200/80",
    startButton: "bg-emerald-600 hover:bg-emerald-700",
    progressColor: "rgba(5,150,105,0.85)",
    soundThumbOn: "bg-emerald-100",
    soundThumbOff: "bg-emerald-50",
  },
  lofi: {
    pageBg: "from-amber-200 via-orange-200 to-rose-200",
    cardBg: "bg-orange-50/60",
    cardBorder: "border-orange-100/80",
    activePill: "bg-orange-500 text-white shadow",
    inactivePill: "bg-orange-100/70 text-orange-900 hover:bg-orange-200/80",
    startButton: "bg-orange-500 hover:bg-orange-600",
    progressColor: "rgba(249,115,22,0.85)",
    soundThumbOn: "bg-orange-100",
    soundThumbOff: "bg-orange-50",
  },
};

export default function Home() {
  const [mode, setMode] = useState<Mode>("focus");
  const [ambient, setAmbient] = useState<Ambient>("rain");
  const [isRunning, setIsRunning] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [streak, setStreak] = useState(getStoredStreak);
  const [volume, setVolume] = useState(0.5);
  const [remaining, setRemaining] = useState(DURATIONS.focus);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const pauseAudio = () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    setIsAudioPlaying(false);
  };

  const playAudio = () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    void audio
      .play()
      .then(() => {
        setIsAudioPlaying(true);
      })
      .catch(() => {
        setIsSoundOn(false);
        setIsAudioPlaying(false);
      });
  };

  const setAmbientTrack = (nextAmbient: Ambient) => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const nextSrc = AMBIENT_AUDIO_SRC[nextAmbient];
    if (!audio.src.endsWith(nextSrc)) {
      audio.src = nextSrc;
      audio.load();
    }
  };

  useEffect(() => {
    const audio = new Audio(AMBIENT_AUDIO_SRC.rain);
    audio.loop = true;
    audio.volume = 0.5;
    audio.preload = "auto";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const updateStreakOnFocusComplete = () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);

    let count = 0;
    let lastCompletedDate = "";

    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { count?: number; lastCompletedDate?: string };
        count = Number.isFinite(parsed.count) ? Number(parsed.count) : 0;
        lastCompletedDate = parsed.lastCompletedDate ?? "";
      } catch {
        count = 0;
        lastCompletedDate = "";
      }
    }

    let nextCount = 1;
    if (lastCompletedDate === todayKey) {
      nextCount = count;
    } else if (lastCompletedDate) {
      const lastDate = new Date(`${lastCompletedDate}T00:00:00`);
      const currentDate = new Date(`${todayKey}T00:00:00`);
      const dayDiff = Math.floor(
        (currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
      );
      nextCount = dayDiff === 1 ? count + 1 : 1;
    }

    setStreak(nextCount);
    localStorage.setItem(
      STREAK_STORAGE_KEY,
      JSON.stringify({ count: nextCount, lastCompletedDate: todayKey }),
    );
  };

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const interval = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (mode === "focus") {
            updateStreakOnFocusComplete();
          }
          setIsRunning(false);
          pauseAudio();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, mode]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = volume;
  }, [volume]);

  const progress = useMemo(() => {
    const total = DURATIONS[mode];
    return ((total - remaining) / total) * 100;
  }, [mode, remaining]);

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setRemaining(DURATIONS[nextMode]);
    setIsRunning(false);
    pauseAudio();
  };

  const handleStart = () => {
    setIsRunning((prev) => {
      const nextRunning = !prev;

      if (!nextRunning) {
        pauseAudio();
      } else if (isSoundOn) {
        playAudio();
      }

      return nextRunning;
    });
  };

  const handleAmbientChange = (nextAmbient: Ambient) => {
    setAmbient(nextAmbient);
    setAmbientTrack(nextAmbient);

    if (isSoundOn) {
      playAudio();
    }
  };

  const toggleSound = () => {
    setIsSoundOn((prev) => {
      const next = !prev;

      if (next) {
        playAudio();
      } else {
        pauseAudio();
      }

      return next;
    });
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
  };

  const theme = AMBIENT_THEME[ambient];

  return (
    <main
      className={`min-h-screen w-full bg-gradient-to-br ${theme.pageBg} p-6 text-slate-900 md:p-10`}
    >
      <div className="mx-auto flex min-h-[85vh] max-w-5xl items-center justify-center">
        <TimerCard
          progress={progress}
          mode={mode}
          setMode={handleModeChange}
          ambient={ambient}
          setAmbient={handleAmbientChange}
          remaining={remaining}
          handleStart={handleStart}
          isRunning={isRunning}
          toggleSound={toggleSound}
          handleVolumeChange={handleVolumeChange}
          isSoundOn={isSoundOn}
          isAudioPlaying={isAudioPlaying}
          volume={volume}
          cardBgClass={theme.cardBg}
          cardBorderClass={theme.cardBorder}
          ambientActiveClass={theme.activePill}
          ambientInactiveClass={theme.inactivePill}
          startButtonClass={theme.startButton}
          progressColor={theme.progressColor}
          soundThumbOnClass={theme.soundThumbOn}
          soundThumbOffClass={theme.soundThumbOff}
          streak={streak}
        />
      </div>
    </main>
  );
}
