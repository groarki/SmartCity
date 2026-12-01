
import sampleParkings from './parkings.sample.json';

import { prepareParkingSeed } from './prepareParkingSeed';

export function loadParkingSeed() {
  return prepareParkingSeed(sampleParkings);
}
