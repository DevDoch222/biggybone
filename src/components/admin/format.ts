const TZ = "Africa/Lagos";

/** Today's date in Lagos as yyyy-mm-dd. */
export const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());

export const addDaysISO = (iso: string, n: number) => {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const shortDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const longDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const dateTime = (ts: string) =>
  new Date(ts).toLocaleString("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", hour12: false }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

/** Escapes % and , so user text is safe inside a PostgREST .or() ilike filter. */
export const ilikeSafe = (q: string) => q.replace(/[%,()*\\]/g, " ").trim().slice(0, 60);
