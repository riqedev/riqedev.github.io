import { useState } from "react";
import { motion } from "motion/react";
import { Copy, Check, ArrowUpRight, Radio } from "lucide-react";
import { CHANNELS, EMAIL } from "@/lib/channels";
import { DURATION, EASE_OUT, stagger } from "@/lib/motion";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { TerminalCard } from "@/components/shared/TerminalCard";
import { Cursor } from "@/components/shared/hud";
import { useFirstVisit } from "@/hooks/useFirstVisit";
import { cn } from "@/lib/utils";
import { useCopy, type Localized } from "@/lib/i18n";

const COPY: Localized<{ title: string; copy: string; copied: string; send: string; open: string }> = {
  es: { title: "Contacto", copy: "Copiar correo", copied: "Correo copiado", send: "Enviar correo por", open: "Abrir" },
  en: { title: "Contact", copy: "Copy email", copied: "Email copied", send: "Send email via", open: "Open" },
};

const MORPH = "transition-[opacity,scale,filter] duration-200 ease-out";
const MORPH_OUT = "scale-90 opacity-0 blur-[2px]";

export const Contact = () => {
  const t = useCopy(COPY);
  const [copied, setCopied] = useState(false);
  const first = useFirstVisit("contact");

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
      footer={<HUDFooter left="SIGNAL OK" right="[ AWAITING REPLY ]" />}
    >
      {/* Sin título visible: el h1 existe para el lector de pantalla y para recibir el foco al navegar. */}
      <h1 tabIndex={-1} className="sr-only">
        {t.title}
      </h1>

      {/* MAIN */}
      <div className="relative z-10 w-full max-w-3xl h-full pt-24 pb-28 px-4 md:px-8 flex flex-col justify-center">
        {/* La entrada la hace este wrapper (solo la primera visita); la card no suma la suya. */}
        <motion.div
          initial={first ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.modal, ease: EASE_OUT }}
        >
          <TerminalCard title="transmission.log" icon={Radio} enter={false}>
            <div className="p-5 md:p-7 font-mono text-xs md:text-sm space-y-1">
              <div className="text-muted-foreground mb-4">&gt; opening channels...</div>

              {CHANNELS.map((ch, idx) => {
                const Icon = ch.icon;
                const isMail = ch.href.startsWith("mailto:");
                return (
                  <motion.div
                    key={ch.label}
                    initial={first ? { opacity: 0, y: 4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + stagger(idx), duration: DURATION.ui, ease: EASE_OUT }}
                    className="flex items-center justify-between gap-3 py-3 border-b border-border/40 last:border-b-0"
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                      <span className="text-hud-faint shrink-0 tabular-nums">[{ch.id}]</span>
                      <Icon size={14} className="text-muted-foreground shrink-0" aria-hidden="true" />
                      <span className="osd text-foreground text-[11px] sm:text-xs">
                        {ch.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {ch.copy && (
                        // Copy → Copied: los dos estados están apilados y se cruzan (escala + blur de 2 px), así el
                        // botón no cambia de ancho y el cambio se lee como una transformación, no como un reemplazo.
                        <button
                          type="button"
                          onClick={handleCopy}
                          aria-label={t.copy}
                          className="osd pressable flex h-7 items-center gap-1.5 rounded-xs border border-border px-2.5 text-[10px] text-muted-foreground outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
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
                        className="osd pressable flex h-7 items-center gap-1.5 rounded-xs border border-border px-2.5 text-[10px] text-muted-foreground outline-none hover:border-foreground/30 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
                      >
                        <span>{isMail ? "Send" : "Open"}</span>
                        <ArrowUpRight size={11} />
                      </a>
                    </div>
                  </motion.div>
                );
              })}

              <div className="text-af mt-5">
                &gt; <Cursor />
              </div>
            </div>
          </TerminalCard>
        </motion.div>
      </div>
    </HUDFrame>
  );
};
