"use client";

import ProgressRing from "./ProgressRing";
import ModeTabs from "./ModeTabs";
import AmbientSelector from "./AmbientSelector";

type Mode = "focus" | "short" | "long";
type Ambient = "rain" | "forest" | "lofi";

type Props = {
  progress: number;
  mode: Mode;
  setMode: (mode: Mode) => void;
  ambient: Ambient;
  setAmbient: (ambient: Ambient) => void;
  remaining: number;
  handleStart: () => void;
  isRunning: boolean;
  toggleSound: () => void;
  handleVolumeChange: (volume: number) => void;
  isSoundOn: boolean;
  isAudioPlaying: boolean;
  volume: number;
  cardBgClass: string;
  cardBorderClass: string;
  ambientActiveClass: string;
  ambientInactiveClass: string;
  startButtonClass: string;
  progressColor: string;
  soundThumbOnClass: string;
  soundThumbOffClass: string;
  streak: number;
};

export default function TimerCard({
  progress,
  mode,
  setMode,
  ambient,
  setAmbient,
  remaining,
  handleStart,
  isRunning,
  toggleSound,
  handleVolumeChange,
  isSoundOn,
  isAudioPlaying,
  volume,
  cardBgClass,
  cardBorderClass,
  ambientActiveClass,
  ambientInactiveClass,
  startButtonClass,
  progressColor,
  soundThumbOnClass,
  soundThumbOffClass,
  streak,
}: Props) {
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  return (
    <div
      className={`relative w-full max-w-[420px] rounded-3xl border p-8 shadow-xl backdrop-blur-xl ${cardBgClass} ${cardBorderClass}`}
    >
      <ModeTabs active={mode} onChange={setMode} />

      <ProgressRing progress={progress} progressColor={progressColor}>
        <div className="flex flex-col items-center">
          <span className="text-5xl font-semibold text-slate-800">{formattedTime}</span>
          <span className="text-sm text-slate-500">
            {mode === "focus"
              ? "Focus Time"
              : mode === "short"
                ? "Short Break"
                : "Long Break"}
          </span>
        </div>
      </ProgressRing>

      <div className="mt-8 flex justify-center">
        <button
          onClick={handleStart}
          className={`rounded-2xl px-8 py-3 text-white shadow-lg transition hover:scale-105 active:scale-95 ${startButtonClass}`}
        >
          {isRunning ? "Pause Session" : "Start Session"}
        </button>
      </div>

      <AmbientSelector
        active={ambient}
        onChange={setAmbient}
        activeClass={ambientActiveClass}
        inactiveClass={ambientInactiveClass}
      />

      <div className="mt-4 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <span>Sound</span>
          <button
            type="button"
            role="switch"
            aria-checked={isSoundOn}
            aria-label="Toggle ambient sound"
            onClick={toggleSound}
            className={`relative inline-flex h-7 w-14 items-center rounded-full border border-slate-300 p-0.5 transition ${
              isSoundOn ? ambientActiveClass : ambientInactiveClass
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full border border-black/10 shadow-md transition-transform duration-200 ${
                isSoundOn
                  ? `translate-x-7 ${soundThumbOnClass}`
                  : `translate-x-0 ${soundThumbOffClass}`
              }`}
            />
          </button>

          <span>{isAudioPlaying ? "Playing Audio" : "Audio Stopped"}</span>
        </div>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          className="w-40"
        />
      </div>

      <div className="mt-6 text-center text-sm text-slate-700">{streak} Day Streak</div>
    </div>
  );
}
