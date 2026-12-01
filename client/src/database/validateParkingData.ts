
import type { ParkingData } from './ParkingData';

export function isParkingData(
  value: unknown
): value is ParkingData {
  if (
    typeof value !== 'object' ||
    value === null
  ) {
    return false;
  }

  const parking = value as Record<string, unknown>;

  return (
    typeof parking.osm_id === 'string' &&
    parking.osm_id.trim().length > 0 &&

    typeof parking.latitude === 'number' &&
    Number.isFinite(parking.latitude) &&
    parking.latitude >= -90 &&
    parking.latitude <= 90 &&

    typeof parking.longitude === 'number' &&
    Number.isFinite(parking.longitude) &&
    parking.longitude >= -180 &&
    parking.longitude <= 180 &&

    typeof parking.name === 'string' &&
    typeof parking.type === 'string'
  );
}
