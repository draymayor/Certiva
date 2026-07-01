import { REASONS, type ReasonId } from "@/components/contact/contact-data";

export function ReasonSelector({
  selected,
  onSelect,
}: {
  selected: ReasonId;
  onSelect: (id: ReasonId) => void;
}) {
  return (
    <div className="mx-auto mt-12 grid max-w-[860px] grid-cols-2 gap-4">
      {REASONS.map((reason) => {
        const isActive = reason.id === selected;
        return (
          <button
            key={reason.id}
            type="button"
            onClick={() => onSelect(reason.id)}
            className={`relative rounded-2xl border-[1.5px] px-4 py-4 text-left transition-all duration-200 sm:px-7 sm:py-6 ${
              isActive
                ? "border-primary bg-primary-light"
                : "border-border bg-surface-white hover:border-[#CBD5E1] hover:bg-warm-white"
            }`}
          >
            {isActive && (
              <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-primary" />
            )}
            <p className={`text-base font-semibold ${isActive ? "text-primary" : "text-heading"}`}>
              {reason.title}
            </p>
            <p className="mt-1 text-sm text-[#94A3B8]">{reason.description}</p>
          </button>
        );
      })}
    </div>
  );
}
