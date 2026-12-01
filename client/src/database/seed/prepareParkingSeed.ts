
import type { ParkingData } from '../ParkingData';
import { isParkingData } from '../validateParkingData';

export interface ParkingSeedResult {
  parkings: ParkingData[];
  invalidCount: number;
  duplicateCount: number;
}

export function prepareParkingSeed(
  data: unknown
): ParkingSeedResult {
  if (!Array.isArray(data)) {
    throw new Error('Parking data must be an array');
  }

  const parkings: ParkingData[] = [];
  const seenIds = new Set<string>();

  let invalidCount = 0;
  let duplicateCount = 0;

  for (const item of data) {
    if (!isParkingData(item)) {
      invalidCount++;
      continue;
    }

    if (seenIds.has(item.osm_id)) {
      duplicateCount++;
      continue;
    }

    seenIds.add(item.osm_id);
    parkings.push(item);
  }

  return {
    parkings,
    invalidCount,
    duplicateCount,
  };
}
