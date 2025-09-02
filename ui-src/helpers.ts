export const phaseLabel = (phase: number) => {
  if (phase < 0.03 || phase > 0.97) return "New Moon";
  if (phase < 0.22) return "Waxing Crescent";
  if (phase < 0.28) return "First Quarter";
  if (phase < 0.47) return "Waxing Gibbous";
  if (phase < 0.53) return "Full Moon";
  if (phase < 0.72) return "Waning Gibbous";
  if (phase < 0.78) return "Last Quarter";
  return "Waning Crescent";
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getPhaseByDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const synodicMonth = 29.530588853;

  // Convert date to Julian Day
  const jd = (date.getTime() / 86400000) + 2440587.5;

  // Days since known new moon (2000 Jan 6 18:14 UTC = JD 2451550.1)
  const daysSinceNew = jd - 2451550.1;

  // Phase fraction in range [0, 1)
  const phase = (daysSinceNew % synodicMonth) / synodicMonth;
  const normalized = phase < 0 ? phase + 1 : phase;

  return normalized;
};