import { useState } from "react"
import { Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"
import type { MlSecondaryInput } from "@/types/ml"

// Purely for on-demand form realism — matches the teammate's field-collection
// spec (which fields get a follow-up when answered "Yes"), but none of this
// reaches the model: the ONNX classifier only ever consumes the Yes/No/Unknown
// answer on the field above. Nothing here is submitted anywhere.

const inputClass =
  "h-8 w-full rounded-[var(--radius-control)] border border-[var(--color-border-default)] bg-white/[0.02] px-2.5 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent)]"

function PhotoInput({ label }: { label: string }) {
  const [fileName, setFileName] = useState<string | null>(null)
  const inputId = `photo-${label.replace(/\s+/g, "-")}-${Math.random().toString(36).slice(2, 7)}`

  return (
    <label
      htmlFor={inputId}
      className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-dashed border-[var(--color-border-default)] bg-white/[0.02] px-2.5 text-xs text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)]"
    >
      <Paperclip className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{fileName ?? label}</span>
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
      />
    </label>
  )
}

export function SecondaryInput({ spec }: { spec: MlSecondaryInput }) {
  const [selected, setSelected] = useState<Set<string>>(new Set())

  if (spec.type === "photo") {
    return <PhotoInput label={spec.label} />
  }

  if (spec.type === "text") {
    return <input type="text" className={inputClass} placeholder={spec.label} />
  }

  if (spec.type === "number") {
    return (
      <div className="relative">
        <input type="number" className={cn(inputClass, spec.unit && "pr-14")} placeholder={spec.label} />
        {spec.unit && (
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[var(--color-text-muted)]">
            {spec.unit}
          </span>
        )}
      </div>
    )
  }

  if (spec.type === "dropdown") {
    return (
      <select className={cn(inputClass, "appearance-none")} defaultValue="">
        <option value="" disabled>
          {spec.label}
        </option>
        {spec.options?.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    )
  }

  if (spec.type === "multiselect") {
    return (
      <div className="flex flex-wrap gap-1.5">
        {spec.options?.map((opt) => {
          const active = selected.has(opt)
          return (
            <button
              key={opt}
              type="button"
              onClick={() =>
                setSelected((prev) => {
                  const next = new Set(prev)
                  if (next.has(opt)) next.delete(opt)
                  else next.add(opt)
                  return next
                })
              }
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                active
                  ? "border-transparent bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                  : "border-[var(--color-border-default)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
              )}
            >
              {opt}
            </button>
          )
        })}
      </div>
    )
  }

  if (spec.type === "group") {
    return (
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {spec.fields?.map((sub) => (
          <input key={sub} type="number" className={inputClass} placeholder={sub} />
        ))}
      </div>
    )
  }

  return null
}
