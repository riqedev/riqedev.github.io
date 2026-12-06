import { useState, type PointerEvent } from "react";
import { motion } from "motion/react";
import { Copy, Check, ArrowUpRight } from "lucide-react";
import { CHANNELS, EMAIL } from "@/lib/channels";
import { DURATION, EASE_OUT, stagger } from "@/lib/motion";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { Prompt, TerminalCard } from "@/components/shared/TerminalCard";
import { Cursor } from "@/components/shared/hud";
import { useFirstVisit } from "@/hooks/useFirstVisit";
import { useLocalTime } from "@/hooks/useLocalTime";
import { cn } from "@/lib/utils";
import { useCopy, type Localized } from "@/lib/i18n";

const COPY: Localized<{ title: string; copy: string; copied: string; send: string; open: string; localTime: string }> = {
  es: { title: "Contacto", copy: "Copiar correo", copied: "Correo copiado", send: "Enviar correo por", open: "Abrir", localTime: "Hora local en" },
  en: { title: "Contact", copy: "Copy email", copied: "Email copied", send: "Send email via", open: "Open", localTime: "Local time in" },
};

const MORPH = "transition-[opacity,scale,filter] duration-200 ease-out";
const MORPH_OUT = "scale-90 opacity-0 blur-[2px]";

export const Contact = () => {
  const t = useCopy(COPY);
  const [copied, setCopied] = useState(false);
  const first = useFirstVisit("contact");
  // A quién escribe desde otro huso le sirve saber qué hora es acá (Temuco, la misma zona que Santiago).
  const clock = useLocalTime("America/Santiago");
  // Canal bajo el puntero o con foco: el HUD lo sintoniza.
  const [hovered, setHovered] = useState<number | null>(null);
  const tuned = hovered !== null ? CHANNELS[hovered] : null;
  // Solo puntero fino: en táctil el "hover" llega con el tap y quedaría pegado (y el footer no se ve en móvil).
  const readout = (idx: number | null) => (e: PointerEvent) => {
    if (e.pointerType !== "touch") setHovered(idx);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // navigator.clipboard puede no estar disponible (http, sin permiso); silencioso por diseño.
    }
  };

  return (
    <HUDFrame
      header={
        <HUDHeader
          label="TRANSMIT"
          status="OPEN FREQUENCY"
          signal="link"
          right={<span className="text-hud-strong">{CHANNELS.length} CHANNELS</span>}
        />
      }
      footer={
        <HUDFooter
          left="SIGNAL OK"
          right={
            // Como en Work: el HUD dice qué canal se está mirando (puntero o foco). Cambia de golpe, sin animación.
            tuned ? (
              <span className="text-hud-strong">
                CH {tuned.id} <span className="text-hud-faint">/</span> {tuned.label.toUpperCase()}
              </span>
            ) : (
              "[ AWAITING REPLY ]"
            )
          }
        />
      }
    >
      {/* Sin título visible: el h1 existe para el lector de pantalla y para recibir el foco al navegar. */}
      <h1 tabIndex={-1} className="sr-only">
        {t.title}
      </h1>

      {/* MAIN */}
      <div className="relative z-10 flex h-full w-full max-w-3xl flex-col justify-center px-4 pt-24 pb-28 md:px-8 2xl:max-w-4xl">
        {/* La entrada la hace este wrapper (solo la primera visita); la card no suma la suya. */}
        <motion.div
          initial={first ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.modal, ease: EASE_OUT }}
        >
          <TerminalCard
            title="transmission.log"
            glyph={<span className="text-link">⇄</span>}
            enter={false}
          >
            <div className="px-5 pt-5 pb-4 md:px-6 2xl:px-8 2xl:pt-6">
              <Prompt path="~/contact">
                <span className="text-xs md:text-[13px] 2xl:text-sm">
                  <span className="font-bold text-syntax-string">open</span>{" "}
                  <span className="text-syntax-punct">--channels</span>
                </span>
              </Prompt>
            </div>

            <ul className="font-mono text-xs md:text-sm 2xl:text-base">
              {CHANNELS.map((ch, idx) => {
                const Icon = ch.icon;
                const isMail = ch.href.startsWith("mailto:");
                return (
                  <motion.li
                    key={ch.label}
                    initial={first ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 + stagger(idx), duration: DURATION.ui, ease: EASE_OUT }}
                    onPointerEnter={readout(idx)}
                    onPointerLeave={readout(null)}
                    onFocus={() => setHovered(idx)}
                    onBlur={() => setHovered(null)}
                    // Fila como bloque de Warp: al pasar o enfocar, el filo del canal abierto (--link). Toda la fila
                    // abre el canal (el link principal se estira sobre ella): si se ilumina entera, se toca entera.
                    className="group/row relative flex cursor-pointer items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 transition-colors duration-150 hover:bg-foreground/[0.03] focus-within:bg-foreground/[0.03] active:bg-foreground/[0.05] md:px-6 2xl:px-8 2xl:py-4.5"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-0.5 bg-link opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 group-focus-within/row:opacity-100"
                    />
                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                      <span className="shrink-0 text-hud-faint tabular-nums">{ch.id}</span>
                      <Icon size={15} className="shrink-0 text-muted-foreground transition-colors group-hover/row:text-foreground" aria-hidden="true" />
                      <span className="osd text-[11px] text-foreground sm:text-xs 2xl:text-[13px]">{ch.label}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {ch.copy && (
                        // Copy → Copied: los dos estados están apilados y se cruzan (escala + blur de 2 px), así el
                        // botón no cambia de ancho y el cambio se lee como una transformación, no como un reemplazo.
                        <button
                          type="button"
                          onClick={handleCopy}
                          aria-label={t.copy}
                          // Encima del link estirado de la fila: copiar no abre el correo.
                          className="osd pressable relative z-10 flex h-7 items-center gap-1.5 rounded-md border border-border px-2.5 text-[10px] text-muted-foreground outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                        >
                          <span aria-hidden="true" className="grid">
                            <Copy size={11} className={cn(MORPH, "col-start-1 row-start-1", copied && MORPH_OUT)} />
                            <Check size={11} className={cn(MORPH, "col-start-1 row-start-1 text-af", !copied && MORPH_OUT)} />
                          </span>
                          <span aria-hidden="true" className="grid">
                            <span className={cn(MORPH, "col-start-1 row-start-1", copied && MORPH_OUT)}>Copy</span>
                            <span className={cn(MORPH, "col-start-1 row-start-1", !copied && MORPH_OUT)}>Copied</span>
                          </span>
                          <span className="sr-only" aria-live="polite">
                            {copied ? t.copied : ""}
                          </span>
                        </button>
                      )}
                      <a
                        href={ch.href}
                        target={isMail ? undefined : "_blank"}
                        rel={isMail ? undefined : "noreferrer"}
                        aria-label={`${isMail ? t.send : t.open} ${ch.label}`}
                        // Sin .pressable: al escalar, el link se vuelve el contenedor de su ::after, la capa se encoge al botón y
                        // el clic que empezó en la fila terminaba fuera. La presión la muestra la fila (active:bg).
                        className="osd flex h-7 items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2.5 text-[10px] text-foreground/85 outline-none transition-colors group-hover/row:border-foreground/30 group-hover/row:text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        <span>{isMail ? "Send" : "Open"}</span>
                        <ArrowUpRight size={11} />
                      </a>
                    </div>
                  </motion.li>
                );
              })}
            </ul>

            {/* El prompt queda a la espera, fijo al pie como el input de Warp; a la derecha, la hora de acá
                (el RPROMPT de zsh). */}
            <div className="flex h-11 items-center justify-between gap-4 border-t border-border bg-chrome px-5 md:px-6 2xl:h-12 2xl:px-8">
              <Prompt path="~/contact">
                <Cursor className="text-xs text-af" />
              </Prompt>
              <time dateTime={clock.iso} className="font-mono text-[10.5px] text-hud-faint tabular-nums">
                <span className="sr-only">{t.localTime} </span>
                Temuco {clock.time} <span className="max-sm:hidden">({clock.offset})</span>
              </time>
            </div>
          </TerminalCard>
        </motion.div>
      </div>
    </HUDFrame>
  );
};
