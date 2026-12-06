import { ViewfinderCorners } from "@/components/shared/hud";

/**
 * El visor: la escena (luz principal, viñeta y grano del sensor), el grid técnico y el borde con las 4
 * esquinas. Se monta una sola vez en App y no se desmonta al cambiar de ruta: la grabación es continua, el
 * visor no parpadea entre escenas. Va detrás del contenido (`main` es z-10).
 */
export const Viewfinder = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-dvh overflow-hidden select-none">
    <div className="scene-light absolute inset-0" />
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] bg-size-[24px_24px]" />
    <div className="scene-grain absolute inset-0" />
    <div className="absolute inset-2 border-[0.5px] border-border/40 sm:inset-3 md:inset-4">
      <ViewfinderCorners />
    </div>
  </div>
);
