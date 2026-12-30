// Sample people, places and donations. All of them are invented.
import { addDays, isoDay, readState } from './rules.js';
const KEY = 'resq-v1';
export const SAMPLE_PASSWORD = 'sample123';
export const today = () => isoDay(new Date());

export async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 60000 }, key, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const newSalt = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');

const SALT = 'resq-sample', HASH = 'b5e927bab88c16b26418a98ec8269cea966fab2348f01fedd695fdcc5e2d530d';
const user = (id, role, email, name, phone, more) => ({ id, role, email, salt: SALT, hash: HASH, name, phone, ...more });
export function sample(day = today()) {
  const d = (id, fnb, bank, type, amount, days, reason, allergen, handling, person, phone, image) => ({ id, fnb, bank, type, amount, expires: addDays(day, days), reason, allergen, handling, person, phone, image: `img/food-${image}.svg` });
  return {
    users: [
      user('IV-001', 'iv', 'volunteer@example.com', 'Aina Sample', '0120000001', { gender: 'Female', skill: 'Driving, food packing' }),
      user('IV-002', 'iv', 'ravi@example.com', 'Ravi Sample', '0120000002', { gender: 'Male', skill: 'First aid' }),
      user('OV-001', 'ov', 'organization@example.com', 'Helping Hands Club', '0120000011', { address: '1 Sample Street, Example Town', volunteers: '25', owner: 'Mei Sample' }),
      user('FNB-001', 'fnb', 'business@example.com', 'Corner Bakery', '0120000021', { address: '12 Sample Road, Example Town', kind: 'Cafés', hours: '8:00 AM until 9:00 PM' }),
      user('FNB-002', 'fnb', 'kitchen@example.com', 'Green Bowl Kitchen', '0120000022', { address: '7 Test Avenue, Example Town', kind: 'Restaurants', hours: '10:00 AM until 10:00 PM' }),
      user('FB-001', 'fb', 'foodbank@example.com', 'Sunrise Food Bank', '0120000031', { address: '3 Demo Lane, Example Town', hours: '9:00 AM until 6:00 PM' }),
      user('FB-002', 'fb', 'share@example.com', 'Share & Care Food Bank', '0120000032', { address: '45 Sample Square, Example City', hours: '8:00 AM until 5:00 PM' }),
      user('FB-003', 'fb', 'full@example.com', 'Full Plate Food Bank', '0120000033', { address: '20 Test Park, Example City', hours: '10:00 AM until 7:00 PM' }),
      user('ADM-001', 'admin', 'admin@example.com', 'Admin', '0120000099', {}),
    ],
    donations: [
      d('D-001', 'FNB-001', 'FB-001', 'Baked Goods', 40, 1, 'Baked more bread than we sold', 'Gluten, eggs', 'Keep dry', 'Lina Sample', '0120000041', 'bread'),
      d('D-002', 'FNB-001', 'FB-002', 'Dairy Products', 18, 3, 'Too much stock this week', 'Milk', 'Keep cold, below 5°C', 'Lina Sample', '0120000041', 'milk'),
      d('D-003', 'FNB-002', 'FB-001', 'Prepared Meals', 30, 1, 'A catering order was cancelled', 'Nuts, soy', 'Keep hot or eat within 4 hours', 'Hafiz Sample', '0120000042', 'meal'),
      d('D-004', 'FNB-002', 'FB-003', 'Fruits and Vegetables', 55, 4, 'Odd shapes that do not sell', 'None', 'Keep cool and shaded', 'Hafiz Sample', '0120000042', 'fruit'),
      d('D-005', 'FNB-001', 'FB-001', 'Juices and Nectars', 24, 12, 'Changing to a new supplier', 'None', 'Do not shake', 'Lina Sample', '0120000041', 'drinks'),
      d('D-006', 'FNB-002', 'FB-002', 'Canned and Packaged Foods', 60, 90, 'Boxes were dented', 'Check each label', 'None', 'Hafiz Sample', '0120000042', 'cans'),
    ],
    joins: [{ donation: 'D-005', volunteer: 'OV-001', on: day }, { donation: 'D-006', volunteer: 'IV-002', on: day }],
    feedback: [
      { role: 'iv', text: 'Joining a donation took me less than a minute.', on: day }, { role: 'ov', text: 'Please add a way to see donations near us.', on: day },
      { role: 'fnb', text: 'The three steps are easy to follow.', on: day }, { role: 'fb', text: 'The food pictures help us to prepare storage space.', on: day },
    ],
  };
}
export function load() { let t = null; try { t = localStorage.getItem(KEY); } catch { /* storage is blocked */ } return (t && readState(t)) || sample(); }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export function clear() { try { localStorage.removeItem(KEY); } catch { /* storage is blocked */ } return sample(); }
const me = { get() { try { return sessionStorage.getItem(KEY); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(KEY, v) : sessionStorage.removeItem(KEY); } catch { /* storage is blocked */ } } };
export { me };

// Make a chosen picture small enough to keep in the browser.
export async function readPicture(file) {
  if (!/^image\/(png|jpeg)$/.test(file.type)) throw new Error('Please choose a .png or .jpeg picture.');
  if (file.size > 15e6) throw new Error('Please choose a picture smaller than 15 MB.');
  let bmp; try { bmp = await createImageBitmap(file); } catch { throw new Error('This picture could not be opened. Please try another one.'); }
  const k = Math.min(1, 640 / Math.max(bmp.width, bmp.height)), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(bmp.width * k)), height: Math.max(1, Math.round(bmp.height * k)) }), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8);
}
