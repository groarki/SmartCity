
import { database } from '../database';
import Parking from '../models/Parking';
import { loadParkingSeed } from './loadParkingSeed';

export async function seedParkings() {
  const result = loadParkingSeed();
  const collection = database.get<Parking>('parkings');

  return database.write(async () => {
    const existing = await collection.query().fetch();

    const existingIds = new Set(
      existing.map((parking) => parking.osmId)
    );

    const newParkings = result.parkings.filter(
      (parking) => !existingIds.has(parking.osm_id)
    );

    const records = newParkings.map((item) =>
      collection.prepareCreate((parking) => {
        parking.osmId = item.osm_id;
        parking.latitude = item.latitude;
        parking.longitude = item.longitude;
        parking.name = item.name;
        parking.type = item.type;
      })
    );

    if (records.length > 0) {
      await database.batch(...records);
    }

    return {
      inserted: records.length,
      skipped: result.parkings.length - records.length,
      invalid: result.invalidCount,
      duplicatesInSource: result.duplicateCount,
    };
  });
}
