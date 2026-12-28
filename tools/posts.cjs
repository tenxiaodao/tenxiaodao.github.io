const fs = require('node:fs');
const path = require('node:path');
const { isMap, isSeq, isScalar, parseDocument } = require('yaml');
const { pinyin } = require('pinyin-pro');

const fields = ['title', 'date', 'updated', 'tags', 'categories', 'series',
  'cover', 'aside', 'sticky', 'permalink', 'slug'];

function makeSlug(title) {
  return pinyin(title, { type: 'array', toneType: 'none', nonZh: 'consecutive', v: true })
    .join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'post';
}

function timestamp(now) {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 19).replace('T', ' ');
}

function readPost(file, source) {
  const text = source.replace(/^\uFEFF/, '');
  const eol = text.match(/\r?\n/)?.[0] || '\n';
  // Hexo 也接受只有结尾分隔线的旧式头。普通正文中的分隔线不能当作文章头。
  const start = text.match(/^---[ \t]*\r?\n/);
  const legacy = /^(?:title|layout|date|tags|categories|permalink|slug):[ \t]/.test(text);
  const rest = start ? text.slice(start[0].length) : text;
  const end = (start || legacy) && rest.match(/^---[ \t]*(?:\r?\n|$)/m);
  if (!end && /^(?:---|;;;)/.test(text)) {
    throw new Error(file + ' 的文章头未闭合或不是 YAML');
  }
  const doc = parseDocument(end ? rest.slice(0, end.index).replace(/\r\n/g, '\n') : '');
  if (doc.errors.length) throw new Error(file + ' 的 YAML 有误\n' + doc.errors[0].message);
  if (doc.contents === null) doc.contents = doc.createNode({});
  if (!isMap(doc.contents)) throw new Error(file + ' 的文章头应为键值对');
  doc.contents.flow = false;
  const body = end ? rest.slice(end.index + end[0].length) : text;
  return { file, source, doc, body, eol };
}

function formatPost(post, links, { fresh = false, draft = false, now = new Date() } = {}) {
  const { file, doc, body, eol } = post;
  const title = doc.get('title') || body.match(/^#[ \t]+(.+)$/m)?.[1].trim() || path.parse(file).name;
  if (!doc.get('title')) doc.set('title', title);
  if (!draft) {
    if (!doc.get('date')) doc.set('date', timestamp(now));
    if (!doc.get('updated')) doc.set('updated', doc.get('date'));
  }
  for (const key of ['date', 'updated']) {
    const value = doc.get(key);
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) doc.set(key, value + ' 00:00:00');
  }

  // Hexo 也允许 tag / category 简写。保留多级分类和包含空格的标签。
  for (const [key, plural] of [['tag', 'tags'], ['category', 'categories']]) {
    const value = doc.get(plural);
    if (doc.has(key) && (value == null || (isSeq(value) && !value.items.length))) {
      doc.delete(plural);
      doc.contents.items.find(p => p.key.value === key).key.value = plural;
    }
  }
  const tags = doc.get('tags');
  if (!isSeq(tags)) {
    const items = tags == null || tags === '' ? [] : [doc.get('tags', true)];
    doc.set('tags', doc.createNode(items));
  } else {
    tags.items = tags.items.filter(item => !isScalar(item) || (item.value != null && item.value !== ''));
    tags.flow = !tags.items.length;
  }
  const categories = doc.get('categories');
  if (isSeq(categories) && categories.items.length === 1 && !isSeq(categories.items[0])) {
    doc.set('categories', categories.items[0]);
  }
  if (!doc.has('categories')) doc.set('categories', null);
  if (!doc.has('cover')) doc.set('cover', null);
  if (doc.get('aside') == null) doc.set('aside', false);
  if (doc.get('sticky') == null) doc.set('sticky', false);

  const permalink = doc.get('permalink');
  let slug = doc.get('slug');
  if (permalink) {
    if (!slug) doc.set('slug', permalink.replace(/^\/+|\/+$/g, ''));
  } else {
    const base = fresh || !slug ? makeSlug(String(slug || title)) : String(slug);
    slug = base;
    for (let n = 2; links.has(slug.toLowerCase()); n++) slug = base + '-' + n;
    doc.set('slug', slug);
    doc.set('permalink', '/' + slug + '/');
    links.set(slug.toLowerCase(), file);
  }

  const order = pair => {
    const index = fields.indexOf(String(pair.key));
    return index === -1 ? fields.length : index;
  };
  doc.contents.items.sort((a, b) => order(a) - order(b));
  for (const { key } of doc.contents.items) {
    if (key.spaceBefore) key.spaceBefore = false;
  }
  const yaml = doc.toString({ lineWidth: 0, nullStr: '' }).replace(/\n/g, eol);
  return '---' + eol + yaml + '---' + eol + body;
}

function readPosts(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (/^[._]/.test(entry.name)) return [];
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return readPosts(file);
    if (!entry.isFile() || !/\.md$/i.test(file)) return [];
    return [readPost(file, fs.readFileSync(file, 'utf8'))];
  });
}

function collectLinks(posts, sourceDir) {
  const links = new Map();
  // 自定义文章链接位于站点根目录，避开归档和独立页面。
  links.set('archives', 'archives');
  if (sourceDir) {
    for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
      if (entry.isDirectory() && !/^[._]/.test(entry.name)) links.set(entry.name.toLowerCase(), entry.name);
    }
  }
  for (const { file, doc } of posts) {
    const link = doc.get('permalink');
    if (!link) continue;
    const key = link.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (links.has(key)) throw new Error('永久链接重复 ' + link + '\n' + links.get(key) + '\n' + file);
    links.set(key, file);
  }
  return links;
}

function formatPosts(dir, check) {
  const posts = readPosts(dir);
  const links = collectLinks(posts, path.dirname(dir));
  // 先检查完全部文件，避免遇到格式错误时只改了一半。
  const changes = posts.map(post => ({ ...post, output: formatPost(post, links) }))
    .filter(post => post.output !== post.source);
  for (const { file, output } of changes) {
    if (!check) fs.writeFileSync(file, output);
    console.log(path.basename(file));
  }
  console.log('共 ' + posts.length + ' 篇，' + (check ? '需整理 ' : '已整理 ') + changes.length + ' 篇');
  return changes.length;
}

if (require.main === module) {
  const check = process.argv.includes('--check');
  const count = formatPosts(path.join(__dirname, '../source/_posts'), check);
  if (check && count) process.exitCode = 1;
}

module.exports = { readPost, readPosts, collectLinks, formatPost, formatPosts };
