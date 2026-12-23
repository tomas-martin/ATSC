const FIXED_PLAYOFF_SHORT = {
  22: "3° Puesto",
  21: "Final",
  20: "Semis",
  19: "Cuartos",
  18: "Octavos",
  17: "16vos",
};

const FIXED_PLAYOFF_FULL = {
  22: "3.º y 4.º Puesto",
  21: "Final",
  20: "Semifinales",
  19: "Cuartos de Final",
  18: "Octavos de Final",
  17: "16vos de Final",
};

const PLAYOFF_START_INDEX = {
  32: 17,
  16: 18,
  8: 19,
  4: 20,
  2: 21,
};

export function isPlayoffMatch(fechaNro, cantFecha, fase) {
  const n = Number(fechaNro);
  const cf = Number(cantFecha || 0);
  const f = Number(fase || 0);
  if (n >= 17 && n <= 22 && (cf === 0 || n > cf)) return true;
  if (f > 0 && n > cf && PLAYOFF_START_INDEX[f]) return true;
  return cf > 0 && n > cf;
}

export function formatFechaLabel(fechaNro, cantFecha, fase, short = false) {
  const n = Number(fechaNro);
  if (!n) return "-";
  const cf = Number(cantFecha || 0);
  const f = Number(fase || 0);
  const labelMap = short ? FIXED_PLAYOFF_SHORT : FIXED_PLAYOFF_FULL;

  if (n >= 17 && n <= 22 && (cf === 0 || n > cf)) {
    return labelMap[n];
  }
  if (f > 0 && n > cf && PLAYOFF_START_INDEX[f]) {
    const playoffIdx = PLAYOFF_START_INDEX[f] + (n - cf - 1);
    if (labelMap[playoffIdx]) {
      return labelMap[playoffIdx];
    }
  }
  const padded = String(n).padStart(2, "0");
  return short ? padded : `Fecha ${padded}`;
}
