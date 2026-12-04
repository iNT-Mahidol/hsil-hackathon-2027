import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemaFor, withSchema, headTags, withHead, URLS } from './build-schema.mjs';

const PAGE = `<!doctype html><html><head>
<title>T</title>
<meta name="description" content="Desc">
<link rel="alternate" hreflang="th" href="/">
</head><body>
<h1 id="hero-title"><span>Mahidol x Harvard</span> <span>Hackathon</span> <span class="sr-only">2027</span></h1>
<details class="faq__item"><summary>Is it free?</summary><p>Yes, <span lang="en">no</span> fee.</p></details>
<details class="faq__item"><summary>Minimum age?</summary><p data-mock>15</p></details>
</body></html>`;

test('builds Event from h1 and description, FAQ without data-mock answers', () => {
  const [event, faq] = schemaFor(PAGE, 'en')['@graph'];
  assert.equal(event['@type'], 'Event');
  assert.equal(event.name, 'Mahidol x Harvard Hackathon 2027');
  assert.equal(event.description, 'Desc');
  assert.equal(event.startDate, '2027-04-09');
  assert.equal(event.organizer.name, 'Mahidol University');
  assert.deepEqual(faq.mainEntity, [
    { '@type': 'Question', name: 'Is it free?', acceptedAnswer: { '@type': 'Answer', text: 'Yes, no fee.' } },
  ]);
});

test('fails loudly without a confirmed FAQ', () => {
  assert.throws(() => schemaFor(PAGE.replace(/<details[\s\S]*?free[\s\S]*?<\/details>/, ''), 'en'), /confirmed FAQ/);
});

test('inserts before hreflang once, then replaces in place', () => {
  const once = withSchema(PAGE, { a: 1 });
  assert.match(once, /<script type="application\/ld\+json">\{"a":1\}<\/script>\n<link rel="alternate"/);
  const twice = withSchema(once, { a: 2 });
  assert.equal((twice.match(/ld\+json/g) ?? []).length, 1);
  assert.match(twice, /\{"a":2\}/);
});

test('escapes < so the JSON cannot close the script element', () => {
  assert.match(withSchema(PAGE, { a: '</script>' }), /"\\u003c\/script>"/);
});

test('leaves out the FAQPage while the FAQ section is hidden', () => {
  const graph = schemaFor(`<section id="faq" hidden class="section">${PAGE}</section>`, 'en')['@graph'];
  assert.deepEqual(graph.map((n) => n['@type']), ['Event']);
});

test('Event carries the page URL and a free offer once the page states when registration opens', () => {
  const [event] = schemaFor(PAGE.replace('<body>', '<body data-registration-open-at="2026-12-01T00:00:00+07:00">'), 'en')['@graph'];
  assert.equal(event.url, URLS.en);
  assert.equal(event.offers.price, 0);
  assert.equal(event.offers.validFrom, '2026-12-01T00:00:00+07:00');
  assert.match(event.offers.url, /^https:\/\//);
  assert.equal(schemaFor(PAGE, 'en')['@graph'][0].offers, undefined);
});

test('writes canonical, hreflang and share tags into the seo block, idempotently', () => {
  const page = PAGE.replace('</head>', '<!-- seo -->\n<!-- /seo -->\n</head>');
  const once = withHead(page, headTags(page, 'th', ''));
  assert.match(once, new RegExp(`<link rel="canonical" href="${URLS.th}">`));
  assert.match(once, new RegExp(`hreflang="x-default" href="${URLS.th}"`));
  assert.match(once, /<meta property="og:locale" content="th_TH">\n<meta property="og:locale:alternate" content="en_US">/);
  assert.match(once, /<meta property="og:image" content="assets\/og-image.jpg">/);
  assert.match(once, /<meta name="twitter:card" content="summary_large_image">/);
  assert.equal(withHead(once, headTags(page, 'th', '')), once);
  assert.throws(() => withHead(PAGE, ''), /seo/);
});
