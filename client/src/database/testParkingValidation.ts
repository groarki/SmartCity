
import { isParkingData } from './validateParkingData';

const validParking = {
  osm_id: 'way/123456',
  latitude: 52.2297,
  longitude: 21.0122,
  name: 'Test Parking Warsaw',
  type: 'underground',
};

const invalidParking = {
  osm_id: 'way/123456',
  latitude: 'wrong latitude',
  longitude: 21.0122,
  name: 'Invalid Parking',
  type: 'underground',
};

export function testParkingValidation() {
  console.log('Testing parking validation...');

  console.log(
    'Valid parking:',
    isParkingData(validParking)
  );

  console.log(
    'Invalid parking:',
    isParkingData(invalidParking)
  );
}
