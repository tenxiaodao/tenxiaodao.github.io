const { load } = require('cheerio');

// 安知鱼的 home_top.enable 同时控制标语、分类和推荐，这里只移除推荐区。
hexo.extend.filter.register('after_render:html', html => {
  if (hexo.theme.config.home_top?.show_recommendations !== false ||
      !html.includes('id="home_top"')) return html;

  const $ = load(html, { sourceCodeLocationInfo: true });
  const group = $('#home_top .topGroup')[0]?.sourceCodeLocation;
  if (!group) return html;

  // 按原文位置裁切，避免重新序列化页面里的脚本和其他标签。
  return html.slice(0, group.startOffset) + html.slice(group.endOffset);
});
