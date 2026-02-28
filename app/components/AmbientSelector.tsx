type Ambient = "rain" | "forest" | "lofi";

type Props = {
  active: Ambient;
  onChange: (ambient: Ambient) => void;
  activeClass: string;
  inactiveClass: string;
};

export default function AmbientSelector({
  active,
  onChange,
  activeClass,
  inactiveClass,
}: Props) {
  const options: Ambient[] = ["rain", "forest", "lofi"];

  return (
    <div className="mt-6 flex justify-center gap-3 text-xs">
      {options.map((option) => {
        const isActive = active === option;

        return (
          <button
            key={option}
            onClick={() => onChange(option)}
            className={`cursor-pointer rounded-full px-3 py-1 transition backdrop-blur ${
              isActive ? activeClass : inactiveClass
            }`}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </button>
        );
      })}
    </div>
  );
}
