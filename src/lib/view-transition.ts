/**
 * View Transitions del sitio. Cada tipo marca <html> con `vt-<tipo>` mientras dura, para que su CSS
 * (index.css) no pise al del otro: el tema anula el fundido de la raíz y revela con un círculo; el
 * PLAYBACK funde la raíz y hace viajar la captura entre la card y el modal.
 */
type Kind = "theme" | "playback";

/** Nombre compartido por la captura de la card y la del PLAYBACK mientras viajan. */
export const PLAYBACK_SHOT = "playback-shot";

export const canViewTransition = () =>
  typeof document !== "undefined" && typeof document.startViewTransition === "function";

/** La última transición de cada tipo. Si una nueva salta a la anterior (doble clic), la anterior termina antes que
 * la nueva y no debe quitarle la clase: solo limpia la última. */
const latest: Record<Kind, number> = { theme: 0, playback: 0 };

export function startViewTransition(kind: Kind, update: () => void | Promise<void>, durationMs?: number) {
  const root = document.documentElement;
  const token = ++latest[kind];
  root.classList.add(`vt-${kind}`);
  if (durationMs) root.style.setProperty("--vt-duration", `${durationMs}ms`);
  const transition = document.startViewTransition(update);
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (token !== latest[kind]) return;
      root.classList.remove(`vt-${kind}`);
      root.style.removeProperty("--vt-duration");
    });
  return transition;
}

/**
 * React monta el portal del diálogo en un efecto: el DOM nuevo puede tardar un tick después de `flushSync`.
 * La View Transition captura el estado nuevo cuando termina el callback, así que esperamos (pocos ticks) a
 * que el DOM sea el que debe ser antes de devolver.
 */
export async function settle(ready: () => boolean, ticks = 4) {
  for (let i = 0; i < ticks && !ready(); i++) await new Promise((r) => setTimeout(r, 0));
}
