"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { cn } from "@/lib/utils"
import { MoreHorizontal, Pin, EyeOff, Maximize2, GripHorizontal } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { setWidgetHidden, setWidgetPinned } from "@/app/actions/widget-actions"
import { useState } from "react"

export function WidgetWrapper({ widget, children, onResize }: { widget: any, children: React.ReactNode, onResize?: (id: string, w: number, h: number) => void }) {
  const [hidden, setHidden] = useState(widget.hidden)
  const [pinned, setPinned] = useState(widget.pinned)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: widget.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    gridColumn: `span ${widget.w} / span ${widget.w}`,
    gridRow: `span ${widget.h} / span ${widget.h}`,
    zIndex: isDragging ? 10 : 1,
  }

  const handleResize = () => {
    let newW = widget.w;
    let newH = widget.h;
    if (widget.w === 4 && widget.h === 2) { newW = 8; newH = 2; } 
    else if (widget.w === 8 && widget.h === 2) { newW = 4; newH = 4; } 
    else if (widget.w === 4 && widget.h === 4) { newW = 8; newH = 4; } 
    else { newW = 4; newH = 2; } 

    if (onResize) onResize(widget.id, newW, newH);
  }

  const handleHide = async () => {
    setHidden(true);
    await setWidgetHidden(widget.id, true);
  }

  const handlePin = async () => {
    const newPinned = !pinned;
    setPinned(newPinned);
    await setWidgetPinned(widget.id, newPinned);
  }

  if (hidden) return null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "glass-card rounded-xl flex flex-col relative group transition-shadow",
        isDragging && "opacity-50 ring-2 ring-purple-500 shadow-2xl scale-[1.02]",
        pinned && "border-purple-500/30"
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-10 flex items-center justify-between px-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
        <div 
          {...(!pinned ? attributes : {})} 
          {...(!pinned ? listeners : {})}
          className={cn(
            "p-1.5 hover:bg-surface-highlight rounded-md text-gray-400 transition-colors",
            pinned ? "cursor-not-allowed opacity-50" : "cursor-grab active:cursor-grabbing hover:text-purple-400"
          )}
        >
          <GripHorizontal className="h-4 w-4" />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className="p-1.5 hover:bg-surface-highlight rounded-md text-gray-400 hover:text-white transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={handlePin}>
              <Pin className="h-3 w-3 mr-2" /> {pinned ? "Unpin Widget" : "Pin Widget"}
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs cursor-pointer" onClick={handleResize}>
              <Maximize2 className="h-3 w-3 mr-2" /> Resize
            </DropdownMenuItem>
            <DropdownMenuItem className="text-xs text-red-400 focus:text-red-400 cursor-pointer" onClick={handleHide}>
              <EyeOff className="h-3 w-3 mr-2" /> Hide Widget
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="relative z-20 h-full p-6 overflow-y-auto scrollbar-hide">
        {children}
      </div>
    </div>
  )
}
