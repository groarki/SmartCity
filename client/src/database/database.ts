
import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { parkingSchema } from './schema';
import Parking from './models/Parking';

const adapter = new SQLiteAdapter({
  schema: parkingSchema,
  dbName: 'smartcity_parking',

  onSetUpError: (error) => {
    console.error(
      'WatermelonDB setup error:',
      error
    );
  },
});

export const database = new Database({
  adapter,
  modelClasses: [Parking],
});
