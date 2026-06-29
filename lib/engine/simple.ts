export interface SimpleOutput {
  effortHours: number;
  effortPersonMonths: number;
}

export function simpleEffort(afp: number, hoursPerFp: number, hoursPerPM: number): SimpleOutput {
  const hours = Math.max(0, afp) * Math.max(0, hoursPerFp);
  const pm = hoursPerPM > 0 ? hours / hoursPerPM : 0;
  return { effortHours: hours, effortPersonMonths: pm };
}
