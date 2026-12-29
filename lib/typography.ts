/** Nezlomitelná mezera po jednopísmenných předložkách a spojkách, ať nezůstanou viset na konci řádku. */
export function nbsp(text: string) {
  return text.replace(/(?<=^|[\s(„])([aiouvszk])\s+/giu, "$1\u00a0");
}
