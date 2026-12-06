import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Check, Copy, FolderDot, Home, KeyRound, Languages, Moon, Radio, Sun, User } from "lucide-react";
import { defaultFilter, useCommandState } from "cmdk";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Kbd, SignalDot } from "@/components/shared/hud";
import { Prompt } from "@/components/shared/TerminalCard";
import { useTheme } from "@/components/theme-provider";
import { CHANNELS, EMAIL, FLICKR } from "@/lib/channels";
import { CommandMenuContext } from "@/lib/command-menu";
import { fileNumber, isProtected } from "@/lib/playback";
import { projectsData } from "@/types/generalTypes";
import { useLocale, type Localized } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { label: "Home", href: "/", icon: Home, key: "1" },
  { label: "Profile", href: "/profile", icon: User, key: "2" },
  { label: "Work", href: "/work", icon: FolderDot, key: "3" },
  { label: "Contact", href: "/contact", icon: Radio, key: "4" },
] as const;

const LINKS = [...CHANNELS.filter((c) => !c.copy), FLICKR];
const TOTAL = SECTIONS.length + projectsData.length + 1 + LINKS.length + 2;

/** Alto fijo de la lista: centrado en la pantalla, el menú no salta mientras se filtra. */
const LIST_HEIGHT = "h-[min(56dvh,400px)] 2xl:h-[min(56dvh,480px)]";

const COPY: Localized<
  Record<
    | "title"
    | "description"
    | "placeholder"
    | "goTo"
    | "archive"
    | "channels"
    | "system"
    | "copy"
    | "copied"
    | "light"
    | "dark"
    | "language"
    | "navigate"
    | "close"
    | "go"
    | "open"
    | "copyVerb"
    | "switch",
    string
  >
> = {
  es: {
    title: "Menú",
    description: "Busca una sección, un proyecto o un canal de contacto.",
    placeholder: "Buscar sección, proyecto o canal...",
    goTo: "Ir a",
    archive: "Archivo",
    channels: "Canales",
    system: "Sistema",
    copy: "Copiar correo",
    copied: "Correo copiado",
    light: "Tema claro",
    dark: "Tema oscuro",
    language: "Ver en English",
    navigate: "Navegar",
    close: "Cerrar",
    go: "Ir",
    open: "Abrir",
    copyVerb: "Copiar",
    switch: "Cambiar",
  },
  en: {
    title: "Menu",
    description: "Search for a section, a project or a contact channel.",
    placeholder: "Search sections, projects or channels...",
    goTo: "Go to",
    archive: "Archive",
    channels: "Channels",
    system: "System",
    copy: "Copy email",
    copied: "Email copied",
    light: "Light theme",
    dark: "Dark theme",
    language: "Ver en Español",
    navigate: "Navigate",
    close: "Close",
    go: "Go",
    open: "Open",
    copyVerb: "Copy",
    switch: "Switch",
  },
};

/** Lo que hace Enter sobre la fila elegida (verbo) y adónde lleva (lectura, como el `meta` de las ventanas). */
interface Action {
  verb: string;
  readout?: string;
}

/** La ruta como la carpeta del prompt: `~`, `~/work`. Una ruta larga (un 404) se corta. */
const promptPath = (pathname: string) => {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // un % suelto en la URL: se muestra tal cual
  }
  const full = `~${path === "/" ? "" : path.replace(/\/$/, "")}`;
  return full.length > 18 ? `${full.slice(0, 17)}…` : full;
};

const host = (href: string) => new URL(href).hostname.replace(/^www\./, "");

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "");

/**
 * El filtro de cmdk calza letras sueltas en cualquier parte: con "tema", RIQE Weather entraba por
 * "TypeScript … Meteo" (0.03) y, como cmdk 1.1 no reordena los grupos (busca cada grupo por un id que nunca
 * coincide), el Archivo quedaba arriba y Enter abría Weather en vez de cambiar el tema. Un acierto real puntúa
 * ≥ 0.8 (prefijo o inicio de palabra) y el ruido ≤ 0.17: bajo 0.2 no se muestra. Sin tildes, para que
 * "celulas" encuentre "células".
 */
const filter = (value: string, search: string, keywords?: string[]) => {
  const score = defaultFilter(plain(value), plain(search), keywords?.map(plain));
  return score < 0.2 ? 0 : score;
};

/** Columna fija para íconos y miniaturas: los títulos de todos los grupos arrancan en la misma vertical. */
const Lead = ({ children }: { children: ReactNode }) => (
  <span aria-hidden="true" className="flex w-6 shrink-0 items-center justify-center">
    {children}
  </span>
);

/** Cuántas filas quedan con la búsqueda, como el `8/8 FILES` del HUD de Work. */
const MatchCount = () => {
  const count = useCommandState((s) => s.filtered.count);
  return (
    <span className="font-mono text-[10.5px] tracking-normal text-hud-faint tabular-nums">
      {count}/{TOTAL}
    </span>
  );
};

/** Pie: el verbo de Enter cambia con la fila elegida y a la derecha se lee el destino. */
const MenuFooter = ({ actions, navigate, close }: { actions: Map<string, Action>; navigate: string; close: string }) => {
  const value = useCommandState((s) => s.value);
  const action = actions.get(value);
  return (
    <div className="osd hidden h-9 shrink-0 items-center gap-4 border-t border-border bg-chrome px-4 text-[10px] text-hud-faint sm:flex">
      <span className="flex items-center gap-1.5">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> {navigate}
      </span>
      {action && (
        <span className="flex items-center gap-1.5 text-hud">
          <Kbd>↵</Kbd> {action.verb}
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <Kbd>esc</Kbd> {close}
      </span>
      {action?.readout && (
        <span className="ml-auto truncate font-mono text-[10.5px] tracking-normal normal-case">{action.readout}</span>
      )}
    </div>
  );
};

/**
 * MENU (⌘K). Como el botón MENU de la cámara: un solo lugar para saltar a una sección, abrir un proyecto del
 * archivo, usar un canal o cambiar el tema. Sin animación (ni del diálogo ni de la lista): se usa con teclado y
 * tiene que responder al instante. Es una ventana más del sitio: barra de cromo, el prompt de la terminal
 * (la carpeta es la sección donde se está) y un pie que dice qué hace Enter y adónde lleva.
 *
 * El filo de la fila elegida es la señal de lo que abre: `info` el archivo, `link` los canales, `warn` el
 * sistema. Las secciones no tienen una señal propia (cada vista usa la suya para otra cosa): su filo es neutro.
 */
const CommandMenuDialog = ({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale } = useLocale();
  const t = COPY[locale];
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const isDark =
    theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(copiedTimer.current);
      // El mismo tiempo que el Copy de Contact.
      copiedTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Sin permiso de portapapeles: no hacemos nada, el canal sigue disponible en /contact.
    }
  };

  const actions = new Map<string, Action>([
    // El destino de una sección se lee como el comando que correría el prompt de arriba.
    ...SECTIONS.map((s): [string, Action] => [s.label, { verb: t.go, readout: `cd ${promptPath(s.href)}` }]),
    ...projectsData.map((p, i): [string, Action] => [p.title, { verb: t.open, readout: `PLAYBACK ${fileNumber(i)}` }]),
    ["Email", { verb: t.copyVerb }],
    ...LINKS.map((c): [string, Action] => [c.label, { verb: t.open, readout: `${host(c.href)} ↗` }]),
    ["theme", { verb: t.switch, readout: isDark ? "dark → light" : "light → dark" }],
    ["language", { verb: t.switch, readout: locale === "es" ? "es → en" : "en → es" }],
  ]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        animated={false}
        onOpenAutoFocus={(e) => {
          // En táctil no enfocamos el buscador: abriría el teclado y taparía medio menú. Se navega
          // tocando; quien quiera buscar toca el campo. El foco queda en el diálogo (Esc y trap siguen).
          if (window.matchMedia("(pointer: coarse)").matches) {
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }
        }}
        // Mismo filo y sombra que las ventanas (`.window`), con el radio de la ventana.
        className="gap-0 overflow-hidden rounded-xl border-(--window-border) bg-card p-0 shadow-(--shadow-window) sm:max-w-xl 2xl:max-w-2xl"
      >
        <DialogTitle className="sr-only">{t.title}</DialogTitle>
        <DialogDescription className="sr-only">{t.description}</DialogDescription>

        <Command loop filter={filter}>
          <div className="osd flex h-9 shrink-0 items-center justify-between border-b border-border bg-chrome px-4 text-[10px] text-hud">
            <span className="flex items-center gap-2">
              <SignalDot signal="warn" /> MENU
            </span>
            <MatchCount />
          </div>

          <CommandInput
            placeholder={t.placeholder}
            // En móvil el prompt queda solo en la flecha: la carpeta le quitaba ancho al texto de búsqueda.
            lead={<Prompt path={promptPath(pathname)} className="shrink-0 text-[15px] [&>span:first-child]:max-sm:hidden" />}
          />

          <CommandList className={LIST_HEIGHT}>
            <CommandEmpty className={cn(LIST_HEIGHT, "flex flex-col items-center justify-center gap-2 py-0")}>
              <span>[ NO MATCH ]</span>
              <EmptyQuery />
            </CommandEmpty>

            <CommandGroup heading={t.goTo}>
              {SECTIONS.map((s) => (
                <CommandItem
                  key={s.href}
                  value={s.label}
                  keywords={["ir", "go", "ver"]}
                  onSelect={() => run(() => navigate(s.href))}
                  className="before:bg-foreground/60"
                >
                  <Lead>
                    <s.icon />
                  </Lead>
                  {s.label}
                  <CommandShortcut className="pointer-coarse:hidden">
                    <Kbd>{s.key}</Kbd>
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t.archive}>
              {projectsData.map((p) => (
                <CommandItem
                  key={p.title}
                  value={p.title}
                  keywords={[...p.tags]}
                  onSelect={() => run(() => navigate("/work", { state: { open: p.title } }))}
                  className="before:bg-info"
                >
                  {/* La toma misma, como en la vista índice: cada proyecto se reconoce sin leer el título
                      (antes, ocho veces el mismo ícono </>). */}
                  <Lead>
                    <img
                      src={p.imageUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-6 rounded-[3px] object-cover ring-1 ring-border"
                    />
                  </Lead>
                  <span className="truncate">{p.title}</span>
                  <CommandShortcut className="hidden font-mono text-[11px] sm:flex">
                    {isProtected(p) && <KeyRound size={11} aria-hidden="true" />}
                    {p.tags[0]}
                  </CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t.channels}>
              <CommandItem
                value="Email"
                keywords={["copiar", "copy", "correo", "mail"]}
                onSelect={copyEmail}
                className="before:bg-link"
              >
                <Lead>{copied ? <Check className="text-af" /> : <Copy />}</Lead>
                <span aria-live="polite">{copied ? t.copied : t.copy}</span>
              </CommandItem>
              {LINKS.map((c) => (
                <CommandItem
                  key={c.label}
                  value={c.label}
                  keywords={["abrir", "open"]}
                  onSelect={() => run(() => window.open(c.href, "_blank", "noopener,noreferrer"))}
                  className="before:bg-link"
                >
                  <Lead>
                    <c.icon size={16} />
                  </Lead>
                  {c.label}
                  <CommandShortcut className="font-mono text-[11px]">↗</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading={t.system}>
              <CommandItem
                value="theme"
                keywords={["tema", "claro", "oscuro", "light", "dark", isDark ? t.light : t.dark]}
                onSelect={() => run(() => setTheme(isDark ? "light" : "dark"))}
                className="before:bg-warn"
              >
                <Lead>{isDark ? <Sun /> : <Moon />}</Lead>
                {isDark ? t.light : t.dark}
              </CommandItem>
              <CommandItem
                value="language"
                keywords={["idioma", "language", "english", "español"]}
                onSelect={() => run(() => setLocale(locale === "es" ? "en" : "es"))}
                className="before:bg-warn"
              >
                <Lead>
                  <Languages />
                </Lead>
                {t.language}
              </CommandItem>
            </CommandGroup>
          </CommandList>

          <MenuFooter actions={actions} navigate={t.navigate} close={t.close} />
        </Command>
      </DialogContent>
    </Dialog>
  );
};

/** Lo que se buscó, debajo del NO MATCH: así se ve al tiro si fue un error de tipeo. */
const EmptyQuery = () => {
  const search = useCommandState((s) => s.search);
  return <span className="max-w-[32ch] truncate text-hud-faint normal-case">“{search}”</span>;
};

export const CommandMenuProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <CommandMenuContext.Provider value={{ open, setOpen }}>
      {children}
      <CommandMenuDialog open={open} setOpen={setOpen} />
    </CommandMenuContext.Provider>
  );
};
