var posts=["loic-gong-ju-de-jie-shao-yu-shi-yong/","scrapy-linux/","zai-windows11-xia-yong-wsl2-an-zhuang-ubuntu-zi-xi-tong-an-zhuang-kvm-yun-xing-macos/","linux-ji-chu-ming-ling-su-cha-ru-men/","openeuler-chang-yong-ming-ling-yu-guan-li-zhi-nan/","sticky-note-wall/","linux-ming-ling-da-quan/","ru-he-zai-wei-xin-li-bu-shu-ai-nv-you-kourichat-jiao-cheng/","openeuler-de-an-zhuang-jiao-cheng/","tcp-yu-udp-de-qu-bie/","jiao-huan-ji-de-gong-zuo-yuan-li/","wan-ke-yun-zuo-qing-nas-di-cheng-ben-kan-fan/","office-wps-xia-zai/","my-2025-review/","diy-dian-zi-nv-you-xiao-zhi/","hexo-bo-ke-xing-neng-you-hua-zhi-nan/","windows-xi-tong-xia-zai-cang-chu-zhan/","ru-he-pei-zhi-duan-kou-ju-he/","claude-codex-install/","data-center-internship/","oneclip-kai-fa-jing-yan-fen-xiang-cong-ling-dao-yi-de-macos-ying-yong-kai-fa/","cong-mo-zi-dao-ling-yi-bing-qi-tui-yan-xi-tong-xue-xi-zhi-nan/","ru-he-zhu-ce-chatgpt/","opcloud-usage/","living-in-datong/","surfacepro4/","hei-ping-guo-ji-chu/","codex-shiyong-zhinan/","github-actions-guide/","ci-cd-auto-deploy-guide/","my-homelab-setup/","anime-that-accompanied-me/","macbook-air-m4-unboxing/","deploy-openclaw-on-oect-with-wechat/","batch-convert-images-to-webp/","codex-cli-disk-write-fix/","strike-force-shoot-em-up/","mineradio-macos-port/","cowagent-fnnas-deploy/","headroom-fnnas-deploy/","synergy-kvm-share/","headroom-cc-switch-glm/","ctf/","xin-xi-an-quan-guan-li-yu-ping-gu-sheng-sai-bei-kao-zi-liao/","scrapy-an-zhuang-yu-bu-shu-xiang-xi-jiao-cheng/","vm-xu-ni-ji-an-zhuang-jiao-cheng/","guan-yu-wang-zhan/","shi-yong-hexo-github-pages-da-jian-ge-ren-wang-zhan/","hexo-ru-he-xie-wen-zhang/","hexo-zhu-ti-pei-zhi-jiao-cheng/","hexo-yi-nan-jie-da/","zou-jin-markdown-de-shi-jie/","little-tools-with-ai/","hexo-blog-maintenance-workflow/","macbook-air-m4-16gb-six-months/","what-i-use-my-nas-for/","two-years-blogging/","surface-to-macbook/","why-my-blog-took-20-seconds/","quan-guo-shu-xue-jian-mo-da-sai-e-ti-zhuan-ke-zu-jie-ti-si-lu-fu-dai-ma/"];function toRandomPost(){
    pjax.loadUrl('/'+posts[Math.floor(Math.random() * posts.length)]);
  };
window.toRandomPost = function toRandomPost() {
  const posts = window.posts;
  if (!posts?.length) return;
  const post = posts[Math.floor(Math.random() * posts.length)];
  const root = typeof GLOBAL_CONFIG === 'undefined' ? '/' : GLOBAL_CONFIG.root;
  const url = root + post.replace(/^[/\\]+/, '');
  if (typeof window.pjax?.loadUrl === 'function') {
    window.pjax.loadUrl(url);
  } else {
    window.location.assign(url);
  }
};
