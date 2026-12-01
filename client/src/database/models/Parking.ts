
import { Model } from '@nozbe/watermelondb';
import { field } from '@nozbe/watermelondb/decorators';

export default class Parking extends Model {
  static table = 'parkings';

  @field('osm_id')
  osmId!: string;

  @field('latitude')
  latitude!: number;

  @field('longitude')
  longitude!: number;

  @field('name')
  name!: string;

  @field('type')
  type!: string;
}
