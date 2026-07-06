var posts=["2024/10/05/10-5LOIC工具的介绍与使用/","2024/10/05/10-5linux下安装scrapy/","2024/09/11/9-11-1vm虚拟机安装/","2024/10/05/10-5在windows11下用wsl2安装Ubuntu子系统安装kvm运行macos/","2024/09/12/9-12安装与部署详细教程/","2024/09/03/9-3-1GitHub搭建个人网站/","2024/09/04/9-3-2Hexo如何写文章/","2024/09/03/9-3-3Hexo主题配置教程/","2024/09/02/9-2-1关于网站/","2024/09/03/9-3-4hexo疑难解答/","2024/09/09/9-9走进 Markdown 的世界/","2024/09/06/9-6全国数学建模大赛E题专科组解题思路/"];

function toRandomPost(){
  var path = posts[Math.floor(Math.random() * posts.length)];
  if (typeof path === 'string' && path.charAt(0) !== '/') path = '/' + path;
  try {
    if (typeof pjax !== 'undefined' && pjax && typeof pjax.loadUrl === 'function') {
      pjax.loadUrl(path);
    } else {
      window.location.href = path;
    }
  } catch (e) {
    window.location.href = path;
  }
};

// 兼容直接在控制台或 HTML onclick 调用
window.toRandomPost = toRandomPost;