export const phaseLabel = (phase: number) => {
  if (phase < 0.125) return "New Moon";
  if (phase < 0.25) return "Waxing Crescent";
  if (phase < 0.375) return "First Quarter";
  if (phase < 0.5) return "Waxing Gibbous";
  if (phase < 0.625) return "Full Moon";
  if (phase < 0.75) return "Waning Gibbous";
  if (phase < 0.875) return "Last Quarter";
  if (phase === 1) return "New Moon";
  return "Waning Crescent";
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};