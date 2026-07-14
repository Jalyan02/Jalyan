import { cn } from "@/lib/utils"

// null = "Unknown" — the one state that actually gets excluded from the
// payload sent to the model, which is what makes pillar coverage move.
// 0 is a real answer ("practice not followed"), not missing data.
export type FieldAnswer = 1 | 0 | null

interface FieldToggleProps {
  label: string
  value: FieldAnswer
  onChange: (value: FieldAnswer) => void
}

const OPTIONS: { value: FieldAnswer; label: string }[] = [
  { value: 1, label: "Yes" },
  { value: 0, label: "No" },
  { value: null, label: "Unknown" },
]

export function FieldToggle({ label, value, onChange }: FieldToggleProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2 text-sm text-[var(--color-text-secondary)]">
      <span className="min-w-0 flex-1">{label}</span>
      <div className="flex shrink-0 gap-0.5 rounded-full border border-[var(--color-border-subtle)] bg-white/[0.02] p-0.5">
        {OPTIONS.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors",
              value === opt.value
                ? opt.value === 1
                  ? "bg-[var(--color-high-soft)] text-[var(--color-high)]"
                  : opt.value === 0
                    ? "bg-[var(--color-watch-soft)] text-[var(--color-watch)]"
                    : "bg-white/[0.14] text-[var(--color-text-primary)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
