import type { Project } from "@/types/generalTypes";

/**
 * Numeración de archivos como la de la cámara (carpeta 100, archivo de 4 dígitos): `100-0003`.
 * La usan el PLAYBACK (`ProjectModal`) y el readout del HUD en Work, para que digan lo mismo.
 */
export const pad4 = (n: number) => String(n).padStart(4, "0");

/** Número de archivo de la toma en la posición `index` (0-based) del rollo visible. */
export const fileNumber = (index: number) => `100-${pad4(index + 1)}`;

/**
 * Toma protegida (la llave de la α6400 en reproducción): el proyecto no tiene demo ni repositorio público.
 * Se marca en la card y en el PLAYBACK para que se sepa antes de abrirlo.
 */
export const isProtected = (project: Project) =>
  !project.projectLink && !("repoLink" in project && project.repoLink);
