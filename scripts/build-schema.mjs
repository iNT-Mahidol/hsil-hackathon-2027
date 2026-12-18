// Writes the schema.org JSON-LD (Event + FAQPage) and the share/canonical tags (between <!-- seo --> and
// <!-- /seo -->) into the <head> of index.html and en/index.html, built from the page itself (h1, title,
// meta description, FAQ) so they never drift from the copy.
// FAQ answers marked data-mock (unconfirmed) are left out: search engines and AI answers should only
// quote confirmed facts. The exporter carries the block to meta.php; the theme adds url and image.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [
  { src: 'index.html', lang: 'th', prefix: '' },
  { src: 'en/index.html', lang: 'en', prefix: '../' },
];

// Production URLs (the WordPress pages). The Vercel copy canonicalises to these. Change the slug here only.
export const URLS = {
  th: 'https://int.mahidol.ac.th/events/harvard-hsil-hackathon-2027/',
  en: 'https://int.mahidol.ac.th/en/events/harvard-hsil-hackathon-2027/',
};
const SITE_NAME = { th: 'มหาวิทยาลัยมหิดล', en: 'Mahidol University' };
const LOCALE = { th: 'th_TH', en: 'en_US' };
const OG_IMAGE_ALT = {
  th: 'Harvard HSIL Hackathon 2027 by Mahidol University | Thailand Hub วันที่ 9–10 เมษายน 2570 ณ กรุงเทพมหานคร',
  en: 'Harvard HSIL Hackathon 2027 by Mahidol University | Thailand Hub, 9–10 April 2027, Bangkok',
};

// Confirmed event facts (dates also in js/main.js HACKATHON_START_UTC)
const EVENT = { startDate: '2027-04-09', endDate: '2027-04-10' };
const PLACE = { th: 'กรุงเทพมหานคร', en: 'Bangkok' };
const ORGANIZER = {
  th: { name: 'มหาวิทยาลัยมหิดล', alternateName: 'Mahidol University' },
  en: { name: 'Mahidol University', alternateName: 'มหาวิทยาลัยมหิดล' },
};

const APPLY_URL = readFileSync(join(ROOT, 'js/main.js'), 'utf8').match(/const APPLY_URL = '([^']+)'/)?.[1];

const LD_JSON = /<script type="application\/ld\+json">[\s\S]*?<\/script>\n/;

const text = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

function faqOf(html) {
  const items = [...html.matchAll(/<details class="faq__item"><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
  return items
    .filter(([, , answer]) => !answer.includes('data-mock'))
    .map(([, q, a]) => ({ '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(a) } }));
}

const esc = (s) => s.replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;');

export function schemaFor(html, lang) {
  const name = text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const opensAt = html.match(/data-registration-open-at="([^"]+)"/)?.[1];
  // A hidden FAQ section stays out of the structured data (Google rejects markup for content users can't see).
  const faqHidden = /<section id="faq"[^>]*\bhidden\b/.test(html);
  const faq = faqHidden ? [] : faqOf(html);
  if (!name || !description || (!faqHidden && !faq.length)) throw new Error(`missing h1, description or confirmed FAQ (${lang})`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Event',
        name,
        description,
        inLanguage: lang,
        url: URLS[lang],
        ...EVENT,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        isAccessibleForFree: true,
        location: {
          '@type': 'Place',
          name: PLACE[lang],
          address: { '@type': 'PostalAddress', addressLocality: 'Bangkok', addressCountry: 'TH' },
        },
        organizer: { '@type': 'CollegeOrUniversity', '@id': 'https://mahidol.ac.th/#organization', ...ORGANIZER[lang], url: 'https://mahidol.ac.th/' },
        // Free registration through the form in js/main.js, open from the page's data-registration-open-at.
        ...(APPLY_URL && opensAt
          ? { offers: { '@type': 'Offer', price: 0, priceCurrency: 'THB', url: APPLY_URL, validFrom: opensAt } }
          : {}),
      },
      ...(faq.length ? [{ '@type': 'FAQPage', inLanguage: lang, mainEntity: faq }] : []),
    ],
  };
}

// Replaces the page's JSON-LD block, or inserts it before the hreflang links. "<" is escaped so the
// JSON can never close the <script> element.
export function withSchema(html, schema) {
  const block = `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>\n`;
  if (LD_JSON.test(html)) return html.replace(LD_JSON, block);
  const at = html.indexOf('<link rel="alternate"');
  if (at < 0) throw new Error('no <link rel="alternate"> to insert the JSON-LD before');
  return html.slice(0, at) + block + html.slice(at);
}

// Canonical, hreflang (th, en, x-default = th), Open Graph and Twitter tags. og:image stays relative:
// the WordPress export needs an assets/… path and the theme prints it as an absolute URL.
export function headTags(html, lang, prefix) {
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title || !description) throw new Error(`missing <title> or description (${lang})`);
  const other = lang === 'th' ? 'en' : 'th';
  const image = `${prefix}assets/og-image.jpg`;
  return [
    `<link rel="canonical" href="${URLS[lang]}">`,
    `<link rel="alternate" hreflang="th" href="${URLS.th}">`,
    `<link rel="alternate" hreflang="en" href="${URLS.en}">`,
    `<link rel="alternate" hreflang="x-default" href="${URLS.th}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${SITE_NAME[lang]}">`,
    `<meta property="og:locale" content="${LOCALE[lang]}">`,
    `<meta property="og:locale:alternate" content="${LOCALE[other]}">`,
    `<meta property="og:url" content="${URLS[lang]}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT[lang])}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT[lang])}">`,
  ].join('\n');
}

const SEO_BLOCK = /<!-- seo -->[\s\S]*?<!-- \/seo -->/;

export function withHead(html, tags) {
  if (!SEO_BLOCK.test(html)) throw new Error('no <!-- seo --> … <!-- /seo --> block in <head>');
  return html.replace(SEO_BLOCK, () => `<!-- seo -->\n${tags}\n<!-- /seo -->`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const { src, lang, prefix } of PAGES) {
    const file = join(ROOT, src);
    const html = readFileSync(file, 'utf8');
    writeFileSync(file, withHead(withSchema(html, schemaFor(html, lang)), headTags(html, lang, prefix)));
  }
  console.log('JSON-LD and share tags written to index.html and en/index.html');
}
