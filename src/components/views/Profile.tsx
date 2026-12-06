import { Fragment, useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { certifications } from "@/types/generalTypes";
import { Prompt, TerminalCard } from "@/components/shared/TerminalCard";
import { Terminal, AnimatedSpan, TypingAnimation } from "@/components/ui/terminal";
import { BioPopup } from "@/components/shared/BioPopup";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { Cursor } from "@/components/shared/hud";
import { DURATION, EASE_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import { useFirstVisit } from "@/hooks/useFirstVisit";
import { useLocale, type Localized } from "@/lib/i18n";
import { CHANNELS, FLICKR } from "@/lib/channels";

interface LogEntry {
  /** Mes de inicio y de término (`YYYY-MM`). Sin `to`, sigue en curso. */
  from: string;
  to?: string;
  role: string;
  org: string;
  details: Localized;
}

const EXPERIENCE_LOGS: LogEntry[] = [
  {
    from: "2022-10",
    to: "2022-12",
    role: "Consultant",
    org: "DIRITT UCT",
    details: {
      es: "Talleres de innovación para estudiantes de enseñanza media. Prototipado de apps móviles con foco educativo.",
      en: "Innovation workshops for secondary students. Mobile app prototyping with an educational focus.",
    },
  },
  {
    from: "2023-01",
    to: "2023-04",
    role: "Dev Jr",
    org: "Kimval Ingeniería",
    details: {
      es: "Plataforma de teleconsulta médica. Full-stack: Java, SQL, ZK Framework.",
      en: "Medical teleconsultation platform. Full-stack: Java, SQL, ZK Framework.",
    },
  },
  {
    from: "2023-08",
    role: "Software Engineer",
    org: "CTR",
    details: {
      es: "Plataformas IoT de punta a punta: portal web en React, apps Android en React Native para equipos en terreno, dashboards de monitoreo en Grafana sobre Zabbix y backends en Python y Node.js.",
      en: "End-to-end IoT platforms: React web portal, React Native Android apps for field teams, Grafana monitoring dashboards on Zabbix, and Python and Node.js backends.",
    },
  },
];

const CORE_STACK = [
  "Python",
  "Node.js",
  "React",
  "React Native",
  "TypeScript",
  "Java",
  "PHP",
  "SQL",
  "NoSQL",
  "Express",
  "FastAPI",
  "Astro",
];

const TOOLING_STACK = ["TailwindCSS", "Motion", "Vite", "Expo", "Figma", "Git", "Docker", "Vercel", "PM2", "Firebase"];

const BLOG_URL = CHANNELS.find((c) => c.label === "Blog")?.href;

/** Hobbies como palabras, no pictogramas. Los que tienen dónde verse dicen a qué sitio llevan. */
const HOBBIES: { label: Localized; href?: string; site?: string }[] = [
  { label: { es: "Fotografía", en: "Photography" }, href: FLICKR.href, site: "Flickr" },
  { label: { es: "Mech Keebs", en: "Mech Keebs" } },
  { label: { es: "Ciclismo", en: "Cycling" } },
  { label: { es: "Blog", en: "Blog" }, href: BLOG_URL, site: "riqedev-blog" },
];

const COPY: Localized<{
  title: string;
  hello: string;
  intro: ReactNode;
  brand: string;
  offCode: string;
  readMore: string;
}> = {
  es: {
    title: "Perfil",
    hello: "Hola, soy Enrique",
    intro: (
      <p>
        Soy ingeniero de software. Hago plataformas IoT de punta a punta: el portal web en <strong>React</strong>, las
        apps Android para los equipos en terreno, los dashboards de monitoreo y los backends en <strong>Python</strong>{" "}
        y <strong>Node.js</strong>.
      </p>
    ),
    brand: "Diseño y construyo software hasta el último detalle.",
    offCode: "Fuera del código",
    readMore: "README completo",
  },
  en: {
    title: "Profile",
    hello: "Hi, I'm Enrique",
    intro: (
      <p>
        I'm a software engineer. I build end-to-end IoT platforms: the web portal in <strong>React</strong>, the
        Android apps field teams use, the monitoring dashboards and the backends in <strong>Python</strong> and{" "}
        <strong>Node.js</strong>.
      </p>
    ),
    brand: "I design and build software down to the last detail.",
    offCode: "Outside of code",
    readMore: "Full README",
  },
};

const monthsBetween = (from: string, to: Date) => {
  const [y, m] = from.split("-").map(Number);
  return (to.getFullYear() - y) * 12 + (to.getMonth() + 1 - m);
};

/** `3 mo` o `3y 4m`. Lo que sigue en curso se calcula en vivo para que el log no envejezca. */
const span = ({ from, to }: LogEntry) => {
  const months = to ? monthsBetween(from, new Date(`${to}-15`)) + 1 : monthsBetween(from, new Date());
  return months < 12 ? `${months} mo` : `${Math.floor(months / 12)}y ${months % 12}m`;
};

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

/**
 * Una entrada del log como un bloque de Warp: fechas y estado arriba, el cargo, el detalle. El bloque en curso
 * lleva el filo y el tinte verde operativo (`--af`, el mismo significado que el ONLINE del HUD).
 */
const LogBlock = ({ log, locale }: { log: LogEntry; locale: "es" | "en" }) => {
  const running = !log.to;
  return (
    <div
      className={cn(
        "relative border-t border-border/70 px-4 py-3 transition-colors duration-150 2xl:px-5 2xl:py-4",
        running ? "bg-af/[0.06] hover:bg-af/[0.09]" : "hover:bg-foreground/[0.03]",
      )}
    >
      {running && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-af" />}
      <div className="flex items-center justify-between gap-3 text-[11px] tabular-nums 2xl:text-xs">
        <span className="text-hud">
          {log.from} → {log.to ?? "present"} <span className="text-hud-faint">· {span(log)}</span>
        </span>
        <span className={cn("osd flex items-center gap-1.5 text-[10px]", running ? "text-af" : "text-hud-faint")}>
          {running && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
          {running ? "RUNNING" : "COMPLETED"}
        </span>
      </div>
      <p className="mt-1 text-[13px] font-bold text-foreground 2xl:mt-1.5 2xl:text-sm">
        {log.role} <span className="font-normal text-hud">@</span> {log.org}
      </p>
      <p className="mt-1 text-xs leading-normal whitespace-normal text-muted-foreground 2xl:text-[13px] 2xl:leading-relaxed">
        {log.details[locale]}
      </p>
    </div>
  );
};

/** Una lista de strings como valor de un arreglo JSON, con sus comas (sin coma colgando al final). */
const jsonList = (items: string[]) =>
  items.map((item, i) => (
    <Fragment key={item}>
      <span className="text-syntax-string">"{item}"</span>
      {i < items.length - 1 && <span className="text-syntax-comment">, </span>}
    </Fragment>
  ));

const key = (k: string) => (
  <>
    <span className="text-syntax-key">"{k}"</span>
    <span className="text-syntax-comment">: </span>
  </>
);
const punct = (c: string) => <span className="text-syntax-punct">{c}</span>;
const comma = <span className="text-syntax-comment">,</span>;

/** package.json, línea a línea. Los arreglos van en una sola línea lógica con ajuste suave, como en un editor. */
const PACKAGE_LINES: { indent: number; code: ReactNode; wrap?: boolean }[] = [
  { indent: 0, code: punct("{") },
  { indent: 1, code: <>{key("name")}<span className="text-syntax-string">"riqedev"</span>{comma}</> },
  { indent: 1, code: <>{key("role")}<span className="text-syntax-string">"Software Engineer"</span>{comma}</> },
  { indent: 1, code: <>{key("dependencies")}{punct("[")}</> },
  { indent: 2, code: jsonList(CORE_STACK), wrap: true },
  { indent: 1, code: <>{punct("]")}{comma}</> },
  { indent: 1, code: <>{key("devDependencies")}{punct("[")}</> },
  { indent: 2, code: jsonList(TOOLING_STACK), wrap: true },
  { indent: 1, code: punct("]") },
  { indent: 0, code: punct("}") },
];

/**
 * package.json abierto en un editor: números de línea, guías de sangría y barra de estado. La línea bajo el
 * puntero se resalta y la barra dice dónde está (`Ln 5, Col 5`), igual que el HUD de Work dice qué toma miras.
 */
const PackageEditor = () => {
  const [line, setLine] = useState<number | null>(null);
  const active = line ?? 0;
  return (
    <div className="flex h-full flex-col">
      <ScrollArea
        hint
        className="min-h-0 flex-1 before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-10 before:border-r before:border-border/60 before:bg-chrome/60"
      >
        <div className="py-2.5 font-mono text-xs leading-5 select-text 2xl:py-4 2xl:text-[13px] 2xl:leading-6" onPointerLeave={() => setLine(null)}>
          {PACKAGE_LINES.map((l, i) => (
            <div
              key={i}
              onPointerEnter={() => setLine(i)}
              className={cn("relative flex transition-colors duration-100", line === i && "bg-foreground/[0.045]")}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "w-10 shrink-0 pr-3 text-right text-[11px] tabular-nums transition-colors duration-100 select-none",
                  line === i ? "text-foreground/80" : "text-hud-faint",
                )}
              >
                {i + 1}
              </span>
              <span
                className={cn("min-w-0 flex-1 pr-4 pl-3", l.wrap ? "whitespace-normal" : "whitespace-pre")}
                style={{
                  // Sangría de 2 espacios por nivel con sus guías verticales, como en el editor.
                  paddingLeft: `calc(0.75rem + ${l.indent * 2}ch)`,
                  backgroundImage: l.indent
                    ? "repeating-linear-gradient(to right, var(--color-border) 0 1px, transparent 1px 2ch)"
                    : undefined,
                  backgroundSize: `${l.indent * 2}ch 100%`,
                  backgroundPosition: "0.75rem 0",
                  backgroundRepeat: "no-repeat",
                }}
              >
                {l.code}
              </span>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-chrome px-3 font-mono text-[10.5px] text-hud-faint tabular-nums">
        <span>
          Ln {active + 1}, Col {PACKAGE_LINES[active].indent * 2 + 1}
        </span>
        <span className="flex gap-3">
          <span>UTF-8</span>
          <span>JSON</span>
        </span>
      </div>
    </div>
  );
};

export const Profile = () => {
  const [showBio, setShowBio] = useState(false);
  const { locale } = useLocale();
  const t = COPY[locale];
  const scrollRef = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(scrollRef);
  // El career.log tipea y las cards entran solo la primera vez en la sesión; al volver, todo está en su lugar.
  const first = useFirstVisit("profile");

  return (
    <HUDFrame
      header={
        <HUDHeader
          label="RIQEDEV"
          status="ONLINE"
          signal="af"
          live
          right={
            <>
              <span className="text-hud-strong">FULL-STACK</span>
              <span>v2.1.26</span>
            </>
          }
        />
      }
      footer={<HUDFooter left="AUTOBIO" right="[ 100% ]" />}
    >
      {/* Sin título visible: el h1 existe para el lector de pantalla y para recibir el foco al navegar. */}
      <h1 tabIndex={-1} className="sr-only">
        {t.title}
      </h1>

      {/* MAIN: el padding queda fuera del scroll (como en Work) para que en mobile el contenido
          se recorte entre el HUD y el dock en vez de pasar por debajo de ellos. */}
      <div className="relative z-10 flex h-full w-full max-w-400 flex-col pt-24 pb-28 compact:pt-20 compact:pb-24">
        <div
          ref={scrollRef}
          className={cn(
            "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 md:px-8",
            edges.top && "mask-t-from-[calc(100%-2rem)]",
            edges.bottom && "mask-b-from-[calc(100%-2.5rem)]",
          )}
        >
          {/* En lg, dos filas: arriba el README y el career.log (la fila toma el alto del más largo de los dos),
              abajo package.json y licenses con el resto. La grilla tiene alto tope: en una pantalla 2K no se
              estira, queda centrada con aire alrededor en vez de ventanas medio vacías. Si la pantalla es muy
              baja, no se aplasta: se recorre entera. */}
          <div className="flex flex-col gap-4 max-lg:pb-12 lg:my-auto lg:grid lg:min-h-152 lg:max-h-208 lg:flex-1 2xl:max-h-240 lg:grid-cols-12 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-5 2xl:gap-6">
            {/* README.md */}
            <TerminalCard
              title="README.md"
              glyph={<span className="text-info">#</span>}
              className="lg:col-span-6 2xl:col-span-7"
              delay={0.12}
              enter={first}
            >
              <div className="grid h-full gap-8 p-6 md:p-8 xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_15rem] 2xl:gap-10 2xl:p-10">
                {/* Se lee de corrido, como un documento: si la fila es más alta, el aire queda al pie de la ventana y no
                    entre el párrafo y la frase (antes la frase y el botón bajaban al pie y dejaban un hueco en 2K). */}
                <div className="flex max-w-[64ch] flex-col">
                  <div className="flex items-center gap-4">
                    <img
                      src="/profile/portrait.webp"
                      alt="Enrique"
                      width={64}
                      height={64}
                      className="size-14 shrink-0 rounded-full ring-1 ring-border ring-offset-2 ring-offset-card md:size-16 2xl:size-20"
                    />
                    <div className="grid gap-1.5">
                      <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl 2xl:text-4xl">{t.hello}</h2>
                      <p className="font-mono text-[11px] text-hud 2xl:text-xs">Software Engineer @ CTR // Chile</p>
                    </div>
                  </div>
                  <div className="mt-5 text-sm leading-relaxed text-muted-foreground md:text-base 2xl:mt-6 2xl:text-lg">{t.intro}</div>
                  {/* La frase de la marca (riqe-brand: concepto de riqedev), como la cita (`>`) de un README renderizado:
                      sigue al párrafo, en peso regular y apenas más clara que la prosa. En semibold y empujada al pie
                      competía con el "Hola, soy Enrique" como un segundo título. */}
                  <p className="mt-5 border-l-2 border-foreground/20 pl-4 text-sm leading-relaxed text-foreground/80 md:text-base 2xl:mt-6 2xl:text-lg">
                    {t.brand}
                  </p>
                  {/* La única entrada a la bio completa (antes había otra en la barra de la ventana: dos para lo mismo). */}
                  <div className="mt-6 flex 2xl:mt-8">
                    <button
                      type="button"
                      onClick={() => setShowBio(true)}
                      className="osd pressable flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 text-[10px] text-muted-foreground outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                    >
                      <Maximize2 size={11} aria-hidden="true" />
                      {t.readMore}
                    </button>
                  </div>
                </div>

                <div className="border-t border-border pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8 2xl:pl-10">
                  <h3 className="osd mb-2 text-[10px] text-hud">{t.offCode}</h3>
                  <ul className="flex flex-col">
                    {HOBBIES.map((h) => (
                      <li key={h.label.en} className="border-t border-border first:border-t-0">
                        {h.href ? (
                          <a
                            href={h.href}
                            target="_blank"
                            rel="noreferrer"
                            className="group/item flex min-h-10 items-center justify-between gap-3 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
                          >
                            <span>{h.label[locale]}</span>
                            <span className="osd flex items-center gap-1 text-[10px] text-hud transition-colors group-hover/item:text-foreground">
                              {h.site}
                              <ArrowUpRight size={11} aria-hidden="true" />
                            </span>
                          </a>
                        ) : (
                          <div className="flex min-h-10 items-center text-sm font-medium text-foreground">
                            {h.label[locale]}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TerminalCard>

            {/* career.log: bloques de Warp. Tipea una vez por sesión; al volver aparece impreso. */}
            <motion.div
              initial={first ? { y: 8, opacity: 0 } : false}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: DURATION.modal, ease: EASE_OUT }}
              className="flex flex-col lg:col-span-6 2xl:col-span-5"
            >
              <Terminal
                title="career.log"
                glyph={<span className="text-af">›_</span>}
                meta={`uptime ${span(EXPERIENCE_LOGS[EXPERIENCE_LOGS.length - 1])}`}
                played={!first}
                className="text-xs"
              >
                <div className="px-4 py-3 2xl:px-5 2xl:py-4">
                  <Prompt path="~/career">
                    <TypingAnimation
                      duration={35}
                      className="min-w-0 truncate text-xs"
                      tokens={[
                        { text: "tail", className: "font-bold text-syntax-string" },
                        { text: " -f ", className: "text-syntax-punct" },
                        { text: "/var/log/career.log", className: "text-foreground" },
                      ]}
                    >
                      tail -f /var/log/career.log
                    </TypingAnimation>
                  </Prompt>
                </div>
                {EXPERIENCE_LOGS.map((log, idx) => (
                  <AnimatedSpan key={log.from} delay={idx === 0 ? 160 : 260} className="block text-xs tracking-normal">
                    <LogBlock log={log} locale={locale} />
                  </AnimatedSpan>
                ))}
                {/* tail -f sigue escuchando: el cursor queda donde llegaría la próxima línea. */}
                <AnimatedSpan delay={200} className="block border-t border-border/70 px-4 py-2 text-xs text-af 2xl:px-5 2xl:py-3">
                  <Cursor />
                </AnimatedSpan>
              </Terminal>
            </motion.div>

            {/* package.json */}
            <TerminalCard
              title="package.json"
              glyph={<span className="text-syntax-punct">{"{}"}</span>}
              className="lg:col-span-5 lg:min-h-0"
              delay={0.2}
              enter={first}
            >
              <PackageEditor />
            </TerminalCard>

            {/* licenses.txt */}
            <TerminalCard
              title="licenses.txt"
              glyph={<span className="text-hud">≡</span>}
              meta={`${certifications.length} files`}
              className="lg:col-span-7 lg:min-h-0"
              delay={0.28}
              enter={first}
            >
              <ScrollArea hint className="lg:h-full [&_[data-slot=scroll-area-viewport]>div]:block!">
                <ul className="grid xl:grid-cols-2">
                  {certifications.map((cert) => (
                    <li key={cert.certificationLink} className="min-w-0 xl:odd:border-r xl:odd:border-border/70">
                      {/* Cada fila dice a dónde lleva (el dominio), no solo una flecha. */}
                      <a
                        href={cert.certificationLink}
                        target="_blank"
                        rel="noreferrer"
                        className="group/row flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3 transition-colors 2xl:px-5 2xl:py-3.5 duration-150 outline-none hover:bg-foreground/[0.03] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-medium text-foreground 2xl:text-sm">{cert.name}</span>
                          <span className="mt-0.5 block font-mono text-[10.5px] text-hud-faint">
                            {host(cert.certificationLink)}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={14}
                          aria-hidden="true"
                          className="shrink-0 text-hud-faint transition-[color,translate] duration-150 group-hover/row:translate-x-px group-hover/row:-translate-y-px group-hover/row:text-foreground"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </TerminalCard>
          </div>
        </div>
      </div>

      <BioPopup open={showBio} onOpenChange={setShowBio} />
    </HUDFrame>
  );
};
