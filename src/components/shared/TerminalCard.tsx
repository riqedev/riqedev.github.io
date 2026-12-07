import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT, PRESS_SCALE, SPRING } from "@/lib/motion";

/**
 * Semáforos de ventana. En reposo se ven grises (como una ventana inactiva de macOS) y
 * toman color al interactuar con la card: con 8+ cards en pantalla, 24 puntos de color
 * competían con el contenido. En táctil (`no-hover`) no hay cómo "pasar" sobre la card y
 * la columna muestra una o dos a la vez: ahí van siempre en color.
 */
export const WindowDots = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("flex shrink-0 gap-1.5", className)}>
    <span className="size-2.5 rounded-full bg-muted-foreground/20 transition-colors duration-200 group-hover/card:bg-rec group-focus-within/card:bg-rec no-hover:bg-rec" />
    <span className="size-2.5 rounded-full bg-muted-foreground/20 transition-colors duration-200 group-hover/card:bg-warn group-focus-within/card:bg-warn no-hover:bg-warn" />
    <span className="size-2.5 rounded-full bg-muted-foreground/20 transition-colors duration-200 group-hover/card:bg-af group-focus-within/card:bg-af no-hover:bg-af" />
  </div>
);

/**
 * Barra de la ventana, a la manera de Warp: semáforos, la pestaña activa (que se funde con el cuerpo de la
 * ventana, como una pestaña de verdad) y, a la derecha, metadatos o una acción. `glyph` es el tipo de archivo,
 * con el color que le daría un editor (`{}` amarillo para JSON, `#` para Markdown…).
 */
export const WindowBar = ({
  title,
  glyph,
  meta,
  className,
}: {
  title: string;
  glyph?: ReactNode;
  meta?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "relative z-20 flex h-10 shrink-0 items-end gap-3 border-b border-border bg-chrome pr-3 pl-4",
      className,
    )}
  >
    <WindowDots className="mb-3.5" />
    <div className="-mb-px flex h-8 min-w-0 items-center gap-2 rounded-t-lg border border-b-0 border-border bg-card px-3">
      {glyph && (
        <span aria-hidden="true" className="shrink-0 font-mono text-[11px] font-bold leading-none">
          {glyph}
        </span>
      )}
      <span className="truncate font-mono text-[11px] font-medium tracking-wide text-foreground/85">{title}</span>
    </div>
    {meta && <div className="mb-2.5 ml-auto flex shrink-0 items-center font-mono text-[10.5px] text-hud-faint">{meta}</div>}
  </div>
);

/**
 * Prompt de terminal con chips de contexto, como el de Warp: la carpeta en un chip y la flecha en verde
 * operativo. Va antes de un comando o solo, con el cursor, cuando la terminal queda a la espera.
 */
export const Prompt = ({ path, children, className }: { path: string; children?: ReactNode; className?: string }) => (
  <div className={cn("flex min-w-0 items-center gap-2 font-mono", className)}>
    <span className="shrink-0 rounded-md border border-border bg-muted/50 px-1.5 py-px text-[10.5px] text-muted-foreground">
      {path}
    </span>
    <span aria-hidden="true" className="shrink-0 text-af">
      ❯
    </span>
    {children}
  </div>
);

interface TerminalCardProps extends HTMLMotionProps<"div"> {
  title: string;
  children: ReactNode;
  /** Tipo de archivo en la pestaña (ver `WindowBar`). */
  glyph?: ReactNode;
  /** Metadatos o acción a la derecha de la barra. */
  meta?: ReactNode;
  delay?: number;
  /** Entra subiendo 8px. `false` cuando la vista ya se vio en la sesión (ver `useFirstVisit`). */
  enter?: boolean;
  /** La card entera es un control: se hunde al presionarla (con puntero o con Enter). */
  pressable?: boolean;
}

export const TerminalCard = ({
  title,
  children,
  glyph,
  meta,
  className,
  delay = 0,
  enter = true,
  pressable = false,
  ...props
}: TerminalCardProps) => {
  return (
    <motion.div
      initial={enter ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      whileTap={pressable ? { scale: PRESS_SCALE } : undefined}
      // La presión responde al instante y sin el delay del stagger; un reacomodo (`layout`) usa el resorte.
      transition={{
        default: { delay, duration: DURATION.modal, ease: EASE_OUT },
        scale: { duration: DURATION.press, ease: EASE_OUT },
        layout: SPRING,
      }}
      className={cn(
        "group/card window flex flex-col overflow-hidden rounded-xl transition-[border-color,box-shadow] duration-200",
        className,
      )}
      {...props}
    >
      <WindowBar title={title} glyph={glyph} meta={meta} />
      <div className="relative z-10 min-h-0 flex-1">{children}</div>
    </motion.div>
  );
};
