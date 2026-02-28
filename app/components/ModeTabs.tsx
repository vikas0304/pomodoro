type Mode = "focus" | "short" | "long"

type Props = {
  active: Mode
  onChange: (mode: Mode) => void
}

export default function ModeTabs({ active, onChange }: Props) {
  const modes: Mode[] = ["focus", "short", "long"]

  return (
    <div className="mb-6 flex justify-center gap-4 text-sm font-medium text-slate-600">
      {modes.map((mode) => {
        const isActive = active === mode

        return (
          <button
            key={mode}
            onClick={() => onChange(mode)}
            className={`px-4 py-1 cursor-pointer rounded-full transition ${
              isActive
                ? "bg-white/70 shadow backdrop-blur"
                : "hover:bg-white/40"
            }`}
          >
            {mode.charAt(0).toUpperCase() + mode.slice(1)}
          </button>
        )
      })}
    </div>
  )
}