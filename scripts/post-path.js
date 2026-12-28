// 在 Hexo 内置的永久链接过滤器之后返回相对路径。
// 安知鱼的随机文章和本地搜索生成器都会自行添加站点根路径。
hexo.extend.filter.register('post_permalink', path => path.replace(/^\/+/, ''), 20);
