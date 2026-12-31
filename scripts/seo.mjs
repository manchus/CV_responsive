// Run after a clean Angular production build with Node 22.18+ or 24.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { languages, origin, projects, preview } from '../src/app/services/previews.ts';

const out = 'dist/responsive/browser';
const shell = await readFile(out + '/index.html', 'utf8');
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
async function list(path, fields) {
  const url = new URL('https://firestore.googleapis.com/v1/projects/moncv-47e4d/databases/(default)/documents/' + path);
  for (const key of fields) url.searchParams.append('mask.fieldPaths', key);
  const result = [];
  do {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw Error(path + ' HTTP ' + response.status);
    const page = await response.json();
    result.push(...page.documents ?? []);
    if (!page.nextPageToken) break;
    url.searchParams.set('pageToken', page.nextPageToken);
  } while (true);
  if (!result.length) throw Error('No public data for ' + path);
  return result;
}
const posts = await list('posts', ['title', 'summary', 'imageUrl', 'lang']);
const urls = [];
const pages = new Map();
for (const lang of languages) {
  const rows = await list('hv_' + lang + '/projects/project', ['n', 'caseStudy.title', 'caseStudy.summary']);
  for (const path of ['resume', 'posts', 'projects', 'infrastructure']) add(path);
  for (const row of rows) {
    const slug = projects[row.fields?.n?.stringValue];
    const study = row.fields?.caseStudy?.mapValue.fields;
    if (slug && study) add('projects/' + slug, study.title.stringValue, study.summary.stringValue);
  }
  for (const slug of Object.values(projects)) {
    if (!pages.has(lang + '/projects/' + slug)) throw Error('Missing project ' + lang + '/' + slug);
  }
  for (const { name, fields } of posts) {
    const id = name.split('/').pop();
    if (!/^[\w-]+$/.test(id)) throw Error('Unsupported article ID');
    add('post/' + id, fields.title.stringValue, fields.summary.stringValue, fields.imageUrl?.stringValue);
  }

  function add(path, ...args) {
    const data = preview(path, lang, ...args);
    const { heading, tags, links, url, name, description } = data;
    urls.push(url);
    const head = [
      '<title>' + escape(heading) + '</title>',
      ...Object.entries(tags).map(([key, value]) =>
        `<meta data-seo ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`),
      `<link data-seo rel="canonical" href="${url}">`,
      ...[...languages, 'x-default'].map((l, i) =>
        `<link data-seo rel="alternate" hreflang="${l}" href="${links[i + 1]}">`)
    ].join('\n');
    const html = shell.replace(/<html lang="en"/, '<html lang="' + lang + '"')
      .replace(/<title>.*?<\/title>/, () => head)
      .replace('<app-root></app-root>', () => '<app-root><noscript><h1>' + escape(name)
        + '</h1><p>' + escape(description) + '</p></noscript></app-root>');
    pages.set(lang + '/' + path, html);
    if (lang === 'en') pages.set(path, html);
  }
}
pages.set('index', pages.get('resume'));
for (const route of ['login', 'admin', 'create']) {
  pages.set(route, shell.replace('</head>', '<meta data-seo name="robots" content="noindex"></head>'));
}
for (const [path, html] of pages) {
  const file = out + '/' + path + '.html';
  await mkdir(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  await writeFile(file, html);
}
await writeFile(out + '/sitemap.xml', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(url => '<url><loc>' + url + '</loc></url>').join('\n') + '\n</urlset>');
await writeFile(out + '/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
console.log(urls.length, 'localized URLs generated');
