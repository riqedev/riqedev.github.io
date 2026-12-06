import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { FolderGit2, KeyRound } from "lucide-react";
import { projectsData } from "@/types/generalTypes";
import { ProjectModal } from "@/components/shared/ProjectModal";
import { TerminalCard } from "@/components/shared/TerminalCard";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { Chip } from "@/components/shared/hud";
import { DURATION, EASE_OUT, stagger } from "@/lib/motion";
import { fileNumber, isProtected, pad4 } from "@/lib/playback";
import { useCopy, type Localized } from "@/lib/i18n";
import { useFirstVisit } from "@/hooks/useFirstVisit";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import { cn } from "@/lib/utils";
import { canViewTransition, PLAYBACK_SHOT, settle, startViewTransition } from "@/lib/view-transition";

const CATEGORIES = ["REACT", "PYTHON", "JAVA", "PHP"] as const;
type Category = (typeof CATEGORIES)[number];

const getProjectCategory = (tags: readonly string[]): Category | null => {
  const joined = tags.join(" ").toLowerCase();
  // React: matches "react", "reactjs", "react three fiber", "react native"
  if (/react/.test(joined)) return "REACT";
  if (/python|opencv|numpy/.test(joined)) return "PYTHON";
  // \bjava\b evita capturar "javascript"
  if (/\bjava\b|\bzk\b/.test(joined)) return "JAVA";
  if (/\bphp\b|laravel/.test(joined)) return "PHP";
  return null;
};

/**
 * El encuadre de una card en el DOM (captura + degradado + tags), para nombrarlo en la View Transition del
 * PLAYBACK. Viaja el encuadre completo, no solo la imagen: así el velo y las tags del modal se funden durante
 * el viaje en vez de aparecer de golpe al final.
 */
const shotOf = (title: string | undefined) =>
  title ? document.querySelector<HTMLElement>(`[data-shot="${CSS.escape(title)}"]`) : null;

/** ¿Se ve dentro de su área de scroll? (el rollo puede haber quedado fuera tras recorrerlo con ←/→) */
const isVisible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  // Lo que recorta puede ser el ScrollArea del rollo o, en pantallas compactas, la columna entera que se desplaza.
  let top = 0;
  let bottom = window.innerHeight;
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (getComputedStyle(p).overflowY === "visible") continue;
    const box = p.getBoundingClientRect();
    top = Math.max(top, box.top);
    bottom = Math.min(bottom, box.bottom);
  }
  return r.bottom > top && r.top < bottom;
};

const COPY: Localized<{ title: string; since: string; filter: string; details: string; protect: string }> = {
  es: { title: "Proyectos seleccionados", since: "// 2022 — presente", filter: "Filtrar por stack", details: "ver detalles", protect: "proyecto privado" },
  en: { title: "Selected Works", since: "// 2022 — present", filter: "Filter by stack", details: "view details", protect: "private project" },
};

const STEP: Record<string, (cols: number) => number> = {
  ArrowRight: () => 1,
  ArrowLeft: () => -1,
  ArrowDown: (cols) => cols,
  ArrowUp: (cols) => -cols,
};

/**
 * La vista índice se recorre con las flechas, como con el dial de la cámara: izquierda/derecha de a una toma,
 * arriba/abajo de a una fila (las columnas se leen de la grilla, cambian con el ancho), Inicio/Fin a la primera
 * y la última. El foco salta sin animación y el HUD muestra el número de archivo de la toma enfocada.
 */
const moveInIndex = (e: KeyboardEvent<HTMLElement>, from: number) => {
  const grid = e.currentTarget.parentElement;
  if (!grid) return;
  const cards = [...grid.querySelectorAll<HTMLElement>("[data-index]")];
  const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  const to =
    e.key === "Home" ? 0 : e.key === "End" ? cards.length - 1 : STEP[e.key] ? from + STEP[e.key](cols) : null;
  if (to === null) return;
  e.preventDefault();
  cards[Math.min(Math.max(to, 0), cards.length - 1)]?.focus();
};

const indexOfTitle = (title: string | undefined) => {
  const idx = title ? projectsData.findIndex((p) => p.title === title) : -1;
  return idx >= 0 ? idx : null;
};

export const Work = () => {
  const t = useCopy(COPY);
  const location = useLocation();
  const navigate = useNavigate();
  // El menú ⌘K puede pedir abrir un proyecto directo: llega como state.open (título).
  const requested = (location.state as { open?: string } | null)?.open;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => indexOfTitle(requested));

  useEffect(() => {
    if (requested) navigate(".", { replace: true, state: null });
  }, [requested, navigate]);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  // Tras el primer filtro, las cards que vuelven entran sin el stagger de la carga.
  const [filtered, setFiltered] = useState(false);
  // Toma bajo el puntero o con foco: el HUD muestra su número de archivo, como la vista índice de la cámara.
  const [hovered, setHovered] = useState<number | null>(null);
  // El PLAYBACK se abrió con View Transition: el modal no suma su propia animación y se cierra igual.
  const [viaTransition, setViaTransition] = useState(false);
  const reduce = useReducedMotion();
  // Columna que se desplaza entera en pantallas compactas: difumina el borde que corta, como Profile en móvil.
  const scrollRef = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(scrollRef);

  // Si el pedido llega estando ya en Work, la vista no se vuelve a montar y el estado inicial no lo ve: se
  // atiende al cambiar (ajuste durante el render). Antes el menú se cerraba y el proyecto no se abría. Se
  // quita el filtro: el índice es el del rollo completo, como cuando se llega desde otra sección.
  const [lastRequest, setLastRequest] = useState(requested);
  if (requested !== lastRequest) {
    setLastRequest(requested);
    const idx = indexOfTitle(requested);
    if (idx !== null) {
      setActiveCategory(null);
      setViaTransition(false);
      setSelectedIndex(idx);
    }
  }

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    CATEGORIES.forEach((c) => map.set(c, 0));
    projectsData.forEach((p) => {
      const cat = getProjectCategory(p.tags);
      if (cat) map.set(cat, (map.get(cat) ?? 0) + 1);
    });
    return map;
  }, []);

  const visibleCategories = useMemo(() => CATEGORIES.filter((c) => (counts.get(c) ?? 0) > 0), [counts]);

  const filteredProjects = useMemo(
    () => (activeCategory ? projectsData.filter((p) => getProjectCategory(p.tags) === activeCategory) : projectsData),
    [activeCategory],
  );

  const showPlaceholder = activeCategory === null && projectsData.length < 8;
  // Las cards entran con stagger solo la primera vez en la sesión.
  const first = useFirstVisit("work");

  const filterBy = (cat: Category | null) => {
    setActiveCategory(cat);
    setFiltered(true);
    setHovered(null);
  };

  // Solo puntero fino: en táctil el "hover" llega con el tap y quedaría pegado (y el footer ni se ve en móvil).
  const readout = (idx: number | null) => (e: PointerEvent) => {
    if (e.pointerType !== "touch") setHovered(idx);
  };

  /**
   * PLAYBACK desde el rollo: la captura de la card viaja hasta el modal (y vuelve al cerrar) con una View
   * Transition. El nombre compartido se pone justo antes y solo en la card tocada, para que sea único en
   * cada captura. Sin soporte o con movimiento reducido, el modal entra con su zoom normal.
   */
  const openProject = (idx: number) => {
    const shot = shotOf(filteredProjects[idx]?.title);
    if (reduce || !canViewTransition() || !shot) {
      setViaTransition(false);
      setSelectedIndex(idx);
      return;
    }
    shot.style.viewTransitionName = PLAYBACK_SHOT;
    startViewTransition(
      "playback",
      async () => {
        shot.style.viewTransitionName = "";
        flushSync(() => {
          setViaTransition(true);
          setSelectedIndex(idx);
        });
        await settle(() => !!document.querySelector("[data-playback-shot]"));
      },
      360,
    );
  };

  // Cierra hacia la card de la toma que se está viendo (puede no ser la que se abrió, tras ←/→). Si esa card
  // quedó fuera de la vista, el modal solo se funde: no tiene sentido volar hacia algo que no se ve.
  const closeProject = () => {
    if (selectedIndex === null) return;
    if (!viaTransition || !canViewTransition()) {
      setSelectedIndex(null);
      return;
    }
    const shot = shotOf(filteredProjects[selectedIndex]?.title);
    const target = shot && isVisible(shot) ? shot : null;
    startViewTransition(
      "playback",
      async () => {
        flushSync(() => setSelectedIndex(null));
        await settle(() => !document.querySelector("[data-playback-shot]"));
        if (target) target.style.viewTransitionName = PLAYBACK_SHOT;
      },
      260,
    ).finished.finally(() => {
      if (target) target.style.viewTransitionName = "";
    });
  };

  return (
    <HUDFrame
      header={
        <HUDHeader
          label="ARCHIVE"
          status="CATALOG"
          signal="info"
          right={
            <span className="text-hud-strong">
              {filteredProjects.length}/{projectsData.length} FILES
            </span>
          }
        />
      }
      footer={
        <HUDFooter
          left="ROLL 01"
          right={
            hovered !== null ? (
              <span className="text-hud-strong">
                {fileNumber(hovered)} <span className="text-hud-faint">/ {pad4(filteredProjects.length)}</span>
              </span>
            ) : (
              "[ 100% ]"
            )
          }
        />
      }
    >
      {/* El padding queda fuera del scroll (como en Profile): el contenido se recorta entre el HUD y el dock. En una
          pantalla compacta (teléfono, o cualquiera de 700px de alto o menos) el título, los filtros y el rollo se
          desplazan juntos: fijos, se comían el 37–47% del alto y en un iPhone se veía una card a la vez (en un
          teléfono horizontal, ninguna). En las demás, título y filtros quedan fijos y solo el rollo se recorre. */}
      <div className="relative z-10 flex h-full w-full max-w-400 flex-col pt-24 pb-28 compact:pt-20 compact:pb-24">
        <div
          ref={scrollRef}
          className={cn(
            "flex min-h-0 flex-1 flex-col gap-4 px-4 compact:overflow-y-auto compact:overscroll-contain md:px-8",
            edges.top && "mask-t-from-[calc(100%-2rem)]",
            edges.bottom && "mask-b-from-[calc(100%-2.5rem)]",
          )}
        >
          {/* GitHub va en la fila de la fecha: al lado del título lo partía en dos líneas en el teléfono. */}
          <div className="shrink-0 border-b border-border/60 pb-4">
            <h1 tabIndex={-1} className="text-[22px] font-semibold tracking-tight outline-none sm:text-2xl md:text-3xl">
              {t.title}
            </h1>
            <div className="mt-1 flex items-center justify-between gap-4">
              <p className="font-mono text-[11px] text-hud md:text-xs">{t.since}</p>
              <a
                href="https://github.com/riqedev"
                target="_blank"
                rel="noreferrer"
                className="pressable -my-1 flex shrink-0 items-center gap-2 rounded-xs border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 md:text-xs"
              >
                <FolderGit2 size={12} aria-hidden="true" />
                <span>github/riqedev</span>
              </a>
            </div>
          </div>

        <div className="shrink-0">
          <ScrollArea className="w-full">
            <div role="group" aria-label={t.filter} className="flex items-center gap-1.5 pb-2">
              <Chip active={activeCategory === null} onClick={() => filterBy(null)}>
                ALL {projectsData.length}
              </Chip>
              {visibleCategories.map((cat) => (
                <Chip key={cat} active={activeCategory === cat} onClick={() => filterBy(cat)}>
                  {cat} {counts.get(cat) ?? 0}
                </Chip>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>

        {/* Compacta: el ScrollArea crece con su contenido (no recorre nada) y la que se desplaza es la columna. */}
        <ScrollArea fade className="min-h-0 flex-1 compact:flex-none">
          {filteredProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <span className="font-mono text-xs text-hud">[ NO MATCH IN ROLL ]</span>
              <button
                type="button"
                onClick={() => filterBy(null)}
                className="osd text-[10px] text-muted-foreground hover:text-foreground"
              >
                Reset filter
              </button>
            </div>
          ) : (
            // `relative`: popLayout saca de flujo las cards que salen y las posiciona contra este contenedor.
            <div className="relative grid grid-cols-1 gap-4 pr-3 pb-12 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {/* Al filtrar, las cards que quedan se reacomodan con un resorte crítico (se ve qué cambió en vez
                  de un salto) y las que salen se van rápido. En la carga, el stagger solo la primera visita. */}
              <AnimatePresence mode="popLayout" initial={first}>
                {filteredProjects.map((project, idx) => (
                  <TerminalCard
                    key={project.title}
                    title={project.title}
                    meta={
                      <span className="flex items-center gap-1.5">
                        {isProtected(project) && <KeyRound size={11} aria-hidden="true" className="text-hud" />}
                        {fileNumber(idx)}
                      </span>
                    }
                    data-index={idx}
                    layout="position"
                    pressable
                    delay={filtered ? 0 : stagger(idx)}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: DURATION.ui, ease: EASE_OUT } }}
                    role="button"
                    tabIndex={0}
                    onClick={() => openProject(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openProject(idx);
                        return;
                      }
                      moveInIndex(e, idx);
                    }}
                    onPointerEnter={readout(idx)}
                    onPointerLeave={readout(null)}
                    onFocus={() => setHovered(idx)}
                    onBlur={() => setHovered(null)}
                    className="cursor-pointer outline-none hover:border-foreground/25 hover:shadow-(--shadow-window-hover) focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {/* 4:3, la proporción de las capturas: la miniatura muestra la toma entera, sin recorte, en
                        cualquier ancho (antes la card tenía alto fijo y cada pantalla recortaba distinto). */}
                    <div data-shot={project.title} className="relative aspect-[4/3] w-full overflow-hidden">
                      <div className="absolute inset-0 overflow-hidden bg-muted">
                        <img
                          src={project.imageUrl}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/60 to-transparent" />
                      </div>

                      <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="osd rounded-xs border border-white/15 bg-black/45 px-1.5 py-0.5 text-[9px] text-white/90 backdrop-blur-md"
                          >
                            {tag}
                          </span>
                        ))}
                        {/* el nombre accesible sale del texto visible (título + tags), como pide WCAG 2.5.3 */}
                        <span className="sr-only">
                          {isProtected(project) && `, ${t.protect}`}, {t.details}
                        </span>
                      </div>
                    </div>
                  </TerminalCard>
                ))}
              </AnimatePresence>

              {showPlaceholder && (
                <div
                  aria-hidden="true"
                  className="hidden flex-col overflow-hidden rounded-xl border border-dashed border-border xl:flex"
                >
                  <div className="flex h-10 items-center gap-1.5 border-b border-dashed border-border px-4">
                    <span className="size-2 rounded-full bg-muted-foreground/20" />
                    <span className="size-2 rounded-full bg-muted-foreground/20" />
                    <span className="size-2 rounded-full bg-muted-foreground/20" />
                  </div>
                  <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 font-mono">
                    <span className="text-xs text-hud">[ FREE_SLOT ]</span>
                    <span className="text-[10px] text-hud-faint">WAITING_FOR_DATA...</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </ScrollArea>
        </div>
      </div>

      <ProjectModal
        projects={filteredProjects}
        index={selectedIndex}
        onIndexChange={setSelectedIndex}
        onClose={closeProject}
        animated={!viaTransition}
        transitionName={viaTransition ? PLAYBACK_SHOT : undefined}
      />
    </HUDFrame>
  );
};
