import { useEffect, useState } from "react";

/**
 * Lo que ya se vio en esta carga de página. Vive en el módulo: sobrevive a los cambios de ruta y se
 * reinicia al recargar. Así cada entrada orquestada (focus pull, career.log, cards) ocurre una vez por
 * sesión y no cada vez que se vuelve a una sección con el dock o con 1–4.
 */
const seen = new Set<string>();

/**
 * `true` solo la primera vez que se monta `key` en la sesión. Lee sin escribir durante el render y marca
 * en un efecto: con StrictMode el render corre dos veces y un inicializador con efectos devolvería `false`.
 */
export function useFirstVisit(key: string) {
  const [first] = useState(() => !seen.has(key));
  useEffect(() => {
    seen.add(key);
  }, [key]);
  return first;
}
