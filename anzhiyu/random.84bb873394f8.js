var posts=["loic-gong-ju-de-jie-shao-yu-shi-yong/","zai-windows11-xia-yong-wsl2-an-zhuang-ubuntu-zi-xi-tong-an-zhuang-kvm-yun-xing-macos/","scrapy-linux/","linux-ji-chu-ming-ling-su-cha-ru-men/","openeuler-chang-yong-ming-ling-yu-guan-li-zhi-nan/","sticky-note-wall/","linux-ming-ling-da-quan/","openeuler-de-an-zhuang-jiao-cheng/","ru-he-zai-wei-xin-li-bu-shu-ai-nv-you-kourichat-jiao-cheng/","wan-ke-yun-zuo-qing-nas-di-cheng-ben-kan-fan/","jiao-huan-ji-de-gong-zuo-yuan-li/","tcp-yu-udp-de-qu-bie/","office-wps-xia-zai/","ru-he-pei-zhi-duan-kou-ju-he/","hexo-bo-ke-xing-neng-you-hua-zhi-nan/","windows-xi-tong-xia-zai-cang-chu-zhan/","my-2025-review/","claude-codex-install/","cong-mo-zi-dao-ling-yi-bing-qi-tui-yan-xi-tong-xue-xi-zhi-nan/","diy-dian-zi-nv-you-xiao-zhi/","data-center-internship/","ru-he-zhu-ce-chatgpt/","opcloud-usage/","living-in-datong/","oneclip-kai-fa-jing-yan-fen-xiang-cong-ling-dao-yi-de-macos-ying-yong-kai-fa/","hei-ping-guo-ji-chu/","surfacepro4/","codex-shiyong-zhinan/","ci-cd-auto-deploy-guide/","github-actions-guide/","anime-that-accompanied-me/","macbook-air-m4-unboxing/","my-homelab-setup/","batch-convert-images-to-webp/","strike-force-shoot-em-up/","deploy-openclaw-on-oect-with-wechat/","codex-cli-disk-write-fix/","mineradio-macos-port/","headroom-fnnas-deploy/","cowagent-fnnas-deploy/","synergy-kvm-share/","ctf/","headroom-cc-switch-glm/","vm-xu-ni-ji-an-zhuang-jiao-cheng/","xin-xi-an-quan-guan-li-yu-ping-gu-sheng-sai-bei-kao-zi-liao/","shi-yong-hexo-github-pages-da-jian-ge-ren-wang-zhan/","guan-yu-wang-zhan/","hexo-ru-he-xie-wen-zhang/","hexo-zhu-ti-pei-zhi-jiao-cheng/","scrapy-an-zhuang-yu-bu-shu-xiang-xi-jiao-cheng/","hexo-yi-nan-jie-da/","zou-jin-markdown-de-shi-jie/","hexo-blog-maintenance-workflow/","quan-guo-shu-xue-jian-mo-da-sai-e-ti-zhuan-ke-zu-jie-ti-si-lu-fu-dai-ma/"];function toRandomPost(){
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
