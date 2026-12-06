import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { WindowBar } from "@/components/shared/TerminalCard";
import { useCopy, type Localized } from "@/lib/i18n";

interface BioPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
  >
    {children}
  </a>
);

const FLICKR_URL = "https://www.flickr.com/photos/breathnshoot/";
const BLOG_URL = "https://riqedev-blog.vercel.app/";

/**
 * Prosa sin negritas: había 18 en la versión en español (cargo, tecnologías, habilidades, hobbies) y, con todo
 * destacado, nada destacaba; se leía como un CV con palabras clave. Sin la cita entre comillas: era una cita de
 * él mismo, y en cursiva sintetizada (la Inter itálica no se carga).
 */
const COPY: Localized<{
  hello: string;
  close: string;
  backgroundHeading: string;
  background: ReactNode;
  roleHeading: string;
  role: ReactNode;
  outsideHeading: string;
  outside: ReactNode;
}> = {
  es: {
    hello: "Hola, soy Enrique",
    close: "Cerrar README",
    backgroundHeading: "Trayectoria",
    background: (
      <>
        <p>
          Ingeniero Civil Informático con mención en desarrollo de software, con +3 años de experiencia en el diseño e
          implementación de soluciones tecnológicas, especializado en proyectos de IoT y automatización industrial. He
          liderado iniciativas para la integración de dispositivos conectados, el análisis de datos en tiempo real y el
          desarrollo de sistemas escalables, contribuyendo a la optimización de procesos industriales y la mejora de la
          eficiencia operativa.
        </p>
        <p>
          Actualmente me desempeño como ingeniero de software, uniendo el desarrollo digital con la operación
          industrial. Desarrollo el stack completo: desde interfaces web en React y aplicaciones móviles con React
          Native, hasta la lógica de backend en Python, Node.js y PHP. Paso gran parte del tiempo diseñando dashboards
          en tiempo real, APIs RESTful y sistemas que automatizan procesos industriales complejos.
        </p>
      </>
    ),
    roleHeading: "Rol",
    role: (
      <p>
        Además del desarrollo técnico, me involucro en la planificación, la comunicación con equipos y clientes y la
        gestión de recursos. Con los años he ido tomando más liderazgo: coordinar, destrabar y mantener el foco en la
        calidad de lo que se entrega.
      </p>
    ),
    outsideHeading: "Fuera del código",
    outside: (
      <>
        <p>
          La fotografía es una de mis pasiones: me gusta capturar momentos auténticos a través del lente. Comparto el
          día a día con dos gatas y salgo en bicicleta para desconectar.
        </p>
        <p>
          Últimamente me metí de lleno en los teclados mecánicos custom, que juntan precisión, diseño y el gusto de
          armar algo desde cero. También escribo en mi blog sobre tecnología, desarrollo y lo que me tenga curioso esa
          semana.
        </p>
        <p>
          Mis fotos están en <ExternalLink href={FLICKR_URL}>Flickr</ExternalLink> y los artículos en el{" "}
          <ExternalLink href={BLOG_URL}>blog</ExternalLink>.
        </p>
      </>
    ),
  },
  en: {
    hello: "Hi, I'm Enrique",
    close: "Close README",
    backgroundHeading: "Background",
    background: (
      <>
        <p>
          Software Engineer with 3+ years designing and building technology solutions, specialized in IoT and
          industrial automation. I've led initiatives to integrate connected devices, analyze real-time data and build
          scalable systems that optimize industrial processes and improve operational efficiency.
        </p>
        <p>
          In my current role I bridge digital development and industrial operations. I build the full stack: from web
          interfaces in React and mobile apps with React Native to backend logic in Python, Node.js and PHP. I spend
          much of my time designing real-time dashboards, RESTful APIs and systems that automate complex industrial
          processes.
        </p>
      </>
    ),
    roleHeading: "Role",
    role: (
      <p>
        Beyond the technical work, I get involved in planning, communication with teams and clients and resource
        management. Over the years I've taken on more leadership: coordinating, unblocking and keeping the focus on the
        quality of what we ship.
      </p>
    ),
    outsideHeading: "Outside of code",
    outside: (
      <>
        <p>
          Photography is one of my passions: I like capturing authentic moments through the lens. I share my days with
          two cats and ride my bike to switch off.
        </p>
        <p>
          Lately I've gone all in on custom mechanical keyboards, which mix precision, design and the joy of building
          something from scratch. I also write on my blog (in Spanish) about technology, development and whatever has me
          curious that week.
        </p>
        <p>
          My photos are on <ExternalLink href={FLICKR_URL}>Flickr</ExternalLink> and my articles on the{" "}
          <ExternalLink href={BLOG_URL}>blog</ExternalLink>.
        </p>
      </>
    ),
  },
};

/**
 * "README completo": el mismo README.md del card de Profile, abierto entero. Empieza igual que el card (foto, saludo
 * y rol), para que se lea como la continuación de lo que se estaba leyendo y no como otro documento; antes tenía
 * otro título ("Ingeniero & creativo") y una línea que explicaba lo obvio. Radix Dialog aporta focus trap y Escape.
 */
export const BioPopup = ({ open, onOpenChange }: BioPopupProps) => {
  const t = useCopy(COPY);
  const sections = [
    [t.backgroundHeading, t.background],
    [t.roleHeading, t.role],
    [t.outsideHeading, t.outside],
  ] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="group/card flex max-h-[85dvh] flex-col gap-0 overflow-hidden rounded-xl border-(--window-border) bg-card p-0 shadow-(--shadow-window) sm:max-w-2xl 2xl:max-w-3xl"
      >
        <WindowBar
          title="README.md"
          glyph={<span className="text-info">#</span>}
          meta={
            <DialogPrimitive.Close
              aria-label={t.close}
              className="pressable -mr-1 grid size-7 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              <X size={15} aria-hidden="true" />
            </DialogPrimitive.Close>
          }
          className="[&>div:last-child]:mb-1.5"
        />

        <ScrollArea hint className="min-h-0 flex-1">
          <div className="space-y-9 p-6 leading-relaxed text-muted-foreground md:p-8 2xl:p-10 2xl:text-lg">
            <header className="flex items-center gap-4">
              <img
                src="/profile/portrait.webp"
                alt=""
                width={64}
                height={64}
                className="size-14 shrink-0 rounded-full ring-1 ring-border ring-offset-2 ring-offset-card md:size-16"
              />
              <div className="grid gap-1.5">
                <DialogTitle className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                  {t.hello}
                </DialogTitle>
                <DialogDescription className="font-mono text-[11px] text-hud 2xl:text-xs">
                  Software Engineer @ CTR // Chile
                </DialogDescription>
              </div>
            </header>

            {sections.map(([heading, body]) => (
              <section key={heading} className="max-w-prose space-y-4">
                <h3 className="osd text-[10px] text-hud 2xl:text-[11px]">{heading}</h3>
                {body}
              </section>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
