import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_OUT } from "@/lib/motion";

/** La primera vista que se monta es la carga de la página: ahí el foco se queda donde lo deja el navegador. */
let firstView = true;

interface HUDFrameProps {
  /** `HUDHeader` de la vista. Queda fuera del fade: al cambiar de ruta sus valores saltan, no se apagan. */
  header?: ReactNode;
  /** `HUDFooter` de la vista. Igual que el header. */
  footer?: ReactNode;
  children: ReactNode;
  /** Clases del contenedor del contenido (columna flex centrada), p. ej. `justify-center`. */
  className?: string;
}

/**
 * Escena de una vista dentro del visor. El visor (grid + esquinas) es `Viewfinder`, montado una vez en
 * App; aquí solo vive lo que cambia por vista.
 *
 * Al cambiar de ruta (`AnimatePresence mode="wait"` en App.tsx) solo el contenido hace el corte: opacidad,
 * 150 ms de entrada y 100 ms de salida (sale más rápido porque mode="wait" encadena las dos). El HUD no se
 * anima: el de la vista que sale queda hasta el cambio y los valores nuevos aparecen de golpe, como el OSD
 * de la cámara al cambiar de modo. Nada de blur (leía como "cargando") ni obturador (cortaba la grabación).
 *
 * Al llegar a una vista por navegación, el foco pasa a su h1 (`tabIndex={-1}`): así un lector de
 * pantalla anuncia la sección nueva y el Tab sigue desde el contenido, no desde el dock.
 */
export const HUDFrame = ({ header, footer, children, className }: HUDFrameProps) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (firstView) {
      firstView = false;
      return;
    }
    // Si la vista abre un diálogo al montar (Work con un proyecto pedido desde ⌘K), el foco es del diálogo.
    if (document.querySelector("[role='dialog']")) return;
    ref.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, []);

  return (
    <section ref={ref} className="relative h-dvh w-full overflow-hidden text-foreground">
      {header}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: DURATION.routeIn, ease: EASE_OUT } }}
        exit={{ opacity: 0, transition: { duration: DURATION.routeOut, ease: EASE_OUT } }}
        className={cn("relative z-10 flex h-full w-full flex-col items-center", className)}
      >
        {children}
      </motion.div>
      {footer}
    </section>
  );
};
