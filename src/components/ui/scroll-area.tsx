import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"
import { ChevronDown } from "lucide-react"
import { useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { useScrollEdges } from "@/hooks/useScrollEdges"

/**
 * `fade`: difumina el borde que corta contenido (abajo mientras queda por leer, arriba si ya se bajó). Al
 * llegar al final, o si el contenido cabe, el corte desaparece: nunca queda una línea a medias sin motivo.
 *
 * `hint`: además del difuminado, una pastilla `MORE ↓` en la esquina inferior mientras queda contenido abajo
 * (en la esquina y no al centro: sobre código o una lista, al centro tapaba justo lo que se está leyendo). Un difuminado
 * solo no basta para saber que una ventana se puede recorrer (y la barra de Radix se esconde sin hover).
 * Tocarla baja casi una pantalla; desaparece al llegar al final. Es un atajo del puntero: con teclado se
 * recorre el área como siempre, así que va fuera del orden de tabulación.
 *
 * La barra se ve siempre que haya algo que recorrer (`type="auto"`), no solo con el puntero encima.
 */
function ScrollArea({
  className,
  children,
  fade = false,
  hint = false,
  type = "auto",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root> & { fade?: boolean; hint?: boolean }) {
  const viewportRef = React.useRef<HTMLDivElement>(null)
  const edged = fade || hint
  const { top, bottom: more } = useScrollEdges(viewportRef, edged)
  const reduce = useReducedMotion()

  const scrollDown = () => {
    const el = viewportRef.current
    if (!el) return
    el.scrollBy({ top: el.clientHeight * 0.8, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      type={type}
      // Columna flex con el viewport en `flex-1`: el alto lo reparte flexbox, no un `height: 100%`. Dentro de algo
      // que solo tiene `max-h` (un diálogo), el 100% no resuelve y el viewport crecía con el contenido: el README
      // completo quedaba cortado y sin scroll. Con un alto definido o en flujo natural se comporta igual que antes.
      className={cn("relative flex flex-col", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        className={cn(
          "focus-visible:ring-ring/50 min-h-0 w-full flex-1 rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1",
          edged && top && "mask-t-from-[calc(100%-1.75rem)]",
          edged && more && "mask-b-from-[calc(100%-3rem)]"
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {hint && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={scrollDown}
          className={cn(
            "osd absolute right-4 bottom-2.5 z-10 flex h-6 items-center gap-1 rounded-full border border-border bg-card/90 pr-2 pl-2.5 text-[10px] text-hud shadow-[0_4px_12px_-4px_oklch(0_0_0/40%)] backdrop-blur-md transition-[opacity,translate,color] duration-200 ease-out hover:text-foreground active:scale-[0.97]",
            more ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0"
          )}
        >
          More
          <ChevronDown size={11} strokeWidth={2.25} />
        </button>
      )}
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "z-20 flex touch-none p-px transition-colors select-none",
        orientation === "vertical" &&
          "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" &&
          "h-2.5 flex-col border-t border-t-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className="bg-foreground/15 hover:bg-foreground/30 relative flex-1 rounded-full transition-colors"
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
