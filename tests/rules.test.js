import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/rules.js';
import { sample, hash, SAMPLE_PASSWORD } from '../js/data.js';
const DAY = '2026-03-10', s = () => sample(DAY);

test('dates: adding days crosses months, years and leap days', () => { assert.equal(R.addDays('2026-12-31', 1), '2027-01-01'); assert.equal(R.addDays('2028-02-28', 1), '2028-02-29'); assert.equal(R.addDays('2026-03-01', -1), '2026-02-28'); });
test('dates: impossible days are refused', () => { for (const d of ['2026-02-30', '2026-13-01', '', null, '10/03/2026', 'abc']) assert.equal(R.isDay(d), false); assert.equal(R.showDay('2026-03-10'), '10 Mar 2026'); });
test('contact numbers follow the (012)3456-7890 mask', () => { assert.equal(R.showPhone('0123456789'), '(012)3456-789'); assert.equal(R.showPhone('(012)3456-7890'), '(012)3456-7890'); assert.equal(R.showPhone('01'), '01'); assert.ok(R.isPhone('(012)3456-789')); for (const p of ['12345', '9123456789', '012345678901', 'abc']) assert.equal(R.isPhone(p), false); });
test('email addresses need a name, an @ and an ending', () => { assert.ok(R.isEmail('a@b.co')); for (const e of ['a', 'a@b', 'a b@c.com', '@c.com']) assert.equal(R.isEmail(e), false); assert.ok(R.sameEmail(' A@b.com', 'a@B.com ')); });
test('operation hours: 12 is noon and 24 is midnight', () => { assert.equal(R.hourRange('9', '21'), '9:00 AM until 9:00 PM'); assert.equal(R.hourRange('12', '24'), '12:00 PM until 12:00 AM'); });
test('forms: each wrong field gets its own message', () => {
  const f = [{ id: 'e', type: 'email' }, { id: 'p', type: 'password' }, { id: 't', type: 'tel' }, { id: 'n', type: 'number' }, { id: 'd', type: 'date', after: DAY }, { id: 'o', options: ['A'] }];
  assert.deepEqual(Object.keys(R.checkFields(f, {})), ['e', 'p', 't', 'n', 'd', 'o']); assert.deepEqual(Object.keys(R.checkFields(f, { e: 'x', p: '12345', t: '1', n: '1.5', d: DAY, o: 'B' })), ['e', 'p', 't', 'n', 'd', 'o']);
  assert.deepEqual(R.checkFields(f, { e: 'a@b.com', p: '123456', t: '0123456789', n: '1', d: '2026-03-11', o: 'A' }), {}); assert.ok(R.checkFields([{ id: 'x' }], { x: '   ' }).x); assert.ok(R.checkFields([{ id: 'n', type: 'number' }], { n: '10000' }).n);
});
test('identity numbers continue and are never reused by accident', () => { assert.equal(R.nextId([], 'IV'), 'IV-001'); assert.equal(R.nextId([{ id: 'IV-002' }, { id: 'IV-009' }], 'IV'), 'IV-010'); });
test('volunteers see open donations, the soonest expiry first', () => { assert.deepEqual(R.openDonations(s(), DAY).map(d => d.id), ['D-001', 'D-003', 'D-002', 'D-004']); });
test('expired food is never offered, food expiring today still is', () => { assert.ok(!R.openDonations(s(), '2026-03-12').some(d => d.id === 'D-001')); assert.ok(R.openDonations(s(), '2026-03-11').some(d => d.id === 'D-001')); });
test('joining moves a donation from the lists to the activity', () => {
  const { state } = R.join(s(), 'D-001', 'IV-001', DAY); assert.ok(!R.openDonations(state, DAY).some(d => d.id === 'D-001')); assert.ok(!R.ownDonations(state, 'FNB-001').some(d => d.id === 'D-001')); assert.ok(!R.incoming(state, 'FB-001').some(d => d.id === 'D-001'));
  for (const [r, id] of [['iv', 'IV-001'], ['fnb', 'FNB-001'], ['fb', 'FB-001'], ['admin', '']]) assert.ok(R.activity(state, r, id).some(x => x.donation.id === 'D-001'), r);
  assert.ok(!R.activity(state, 'fnb', 'FNB-002').some(x => x.donation.id === 'D-001')); assert.ok(!R.activity(state, 'iv', 'IV-002').some(x => x.donation.id === 'D-001'));
});
test('a donation can be joined once, while it is fresh and exists', () => { const a = R.join(s(), 'D-001', 'IV-001', DAY).state; assert.match(R.join(a, 'D-001', 'IV-002', DAY).error, /already/); assert.match(R.join(s(), 'D-001', 'IV-001', '2026-04-01').error, /expiration/); assert.match(R.join(s(), 'D-999', 'IV-001', DAY).error, /no longer/); });
test('a business deletes only its own donations that nobody joined', () => { const ids = x => x.donations.map(d => d.id); assert.ok(!ids(R.removeDonations(s(), ['D-001'], 'FNB-001')).includes('D-001')); assert.ok(ids(R.removeDonations(s(), ['D-003'], 'FNB-001')).includes('D-003')); assert.ok(ids(R.removeDonations(s(), ['D-005'], 'FNB-001')).includes('D-005')); });
test('food bank search uses the name and the address', () => { const b = s().users.filter(u => u.role === 'fb'); assert.equal(R.findBanks(b, '').length, 3); assert.equal(R.findBanks(b, ' SUNRISE ').length, 1); assert.equal(R.findBanks(b, 'example city').length, 2); assert.equal(R.findBanks(b, 'zzz').length, 0); });
test('the receipt shows the buyer, the method and RM15', () => { const t = R.receipt({ company: 'C', email: 'e', address: 'A', method: 'VISA', when: 'now' }); for (const x of ['Name: C', 'Payment Method: VISA', 'Total: RM15', 'No money was taken']) assert.ok(t.includes(x)); });
test('the sample password opens every sample account, and is not saved as text', async () => { for (const u of s().users) assert.equal(await hash(SAMPLE_PASSWORD, u.salt), u.hash); assert.ok(!JSON.stringify(s()).includes(SAMPLE_PASSWORD)); assert.notEqual(await hash('wrong', 'resq-sample'), s().users[0].hash); });
test('saved data: complete data is accepted, damaged data is refused', () => {
  assert.ok(R.readState(JSON.stringify(s()))); const bad = f => { const x = s(); f(x); return R.readState(JSON.stringify(x)); };
  for (const t of ['', '{', 'null', '[]', '{"users":[]}']) assert.equal(R.readState(t), null);
  assert.equal(bad(x => { x.users[0].role = 'boss'; }), null); assert.equal(bad(x => { x.donations[0].expires = 'soon'; }), null); assert.equal(bad(x => { x.donations[0].bank = 'FB-9'; }), null); assert.equal(bad(x => { delete x.joins; }), null); assert.equal(bad(x => { x.joins[0].volunteer = 'IV-9'; }), null); assert.equal(bad(x => { x.feedback[0].text = 5; }), null);
});
test('sample contacts are clearly invented', () => { for (const u of s().users) { assert.match(u.email, /@example\.com$/); assert.match(u.phone, /^012000/); } });
