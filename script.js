'use strict';

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = d => { if (!d) return ''; const [y, m, dd] = d.split('-'); return `${dd}-${m}-${y}`; };
// field: key, label, input type, placeholder, full width, select options, short label for the card, show on back
const F = (key, label, type = 'text', ph = '', full = false, opts = null, short = '', back = false) =>
  ({ key, label, type, ph, full, opts, short: short || label, back });
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/* ---------- card types ---------- */
const TYPES = {
  school: {
    label: 'School Student', role: 'Student', idLabel: 'Admission No.', head: 'School details',
    fields: [
      F('class', 'Class', 'text', '8'), F('section', 'Section', 'text', 'B'),
      F('roll', 'Roll No.', 'text', '24'), F('session', 'Session', 'text', '2026-27'),
      F('father', "Father's / Guardian's name", 'text', '', true, null, 'Father / Guardian'),
      F('gphone', 'Guardian phone', 'tel', '', false, null, 'Guardian Phone')
    ],
    sample: { inst: 'Greenfield Public School', authority: 'Principal', name: 'Aarav Sharma', idno: 'ADM-2026-0142',
      class: '8', section: 'B', roll: '24', session: '2026-27', father: 'Rajesh Sharma', gphone: '9876543210' }
  },
  college: {
    label: 'College Student', role: 'Student', idLabel: 'Enrollment No.', head: 'College details',
    fields: [
      F('course', 'Course', 'text', 'B.Tech', false), F('branch', 'Branch', 'text', 'Computer Science'),
      F('year', 'Year / Semester', 'text', '2nd Year'), F('rollno', 'Roll No.', 'text', '2501640100'),
      F('father', "Father's name", 'text', '', true, null, "Father's Name")
    ],
    sample: { inst: 'City Institute of Technology', authority: 'Director', name: 'Riya Verma', idno: 'EN-2025-0457',
      course: 'B.Tech', branch: 'Computer Science', year: '2nd Year', rollno: '2501640100', father: 'Anil Verma' }
  },
  employee: {
    label: 'Employee', role: 'Employee', idLabel: 'Employee ID', head: 'Job details',
    fields: [
      F('designation', 'Designation', 'text', 'Software Engineer', true),
      F('department', 'Department', 'text', 'Engineering'), F('joined', 'Joining date', 'date', '', false, null, 'Joined On'),
      F('emergency', 'Emergency contact', 'tel', '', false, null, 'Emergency Contact', true)
    ],
    sample: { inst: 'Northway Systems Pvt. Ltd.', authority: 'HR Manager', name: 'Kunal Mehta', idno: 'NWS-10482',
      designation: 'Software Engineer', department: 'Engineering', joined: '2024-07-01', emergency: '9811122233' }
  },
  teacher: {
    label: 'Teacher', role: 'Teacher', idLabel: 'Staff ID', head: 'Staff details',
    fields: [
      F('designation', 'Designation', 'text', 'Senior Teacher', true),
      F('subject', 'Subject', 'text', 'Mathematics'), F('department', 'Department', 'text', 'Senior Wing'),
      F('qualification', 'Qualification', 'text', 'M.Sc., B.Ed.', true),
      F('joined', 'Joining date', 'date', '', false, null, 'Joined On'),
      F('emergency', 'Emergency contact', 'tel', '', false, null, 'Emergency Contact', true)
    ],
    sample: { inst: 'Greenfield Public School', authority: 'Principal', name: 'Meera Kapoor', idno: 'STF-0231',
      designation: 'Senior Teacher', subject: 'Mathematics', department: 'Senior Wing', qualification: 'M.Sc., B.Ed.',
      joined: '2018-04-02', emergency: '9822233344' }
  }
};

const TPL = [
  { id: 't1', name: 'Navy Classic', bg: 'linear-gradient(135deg,#14325c,#1f4e8c)' },
  { id: 't2', name: 'Forest', bg: 'linear-gradient(135deg,#0f4d3a,#1c7a5c)' },
  { id: 't3', name: 'Maroon', bg: 'linear-gradient(135deg,#6b1d2a,#9c2f40)' },
  { id: 't4', name: 'Clean White', bg: 'linear-gradient(#fff 70%,#2f6fed 70%)' },
  { id: 't5', name: 'Teal', bg: 'linear-gradient(135deg,#0b5563,#12879a)' },
  { id: 't6', name: 'Midnight', bg: 'linear-gradient(135deg,#121826,#26324d)' },
  { id: 't7', name: 'Corporate', bg: 'linear-gradient(135deg,#b34700,#e8741a)' },
  { id: 't8', name: 'Violet', bg: 'linear-gradient(135deg,#3b2a7a,#6446c9)' }
];

const PERSON_PLACEHOLDER = '<svg viewBox="0 0 100 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
  '<rect width="100" height="120" fill="#dfe4ec"/><circle cx="50" cy="45" r="19" fill="#aab4c4"/>' +
  '<path d="M12 120c0-26 17-42 38-42s38 16 38 42z" fill="#aab4c4"/></svg>';

/* ---------- state ---------- */
const STORE = 'idcard-maker-v1';
let data = { type: 'school', tpl: 't1', photo: '', logo: '' };
Object.assign(data, TYPES.school.sample);
try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && TYPES[s.type]) data = s; } catch (e) { /* ignore */ }

/* ---------- form ---------- */
function fieldHTML(f) {
  const id = 'f_' + f.key, v = data[f.key] || '';
  let inp;
  if (f.type === 'select') {
    inp = `<select id="${id}" name="${f.key}"><option value="">Select</option>` +
      f.opts.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('') + '</select>';
  } else if (f.type === 'textarea') {
    inp = `<textarea id="${id}" name="${f.key}" rows="2" placeholder="${esc(f.ph)}">${esc(v)}</textarea>`;
  } else {
    inp = `<input id="${id}" name="${f.key}" type="${f.type}" value="${esc(v)}" placeholder="${esc(f.ph)}">`;
  }
  return `<div class="fld${f.full ? ' full' : ''}"><label for="${id}">${esc(f.label)}</label>${inp}</div>`;
}

function buildForm() {
  const T = TYPES[data.type];
  const put = (sel, list) => { $(sel).innerHTML = list.map(fieldHTML).join(''); };
  put('#gInst', [F('inst', 'Institute / company name', 'text', 'Name', true),
    F('instSub', 'City or tagline', 'text', 'Lucknow, Uttar Pradesh'), F('authority', 'Signatory title', 'text', 'Principal')]);
  put('#gPerson', [F('name', 'Full name', 'text', 'Full name', true), F('idno', T.idLabel, 'text', ''),
    F('dob', 'Date of birth', 'date'), F('blood', 'Blood group', 'select', '', false, BLOOD)]);
  put('#gType', T.fields);
  put('#gContact', [F('phone', 'Phone', 'tel', '9876543210'), F('email', 'Email', 'email', 'name@example.com'),
    F('address', 'Address', 'textarea', 'House no., street, city, PIN', true), F('valid', 'Valid till', 'date')]);
  $('#typeHead').textContent = T.head;

  $('#typeTabs').innerHTML = Object.keys(TYPES).map(k =>
    `<button type="button" data-type="${k}" class="${k === data.type ? 'on' : ''}">${TYPES[k].label}</button>`).join('');
  $('#tplList').innerHTML = TPL.map(t =>
    `<button type="button" data-tpl="${t.id}" class="${t.id === data.tpl ? 'on' : ''}"><i style="background:${t.bg}"></i>${t.name}</button>`).join('');
}

/* ---------- card ---------- */
const rowsHTML = list => list.filter(r => r[1]).map(r =>
  `<div class="r"><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('');
const val = (f) => f.type === 'date' ? fmt(data[f.key]) : data[f.key];

function render() {
  const T = TYPES[data.type];
  const role = data.designation && T.fields.some(f => f.key === 'designation') ? data.designation : T.role;

  const frontRows = [
    ...T.fields.filter(f => f.key !== 'designation' && !f.back).map(f => [f.short, val(f)]),
    ['Date of Birth', fmt(data.dob)], ['Blood Group', data.blood], ['Phone', data.phone]
  ];
  const backRows = [
    ...T.fields.filter(f => f.back).map(f => [f.short, val(f)]),
    ['Email', data.email], ['Address', data.address], ['Valid Till', fmt(data.valid)]
  ];

  const logo = data.logo ? `<img class="logo" src="${data.logo}" alt="">` : '';
  const photo = data.photo ? `<img src="${data.photo}" alt="Photo">` : PERSON_PLACEHOLDER;

  $('#front').innerHTML = `
    <div class="face" id="faceFront" data-t="${data.tpl}">
      <div class="hdr">${logo}<div class="inst"><b>${esc(data.inst || 'Institute name')}</b><span>${esc(data.instSub)}</span></div></div>
      <div class="ph">${photo}</div>
      <h3 class="nm">${esc(data.name || 'Full name')}</h3>
      <p class="role">${esc(role)}</p>
      <dl class="rows">${rowsHTML(frontRows)}</dl>
      <div class="idbar"><span>${esc(T.idLabel)}</span><b>${esc(data.idno || '-')}</b></div>
    </div>`;

  $('#back').innerHTML = `
    <div class="face" id="faceBack" data-t="${data.tpl}">
      <div class="bhdr"><b>${esc(data.inst || 'Institute name')}</b></div>
      <div class="qrwrap" id="qrBox"></div>
      <p class="qcap">Scan to verify this card</p>
      <dl class="rows">${rowsHTML(backRows)}</dl>
      <p class="terms">This card is the property of ${esc(data.inst || 'the issuing institute')}. It is not transferable and must be carried at all times. If found, please return it to the address above.</p>
      <div class="sign"><div>${esc(data.authority || 'Authorised Signatory')}</div></div>
    </div>`;

  makeQR();
  try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* storage full, ignore */ }
}

function makeQR() {
  const box = $('#qrBox');
  if (typeof QRCode === 'undefined') { box.innerHTML = '<small>QR library not loaded. Check your internet connection.</small>'; return; }
  const T = TYPES[data.type];
  const text = [T.label, 'ID:' + (data.idno || '-'), data.name, data.inst, data.valid ? 'Valid:' + fmt(data.valid) : '']
    .filter(Boolean).join(' | ').slice(0, 170);
  try {
    new QRCode(box, { text, width: 130, height: 130, correctLevel: QRCode.CorrectLevel.M });
  } catch (e) {
    box.innerHTML = '<small>Text too long for QR. Shorten the name or institute.</small>';
  }
}

/* ---------- events ---------- */
$('#form').addEventListener('input', e => {
  const t = e.target;
  if (!t.name || t.type === 'file') return;
  data[t.name] = t.value;
  render();
});

function readImage(input, key) {
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => { data[key] = rd.result; render(); };
    rd.readAsDataURL(file);
  });
}
readImage($('#photoIn'), 'photo');
readImage($('#logoIn'), 'logo');

$('#typeTabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-type]');
  if (!b || b.dataset.type === data.type) return;
  const prev = TYPES[data.type].sample, next = TYPES[b.dataset.type];
  // clear fields of the old type, keep what the user typed in shared fields
  TYPES[data.type].fields.forEach(f => delete data[f.key]);
  if (!data.inst || data.inst === prev.inst) data.inst = next.sample.inst;
  if (!data.authority || data.authority === prev.authority) data.authority = next.sample.authority;
  if (data.name === prev.name) data.name = next.sample.name;
  if (data.idno === prev.idno) data.idno = next.sample.idno;
  next.fields.forEach(f => { data[f.key] = next.sample[f.key] || ''; });
  data.type = b.dataset.type;
  buildForm(); render();
});

$('#tplList').addEventListener('click', e => {
  const b = e.target.closest('button[data-tpl]');
  if (!b) return;
  data.tpl = b.dataset.tpl;
  document.querySelectorAll('#tplList button').forEach(x => x.classList.toggle('on', x === b));
  render();
});

$('#clearBtn').addEventListener('click', () => {
  data = { type: data.type, tpl: data.tpl, photo: '', logo: '' };
  $('#photoIn').value = ''; $('#logoIn').value = '';
  buildForm(); render();
});

/* ---------- download and print ---------- */
async function download(sel, name) {
  if (typeof html2canvas === 'undefined') { alert('Download library not loaded. Check your internet connection.'); return; }
  try {
    const canvas = await html2canvas($(sel), { scale: 3, backgroundColor: null, useCORS: true });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${(data.name || 'id-card').replace(/\s+/g, '-').toLowerCase()}-${name}.png`;
    a.click();
  } catch (e) { alert('Could not create the image. Please try again.'); }
}
$('#dlFront').addEventListener('click', () => download('#faceFront', 'front'));
$('#dlBack').addEventListener('click', () => download('#faceBack', 'back'));
$('#printBtn').addEventListener('click', () => window.print());

/* ---------- start ---------- */
buildForm();
render();