import { products, routes, SITE_URL, CONTACT_EMAIL, ADDRESS, PHONE, LEGAL_NAME, BRAND_NAME, DOC_NUMBER, EFFECTIVE_ISO, FOUNDER, SUNBIZ_URL, lastmod, type Copy, type PageKey } from '../i18n/content';

// JSON-LD mirrors only what the page shows.
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const FOUNDER_ID = `${SITE_URL}/founder/#person`;
const url = (key: PageKey, t: Copy) => new URL(routes[key][t.lang], SITE_URL).href;

const organization = (t: Copy) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: BRAND_NAME,
  legalName: LEGAL_NAME,
  alternateName: ['Maxnova & Luci', 'Maxnova Luci Global'],
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/apple-touch-icon.png` },
  email: CONTACT_EMAIL,
  telephone: PHONE.replace(/[ -]/g, ''),
  address: { '@type': 'PostalAddress', streetAddress: ADDRESS.street, addressLocality: ADDRESS.city, addressRegion: ADDRESS.region, postalCode: ADDRESS.postal, addressCountry: ADDRESS.country },
  description: t.companyPage.lead,
  foundingDate: EFFECTIVE_ISO,
  foundingLocation: { '@type': 'AdministrativeArea', name: 'Florida, United States' },
  identifier: { '@type': 'PropertyValue', propertyID: 'Florida Division of Corporations Document Number', value: DOC_NUMBER, url: SUNBIZ_URL },
  areaServed: ['US', 'Latin America'],
  // Company profiles only; Walter's personal LinkedIn is never linked (it shows his employer).
  sameAs: ['https://www.linkedin.com/company/maxnova-luci-global/', 'https://www.crunchbase.com/organization/maxnova-luci-global', 'https://clutch.co/profile/maxnova-luci-global', SUNBIZ_URL],
  knowsLanguage: ['en', 'es'],
  founder: { '@id': FOUNDER_ID },
  brand: products.map((p) => ({ '@type': 'Brand', name: p.name, url: p.url })),
  // Each product site declares its own Organization with parentOrganization pointing here; this closes the loop.
  subOrganization: products.map((p) => ({
    '@type': 'Organization',
    name: p.name,
    url: p.url,
    ...(p.id === 'moyiq' ? { alternateName: 'MOY IQ' } : {}),
  })),
  knowsAbout: t.servicesPage.items.map((s) => s.title),
});

const founder = (t: Copy) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': FOUNDER_ID,
  name: FOUNDER,
  jobTitle: t.companyPage.founderRole,
  hasOccupation: { '@type': 'Occupation', name: t.lang === 'es' ? 'Ingeniero de telecomunicaciones' : 'Telecommunications engineer' },
  worksFor: { '@id': ORG_ID },
  url: `${SITE_URL}/founder/`,
  image: `${SITE_URL}/walter-la-madriz.jpg`,
  description: t.companyPage.founder[0],
});

const website = (t: Copy) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: BRAND_NAME,
  url: `${SITE_URL}/`,
  inLanguage: ['en', 'es'],
  publisher: { '@id': ORG_ID },
});

const breadcrumbs = (t: Copy, key: PageKey) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: BRAND_NAME, item: url('home', t) },
    { '@type': 'ListItem', position: 2, name: t.meta[key].title.split(' | ')[0], item: url(key, t) },
  ],
});

const faq = (items: { q: string; a: string }[], t: Copy) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: t.lang,
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const productApps = (t: Copy) =>
  products.map((p) => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${url('products', t)}#${p.id}`,
    name: p.name,
    url: p.url,
    applicationCategory: p.category,
    operatingSystem: 'Web',
    description: p.summary[t.lang],
    publisher: { '@id': ORG_ID },
    offers: { '@type': 'AggregateOffer', priceCurrency: 'USD', lowPrice: p.lowPrice, highPrice: p.highPrice, url: p.offersUrl },
  }));

const services = (t: Copy) =>
  t.servicesPage.items.map((s) => ({
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url('services', t)}#${s.id}`,
    name: s.title,
    description: s.who,
    provider: { '@id': ORG_ID },
    areaServed: ['United States', 'Latin America'],
    url: `${url('services', t)}#${s.id}`,
  }));

export function schema(t: Copy, key: PageKey): object[] {
  switch (key) {
    case 'home':
      return t.lang === 'en' ? [organization(t), website(t), founder(t)] : [organization(t), founder(t)];
    case 'products':
      return [...productApps(t), breadcrumbs(t, key)];
    case 'services':
      return [...services(t), faq(t.servicesPage.faq, t), breadcrumbs(t, key)];
    case 'company':
      return [founder(t), { '@context': 'https://schema.org', '@type': 'AboutPage', url: url('company', t), inLanguage: t.lang, mainEntity: { '@id': ORG_ID }, dateModified: lastmod.company }, faq(t.companyPage.faq, t), breadcrumbs(t, key)];
    case 'studio':
      return [
        { '@context': 'https://schema.org', '@type': 'Article', headline: t.studioPage.h1, inLanguage: t.lang, url: url('studio', t), datePublished: lastmod.studio, dateModified: lastmod.studio, author: { '@id': FOUNDER_ID }, publisher: { '@id': ORG_ID }, about: { '@id': ORG_ID }, mentions: products.map((p) => ({ '@type': 'SoftwareApplication', name: p.name, url: p.url })) },
        faq(t.studioPage.sections.map((s) => ({ q: s.h, a: s.p.join(' ') })), t),
        breadcrumbs(t, key),
      ];
    case 'founder':
      return [
        { '@context': 'https://schema.org', '@type': 'ProfilePage', url: url('founder', t), inLanguage: t.lang, dateModified: lastmod.founder, mainEntity: { ...founder(t), '@context': undefined, description: t.founderPage.lead, url: url('founder', t) } },
        breadcrumbs(t, key),
      ];
    default:
      return [breadcrumbs(t, key)];
  }
}
