import { type MouseEvent, type ReactNode, useRef, useState } from "react"
import * as Popover from "@radix-ui/react-popover"
import { useHelpMode } from "@/lib/help-mode"
import { HELP_CONTENT, type HelpContentId, type HelpEntry } from "@/lib/help-content"
import { cn } from "@/lib/utils"

interface HelpTargetProps {
  id: HelpContentId
  children: ReactNode
  as?: "div" | "span"
  className?: string
}

export function HelpTarget({ id, children, as: Tag = "div", className }: HelpTargetProps) {
  const { enabled } = useHelpMode()
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)
  const content: HelpEntry = HELP_CONTENT[id]

  if (!enabled || !content) {
    return <Tag className={className}>{children}</Tag>
  }

  function handleOpenChange(next: boolean) {
    if (!next) pinned.current = false
    setOpen(next)
  }

  function handleMouseEnter() {
    if (!pinned.current) setOpen(true)
  }

  function handleMouseLeave() {
    if (!pinned.current) setOpen(false)
  }

  function handleClick(e: MouseEvent) {
    e.stopPropagation()
    pinned.current = !pinned.current
    setOpen(pinned.current)
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <Tag
          className={cn("help-target", className)}
          data-help-open={open}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={handleClick}
        >
          {children}
        </Tag>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="top"
          align="center"
          sideOffset={10}
          collisionPadding={16}
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="help-popover z-50 max-w-xs rounded-lg border border-[var(--color-border-default)] bg-[var(--color-raised)] p-3.5 text-sm shadow-2xl"
        >
          <p className="font-semibold text-[var(--color-text-primary)]">{content.title}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">{content.body}</p>
          {content.source && (
            <p className="mt-2 border-t border-[var(--color-border-subtle)] pt-2 font-mono text-[10px] text-[var(--color-accent)]">
              {content.source}
            </p>
          )}
          <Popover.Arrow className="fill-[var(--color-raised)]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
