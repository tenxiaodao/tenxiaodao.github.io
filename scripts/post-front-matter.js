const fs = require('node:fs');
const path = require('node:path');
const { readPost, readPosts, collectLinks, formatPost } = require('../tools/posts.cjs');

// Hexo 写入模板时会把日期、空值移到末尾。等文件名确定后再统一顺序和短链接。
hexo.on('new', post => {
  const [folder] = path.relative(hexo.source_dir, post.path).split(path.sep);
  if (!['_posts', '_drafts'].includes(folder) || !/\.md$/i.test(post.path)) return;
  const draft = folder === '_drafts';
  const posts = readPosts(path.join(hexo.source_dir, '_posts'));
  if (draft) posts.push(...readPosts(path.join(hexo.source_dir, '_drafts')));
  const links = collectLinks(posts, hexo.source_dir);
  const current = readPost(post.path, post.content);
  post.content = formatPost(current, links, { fresh: true, draft });
  fs.writeFileSync(post.path, post.content);
});
