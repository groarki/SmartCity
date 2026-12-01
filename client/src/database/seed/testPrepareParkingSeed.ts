
import { prepareParkingSeed } from './prepareParkingSeed';
import sampleParkings from './parkings.sample.json';

export function testPrepareParkingSeed() {
  console.log('Testing parking seed preparation...');

  const testData = [
    ...sampleParkings,

    // Duplicate parking
    {
      osm_id: 'way/test-001',
      latitude: 52.2297,
      longitude: 21.0122,
      name: 'Duplicate Parking',
      type: 'surface',
    },

    // Invalid parking
    {
      osm_id: 'way/invalid',
      latitude: 'wrong latitude',
      longitude: 21.0122,
      name: 'Invalid Parking',
      type: 'surface',
    },
  ];

  const result = prepareParkingSeed(testData);

  console.log('Valid parkings:', result.parkings.length);
  console.log('Invalid parkings:', result.invalidCount);
  console.log('Duplicate parkings:', result.duplicateCount);
}
