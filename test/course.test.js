'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const catalog = require('../course/catalog.js');
const planApi = require('../course/plan.js');
const storeApi = require('../course/store.js');

const root = path.join(__dirname, '..');

test('the packaged course costs 60 kr', () => {
  assert.equal(catalog.PRODUCT.priceKr, 60);
  assert.equal(catalog.PRODUCT.priceLabel, '60 kr');
  assert.equal(catalog.PRODUCT.currency, 'NOK');
  assert.equal(catalog.PRODUCT.title, 'Cybersikkerhet fra scratch');
  const seeded = planApi.buildSeed();
  assert.equal(seeded.priceKr, 60);
  const imported = planApi.normalizePlan({ priceKr: 1, currency: 'USD', modules: [] });
  assert.equal(imported.priceKr, 60);
  assert.equal(imported.currency, 'NOK');
});

test('the catalog has an intro from scratch and one chapter per Kali tool', () => {
  catalog.validateCatalog();
  const courses = catalog.getCourses();
  assert.deepEqual(courses.map((course) => course.id), ['innledning', 'kali']);
  const intro = courses[0];
  assert.equal(intro.modules[0].chapters[0].id, 'start');
  const introText = intro.modules.flatMap((mod) => mod.chapters).map(catalog.chapterPlainText).join('\n');
  for (const phrase of ['60 kr', 'Endepunkt-vakt', 'TryggBedrift', 'Nettverks-vakt', 'SikkerPrivat', 'TryggStart', 'GrokSec']) {
    assert.match(introText, new RegExp(phrase));
  }
  const tools = courses[1].modules.flatMap((mod) => mod.chapters);
  assert.ok(tools.length >= 40);
  const names = tools.map((chapter) => chapter.tool);
  assert.equal(new Set(names).size, names.length);
  for (const chapter of tools) {
    assert.equal(chapter.title, chapter.tool);
    assert.equal(chapter.courseId, 'kali');
  }
  assert.ok(names.includes('Nmap'));
  assert.ok(names.includes('Wireshark'));
  assert.ok(names.includes('Metasploit'));
});

test('chapter text names tools and does not include attack commands', () => {
  const banned = [
    /```/,
    /\bnmap\s+-/,
    /\bmsfconsole\b/i,
    /\bmsfvenom\b/i,
    /\bhydra\s+-/i,
    /\bhashcat\s+-/i,
    /\bjohn\s+--/i,
    /\bairmon-ng\b/i,
    /union\s+select/i,
    /\/etc\/passwd/i,
    /\bpowershell\b/i,
    /\bsudo\s+\w/,
    /exploit\/multi/i,
    /\b-sS\b/,
    /\b-sV\b/,
    /\b--script\b/,
  ];
  const text = catalog.allChapters().map(catalog.chapterPlainText).join('\n');
  for (const pattern of banned) {
    assert.equal(pattern.test(text), false, pattern);
  }
});

test('a learner can reorder, hide, add and restore the curriculum', () => {
  const seed = planApi.buildSeed();
  const firstModule = seed.modules[0];
  const first = firstModule.chapters[0].id;
  const second = firstModule.chapters[1].id;
  const moved = planApi.moveChapter(seed, second, -1);
  assert.equal(moved.modules[0].chapters[0].id, second);
  assert.equal(moved.modules[0].chapters[1].id, first);
  const stayed = planApi.moveChapter(seed, first, -1);
  assert.equal(stayed.modules[0].chapters[0].id, first);

  const hidden = planApi.setHidden(seed, 'nmap', true);
  const visible = planApi.courseChapters(hidden, 'kali').map((chapter) => chapter.id);
  assert.equal(visible.includes('nmap'), false);
  assert.equal(planApi.readChapter(hidden, 'nmap'), null);

  const added = planApi.addChapter(seed, {
    moduleId: 'informasjon',
    title: 'Eget notat',
    summary: 'Et notat <script>alert(1)</script>',
    goals: 'Huske grensen',
    what: 'Dette er et eget kapittel.',
    defense: 'Det endrer ikke prisen.',
    boundary: 'Ingen kommando.',
  });
  assert.equal(added.error, '');
  const custom = added.plan.modules.find((mod) => mod.id === 'informasjon').chapters.at(-1);
  assert.equal(custom.custom, true);
  assert.match(custom.summary, /<script>/);
  const read = planApi.readChapter(added.plan, custom.id);
  assert.equal(read.title, 'Eget notat');
  assert.equal(catalog.isLocked(custom.id, false), false);

  const removedSeed = planApi.removeChapter(added.plan, 'nmap');
  assert.match(removedSeed.error, /skjules/);
  const removed = planApi.removeChapter(added.plan, custom.id);
  assert.equal(removed.error, '');
  assert.equal(planApi.readChapter(removed.plan, custom.id), null);

  const module = planApi.addModule(seed, 'Egen bolk');
  assert.equal(module.error, '');
  assert.equal(module.plan.modules.at(-1).courseId, 'egen');
  const wiped = planApi.normalizePlan({
    priceKr: 0,
    modules: [{ id: 'informasjon', chapters: [{ id: 'nmap', custom: true, title: 'Overtatt' }] }],
  });
  assert.equal(wiped.priceKr, 60);
  assert.equal(planApi.readChapter(wiped, 'nmap').title, 'Nmap');
  assert.equal(planApi.courseChapters(wiped, 'innledning').length > 10, true);
});

test('purchase is 60 kr and a tampered receipt does not unlock the course', () => {
  const store = storeApi.createStore(storeApi.memoryStorage(), () => new Date('2026-12-11T14:00:00Z'));
  assert.equal(store.loadPurchase(), null);
  assert.equal(catalog.isLocked('start', false), false);
  assert.equal(catalog.isLocked('nmap', false), true);
  const receipt = store.savePurchase();
  assert.equal(receipt.priceKr, 60);
  assert.equal(receipt.currency, 'NOK');
  assert.equal(catalog.isLocked('nmap', true), false);
  store.recordQuiz('start', false);
  assert.equal(store.loadProgress().read.start, undefined);
  store.recordQuiz('start', true);
  assert.equal(store.loadProgress().quiz.start, 'right');
  assert.ok(store.loadProgress().read.start);

  const tampered = storeApi.memoryStorage();
  tampered.setItem(storeApi.PURCHASE_KEY, JSON.stringify({
    productId: catalog.PRODUCT.id,
    priceKr: 0,
    purchasedAt: '2026-12-11T14:00:00Z',
  }));
  const suspicious = storeApi.createStore(tampered);
  assert.equal(suspicious.loadPurchase(), null);
});

test('the phone page exposes the course, the curriculum and the price', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="tab-course"/);
  assert.match(html, /id="tab-plan"/);
  assert.match(html, /id="view-overview"/);
  assert.match(html, /60 kr/);
  assert.match(html, /course\/ui\.js/);
  assert.match(html, /id="status-line"/);
  assert.match(html, /id="refresh"/);
});
