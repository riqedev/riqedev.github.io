import { motion } from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { RecDot } from "@/components/shared/Wordmark";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { useCopy, type Localized } from "@/lib/i18n";

const COPY: Localized<{ before: string; after: string }> = {
  es: { before: "La toma", after: "no existe en este rollo. El visor está vacío." },
  en: { before: "The shot", after: "isn't on this roll. The viewfinder is empty." },
};

const ROUTES = [
  { path: "/work", label: "Work", aliases: ["work", "works", "proyectos", "projects", "portfolio", "portafolio", "trabajos"] },
  { path: "/profile", label: "Profile", aliases: ["profile", "perfil", "about", "sobre-mi", "acerca", "cv", "resume"] },
  { path: "/contact", label: "Contact", aliases: ["contact", "contacto", "contactame", "hire"] },
] as const;

/** Distancia de edición (Levenshtein), para reconocer un error de tipeo (`/wrok`, `/profle`). */
const distance = (a: string, b: string) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
};

/**
 * La sección que probablemente se buscaba: por alias (un link en español, `/proyectos`) o por un error de tipeo
 * de hasta 2 letras. Mira solo el primer segmento: `/work/algo` también lleva a Work.
 */
const decode = (path: string) => {
  try {
    return decodeURIComponent(path);
  } catch {
    return path; // un % suelto en la URL no debe romper la vista de error
  }
};

const suggest = (pathname: string) => {
  const segment = decode(pathname).split("/").filter(Boolean)[0]?.toLowerCase() ?? "";
  if (!segment) return null;
  return (
    ROUTES.find((r) => (r.aliases as readonly string[]).includes(segment)) ??
    ROUTES.find((r) => r.aliases.some((alias) => distance(segment, alias) <= 2)) ??
    null
  );
};

/**
 * Carta de ajuste SMPTE (ECR 1-1978), fiel en orden y proporciones: siete barras al 75% (el gris primero),
 * la franja de barras invertidas y abajo −I, blanco, +Q, negro y el PLUGE (tres negros casi iguales para
 * calibrar el brillo). Los colores son datos de la carta, no paleta de la UI; se ven al 4–6% de opacidad.
 */
const BARS = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"];
const REVERSE = ["#0000c0", "#131313", "#c000c0", "#131313", "#00c0c0", "#131313", "#c0c0c0"];
const PLUGE: [string, number][] = [
  ["#00214c", 5],
  ["#ffffff", 5],
  ["#32006a", 5],
  ["#131313", 5],
  ["#090909", 4 / 3],
  ["#131313", 4 / 3],
  ["#1d1d1d", 4 / 3],
  ["#131313", 4],
];

const TestPattern = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 grid grid-rows-[67fr_8fr_25fr] opacity-[0.045] dark:opacity-[0.07]"
  >
    {[BARS, REVERSE].map((row, r) => (
      <div key={r} className="flex">
        {row.map((c, i) => (
          <div key={i} className="flex-1" style={{ backgroundColor: c }} />
        ))}
      </div>
    ))}
    <div className="flex">
      {PLUGE.map(([c, w], i) => (
        <div key={i} style={{ backgroundColor: c, flexGrow: w }} />
      ))}
    </div>
  </div>
);

export const NotFound = () => {
  const t = useCopy(COPY);
  const { pathname } = useLocation();
  const match = suggest(pathname);

  return (
    <HUDFrame
      className="justify-center"
      header={<HUDHeader label="ERR_404" status="NO SIGNAL" signal="rec" right={<span className="text-hud-strong">FRAME LOST</span>} />}
      footer={<HUDFooter left="BARS & TONE" right="[ 000% ]" />}
    >
      <TestPattern />

      {/* HERO */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: DURATION.modal, ease: EASE_OUT }}
        className="relative z-10 flex flex-col items-center gap-8 px-6 text-center select-none"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="osd text-[10px] tracking-[0.3em] text-hud md:text-xs">// 404 // scene not found</span>
          <h1 tabIndex={-1} className="display text-[13vw] text-foreground outline-none sm:text-[12vw] md:text-[10vw] lg:text-[8vw]">
            NO<RecDot className="mr-[0.018em] ml-[0.055em]" />SIGNAL
          </h1>
          {/* La ruta que se pidió, tal cual: un error de tipeo se ve al tiro. */}
          <p className="mt-2 max-w-md font-mono text-xs text-muted-foreground md:text-sm">
            {t.before}{" "}
            <span className="inline-block max-w-[24ch] truncate align-bottom text-foreground select-text">{decode(pathname)}</span>{" "}
            {t.after}
          </p>
        </div>

        <div className="flex flex-col-reverse items-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="group osd pressable flex h-9 items-center gap-3 rounded-md border border-border px-4 text-[10px] tracking-[0.2em] text-muted-foreground outline-none hover:border-foreground/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 md:text-xs"
          >
            <ArrowLeft size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span>Rec from start</span>
          </Link>
          {/* Si la ruta se parece a una sección (alias o tipeo), esa es la acción principal. */}
          {match && (
            <Link
              to={match.path}
              className="group osd pressable flex h-9 items-center gap-3 rounded-md border border-foreground/60 bg-foreground px-4 text-[10px] tracking-[0.2em] text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring/60 md:text-xs"
            >
              {/* Botón del visor: en inglés, como "Rec from start" (DESIGN §7). */}
              <span>Go to {match.label}</span>
              <ArrowRight size={14} aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </motion.div>
    </HUDFrame>
  );
};
