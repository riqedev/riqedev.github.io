import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, ExternalLink, KeyRound, Play, X } from "lucide-react";
import { SPRING } from "@/lib/motion";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GithubIcon } from "@/components/icons/brand";
import { Kbd } from "@/components/shared/hud";
import type { Project } from "@/types/generalTypes";
import { useLocale, type Localized } from "@/lib/i18n";
import { fileNumber, isProtected, pad4 } from "@/lib/playback";

interface ProjectModalProps {
  projects: readonly Project[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** `false` cuando el PLAYBACK se abre con View Transition: la transición ya anima la entrada y la salida. */
  animated?: boolean;
  /** `view-transition-name` de la captura mientras viaja desde/hacia la card (ver Work). */
  transitionName?: string;
}

/** Deslizar más que esto (px) o más rápido que esto (px/s) cambia de toma. Un flick corto basta. */
const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 400;

const COPY: Localized<{ screenshot: string; close: string; overview: string; private: string; protect: string }> = {
  es: {
    protect: "Protegido",
    screenshot: "Captura del proyecto",
    close: "Cerrar",
    overview: "Resumen",
    private: "// Proyecto privado: sin demo ni repositorio público.",
  },
  en: {
    protect: "Protected",
    screenshot: "Screenshot of",
    close: "Close",
    overview: "Overview",
    private: "// Private project: no public demo or repository.",
  },
};

/**
 * Modo PLAYBACK: como revisar tomas en la cámara. ←/→ recorren el rollo filtrado
 * sin animación (acción de teclado = respuesta instantánea).
 */
export const ProjectModal = ({ projects, index, onIndexChange, onClose, animated = true, transitionName }: ProjectModalProps) => {
  const { locale } = useLocale();
  const reduce = useReducedMotion();
  // Desplazamiento de la captura al deslizar: sigue al dedo 1:1 y vuelve con el resorte de la marca.
  const x = useMotionValue(0);
  // Recordamos la última toma abierta para que el diálogo pueda animar su salida.
  const [shown, setShown] = useState(index);
  if (index !== null && index !== shown) setShown(index);
  const current = index ?? shown;
  const project = current !== null ? projects[current] : null;
  const total = projects.length;

  useEffect(() => {
    if (index === null || total < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onIndexChange((index + 1) % total);
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, onIndexChange]);

  if (!project || current === null) return null;
  const t = COPY[locale];

  const liveUrl = project.projectLink || null;
  // Si projectLink ya apunta a GitHub y no hay repoLink, evitamos duplicar el botón.
  const repoUrl =
    "repoLink" in project && project.repoLink
      ? project.repoLink
      : liveUrl && liveUrl.includes("github.com")
        ? liveUrl
        : null;
  const showLive = liveUrl !== null && !liveUrl.includes("github.com");

  // Deslizar la captura recorre el rollo, como en la galería del teléfono. La toma nueva entra desde el lado
  // hacia el que se deslizó; si el gesto no alcanza, la captura vuelve a su lugar.
  const swipe = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    const passed = Math.abs(offset.x) > SWIPE_DISTANCE || Math.abs(velocity.x) > SWIPE_VELOCITY;
    if (!passed || total < 2) {
      animate(x, 0, SPRING);
      return;
    }
    const dir = offset.x < 0 ? 1 : -1;
    onIndexChange((current + dir + total) % total);
    if (reduce) {
      x.set(0);
      return;
    }
    x.set(dir * 48);
    animate(x, 0, SPRING);
  };

  return (
    <Dialog open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        animated={animated}
        // Ventana del sitio (filo y sombra de `.window`). En lg el modal mide lo que la toma: el panel es 4:3 como las
        // capturas y la columna de info toma ese alto. Antes el alto salía de 72vh y en 2K la toma ocupaba la mitad
        // del panel, con franjas negras de 250px arriba y abajo.
        className="flex max-h-[88dvh] flex-col gap-0 overflow-hidden rounded-xl border-(--window-border) bg-card p-0 shadow-(--shadow-window) sm:max-w-2xl lg:w-auto lg:max-w-none lg:max-h-none lg:flex-row"
      >
        {/* PLAYBACK. El OSD va en una franja negra sobre la toma, como la pantalla de información de la α6400 en
            reproducción, y no encima de la captura: en las que son un pantallazo del sitio (sin el fondo de Shots), el
            "PLAYBACK" caía justo sobre el título de la app y no se leía ninguno de los dos. Un velo oscuro solo lo
            atenuaba, y sobre un header claro se veía como una mancha. Ancho tope 960px, el de las capturas: más grande
            se ablandan. */}
        <div className="flex shrink-0 flex-col bg-black select-none lg:w-[min(960px,calc((80dvh-2.25rem)*4/3),calc(92vw-24rem))] xl:w-[min(960px,calc((80dvh-2.25rem)*4/3),calc(92vw-26rem))]">
          <div className="osd flex h-9 shrink-0 items-center justify-between px-4 text-[10px] text-white/80 md:px-5">
            <span className="flex items-center gap-1.5">
              <Play size={10} className="fill-current" aria-hidden="true" />
              PLAYBACK
            </span>
            <span className="flex items-center gap-2">
              {isProtected(project) && (
                <span className="flex items-center" title={t.protect}>
                  <KeyRound size={11} aria-hidden="true" />
                  <span className="sr-only">{t.protect}</span>
                </span>
              )}
              <span>
                {fileNumber(current)} <span className="text-white/50">/ {pad4(total)}</span>
              </span>
            </span>
          </div>

          {/* La View Transition va en la toma, 4:3 como el encuadre de la card: el viaje es una escala pura, sin
              deformarse. La franja del OSD llega con el fundido del modal. */}
          <div
            style={{ viewTransitionName: transitionName }}
            className="relative aspect-[4/3] w-full overflow-hidden max-lg:max-h-[45dvh]"
          >
            <motion.div
              drag={total > 1 ? "x" : false}
              dragMomentum={false}
              onDragEnd={swipe}
              style={{ x }}
              className="h-full w-full touch-pan-y"
            >
              <img
                key={project.imageUrl}
                src={project.imageUrl}
                alt={`${t.screenshot} ${project.title}`}
                decoding="async"
                draggable={false}
                data-playback-shot=""
                // La toma entera, sin nada encima. `contain` cubre una captura de otra proporción y el móvil bajo, donde
                // la toma tiene alto tope.
                className="pointer-events-none h-full w-full object-contain"
              />
            </motion.div>
          </div>
        </div>

        {/* INFO. En lg la columna no aporta alto (el contenido va en absoluto): la fila mide lo que la toma y lo que
            no cabe se recorre adentro. */}
        <div className="flex min-h-0 flex-1 flex-col border-t border-border lg:relative lg:w-96 lg:flex-none lg:border-t-0 lg:border-l xl:w-104">
        <div className="flex min-h-0 flex-1 flex-col lg:absolute lg:inset-0">
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border p-5 md:p-6">
            <DialogTitle className="text-2xl font-semibold tracking-tight md:text-3xl">
              {project.title}
            </DialogTitle>
            <DialogPrimitive.Close
              aria-label={t.close}
              className="pressable -mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <X size={16} aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          {/* El modal solo tiene max-h en móvil: el ScrollArea reparte su alto con flexbox (ver ui/scroll-area). */}
          <ScrollArea hint className="min-h-0 flex-1">
            <div className="space-y-7 p-5 md:p-6">
              <section>
                <h3 className="osd mb-2 text-[10px] text-hud">{t.overview}</h3>
                <DialogDescription className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-base">
                  {project.description[locale]}
                </DialogDescription>
              </section>

              <section>
                <h3 className="osd mb-3 text-[10px] text-hud">Stack</h3>
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-xs border border-border bg-muted/40 px-2 py-1 font-mono text-[11px] text-muted-foreground"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </ScrollArea>

          <div className="flex shrink-0 flex-col gap-3 border-t border-border p-5 md:p-6">
            {(showLive || repoUrl) && (
              <div className="flex gap-2">
                {showLive && liveUrl && (
                  <Button asChild className="pressable flex-1">
                    <a href={liveUrl} target="_blank" rel="noreferrer">
                      <ExternalLink aria-hidden="true" /> Live demo
                    </a>
                  </Button>
                )}
                {repoUrl && (
                  <Button asChild variant="outline" className="pressable flex-1">
                    <a href={repoUrl} target="_blank" rel="noreferrer">
                      <GithubIcon size={15} /> Source
                    </a>
                  </Button>
                )}
              </div>
            )}
            {!showLive && !repoUrl && (
              <p className="font-mono text-[11px] text-hud">{t.private}</p>
            )}

            {total > 1 && (
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onIndexChange((current - 1 + total) % total)}
                  className="osd pressable flex items-center gap-1.5 rounded-xs px-1 py-1 text-[10px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <ChevronLeft size={12} aria-hidden="true" /> Prev <Kbd className="hidden md:inline-flex">←</Kbd>
                </button>
                <button
                  type="button"
                  onClick={() => onIndexChange((current + 1) % total)}
                  className="osd pressable flex items-center gap-1.5 rounded-xs px-1 py-1 text-[10px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                >
                  <Kbd className="hidden md:inline-flex">→</Kbd> Next <ChevronRight size={12} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
