"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn } from "@/lib/utils"
import { MoreHorizontal, Pin, EyeOff, Maximize2, GripHorizontal, PinOff } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { useState } from "react"
import type { DashboardWidget } from "@/lib/local-storage"

const SIZE_CYCLE: Array<[number, number]> = [
  [4, 2],
  [6, 2],
  [8, 2],
  [4, 3],
  [6, 3],
  [8, 3],
  [4, 4],
  [12, 3],
]

export function WidgetWrapper({
  widget,
  children,
  onResize,
  onHide,
  onPin,
}: {
  widget: DashboardWidget
  children: React.ReactNode
  onResize?: (id: string, w: number, h: number) => void
  onHide?: (id: string) => void
  onPin?: (id: string, pinned: boolean) => void
}) {
  const [pinned, setPinned] = useState(widget.pinned)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    gridColumn: `span ${widget.w} / span ${widget.w}`,
    gridRow: `span ${widget.h} / span ${widget.h}`,
    zIndex: isDragging ? 50 : 1,
  }

  const handleResize = () => {
    const currentIdx = SIZE_CYCLE.findIndex(([w, h]) => w === widget.w && h === widget.h)
    const nextIdx = (currentIdx + 1) % SIZE_CYCLE.length
    const [newW, newH] = SIZE_CYCLE[nextIdx]
    if (onResize) onResize(widget.id, newW, newH)
  }

  const handleHide = () => {
    if (onHide) onHide(widget.id)
  }

  const handlePin = () => {
    const newPinned = !pinned
    setPinned(newPinned)
    if (onPin) onPin(widget.id, newPinned)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "glass-card rounded-xl flex flex-col relative group transition-all duration-200",
        isDragging && "opacity-60 ring-2 ring-gold/40 shadow-gold-md scale-[1.02] z-50",
        pinned && "ring-1 ring-gold/20 border-gold/20"
      )}
    >
      {/* Widget Controls (visible on hover) */}
      <div className="absolute top-0 left-0 right-0 h-10 flex items-center justify-between px-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {/* Drag Handle */}
        <div
          {...(!pinned ? attributes : {})}
          {...(!pinned ? listeners : {})}
          className={cn(
            "p-1.5 rounded-md text-text-muted/50 transition-all duration-200",
            pinned
              ? "cursor-not-allowed opacity-30"
              : "cursor-grab active:cursor-grabbing hover:text-gold hover:bg-surface-highlight"
          )}
        >
          <GripHorizontal className="h-3.5 w-3.5" />
        </div>

        {/* Widget Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger className="p-1.5 hover:bg-surface-highlight rounded-md text-text-muted/50 hover:text-text-main transition-all duration-200 outline-none">
            <MoreHorizontal className="h-3.5 w-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-surface border border-border shadow-card rounded-xl min-w-[160px]">
            <DropdownMenuItem
              className="text-xs cursor-pointer flex items-center gap-2 text-text-muted hover:text-text-main focus:text-text-main focus:bg-surface-highlight"
              onClick={handlePin}
            >
              {pinned ? (
                <><PinOff className="h-3.5 w-3.5 text-gold" /> Unpin Widget</>
              ) : (
                <><Pin className="h-3.5 w-3.5" /> Pin Widget</>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-xs cursor-pointer flex items-center gap-2 text-text-muted hover:text-text-main focus:text-text-main focus:bg-surface-highlight"
              onClick={handleResize}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Cycle Size ({widget.w}×{widget.h})
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              className="text-xs cursor-pointer flex items-center gap-2 text-red focus:text-red focus:bg-red/10"
              onClick={handleHide}
            >
              <EyeOff className="h-3.5 w-3.5" />
              Hide Widget
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Pinned indicator */}
      {pinned && (
        <div className="absolute top-2 right-2 z-20">
          <Pin className="h-3 w-3 text-gold/60" />
        </div>
      )}

      {/* Widget Content */}
      <div className="relative z-20 h-full p-5 overflow-y-auto scrollbar-hide">
        {children}
      </div>
    </div>
  )
}
