/** Identifiant unique court (date + aléa). */
export const createId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Date du jour au format « 19/12 ». */
export const todayLabel = (): string => new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
