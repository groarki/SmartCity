
import { Q } from '@nozbe/watermelondb';

import { database } from './database';
import Parking from './models/Parking';
import { calculateDistanceKm } from './parkingDistance';

export interface NearbyParking {
  parking: Parking;
  distanceKm: number;
}

export async function getNearbyParkings(
  latitude: number,
  longitude: number,
  radiusKm: number = 5
): Promise<NearbyParking[]> {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    !Number.isFinite(radiusKm) ||
    radiusKm <= 0
  ) {
    throw new Error('Invalid search coordinates or radius');
  }

  const latitudeDelta = radiusKm / 111.32;

  const longitudeDelta =
    radiusKm /
    (111.32 *
      Math.max(
        Math.abs(Math.cos((latitude * Math.PI) / 180)),
        0.000001
      ));

  const collection = database.get<Parking>('parkings');

  const results = await collection
    .query(
      Q.where(
        'latitude',
        Q.between(
          Math.max(-90, latitude - latitudeDelta),
          Math.min(90, latitude + latitudeDelta)
        )
      )
    )
    .fetch();

  return results
    .filter(
      (parking) =>
        Math.abs(parking.longitude - longitude) <=
        longitudeDelta
    )
    .map((parking) => ({
      parking,
      distanceKm: calculateDistanceKm(
        latitude,
        longitude,
        parking.latitude,
        parking.longitude
      ),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
