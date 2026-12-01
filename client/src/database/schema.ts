
import {
  appSchema,
  tableSchema,
} from '@nozbe/watermelondb';

export const parkingSchema = appSchema({
  version: 1,

  tables: [
    tableSchema({
      name: 'parkings',

      columns: [
        {
          name: 'osm_id',
          type: 'string',
          isIndexed: true,
        },
        {
          name: 'latitude',
          type: 'number',
        },
        {
          name: 'longitude',
          type: 'number',
        },
        {
          name: 'name',
          type: 'string',
        },
        {
          name: 'type',
          type: 'string',
        },
      ],
    }),
  ],
});
