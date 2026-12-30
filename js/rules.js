// The rules of ResQ, kept apart from the screens so they can be tested on their own.
export const ROLES = {
  iv: { name: 'Individual Volunteer', title: 'Individual Volunteer', prefix: 'IV' },
  ov: { name: 'Organization Volunteer', title: 'Organizational Volunteer', prefix: 'OV' },
  fnb: { name: 'Food and Beverage Business', title: 'Food & Beverage Company', prefix: 'FNB' },
  fb: { name: 'Food Bank', title: 'Food Bank', prefix: 'FB' },
  admin: { name: 'Admin', title: 'Admin', prefix: 'ADM' },
};
export const FOOD_TYPES = ['Fruits and Vegetables', 'Meat and Poultry', 'Dairy Products', 'Baked Goods', 'Canned and Packaged Foods', 'Prepared Meals', 'Snacks and Sweets', 'Grains and Cereals', 'Condiments and Sauces', 'Frozen Foods', 'Soft Drinks', 'Bottled Water', 'Juices and Nectars', 'Coffee and Tea', 'Energy Drinks'];
export const ESTABLISHMENTS = ['Restaurants', 'Cafés', 'Diners', 'Pizzerias', 'Fast Food Restaurants', 'Food Trucks', 'Bistros', 'Buffets', 'Food Courts', 'Fine Dining Establishments', 'Ethnic Restaurants'];
export const HOURS = Array.from({ length: 24 }, (_, i) => String(i + 1));
export const FEE = 15;

const pad = (n, w = 2) => String(n).padStart(w, '0');
export const isoDay = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoDay(new Date(y, m - 1, d + n)); };
export const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && addDays(s, 0) === s;
export const showDay = iso => isDay(iso) ? new Date(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

// (012)3456-7890, the mask of the original program
export const digits = s => String(s || '').replace(/\D/g, '');
export const showPhone = s => { const d = digits(s).slice(0, 11); return d.length < 4 ? d : `(${d.slice(0, 3)})${d.slice(3, 7)}${d.length > 7 ? '-' + d.slice(7) : ''}`; };
export const isPhone = s => /^0\d{8,10}$/.test(digits(s));
export const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
export const sameEmail = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
export const nextId = (list, prefix) => `${prefix}-${pad(Math.max(0, ...list.map(x => +String(x.id).split('-')[1] || 0)) + 1, 3)}`;
export const hourRange = (a, b) => { const f = n => `${(+n % 12) || 12}:00 ${+n % 24 >= 12 ? 'PM' : 'AM'}`; return `${f(a)} until ${f(b)}`; };

// One message per wrong field. An empty object means the form is ready.
export function checkFields(fields, values) {
  const bad = {};
  for (const f of fields) {
    const v = String(values[f.id] ?? '').trim();
    if (!v) bad[f.id] = 'Please fill in this field';
    else if (f.type === 'email' && !isEmail(v)) bad[f.id] = 'Please write a full email address, like name@example.com';
    else if (f.type === 'tel' && !isPhone(v)) bad[f.id] = 'Please write 9 to 11 digits, starting with 0';
    else if (f.type === 'password' && v.length < 6) bad[f.id] = 'Please use at least 6 characters';
    else if (f.type === 'number' && !(Number.isInteger(+v) && +v >= 1 && +v <= (f.max || 9999))) bad[f.id] = `Please write a whole number from 1 to ${f.max || 9999}`;
    else if (f.type === 'date' && !(isDay(v) && v > f.after)) bad[f.id] = 'Please choose a date after today';
    else if (f.options && !f.options.includes(v)) bad[f.id] = 'Please choose from the list';
  }
  return bad;
}

export const joinOf = (s, donationId) => s.joins.find(j => j.donation === donationId);
export const isExpired = (d, today) => d.expires < today;
export const ownDonations = (s, fnb) => s.donations.filter(d => d.fnb === fnb && !joinOf(s, d.id));
export const openDonations = (s, today) => s.donations.filter(d => !joinOf(s, d.id) && !isExpired(d, today)).sort((a, b) => a.expires.localeCompare(b.expires));
export const incoming = (s, bank) => s.donations.filter(d => d.bank === bank && !joinOf(s, d.id));
export function activity(s, role, id) {
  return s.joins.map(j => ({ join: j, donation: s.donations.find(d => d.id === j.donation) }))
    .filter(r => r.donation && (role === 'admin' || (role === 'fnb' ? r.donation.fnb === id : role === 'fb' ? r.donation.bank === id : r.join.volunteer === id)));
}
export function join(s, donationId, volunteer, today) {
  const d = s.donations.find(x => x.id === donationId);
  if (!d) return { error: 'This donation is no longer available.' };
  if (joinOf(s, donationId)) return { error: 'Another volunteer has already joined this donation.' };
  if (isExpired(d, today)) return { error: 'This donation has passed its expiration date.' };
  return { state: { ...s, joins: [{ donation: donationId, volunteer, on: today }, ...s.joins] } };
}
export const removeDonations = (s, ids, fnb) => ({ ...s, donations: s.donations.filter(d => !(ids.includes(d.id) && d.fnb === fnb && !joinOf(s, d.id))) });
export const findBanks = (banks, text) => { const q = text.trim().toLowerCase(); return banks.filter(b => `${b.name} ${b.address}`.toLowerCase().includes(q)); };

export const receipt = ({ company, email, address, method, when }) => {
  const line = '.'.repeat(34);
  return ['YOUR RECEIPT', line, `Name: ${company}`, line, `Email: ${email}`, line, `Address: ${address}`, line, `Date: ${when}`, line, `Payment Method: ${method}`, `Total: RM${FEE}`, line, 'Practice receipt. No money was taken.'].join('\r\n');
};

// Accept only a complete save. Anything damaged gives null, and the sample data is used.
export function readState(text) {
  try {
    const s = JSON.parse(text), str = (o, ...k) => k.every(x => typeof o?.[x] === 'string');
    const ok = ['users', 'donations', 'joins', 'feedback'].every(k => Array.isArray(s[k])) && s.users.length > 0
      && s.users.every(u => str(u, 'id', 'role', 'email', 'salt', 'hash', 'name', 'phone') && ROLES[u.role])
      && s.donations.every(d => str(d, 'id', 'fnb', 'bank', 'type', 'reason', 'allergen', 'handling', 'person', 'phone', 'image') && isDay(d.expires) && d.amount > 0
        && s.users.some(u => u.id === d.fnb) && s.users.some(u => u.id === d.bank))
      && s.joins.every(j => str(j, 'donation', 'volunteer', 'on') && s.users.some(u => u.id === j.volunteer))
      && s.feedback.every(f => str(f, 'role', 'text', 'on'));
    return ok ? s : null;
  } catch { return null; }
}
