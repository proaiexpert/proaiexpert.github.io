const lang = document.documentElement.lang;
const ru = lang === 'ru';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (node, query) => node.querySelector(query);
const all = (node, query) => Array.from(node.querySelectorAll(query));

// The fixture uses normalized, whole-dollar amounts and a common currency code.
const desk = document.querySelector('#proof');
const rows = all(desk, '[data-field]');
const samples = all(desk, '[data-sample]');
const scales = all(desk, '.ix-track');
const check = (a, b) => !a || !b ? 'missing' : a === b ? 'same' : 'different';
function route(missing, differs) {
  if (missing) return 'verify';
  if (differs) return 'review';
  return 'match';
}
// Display the actual branches used below. No payment or network API is involved.
const code = $(desk,'[data-code]');
const lines = route.toString().split('\n').slice(1,-1).map(source => {
  const line = document.createElement('span');
  line.textContent = source.trim();
  code.append(line);
  return line;
});
code.hidden = false;
const results = ru ? {
  match:['Можно согласовать','Все поля совпали. Решение об оплате принимает человек.'],
  review:['Задача бухгалтеру','Суммы расходятся. Проверить счёт и запись в учёте.'],
  verify:['Сверка приостановлена','Запросить код поставщика. Совпадения суммы недостаточно.']
} : {
  match:['Ready for approval','All fields match. A person decides whether to pay.'],
  review:['Flag for accounting','The totals differ. Check the invoice against the ledger.'],
  verify:['Pause the check','Request the vendor ID. The amount alone is insufficient.']
};
function compare(index) {
  const sample = samples[index];
  for (const message of samples) message.hidden = sample !== message;
  const checks = rows.map((row,i) => {
    const value = sample.dataset[row.dataset.field];
    const status = check(row.cells[1].textContent, value);
    row.cells[2].textContent = value || '—';
    row.dataset.check = scales[i].dataset.check = status;
    return status;
  });
  const match = route(checks.includes('missing'), checks.includes('different'));
  for (const line of lines) {
    const active = line.textContent.includes("'" + match + "'");
    line.classList.toggle('ix-executed', active);
    if (active) line.setAttribute('aria-current','step');
    else line.removeAttribute('aria-current');
  }
  const count = checks.filter(status => status === 'same').length;
  desk.dataset.match = match;
  $(desk,'[data-count]').textContent = ru ? 'Совпало ' + count + ' из 4' : count + ' of 4 match';
  $(desk,'.ix-result b').textContent = results[match][0];
  $(desk,'.ix-result p').textContent = results[match][1];
  if (!reduced.matches) {
    for (const el of [sample, $(desk,'.ix-result')]) {
      el.getAnimations().forEach(motion => motion.cancel());
      el.animate?.([{translate:'0 8px', opacity:.3},{translate:'none',opacity:1}],{duration:390,easing:'ease-out'});
    }
  }
}
compare(0);

const sections = all(document, '[data-story]');
const live = new Set();
const manual = new Set();
const flow = document.querySelector('#capabilities');
const spreads = all(flow,'[data-case]');
function selectExample(index) {
  spreads.forEach((spread,i) => {
    spread.setAttribute('aria-hidden', String(!reduced.matches && i !== index));
  });
}

function stage(section,index) {
  const old = +section.dataset.step;
  if (index === old) return;
  section.dataset.step = String(index);
  for (const control of all(section, '[data-seek]')) {
    control.setAttribute('aria-pressed', String(+control.dataset.seek === index));
  }
  for (const item of all(section,'.ix-captions [data-beat]')) {
    item.setAttribute('aria-hidden',String(+item.dataset.beat !== index));
  }
  if (section === flow) selectExample(index);
  if (section === desk) compare(index);
  if (section.id === 'governance') {
    section.dataset.phase = String(index);
    if (reduced.matches) return;
    const pages = all(section,'.r8-sheet');
    for (const page of pages) {
      page.getAnimations().filter(a=>a.id === 'lift').forEach(a => a.cancel());
    }
    pages[index].animate?.([
      {translate:'0 4%'}, {translate:'0 -15%',offset:.42}, {translate:'0 0'}
    ],{id:'lift',duration:740,easing:'cubic-bezier(.24,.64,.22,1)'});
  }
}
for (const section of sections) {
  const controls = all(section,'[data-seek]');
  controls.forEach(control => control.addEventListener('click', () => {
    manual.add(section);
    stage(section,+control.dataset.seek);
  }));
}
// Scrolling turns the sheets. Only the reader opens or closes the text.
const pilot = document.querySelector('#governance');
const rollout = document.querySelector('.ix-deploy');
all(pilot,'details').forEach((page,i) => {
  page.addEventListener('toggle', () => {
    if (page.open) {
      manual.add(pilot);
      stage(pilot,i);
    } else if (!$(pilot,'details[open]')) {
      manual.delete(pilot);
    }
  });
});
let frame = 0;
function draw() {
  frame = 0;
  if (reduced.matches) return;
  const updates = [];
  for (const section of live) {
    const box = section.getBoundingClientRect();
    const scene = $(section,'.ix-stage');
    const height = scene.offsetHeight;
    // In one column the disk moves with the page. Finish while the controls
    // are still visible, without adding any scroll distance before the FAQ.
    if (section === rollout && getComputedStyle(scene).position !== 'sticky') {
      const start = Math.max(innerHeight - height, innerHeight * .35);
      const progress = (start - box.top) / start;
      updates.push([section,Math.min(1,Math.max(0,progress))]);
      continue;
    }
    const span = Math.min(innerHeight,height);
    const leading = Math.max(0,Math.min(72,innerHeight-height));
    const travel = Math.max(1,box.height - span);
    const ratio = (leading - box.top + .05*span)/(travel + .1*span);
    updates.push([section,Math.min(1,Math.max(0,ratio))]);
  }
  for (const [section,progress] of updates) {
    if (manual.has(section)) continue;
    section.style.setProperty('--progress',progress.toFixed(4));
    stage(section,Math.round(progress*(+section.dataset.count-1)));
  }
}
function schedule() {
  if (!frame && !reduced.matches && live.size) frame = requestAnimationFrame(draw);
}
function sizeStage(section) {
  const scene = $(section,'.ix-stage');
  const free = innerHeight - scene.offsetHeight;
  scene.classList.toggle('ix-tall', free < 62);
  scene.style.setProperty('--fit', Math.min(62, free) + 'px');
}
function configure() {
  for (const section of sections) {
    const nav = $(section,'[data-seek]')?.parentElement;
    if (nav) nav.hidden = reduced.matches && section !== desk;
    const items = all(section,'.ix-captions [data-beat]');
    items.forEach((el,i) => el.setAttribute('aria-hidden',String(!reduced.matches && i !== +section.dataset.step)));
    if (section === flow) selectExample(+section.dataset.step);
    section.dataset.count = items.length || all(section,'[data-seek]').length || 3;
    section.classList.toggle('ix-on', !reduced.matches);
    sizeStage(section);
  }
  schedule();
}
$(desk,'.ix-nav').hidden = false;
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) live.add(entry.target);
      else {
        live.delete(entry.target);
        // Only reset the explanatory scenes on a fresh visit. Keep user choices.
        if (entry.target !== desk && entry.target !== pilot) manual.delete(entry.target);
      }
    }
    schedule();
  },{rootMargin:'22% 0px'});
  sections.forEach(section=>observer.observe(section));
  const reveal = new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('r8-appear');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin:'0px 0px -7%'});
  all(document,'.ix-header,.r8-intro,.ix-fabric,.ix-dial,.ix-launch,.r8-folio,.r8-schedule,.ix-elevation').forEach(el=>reveal.observe(el));
  if ('ResizeObserver' in window) {
    const resize = new ResizeObserver(entries=>{
      for (const entry of entries) sizeStage(entry.target.parentElement);
      schedule();
    });
    sections.forEach(section=>resize.observe($(section,'.ix-stage')));
  }
  configure();
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',() => {sections.forEach(sizeStage);schedule();},{passive:true});
  reduced.addEventListener?.('change',configure);
}

const decision = document.querySelector('#protocol');
// The approved schedule is separate from the proposal.
const weekdays = lang === 'ru'
  ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const labels = lang === 'ru'
  ? { waiting:'На проверке', approved:'Согласовано', held:'Без переноса' }
  : { waiting:'Pending', approved:'Approved', held:'Unchanged' };

function setFlap(slot, value) {
  const previous = slot.textContent;
  if (previous === value) return;
  slot.textContent = value;
  slot.parentElement.querySelector('.r8-leaf')?.remove();
  if (reduced.matches || !slot.animate) return;
  const leaf = document.createElement('span');
  leaf.setAttribute('aria-hidden', 'true');
  leaf.className = 'r8-leaf';
  leaf.textContent = previous;
  slot.after(leaf);
  const turn = leaf.animate([
    { transform:'rotateX(0)', filter:'brightness(1)' },
    { transform:'rotateX(-89deg)', filter:'brightness(.4)' }
  ], { duration:240, easing:'ease-in', fill:'forwards' });
  turn.onfinish = () => leaf.remove();
  slot.animate([{ transform:'rotateX(89deg)' }, { transform:'rotateX(0)' }],
    { delay:230, duration:315, easing:'cubic-bezier(.2,.72,.25,1)', fill:'backwards' });
}

// The sample uses weekday indices in one work week. A calendar change requires
// both a full working day of lead time and an explicit approval.
const current = +$(decision,'[data-handoff]').dataset.day;
const approve = $(decision,'[data-choice=approved]');
const target = +approve.dataset.day;
const choices = all(decision,'[data-slot]');
const slots = $(decision,'.ix-slot');
const option = $(decision,'.ix-option');
const actions = $(decision,'.r8-actions');
const outcome = document.createElement('p');
outcome.className = 'ix-outcome';
outcome.hidden = true;
$(decision,'.ix-brief').append(outcome);
let proposedDay;
const eligible = () => proposedDay + 1 <= target && target < current;
function propose(day) {
  proposedDay = day;
  for (const choice of choices) choice.setAttribute('aria-pressed', String(+choice.dataset.slot === day));
  approve.disabled = !eligible();
  option.textContent = eligible()
    ? (ru ? 'После проверки в среду можно сдать в четверг.' : 'A Wednesday review leaves a day before Thursday’s handoff.')
    : (ru ? 'Проверка в четверг. Ближайшая сдача — пятница.' : 'With a Thursday review, Friday is the earliest handoff.');
}
function decide(choice) {
  if (choice === 'approved' && !eligible()) return;
  const waiting = choice === 'waiting';
  const ready = choice === 'approved';
  decision.dataset.state = choice;
  outcome.hidden = waiting;
  slots.hidden = !waiting;
  option.hidden = !waiting;
  outcome.textContent = ready
    ? (ru ? 'График изменён. Черновик готов к проверке.' : 'Schedule updated. The draft is ready for review.')
    : (ru ? 'Перенос отклонён. В черновике сохранён исходный срок.' : 'Change declined. The draft keeps the original deadline.');
  if (waiting) propose(+choices[0].dataset.slot);
  $(decision,'[data-indicator]').textContent = labels[choice];
  setFlap($(decision,'[data-review]'), ready ? weekdays[proposedDay] : '···');
  setFlap($(decision,'[data-handoff]'), weekdays[ready ? target : current]);
  for (const message of all(decision,'[data-result]')) message.hidden = message.dataset.result !== choice;
  for (const button of actions.children) button.hidden = (button.dataset.choice === 'waiting') === waiting;
  $(decision,waiting ? '[data-slot]' : '[data-choice=waiting]').focus({preventScroll:true});
}
slots.hidden = actions.hidden = false;
propose(+choices[0].dataset.slot);
for (const choice of choices) choice.addEventListener('click', () => {
  if (!slots.hidden) propose(+choice.dataset.slot);
});
actions.addEventListener('click', event => {
  const button = event.target.closest('button[data-choice]');
  if (button && !button.hidden && !button.disabled) decide(button.dataset.choice);
});