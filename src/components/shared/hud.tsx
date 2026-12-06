import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { motion, useAnimate, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { SIGNALS, type Signal } from "@/lib/signals";
import { useCopy } from "@/lib/i18n";

/**
 * Primitivas del visor. Son las piezas mínimas del lenguaje TAKE 01 y se documentan
 * en DESIGN.md. Si una vista necesita algo "tipo HUD", se arma con esto.
 */


/** `standby`: la señal todavía no está activa (STBY antes de grabar): punto apagado, sin color. */
export const SignalDot = ({
  signal,
  live = false,
  standby = false,
  className,
}: {
  signal: Signal;
  live?: boolean;
  standby?: boolean;
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-block size-1.5 shrink-0 rounded-full",
      standby ? "bg-hud-faint" : SIGNALS[signal].className,
      live && !standby && "animate-pulse",
      className,
    )}
  />
);

/** Las 4 esquinas reforzadas de un visor. Se posiciona sobre su contenedor relativo. */
export const ViewfinderCorners = ({
  size = "size-4",
  thick = false,
  className,
}: {
  size?: string;
  thick?: boolean;
  className?: string;
}) => {
  const t = thick ? "border-t-2" : "border-t";
  const b = thick ? "border-b-2" : "border-b";
  const l = thick ? "border-l-2" : "border-l";
  const r = thick ? "border-r-2" : "border-r";
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 text-primary/30", className)}>
      <span className={cn("absolute -top-px -left-px border-current", t, l, size)} />
      <span className={cn("absolute -top-px -right-px border-current", t, r, size)} />
      <span className={cn("absolute -bottom-px -left-px border-current", b, l, size)} />
      <span className={cn("absolute -right-px -bottom-px border-current", b, r, size)} />
    </div>
  );
};

/**
 * Focus pull: el sujeto entra desenfocado y se vuelve nítido. Es el único momento
 * orquestado del sitio. `onFocused` avisa cuando terminó (para encender el indicador de foco).
 * `skip`: el sujeto ya está enfocado (volver al Home en la misma sesión no repite el momento).
 * `refocus`: cada vez que cambia, el AF vuelve a buscar (Touch Focus): el sujeto se ablanda y vuelve a quedar
 * nítido en ~450 ms, con un leve respiro de foco. Responde a la persona; no es un segundo momento.
 */
export const FocusPull = ({
  children,
  onFocused,
  skip = false,
  refocus = 0,
  className,
}: {
  children: ReactNode;
  onFocused?: () => void;
  skip?: boolean;
  refocus?: number;
  className?: string;
}) => {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const onFocusedRef = useRef(onFocused);
  useEffect(() => {
    onFocusedRef.current = onFocused;
  });

  useEffect(() => {
    if (!refocus) return;
    if (reduce) {
      onFocusedRef.current?.();
      return;
    }
    const controls = animate(
      scope.current,
      { filter: ["blur(0px)", "blur(5px)", "blur(0px)"], scale: [1, 1.006, 1] },
      { duration: 0.45, times: [0, 0.32, 1], ease: [EASE_IN_OUT, EASE_OUT] },
    );
    controls.then(() => onFocusedRef.current?.());
    return () => controls.stop();
  }, [refocus, reduce, animate, scope]);

  return (
    <motion.div
      className={className}
      initial={reduce || skip ? false : { opacity: 0, filter: "blur(10px)", scale: 1.015 }}
      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
      transition={{ duration: DURATION.hero, ease: EASE_OUT }}
      onAnimationComplete={onFocused}
    >
      {/* El reenfoque anima este nivel: no pisa la animación de entrada del de afuera. */}
      <div ref={scope} className="flex flex-col items-center">
        {children}
      </div>
    </motion.div>
  );
};

/**
 * Cuadro de Touch Focus: aparece donde la persona tocó, busca (se cierra un poco) y confirma. Es del visor
 * (como en la α6400), no del contenido: nunca rodea al nombre por sí solo. Posición en coordenadas de la ventana.
 */
export const FocusFrame = ({ x, y, locked }: { x: number; y: number; locked: boolean }) => (
  <motion.div
    aria-hidden="true"
    className="pointer-events-none fixed z-30 size-14 -translate-x-1/2 -translate-y-1/2"
    style={{ left: x, top: y }}
    initial={{ opacity: 0, scale: 1.3 }}
    animate={{ opacity: 1, scale: locked ? 0.86 : 1 }}
    exit={{ opacity: 0, transition: { duration: DURATION.ui, ease: EASE_OUT } }}
    transition={{ duration: locked ? DURATION.press : DURATION.ui, ease: EASE_OUT }}
  >
    <ViewfinderCorners size="size-3" className={cn("transition-colors duration-150", locked ? "text-foreground" : "text-foreground/60")} />
  </motion.div>
);

/**
 * Indicador de foco de Sony: `(●)` con AF-C confirmado. Mientras busca foco solo se ven
 * los paréntesis. Va en el HUD (no alrededor del sujeto) para no duplicar el visor.
 */
export const FocusIndicator = ({ locked, className }: { locked: boolean; className?: string }) => {
  const t = useCopy({ es: { locked: "Foco confirmado", seeking: "Enfocando" }, en: { locked: "Focus locked", seeking: "Focusing" } });
  return (
  <span className={cn("inline-flex items-center font-mono text-[0.95em] tracking-normal", className)}>
    <span aria-hidden="true">(</span>
    <span
      aria-hidden="true"
      className={cn(
        "mx-px inline-block size-[0.55em] rounded-full bg-current transition-opacity duration-150",
        locked ? "opacity-100" : "opacity-0",
      )}
    />
    <span aria-hidden="true">)</span>
    <span className="sr-only">{locked ? t.locked : t.seeking}</span>
  </span>
  );
};

interface ChipProps extends ComponentProps<"button"> {
  active?: boolean;
}

/** Chip de filtro / toggle. Siempre `aria-pressed`. */
export const Chip = ({ active = false, className, ...props }: ChipProps) => (
  <button
    type="button"
    aria-pressed={active}
    className={cn(
      "osd pressable h-6 shrink-0 whitespace-nowrap rounded-xs border px-2 text-[10px] outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
      active
        ? "border-foreground/60 bg-foreground text-background"
        : "border-border text-hud hover:border-foreground/30 hover:text-foreground",
      className,
    )}
    {...props}
  />
);

/**
 * Cursor de terminal: parpadea encendido/apagado (`animate-blink`), sin fundido, como uno real.
 * Con movimiento reducido queda fijo (regla global de index.css).
 */
export const Cursor = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("animate-blink", className)}>
    _
  </span>
);

/** Tecla de atajo. */
export const Kbd = ({ children, className }: { children: ReactNode; className?: string }) => (
  <kbd
    className={cn(
      "inline-flex h-4 min-w-4 items-center justify-center rounded-xs border border-current/25 px-1 font-mono text-[9px] leading-none opacity-70",
      className,
    )}
  >
    {children}
  </kbd>
);
