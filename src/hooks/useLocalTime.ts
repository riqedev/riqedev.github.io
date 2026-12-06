import { useEffect, useState } from "react";

const read = (timeZone: string) => {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  // "GMT-3" → "UTC−3" (con signo menos tipográfico). Chile cambia de horario: el desfase se lee, no se fija.
  const offset =
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")
      ?.value.replace("GMT", "UTC")
      .replace("-", "−") ?? "";
  return { time, offset: offset === "UTC" ? "UTC±0" : offset, iso: now.toISOString() };
};

/** Hora local de una zona horaria, al minuto. Se actualiza en el cambio de minuto, no con un intervalo fijo. */
export function useLocalTime(timeZone: string) {
  const [state, setState] = useState(() => read(timeZone));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setState(read(timeZone));
      timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    timer = setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    return () => clearTimeout(timer);
  }, [timeZone]);

  return state;
}
