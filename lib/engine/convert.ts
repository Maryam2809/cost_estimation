export function afpToKloc(afp: number, locPerFp: number): number {
  return (afp * locPerFp) / 1000;
}
