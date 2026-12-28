const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const Hexo = require('hexo');
const { readPost, collectLinks, formatPost, formatPosts } = require('../tools/posts.cjs');

function temporaryFolder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hexo-posts-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('纯 Markdown 使用一级标题，保留正文、换行和分隔线，重复整理无变化', () => {
  const body = '# Hexo 入门\r\n\r\n正文\r\n---\r\n\r\n~~~yaml\r\ntitle: 示例\r\n~~~\r\n';
  const now = new Date(2026, 9, 8, 14, 30, 0);
  const text = formatPost(readPost('example.md', body), new Map(), { now });
  const parsed = readPost('example.md', text);
  assert.deepEqual(parsed.doc.toJS(), {
    title: 'Hexo 入门', date: '2026-10-08 14:30:00', updated: '2026-10-08 14:30:00',
    tags: [], categories: null, cover: null, aside: false, sticky: false,
    permalink: '/hexo-ru-men/', slug: 'hexo-ru-men'
  });
  assert.equal(parsed.body, body);
  assert.equal(formatPost(parsed, new Map()), text);
});

test('旧式文章头沿用固定链接、独立设置和注释', () => {
  const original = 'title: 原文\ndate: 2024-01-02\npermalink: /custom/\n# 特殊设置\n' +
    'comments: false\nsticky: 4\naside: true\ntags: GitHub Actions\ncategories: [工具, 开发]\n---\n正文';
  const text = formatPost(readPost('post.md', original), new Map());
  const post = readPost('post.md', text);
  const data = post.doc.toJS();
  assert.equal(data.permalink, '/custom/');
  assert.equal(data.slug, 'custom');
  assert.equal(data.updated, '2024-01-02 00:00:00');
  assert.deepEqual(data.tags, ['GitHub Actions']);
  assert.deepEqual(data.categories, ['工具', '开发']);
  assert.deepEqual([data.comments, data.sticky, data.aside], [false, 4, true]);
  assert.match(text, /# 特殊设置/);
  assert.equal(post.body, '正文');
});

test('无效文章头或重复的固定链接会阻止批量写入', t => {
  const dir = temporaryFolder(t);
  const a = path.join(dir, 'a.md');
  fs.writeFileSync(a, '# 原稿');
  fs.writeFileSync(path.join(dir, 'b.md'), '---\ntitle: 未闭合\n');
  assert.throws(() => formatPosts(dir, false), /未闭合/);
  assert.equal(fs.readFileSync(a, 'utf8'), '# 原稿');
  const posts = ['a.md', 'b.md'].map(file => readPost(file, '---\npermalink: /abc/\n---\n'));
  assert.throws(() => collectLinks(posts), /重复/);
});

test('Hexo 新建、同名短链、草稿发布和普通页面', async t => {
  const dir = temporaryFolder(t);
  const hexo = new Hexo(path.resolve(__dirname, '..'), { silent: true, output: dir, _: ['new'] });
  await hexo.init();
  hexo.source_dir = path.join(dir, 'source') + path.sep;
  hexo.public_dir = path.join(dir, 'public') + path.sep;
  const create = async data => {
    const post = await hexo.post.create(data);
    assert.equal(fs.readFileSync(post.path, 'utf8'), post.content);
    return readPost(post.path, post.content).doc.toJS();
  };
  const first = await create({ title: '工具: A # 1', slug: 'tools', tag: 'Hexo', category: '开发实战' });
  assert.equal(first.title, '工具: A # 1');
  assert.equal(first.permalink, '/tools/');
  assert.equal(first.date, first.updated);
  assert.deepEqual(first.tags, ['Hexo']);
  assert.equal(first.categories, '开发实战');
  assert.equal((await create({ title: 'Tools' })).permalink, '/tools-2/');
  assert.equal((await create({ title: 'Archives' })).permalink, '/archives-2/');
  const draft = await create({ title: '入门', layout: 'draft', series: '测试' });
  assert.equal(draft.date, undefined);
  const published = await hexo.post.publish({ slug: '入门' });
  const data = readPost(published.path, published.content).doc.toJS();
  assert.equal(data.permalink, '/ru-men/');
  assert.equal(data.series, '测试');
  assert.ok(data.updated && data.updated === data.date);
  assert.equal((await create({ title: '关于', layout: 'page' })).slug, undefined);
  await hexo.exit();
});
