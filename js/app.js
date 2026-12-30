import * as R from './rules.js';
import { MENU } from './icons.js';
import * as D from './data.js';

const app = document.getElementById('app'), toastBox = document.getElementById('toast'), ask = document.getElementById('ask');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (s, el = document) => el.querySelector(s), byId = id => state.users.find(u => u.id === id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NOTE = 'Improved version, built in 2026. The original was a Foundation group project completed in July 2023.';
let state = D.load(), kept = true, user = byId(D.me.get()) || null, reg = null, give = null, sel = [], picture = '', table = 'iv', prefill = {}, first = true;

const change = fn => { if (kept) state = D.load(); state = fn(state); const ok = D.save(state); if (!ok && kept) toast('This browser cannot save. Your changes stay until you close this page.'); kept = ok; };
let toastTimer; function toast(text) { clearTimeout(toastTimer); toastBox.textContent = text; toastBox.classList.add('on'); toastTimer = setTimeout(() => toastBox.classList.remove('on'), 4200); }
function question(text, yes, kind = 'red') {
  ask.innerHTML = `<form method="dialog"><h2 id="ask-t">${h(text)}</h2><div class="acts">${btn('No', 'go', 'value="no"', 'submit')}${btn(yes, kind, 'value="yes"', 'submit')}</div></form>`; ask.returnValue = ''; ask.showModal();
  return new Promise(done => ask.addEventListener('close', () => done(ask.returnValue === 'yes'), { once: true }));
}
const btn = (text, kind, more = '', type = 'button') => `<button type="${type}" class="btn ${kind}" ${more}>${text}</button>`;
const moving = (name, cls = '') => `<img class="anim ${cls}" src="img/${name}${calm.matches ? '-still' : ''}.webp" alt="">`;
const brand = cls => `<div class="brand ${cls}" role="img" aria-label="ResQ, QTech Inc"><img src="img/logo.webp" alt=""><img src="img/name.webp" alt=""></div>`;


/* ---------- fields ---------- */
const FIELD = {
  email: { id: 'email', label: 'Email Address', type: 'email', auto: 'off', hint: 'name@example.com' }, password: { id: 'password', label: 'Password', type: 'password', auto: 'new-password' },
  hours: { id: 'hours', label: 'Operation Hour', type: 'hours' },
};
const flat = fields => fields.flatMap(f => f.type === 'hours' ? [{ id: 'from', options: R.HOURS }, { id: 'to', options: R.HOURS }] : [f]);
const pick = (id, options, value, empty, label, bad) => `<select id="${id}" name="${id}" aria-label="${h(label)}" ${bad ? `aria-invalid="true" aria-describedby="${id}-e"` : ''}><option value="">${h(empty)}</option>${options.map(o => `<option ${o === value ? 'selected' : ''}>${h(o)}</option>`).join('')}</select>`;
function field(f, v, bad = {}) {
  const e = f.type === 'hours' ? bad.from || bad.to : bad[f.id], val = h(v[f.id]), at = `id="${f.id}" name="${f.id}" ${e ? `aria-invalid="true" aria-describedby="${f.id}-e"` : ''}`;
  let c;
  if (f.type === 'hours') c = `<span class="two">${pick('from', R.HOURS, v.from, 'From', 'Opens at, hour from 1 to 24', bad.from)}<i>until</i>${pick('to', R.HOURS, v.to, 'To', 'Closes at, hour from 1 to 24', bad.to)}</span>`;
  else if (f.radio) c = `<span class="two radios" role="radiogroup" aria-label="${f.label}">${f.radio.map((r, i) => `<label><input type="radio" name="${f.id}" ${i ? '' : `id="${f.id}"`} value="${r}" ${v[f.id] === r ? 'checked' : ''}>${r}</label>`).join('')}</span>`;
  else if (f.options) c = pick(f.id, f.options, v[f.id], 'Choose', f.label, e);
  else c = `<input ${at} type="${f.type || 'text'}" value="${val}" autocomplete="${f.auto || 'off'}" maxlength="${f.type === 'tel' ? 16 : 120}" ${f.type === 'number' ? 'min="1" max="9999" inputmode="numeric"' : ''} ${f.type === 'tel' ? 'inputmode="tel" placeholder="(012)3456-7890"' : ''} ${f.type === 'date' ? `min="${R.addDays(D.today(), 1)}"` : ''} ${f.hint ? `placeholder="${f.hint}"` : ''} ${f.readonly ? 'readonly' : ''}>`;
  return `<div class="f ${f.short ? 'short' : ''}">${f.radio || f.type === 'hours' ? `<span class="lb">${f.label} :</span>` : `<label class="lb" for="${f.id}">${f.label} :</label>`}${c}${e ? `<small class="er" id="${f.type === 'hours' ? 'from' : f.id}-e">${h(e)}</small>` : ''}</div>`;
}
const upload = (id, text, value, sampleOnly) => `<div class="up"><p>${text}</p><div class="up-in"><div class="up-b">${btn(sampleOnly ? 'Use Sample' : 'Upload', 'olive', `data-do="${sampleOnly ? 'sample-file' : 'upload'}" data-id="${id}"`)}${btn('Clear', 'olive', `data-do="clear-file" data-id="${id}"`)}</div>${value ? (sampleOnly ? `<p class="file">${h(value)}</p>` : `<img src="${h(value)}" alt="Your chosen picture">`) : '<p class="file none">Nothing chosen yet</p>'}</div></div>`;

/* ---------- opening, sign in, sign up ---------- */
const splash = () => `<main class="stage splash" data-do="skip"><section class="glass wine"><div class="glass moss">${brand('big')}<h1>Welcome to our application!</h1></div></section><div class="load" role="progressbar" aria-label="Loading"><i></i></div></main>`;
const signin = (v = prefill, bad = '') => `<main class="stage signin"><section class="hello glass"><div class="glass moss">${brand('big')}</div><p>Hi, welcome to<br>our application!</p></section>
<form class="card" data-form="signin" novalidate><h1>Sign In</h1><label class="vh" for="email">Email Address</label><input id="email" name="email" type="email" placeholder="Email Address" autocomplete="off" value="${h(v.email)}"><label class="vh" for="password">Password</label><input id="password" name="password" type="password" placeholder="Password" autocomplete="off" value="${h(v.password)}">
<b class="as">as</b><select id="role" name="role" aria-label="User Categories"><option value="">User Categories</option>${Object.entries(R.ROLES).map(([k, r]) => `<option value="${k}" ${v.role === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
${btn('Sign In', 'blue small', '', 'submit')}<p class="er" role="alert">${h(bad)}</p><button type="button" class="link" data-do="sample">Fill in a sample account</button><button type="button" class="link" data-do="reset">Reset sample data</button><p class="note">${NOTE}</p><a class="new" href="#signup">New? Sign up here!</a></form></main>`;
const top = (title, cls = '') => `<header class="head ${cls}"><h1 tabindex="-1">${title}</h1>${cls ? '' : brand('row')}</header>`;
const signup = () => `<div class="stage signup">${top('Registrations Main Page')}<main class="glass wine"><a class="btn dark" href="#signin">Back</a><h2>Sign up as....</h2><div class="pills">${[['iv', 'Individual<br>Volunteer'], ['ov', 'Organizational<br>Volunteer'], ['fnb', 'Food & Beverage<br>Company'], ['fb', 'Food<br>Bank']].map(([k, t]) => `<a class="pill-btn" href="#register/${k}"><img src="img/role-${k}.webp" alt=""><span>${t}</span></a>`).join('')}</div></main></div>`;

const text = (id, label, more) => ({ id, label, ...more }), tel = (id, label) => ({ id, label, type: 'tel', short: 1 });
const ACCOUNT = { title: 'Account Information', fields: [FIELD.email, FIELD.password] };
const CARD = [text('card', 'Card Number', { readonly: 1 }), text('holder', 'Cardholder Name', { readonly: 1 }), text('expires', 'Expires', { readonly: 1 }), text('cvv', 'CVV', { readonly: 1 })];
const STEPS = {
  iv: [{ title: 'Personal Information', fields: [text('name', 'Full Name'), tel('phone', 'Contact No.'), text('gender', 'Gender', { radio: ['Male', 'Female'] }), text('skill', 'Skill'), FIELD.email, FIELD.password] }, { title: 'Personal Information', files: ['picture', 'ic'] }],
  ov: [ACCOUNT, { title: 'Company Information', fields: [text('name', 'Company Name'), text('address', 'Company Address'), tel('phone', 'Company Contact No.'), text('companyEmail', 'Company Email Address', { type: 'email' }), text('volunteers', 'Number of Volunteers', { type: 'number', short: 1 }), text('owner', 'Company Owner Name')] },
    { title: 'Manager Information', fields: [text('manager', 'Manager Full Name'), tel('managerPhone', 'Manager Contact No.'), text('managerEmail', 'Manager Email Address', { type: 'email' })] },
    { title: 'Contact Person Information', fields: [text('contact', 'Contact Person Full Name'), tel('contactPhone', 'Contact Person Contact No.'), text('contactEmail', 'Contact Person Email', { type: 'email' }), text('level', 'Contact Person Level of Authority', { options: ['1', '2', '3', '4', '5'], short: 1 })] }],
  fnb: [ACCOUNT, { title: 'Company Information', fields: [text('name', 'Company Name'), text('address', 'Company Address'), tel('phone', 'Company Contact No.'), text('kind', 'Type of Food Establishment', { options: R.ESTABLISHMENTS, short: 1 }), FIELD.hours] }, { title: 'Company Information', files: ['ssm'] }, { title: 'Payment Information', pay: 1 }, { title: 'Payment Information', card: 1, fields: CARD }, { title: 'Payment Information', paid: 1 }],
  fb: [ACCOUNT, { title: 'Food Bank Information', fields: [text('name', 'Food Bank Name'), tel('phone', 'Food Bank Contact No.'), text('address', 'Food Bank Address'), FIELD.hours] }],
};
const FILES = { picture: ['Please upload your <b>Picture in .png or .jpeg</b>', 0], ic: ['Please attach your <b>IC in .pdf</b><small>A sample file is used here</small>', 'sample-ic.pdf'], ssm: ['Please attach your <b>SSM Form in .pdf</b><small>A sample file is used here</small>', 'sample-ssm-form.pdf'] };
function register(role) {
  if (!reg || reg.role !== role) reg = { role, step: 0, v: {}, bad: {} };
  if (reg.done) return done();
  const s = STEPS[role][reg.step], last = reg.step === STEPS[role].length - 1, v = reg.v; let inner = '', acts = '';
  if (s.fields) inner = s.fields.map(f => field(f, v, reg.bad)).join('');
  if (s.files) inner = s.files.map(k => upload(k, FILES[k][0], v[k], !!FILES[k][1])).join('') + `<p class="er wide" role="alert">${h(reg.bad.files)}</p>`;
  if (s.pay) inner = `<div class="say">Thank you for choosing our application! To access the full range of features and benefits, we require a one-time payment during the registration process. By making this payment, you'll unlock exclusive access to the functionality of our system! To proceed with the registration and secure your account, please select your preferred payment method below.</div><div class="up pays"><p>Please choose your <b>payment method</b></p><div class="up-in">${['MasterCard', 'VISA'].map(m => `<button type="button" class="pay" data-do="pay-with" data-m="${m}"><img src="img/${m.toLowerCase()}.webp" alt="${m}"></button>`).join('')}</div></div>`;
  if (s.card) inner += `<p class="hint">Practice payment with ${v.method}: RM${R.FEE}. Sample card only, no money is taken.</p>`;
  if (s.paid) inner = `<div class="say center">Thank you for your payment!<br><br>Please press Submit to complete your registration.</div>`;
  if (s === ACCOUNT || role === 'iv' && !reg.step) inner += `<p class="hint">This is a practice app. Please use made-up details.</p>`;
  if (!s.paid) acts += btn('Back', 'blue', 'data-do="reg-back"');
  if (s.card) acts += btn('Use Sample', 'go', 'data-do="sample-card"'); else if (!s.pay && !s.paid) acts += btn('Clear', 'go', 'data-do="reg-clear"');
  if (!s.pay) acts += btn(s.card ? 'Pay' : last ? 'Submit' : 'Next', 'go', '', 'submit');
  return `<div class="stage reg">${top(`Registration as ${h(R.ROLES[role].title)}`)}<div class="who glass moss"><div class="glass moss"><img src="img/reg-${role}.webp" alt=""></div></div><main class="glass sheet"><form data-form="reg" novalidate><h2>Please fill in <b>ALL</b> information</h2><h3>${s.title}</h3><div class="fields">${inner}</div><div class="acts">${acts}</div></form></main></div>`;
}
const done = () => `<div class="stage reg complete ${reg.receipt ? 'paid' : ''}">${top('Registration Complete', 'mid')}<main class="glass moss"><section><h2>You have successfully registered!</h2>${brand('big')}${btn('Done', 'go', 'data-do="reg-done"')}</section>${reg.receipt ? `<section class="receipt"><pre tabindex="0" aria-label="Your receipt">${h(reg.receipt)}</pre>${btn('Save', 'go', 'data-do="save-receipt"')}</section>` : ''}</main></div>`;

/* ---------- main window ---------- */
const MENUS = {
  fnb: [['home', 'Homepage'], ['donation', 'Donation'], ['activity', 'Activity'], ['profile', 'Profile'], ['about', 'About Us']], fb: [['home', 'Homepage'], ['donation', 'Donation', 'incoming'], ['activity', 'Activity'], ['profile', 'Profile'], ['about', 'About Us']],
  iv: [['home', 'Homepage'], ['donation', 'Donation', 'discover'], ['activity', 'Activity', 'joined'], ['profile', 'Profile'], ['about', 'About Us']], admin: [['home', 'Homepage'], ['activity', 'Activity'], ['database', 'Database'], ['feedback', 'Feedback']],
}; MENUS.ov = MENUS.iv;
const frame = (at, title, cls, inner) => `<div class="stage main at-${at} ${user.role}"><nav class="side" aria-label="Main menu">${MENUS[user.role].map(([id, name, icon]) => `<a href="#${id}" ${id === at ? 'aria-current="page"' : ''}>${MENU[icon || id]}<span>${name}</span></a>`).join('')}</nav><header class="bar">${brand('row')}</header><main class="board"><h1 class="title" tabindex="-1">${title}</h1><div class="body ${cls}">${inner}</div></main></div>`;
const home = () => frame('home', 'HOMEPAGE', 'welcome', `<section>${brand('big')}${user.role === 'admin' ? btn('Logout', 'red', 'data-do="logout"') : ''}</section><section><p>Welcome back!</p>${moving('wave')}</section>`);
const row = (k, v, c = '') => `<span class="${c}"><b>${k}:</b> ${h(v)}</span>`;
const foodCard = (d, kind, day = D.today()) => { const b = byId(d.fnb), f = byId(d.bank), old = R.isExpired(d, day);
  return `<label class="item">${kind ? `<input type="${kind}" name="pick" value="${d.id}" ${sel.includes(d.id) ? 'checked' : ''}>` : ''}<span class="tx">${user.role === 'fnb' ? '' : row('Business Name', b.name) + row('Business Address', b.address)}${row('Type of Surplus Food', d.type)}${row('Expiration Date', R.showDay(d.expires) + (old ? ' (expired)' : ''), 'red')}${row('Pax of Surplus Food', d.amount)}${row('Reason of Having Surplus Food', d.reason)}${row('Allergen Alert', d.allergen)}${row('Special Handling', d.handling)}${row('Business Contact Person Name', d.person)}${row('Business Contact Person Number', R.showPhone(d.phone))}${row('Food Bank Name', f.name)}${user.role === 'fb' ? '' : row('Address of Food Bank', f.address) + row('Food Bank Operation Hour', f.hours) + row('Food Bank Contact Number', R.showPhone(f.phone))}</span><img src="${h(d.image)}" alt="Picture of the ${h(d.type.toLowerCase())}"></label>`; };
const box = (list, kind, empty) => `<div class="cream" ${list.length ? 'tabindex="0" role="group" aria-label="Donations"' : ''}>${list.length ? list.map(d => foodCard(d, kind)).join('') : `<p class="empty">${empty}</p>`}</div>`;
function donation(sub) {
  if (user.role === 'fnb') {
    if (sub === 'add') return addList();
    return frame('donation', 'DONATION', 'left', `<section class="work">${box(R.ownDonations(state, user.id), 'checkbox', 'Your list is empty. Press Add List to donate surplus food.')}<div class="acts">${btn('Delete List', 'red small', 'data-do="delete"')}<a class="btn go" href="#donation/add">Add List</a></div></section><aside>${moving('list')}</aside>`);
  }
  if (user.role === 'fb') return frame('donation', 'DONATION', 'left tall', `<section class="work">${box(R.incoming(state, user.id), '', 'No food is on its way yet. New donations for your food bank appear here.')}</section><aside>${moving('donate', 'slim')}</aside>`);
  return frame('donation', 'DONATION', 'left join', `<section class="work">${box(R.openDonations(state, D.today()), 'radio', 'No donations are waiting right now. Please come back later.')}<div class="acts">${btn('Join This Donation!', 'blue', 'data-do="join"')}</div></section><aside>${moving('list')}</aside>`);
}
const GIVE = () => [[text('type', 'Type of Surplus Food', { options: R.FOOD_TYPES, short: 1 }), text('expires', 'Expiration Date', { type: 'date', after: D.today(), short: 1 }), text('amount', 'Amount of Surplus Food (Pax)', { type: 'number', short: 1 }), text('reason', 'Reason of Food Waste'), text('allergen', 'Allergen Alert')], [text('handling', 'Special Handling'), text('person', 'Contact Person Name'), tel('phone', 'Contact Person No.')]];
const bankList = q => { const l = R.findBanks(state.users.filter(u => u.role === 'fb'), q); return l.length ? l.map(b => `<label class="item bank"><input type="radio" name="bank" value="${b.id}" ${give.v.bank === b.id ? 'checked' : ''}><span class="tx">${row('Food Bank Name', b.name)}${row('Address of Food Bank', b.address)}${row('Operation Hour', b.hours)}${row('Contact Number', R.showPhone(b.phone))}</span></label>`).join('') : '<p class="empty">Food bank does not exist.</p>'; };
function addList() {
  give ||= { step: 0, v: {}, bad: {}, q: '' }; const { step, v, bad } = give; let inner, acts;
  if (step < 2) {
    inner = GIVE()[step].map(f => field(f, v, bad)).join('') + (step ? upload('image', 'Please upload your <b>Surplus Food Picture in .png or .jpeg</b>', v.image) + `<p class="er wide" role="alert">${h(bad.files)}</p>` : '');
    acts = (step ? btn('Back', 'blue', 'data-do="give-back"') : btn('Cancel', 'red', 'data-do="give-cancel"')) + btn('Clear', 'go', 'data-do="give-clear"') + btn('Next', 'go', '', 'submit');
  } else {
    inner = `<label class="vh" for="q">Search food banks</label><input id="q" type="search" placeholder="Search Bar" value="${h(give.q)}" autocomplete="off"><div class="cream banks" id="banks" tabindex="0" role="radiogroup" aria-label="Food banks">${bankList(give.q)}</div><p class="er wide" role="alert">${h(bad.bank)}</p>`;
    acts = btn('Back', 'blue', 'data-do="give-back"') + btn('Add to List', 'go', '', 'submit');
  }
  return frame('donation', 'DONATION', `left add s${step}`, `<section class="work"><form data-form="give" novalidate><div class="fields">${inner}</div><div class="acts">${acts}</div></form></section><aside>${moving('donate', 'slim')}</aside>`);
}
const people = id => { const u = byId(id); return u ? `${u.name} (${u.id})` : id; };
const detail = d => { const b = byId(d.fnb), f = byId(d.bank); return [['Type of Surplus Food', d.type], ['Amount (Pax)', d.amount], ['Expiration Date', R.showDay(d.expires)], ['Business Name', b.name], ['Business Address', b.address], ['Operation Hour', b.hours], ['Reason of Surplus Food', d.reason], ['Allergen Alert', d.allergen], ['Special Handling', d.handling], ['Contact Person Name', d.person], ['Contact Person Number', R.showPhone(d.phone)], ['Food Bank Name', f.name], ['Address of Food Bank', f.address], ['Food Bank Operation Hour', f.hours], ['Food Bank Contact Number', R.showPhone(f.phone)]]; };
const grid = (rows, name, ids) => rows.length ? `<table aria-label="${name}"><thead><tr>${ids ? '<th scope="col"><span class="vh">Select</span></th>' : ''}${rows[0].map(c => `<th scope="col">${c[0]}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${ids ? `<td class="sel"><input type="radio" name="row" value="${ids[i]}" aria-label="Select ${h(r[0][1])}, ${h(r[1][1])}" ${sel[0] === ids[i] ? 'checked' : ''}></td>` : ''}${r.map(c => `<td data-k="${c[0]}">${h(c[1])}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
function activity() {
  const list = R.activity(state, user.role, user.id), vol = user.role === 'iv' || user.role === 'ov', rows = list.map(r => [...(vol ? [] : [['Volunteer', people(r.join.volunteer)]]), ...detail(r.donation)]);
  return frame('activity', 'ACTIVITY', 'right', `<aside>${vol ? moving('calendar', 'wide') : moving('search')}</aside><section class="work"><div class="pink" ${rows.length ? 'tabindex="0" role="group" aria-label="Activity list"' : ''}>${grid(rows, 'Activity', list.map(r => r.donation.id)) || `<p class="empty">${vol ? 'You have not joined a donation yet. Open Donation to find one.' : 'No volunteer has joined a donation yet.'}</p>`}</div><div class="photo" ${picture ? '' : 'hidden'}>${picture ? `<img src="${h(picture)}" alt="Surplus food">` : ''}</div><div class="acts">${btn('Close Image', 'red', `data-do="close-image" ${picture ? '' : 'disabled'}`)}${btn('View Food Image', 'go', 'data-do="view-image"')}${vol ? '' : btn('View Volunteer’s Detail', 'go', 'data-do="view-volunteer"')}</div></section>`);
}
const facts = rows => `<dl class="fields">${rows.map(([k, v]) => `<div class="f"><dt class="lb">${k} :</dt><dd>${h(v)}</dd></div>`).join('')}</dl>`;
function volunteer(id) {
  if (!['fnb', 'fb', 'admin'].includes(user.role) || !R.activity(state, user.role, user.id).some(r => r.join.volunteer === id)) { location.replace('#activity'); return ''; }
  const u = byId(id), iv = u.role === 'iv';
  return frame('activity', 'ACTIVITY', 'left detail', `<section class="work"><div class="inner"><h2>${iv ? 'Individual' : 'Organizational'} Volunteer Detail</h2>${facts(iv ? [['Full Name', u.name], ['Contact Number', R.showPhone(u.phone)], ['Gender', u.gender], ['Skill', u.skill]] : [['Company Name', u.name], ['Company Address', u.address], ['Company Contact Number', R.showPhone(u.phone)], ['Number of Volunteers', u.volunteers], ['Company Owner Name', u.owner]])}</div><div class="acts"><a class="btn blue" href="#activity">Back</a></div></section><aside><img class="anim man" src="img/man-${u.role}.webp" alt=""></aside>`);
}
function profile() {
  const u = user, co = u.role === 'fnb' || u.role === 'ov', rows = u.role === 'iv' ? [['Full Name', u.name], ['Email Address', u.email], ['Contact Number', R.showPhone(u.phone)], ['Gender', u.gender], ['Skill', u.skill]] : u.role === 'fb' ? [['Food Bank Name', u.name], ['Email Address', u.email], ['Food Bank Address', u.address], ['Contact Number', R.showPhone(u.phone)], ['Operation Hour', u.hours]]
    : [['Company Name', u.name], ['Company Email Address', u.email], ['Company Address', u.address], ['Company Contact No.', R.showPhone(u.phone)], ...(u.role === 'fnb' ? [['Type of Food Establishment', u.kind], ['Operation Hour', u.hours]] : [['Number of Volunteers', u.volunteers], ['Company Owner Name', u.owner]])];
  return frame('profile', 'PROFILE', `who-am-i ${co ? 'six' : 'five'}`, `<section class="work">${facts(rows)}</section><aside><div class="tile">${u.picture ? `<img class="face" src="${h(u.picture)}" alt="Your picture">` : `<img src="img/role-${u.role}.webp" alt="">`}</div>${btn('Logout', 'red', 'data-do="logout"')}</aside>`);
}
const about = () => frame('about', 'ABOUT US', 'us', `<aside>${brand('big')}<p class="note">${NOTE}</p>${btn('Reset Sample Data', 'olive small', 'data-do="reset"')}</aside><section class="work"><div class="read" tabindex="0" role="group" aria-label="About ResQ"><p>Welcome to ResQ Food Waste Reduction, an innovative web application aimed at tackling the global issue of food waste. Our app connects food businesses, organizations and individual volunteers with the goal of reducing food waste and promoting sustainability.</p><p>At ResQ, we recognize the staggering amount of food that goes to waste every day, causing significant environmental and social impacts. With our user-friendly platform, we strive to create a community-driven solution where everyone can contribute to minimizing food waste.</p><p>Our app enables food businesses such as restaurants, grocery stores, and institutional food services to donate surplus food to those in need. By connecting businesses with local charities and food banks, we aim to redistribute excess food to vulnerable communities instead of wasting it.</p><p>ResQ encourages individuals to get involved in food waste reduction efforts. Users can sign up as volunteers to collect and deliver surplus food from businesses to charitable organizations. By fostering a spirit of volunteerism, we empower individuals to make a meaningful impact in their communities.</p><p>Join us in the fight against food waste! Together, we can help to preserve our planet's resources, alleviate hunger, and create a more sustainable future.</p><p>Remember, every meal saved is an opportunity for positive change!</p></div><div class="acts">${btn('Your Feedback', 'go', 'data-do="to-feedback"')}</div></section>`);
const tellUs = (bad = '', v = '') => frame('about', 'ABOUT US', 'us say-it', `<aside>${brand('big')}</aside><section class="work"><form data-form="feedback" novalidate><h2><label for="text">Your Feedback Matters to Us!</label></h2><textarea id="text" name="text" maxlength="600" ${bad ? 'aria-invalid="true" aria-describedby="text-e"' : ''}>${h(v)}</textarea><p class="er wide" id="text-e" role="alert">${h(bad)}</p><div class="acts"><a class="btn blue" href="#about">Back</a>${btn('Clear', 'go', 'data-do="clear-text"')}${btn('Submit', 'go', '', 'submit')}</div></form></section>`);
const FROM = [['iv', 'From Individual Volunteer'], ['ov', 'From Organizational Volunteer'], ['fnb', 'From F&amp;B Company'], ['fb', 'From Food Bank']];
const feedback = () => frame('feedback', 'FEEDBACK', 'wide four', FROM.map(([k, t]) => { const l = state.feedback.filter(f => f.role === k); return `<section class="work"><h2>${t}</h2><ul class="pink" tabindex="0" aria-label="${t}">${l.length ? l.map(f => `<li>${h(f.text)}<small>${R.showDay(f.on)}</small></li>`).join('') : '<li class="empty">No feedback yet.</li>'}</ul></section>`; }).join(''));
const TABLES = [['iv', 'Ind. Volunteer'], ['ov', 'Org. Volunteer'], ['fnb', 'F&amp;B Company'], ['fb', 'Food Bank'], ['d-fnb', 'Food Donation (F&amp;B)'], ['d-iv', 'Food Donation (Ind. V)'], ['d-ov', 'Food Donation (Org. V)']];
function database() {
  const base = u => [['User ID', u.id], ['Name', u.name], ['Email Address', u.email], ['Contact Number', R.showPhone(u.phone)]], more = { iv: u => [['Gender', u.gender], ['Skill', u.skill]], ov: u => [['Address', u.address], ['Volunteers', u.volunteers], ['Owner Name', u.owner]], fnb: u => [['Address', u.address], ['Type', u.kind], ['Operation Hour', u.hours]], fb: u => [['Address', u.address], ['Operation Hour', u.hours]] };
  const rows = more[table] ? state.users.filter(u => u.role === table).map(u => [...base(u), ...more[table](u)]) : table === 'd-fnb' ? state.donations.map(d => [['Donation ID', d.id], ...detail(d)]) : R.activity(state, 'admin').filter(r => byId(r.join.volunteer)?.role === table.slice(2)).map(r => [['Volunteer', people(r.join.volunteer)], ['Donation ID', r.donation.id], ...detail(r.donation)]);
  return frame('database', 'DATABASE', 'wide db', `<section class="work"><div class="keys">${TABLES.map(([k, t]) => `<button type="button" id="t-${k}" class="btn blue small" data-do="table" data-t="${k}" aria-pressed="${k === table}">${t}</button>`).join('')}</div><div class="cream sheet-box" tabindex="0" role="group" aria-label="Table">${grid(rows, 'Database') || '<p class="empty">This table is empty.</p>'}</div></section>`);
}

/* ---------- moving between screens ---------- */
const PAGES = { home, donation, activity, volunteer, profile, about, feedback, database }, can = p => p === 'volunteer' ? user.role in { fnb: 1, fb: 1, admin: 1 } : p === 'feedback' || MENUS[user.role].some(m => m[0] === p);
let shown = '';
function render(focus) {
  const [page = '', sub] = location.hash.slice(1).split('/'), key = location.hash; let html;
  if (page === 'splash') html = splash();
  else if (user) { const p = can(page) ? page : 'home'; if (p !== page) return location.replace('#home'); html = p === 'feedback' && user.role !== 'admin' ? tellUs() : PAGES[p](sub); if (!html) return; }
  else if (page === 'signup') html = signup(); else if (page === 'register' && STEPS[sub]) html = register(sub); else { if (page !== 'signin') return location.replace('#signin'); html = signin(); }
  const scroll = shown === key ? [...document.querySelectorAll('.cream,.pink,.read')].map(e => [e.scrollTop, e.scrollLeft]) : [], y = scrollY;
  app.innerHTML = html; document.body.dataset.page = page; document.title = page === 'splash' || page === 'signin' ? 'ResQ' : `${$('h1').textContent.replace(/^(.)([A-Z ]+)$/, (_, a, b) => a + b.toLowerCase())} | ResQ`;
  if (shown === key) { document.querySelectorAll('.cream,.pink,.read').forEach((e, i) => scroll[i] && e.scrollTo({ top: scroll[i][0], left: scroll[i][1] })); scrollTo(0, y); } else scrollTo(0, 0);
  const to = focus && $(focus); if (to) to.focus(); else if (!first && shown !== key) $('h1')?.focus({ preventScroll: true });
  shown = key; first = false; document.body.classList.add('ready');
  if (page === 'splash') { const end = () => { if (location.hash === '#splash') location.replace(user ? '#home' : '#signin'); }; setTimeout(end, calm.matches ? 700 : 2300); }
}
const go = hash => { if (location.hash === hash) render('h1'); else location.hash = hash; };
function out() { user = null; D.me.set(null); reg = give = null; sel = []; picture = ''; table = 'iv'; prefill = {}; }
const badFocus = bad => { const id = Object.keys(bad)[0]; return id === 'files' ? '.up .btn' : id === 'bank' ? '#q' : '#' + id; };
const read = (form, into) => { for (const [k, v] of new FormData(form)) if (k !== 'bank') into[k] = v; };
function download(name, body) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([body], { type: 'text/plain' })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

const FORMS = {
  async signin(form) {
    const v = Object.fromEntries(new FormData(form)); if (kept) state = D.load();
    if (!v.role) { app.innerHTML = signin(v, 'Please choose a user category.'); return $('#role').focus(); }
    const u = state.users.find(x => x.role === v.role && R.sameEmail(x.email, v.email));
    const ok = await D.hash(v.password, u ? u.salt : 'none') === u?.hash;
    if (!ok) { app.innerHTML = signin({ ...v, password: '' }, 'Unsuccessful sign in. Please enter the correct email address and password.'); return $(v.email ? '#password' : '#email').focus(); }
    out(); user = u; D.me.set(u.id); go('#home');
  },
  async reg(form) {
    const s = STEPS[reg.role][reg.step], v = reg.v; read(form, v);
    reg.bad = s.card ? (v.card ? {} : { card: 'Please press Use Sample to fill in the card' }) : s.fields ? R.checkFields(flat(s.fields), v) : s.files?.some(k => !v[k]) ? { files: s.files.length > 1 ? 'Please add both files first.' : 'Please add the file first.' } : {};
    if (v.from && v.from === v.to && s.fields?.includes(FIELD.hours)) reg.bad.to = 'Please choose two different hours';
    if (!reg.bad.email && s.fields?.includes(FIELD.email) && state.users.some(u => u.role === reg.role && R.sameEmail(u.email, v.email))) reg.bad.email = 'This email address already has an account';
    if (Object.keys(reg.bad).length) return render(badFocus(reg.bad));
    if (reg.step < STEPS[reg.role].length - 1) { reg.step++; return render('h1'); }
    if (reg.busy) return; reg.busy = 1;
    const salt = D.newSalt(), secret = await D.hash(v.password, salt), t = x => String(x || '').trim(), one = { role: reg.role, email: t(v.email), salt, hash: secret, name: t(v.name), phone: R.digits(v.phone) };
    if (reg.role === 'iv') Object.assign(one, { gender: v.gender, skill: t(v.skill), picture: v.picture }); else one.address = t(v.address);
    if (reg.role === 'ov') Object.assign(one, { volunteers: v.volunteers, owner: t(v.owner), companyEmail: t(v.companyEmail), manager: t(v.manager), managerPhone: R.digits(v.managerPhone), managerEmail: t(v.managerEmail), contact: t(v.contact), contactPhone: R.digits(v.contactPhone), contactEmail: t(v.contactEmail), level: v.level });
    if (reg.role === 'fnb') one.kind = v.kind; if (v.from) one.hours = R.hourRange(v.from, v.to);
    change(s2 => ({ ...s2, users: [...s2.users, { id: R.nextId(s2.users.filter(u => u.role === reg.role), R.ROLES[reg.role].prefix), ...one }] }));
    reg.done = 1; if (reg.role === 'fnb') reg.receipt = R.receipt({ company: one.name, email: one.email, address: one.address, method: v.method, when: new Date().toLocaleString('en-GB') });
    toast('Registration successful.'); render('h1');
  },
  give(form) {
    read(form, give.v); const v = give.v;
    if (give.step < 2) { give.bad = R.checkFields(GIVE()[give.step], v); if (give.step && !v.image && !Object.keys(give.bad).length) give.bad = { files: 'Please upload a picture of the food.' }; if (Object.keys(give.bad).length) return render(badFocus(give.bad)); give.step++; return render(give.step === 2 ? '#q' : '#handling'); }
    if (!byId(v.bank)) { give.bad = { bank: 'Please select a food bank.' }; return render('#q'); }
    change(s => ({ ...s, donations: [{ id: R.nextId(s.donations, 'D'), fnb: user.id, bank: v.bank, type: v.type, amount: +v.amount, expires: v.expires, reason: v.reason.trim(), allergen: v.allergen.trim(), handling: v.handling.trim(), person: v.person.trim(), phone: R.digits(v.phone), image: v.image }, ...s.donations] }));
    give = null; sel = []; if (kept) toast('Food donation details saved successfully.'); go('#donation');
  },
  feedback(form) {
    const t = form.text.value.trim(); if (!t) { app.innerHTML = tellUs('Please enter your feedback first before submitting.'); return $('#text').focus(); }
    change(s => ({ ...s, feedback: [{ role: user.role, text: t, on: D.today() }, ...s.feedback] })); toast('Thank you for your feedback!'); go('#about');
  },
};
const draft = () => (location.hash.startsWith('#register') ? reg : give), clearStep = d => { const list = d === reg ? STEPS[reg.role][reg.step] : { fields: GIVE()[give.step], files: give.step ? ['image'] : 0 }; for (const f of flat(list.fields || [])) delete d.v[f.id]; for (const k of list.files || []) delete d.v[k]; d.bad = {}; };
const picked = () => { const id = $('input[name=row]:checked')?.value, r = R.activity(state, user.role, user.id).find(x => x.donation.id === id); if (!r) toast('Please select an item from the list.'); return r; };
const DO = {
  skip: () => location.replace(user ? '#home' : '#signin'),
  sample() { const f = $('form'), role = f.role.value || 'iv', u = D.sample().users.find(x => x.role === role); prefill = { role, email: u.email, password: D.SAMPLE_PASSWORD }; app.innerHTML = signin(); $('.btn').focus(); toast(`Sample ${R.ROLES[role].name} account filled in. Press Sign In.`); },
  async reset() { if (await question('Reset the sample data? Everything you added in this browser will be removed.', 'Reset')) { state = D.clear(); out(); toast('The sample data is back.'); go('#signin'); } },
  async logout() { if (await question('Are you sure you want to logout?', 'Logout')) { out(); go('#signin'); } },
  'reg-back'() { read($('form'), reg.v); reg.bad = {}; if (!reg.step) { reg = null; return go('#signup'); } if (STEPS[reg.role][reg.step].card) for (const f of CARD) delete reg.v[f.id]; reg.step--; render('h1'); },
  'reg-clear'() { clearStep(reg); render('.fields input, .fields .btn'); }, 'reg-done'() { prefill = { email: reg.v.email, role: reg.role }; reg = null; go('#signin'); },
  'save-receipt'() { download('Receipt.txt', reg.receipt); toast('Receipt saved successfully.'); },
  'pay-with'(b) { reg.v.method = b.dataset.m; reg.step++; render('[data-do=sample-card]'); }, 'sample-card'() { Object.assign(reg.v, { card: '0000 0000 0000 0000', holder: 'SAMPLE CARDHOLDER', expires: '01/99', cvv: '000' }); reg.bad = {}; render('[type=submit]'); },
  'sample-file'(b) { const k = b.dataset.id; reg.v[k] = FILES[k][1]; reg.bad = {}; render(`[data-do=sample-file][data-id=${k}]`); },
  'clear-file'(b) { const d = draft(); read($('form'), d.v); delete d.v[b.dataset.id]; render(`[data-do=clear-file][data-id=${b.dataset.id}]`); },
  upload(b) {
    const d = draft(), id = b.dataset.id, i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/png,image/jpeg' });
    i.onchange = async () => { if (!i.files[0]) return; try { const pic = await D.readPicture(i.files[0]); if (draft() !== d) return; read($('form'), d.v); d.v[id] = pic; d.bad = {}; } catch (e) { d.bad = { files: e.message }; } render(`[data-do=upload][data-id=${id}]`); }; i.click();
  },
  'give-back'() { read($('form'), give.v); give.bad = {}; give.step--; render(give.step ? '#handling' : '#type'); }, 'give-cancel'() { give = null; go('#donation'); }, 'give-clear'() { clearStep(give); render('.fields select, .fields input'); },
  async delete() {
    const ids = [...document.querySelectorAll('[name=pick]:checked')].map(x => x.value); if (!ids.length) return toast('Please select one or more donations to delete.');
    if (await question(`Delete ${ids.length} donation${ids.length > 1 ? 's' : ''} from your list?`, 'Delete')) { change(s => R.removeDonations(s, ids, user.id)); sel = []; render('.title'); toast(ids.length > 1 ? 'Donations deleted.' : 'Donation deleted.'); }
  },
  join() {
    const id = $('[name=pick]:checked')?.value; if (!id) return toast('Please select a donation to join.'); let error;
    change(s => { const r = R.join(s, id, user.id, D.today()); error = r.error; return r.state || s; }); sel = []; render('.title'); toast(error || 'Congratulations, your joined donation is added to your Activity List!');
  },
  'view-image'() { const r = picked(); if (r) { picture = r.donation.image; render('[data-do=close-image]'); } }, 'close-image'() { picture = ''; render('[data-do=view-image]'); },
  'view-volunteer'() { const r = picked(); if (r) { picture = ''; go(`#volunteer/${r.join.volunteer}`); } },
  table(b) { table = b.dataset.t; shown = ''; first = true; render(`#t-${table}`); }, 'to-feedback': () => go('#feedback'), 'clear-text'() { $('#text').value = ''; $('#text').focus(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) return DO[b.dataset.do](b); const tr = e.target.closest('tbody tr'), r = tr && $('input[name=row]', tr); if (r && e.target !== r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); r.focus({ preventScroll: true }); } });
document.addEventListener('submit', e => { const f = e.target.dataset.form; if (f) { e.preventDefault(); FORMS[f](e.target); } });
document.addEventListener('change', e => { const t = e.target; if (t.name === 'pick') sel = [...document.querySelectorAll('[name=pick]:checked')].map(x => x.value); if (t.name === 'row') { sel = [t.value]; if (picture) { picture = picked().donation.image; $('.photo img').src = picture; } } if (t.name === 'bank') give.v.bank = t.value; if (t.type === 'tel') t.value = R.showPhone(t.value); });
document.addEventListener('input', e => { if (e.target.id === 'q') { give.q = e.target.value; $('#banks').innerHTML = bankList(give.q); } });
document.addEventListener('keydown', e => { if (location.hash === '#splash' && ['Enter', ' ', 'Escape'].includes(e.key)) DO.skip(); if (e.key === 'Escape' && picture && !ask.open) DO['close-image'](); });
addEventListener('hashchange', () => { const p = location.hash; if (!p.startsWith('#register')) reg = null; if (p !== '#donation/add') give = null; if (p !== '#activity') picture = ''; if (p !== '#signin') prefill = {}; if (!p.startsWith('#activity') && !p.startsWith('#volunteer')) sel = []; render(); });
addEventListener('storage', () => { if (!kept) return; state = D.load(); if (user) user = byId(user.id) || null; if (!$('form') && user) render(); else if (!user && !$('form')) render(); });
try { if (!sessionStorage.getItem('resq-seen')) { sessionStorage.setItem('resq-seen', '1'); if (!location.hash || location.hash === '#signin') history.replaceState(null, '', '#splash'); } } catch { /* storage is blocked */ }
render();
