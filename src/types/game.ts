export interface SectorTimes {
  s1: number;
  s2: number;
  s3: number;
}

export interface Lap {
  total: number;
  sectors: SectorTimes;
}
