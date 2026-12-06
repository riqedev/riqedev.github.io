import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { HUDFrame } from "@/components/shared/HUDFrame";
import { HUDHeader, HUDFooter } from "@/components/shared/HUDBar";
import { FocusFrame, FocusIndicator, FocusPull, Kbd } from "@/components/shared/hud";
import { Wordmark } from "@/components/shared/Wordmark";
import { BRAND_LIGHT } from "@/lib/brand-light";
import { useCommandMenu } from "@/lib/command-menu";
import { useFirstVisit } from "@/hooks/useFirstVisit";

/** Cuánto queda el cuadro de Touch Focus después de confirmar, antes de irse. */
const FRAME_HOLD = 500;

/**
 * HUD con referencia al visor de la Sony α6400: REC arriba a la izquierda, RAW y modo de AF arriba
 * a la derecha, lectura de exposición abajo con el indicador de foco. Es una referencia, no una
 * copia: batería, resolución y demás indicadores se omiten a propósito para no cargar la vista.
 */
export const Home = () => {
  // La primera visita de la sesión enfoca el nombre; al volver, ya está enfocado y con la luz encendida.
  const first = useFirstVisit("home");
  const [focused, setFocused] = useState(!first);
  // La cámara empieza a grabar cuando confirma el foco (STBY → REC), junto con la luz y el (●): un solo momento.
  const [recording, setRecording] = useState(!first);
  // Touch Focus: dónde tocó la persona, para dibujar el cuadro de foco ahí.
  const [frame, setFrame] = useState<{ x: number; y: number; id: number } | null>(null);
  const [refocus, setRefocus] = useState(0);
  const hideFrame = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reduce = useReducedMotion();
  const { setOpen } = useCommandMenu();

  useEffect(() => () => clearTimeout(hideFrame.current), []);

  const onFocused = () => {
    setFocused(true);
    setRecording(true);
    clearTimeout(hideFrame.current);
    hideFrame.current = setTimeout(() => setFrame(null), FRAME_HOLD);
  };

  // Tocar la escena es tocar la pantalla de la cámara: el AF vuelve a buscar en ese punto. Solo después del primer
  // enfoque (no interrumpe el momento) y nunca sobre un control (el botón MENU vive en el HUD).
  const touchFocus = (e: PointerEvent<HTMLDivElement>) => {
    if (!recording || e.button !== 0 || (e.target as HTMLElement).closest("a, button")) return;
    clearTimeout(hideFrame.current);
    setFrame((f) => ({ x: e.clientX, y: e.clientY, id: (f?.id ?? 0) + 1 }));
    setFocused(false);
    setRefocus((n) => n + 1);
  };

  return (
    <HUDFrame
      header={
        <HUDHeader
          label="RIQEDEV"
          status={recording ? "REC" : "STBY"}
          signal="rec"
          live={recording}
          standby={!recording}
          center={<span>CHILE // 38.7397° S, 72.5901° W</span>}
          right={
            <>
              <div className="flex items-center gap-3">
                <span className="rounded-xs border border-current/40 px-1.5 py-px text-[9px] text-hud-strong">RAW</span>
              </div>
              <span>AF-C  WIDE</span>
            </>
          }
        />
      }
      footer={
        <HUDFooter
          left={
            <span className="flex items-center gap-4 text-hud-strong">
              <FocusIndicator locked={focused} />
              <span>1/2000</span>
              <span>F2.8</span>
              <span className="text-hud">±0.0</span>
              <span>ISO AUTO</span>
            </span>
          }
          right={
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="osd pointer-events-auto flex items-center gap-2 rounded-xs px-1 py-0.5 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60"
            >
              MENU <Kbd className="pointer-coarse:hidden">⌘K</Kbd>
            </button>
          }
        />
      }
    >
      {/* La escena entera es la pantalla de la cámara: el cursor en cruz invita a tocar para enfocar. */}
      <div
        onPointerDown={touchFocus}
        className="absolute inset-0 flex cursor-crosshair flex-col items-center justify-center px-6 text-center select-none"
      >
        {/* El nombre y el rol están en el mismo plano: desenfocan y enfocan juntos. El HUD queda nítido encima,
            como el OSD. El rol entra con el enfoque, no después: con retraso, Chrome no lo contaba como pintado
            hasta que terminaba el fade y el LCP en móvil subía ~0.9s. */}
        <FocusPull skip={!first} refocus={refocus} onFocused={onFocused}>
          <h1
            tabIndex={-1}
            className="display outline-none text-[14vw] text-foreground sm:text-[12.5vw] md:text-[11.5vw] lg:text-[9.5vw] xl:text-[8.25vw] 2xl:text-[7.5vw]"
          >
            {/* La luz se enciende cuando el nombre termina de enfocar, junto con el (●) y el REC: un solo momento.
                Un reenfoque (Touch Focus) no la vuelve a encender: un encendido por página. */}
            <Wordmark light={recording || reduce ? BRAND_LIGHT : "off"} />
          </h1>

          <p className="osd mt-9 flex flex-col items-center gap-2 text-xs tracking-[0.28em] text-muted-foreground sm:text-sm md:mt-12 md:flex-row md:gap-5 md:text-base lg:text-lg">
            <span>Software Engineer</span>
            <span aria-hidden="true" className="hidden text-hud-faint md:inline">
              //
            </span>
            <span>Full-Stack Developer</span>
          </p>
        </FocusPull>
      </div>

      <AnimatePresence>
        {frame && <FocusFrame key={frame.id} x={frame.x} y={frame.y} locked={focused} />}
      </AnimatePresence>
    </HUDFrame>
  );
};
