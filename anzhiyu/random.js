var posts=["loic-gong-ju-de-jie-shao-yu-shi-yong/","openeuler-chang-yong-ming-ling-yu-guan-li-zhi-nan/","zai-windows11-xia-yong-wsl2-an-zhuang-ubuntu-zi-xi-tong-an-zhuang-kvm-yun-xing-macos/","sticky-note-wall/","linux-ji-chu-ming-ling-su-cha-ru-men/","linux-ming-ling-da-quan/","scrapy-linux/","openeuler-de-an-zhuang-jiao-cheng/","ru-he-zai-wei-xin-li-bu-shu-ai-nv-you-kourichat-jiao-cheng/","jiao-huan-ji-de-gong-zuo-yuan-li/","tcp-yu-udp-de-qu-bie/","wan-ke-yun-zuo-qing-nas-di-cheng-ben-kan-fan/","windows-xi-tong-xia-zai-cang-chu-zhan/","ru-he-pei-zhi-duan-kou-ju-he/","diy-dian-zi-nv-you-xiao-zhi/","office-wps-xia-zai/","hexo-bo-ke-xing-neng-you-hua-zhi-nan/","my-2025-review/","data-center-internship/","cong-mo-zi-dao-ling-yi-bing-qi-tui-yan-xi-tong-xue-xi-zhi-nan/","ru-he-zhu-ce-chatgpt/","opcloud-usage/","oneclip-kai-fa-jing-yan-fen-xiang-cong-ling-dao-yi-de-macos-ying-yong-kai-fa/","living-in-datong/","surfacepro4/","hei-ping-guo-ji-chu/","ci-cd-auto-deploy-guide/","claude-codex-install/","codex-shiyong-zhinan/","anime-that-accompanied-me/","my-homelab-setup/","macbook-air-m4-unboxing/","batch-convert-images-to-webp/","github-actions-guide/","deploy-openclaw-on-oect-with-wechat/","strike-force-shoot-em-up/","mineradio-macos-port/","codex-cli-disk-write-fix/","cowagent-fnnas-deploy/","synergy-kvm-share/","ctf/","headroom-fnnas-deploy/","vm-xu-ni-ji-an-zhuang-jiao-cheng/","headroom-cc-switch-glm/","xin-xi-an-quan-guan-li-yu-ping-gu-sheng-sai-bei-kao-zi-liao/","guan-yu-wang-zhan/","hexo-ru-he-xie-wen-zhang/","scrapy-an-zhuang-yu-bu-shu-xiang-xi-jiao-cheng/","shi-yong-hexo-github-pages-da-jian-ge-ren-wang-zhan/","hexo-zhu-ti-pei-zhi-jiao-cheng/","hexo-yi-nan-jie-da/","zou-jin-markdown-de-shi-jie/","hexo-blog-maintenance-workflow/","quan-guo-shu-xue-jian-mo-da-sai-e-ti-zhuan-ke-zu-jie-ti-si-lu-fu-dai-ma/"];function toRandomPost(){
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
