// Living room + kitchen with an armchair on the stage (x = -1.2 m) for "sit down" shots.
import living from './living.js';
import { armchair } from '../props/home.js';
export default { ...living, title: 'Living room + kitchen, armchair on the stage at x = -1.2 m (seat 0.48 m)', lights: ['day', 'night'],
  build(K) { living.build(K); armchair(K.mid, K.fg, -1.2, 0.0, { color: '#3f6f9a' }); } };
