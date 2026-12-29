// 安知鱼的工具对象和左下角播放器在 PJAX 换页时保留，正文组件则会重建。
(() => {
  const files = JSON.parse(document.currentScript.dataset.files);
  const pending = new Map();
  const warn = error => console.warn('言志 · 组件加载失败', error);

  function load(url) {
    if (pending.has(url)) return pending.get(url);
    const task = new Promise((resolve, reject) => {
      const css = /\.css(?:[?#]|$)/.test(url);
      const node = document.createElement(css ? 'link' : 'script');
      if (css) Object.assign(node, { rel: 'stylesheet', href: url });
      else node.src = url;
      node.onload = resolve;
      node.onerror = () => {
        pending.delete(url);
        node.remove();
        reject(new Error(url));
      };
      document.head.append(node);
    });
    pending.set(url, task);
    return task;
  }

  // 只在存在对应容器时启动。加载期间切换了页面就丢弃旧回调。
  function onPage(method, selector, urls) {
    if (!urls) return;
    const init = anzhiyu[method];
    anzhiyu[method] = (...args) => {
      const target = document.querySelector(selector);
      if (!target) return;
      Promise.all(urls.map(load)).then(() => {
        if (target.isConnected) init(...args);
      }).catch(warn);
    };
  }
  onPage('initIndexEssay', '#bbTimeList', files.swiper);
  onPage('reflashEssayWaterFall', '#waterfall', files.waterfall);

  if (files.photos) {
    const lightbox = anzhiyu.loadLightbox;
    anzhiyu.loadLightbox = (images = []) => {
      if (!images.length && !document.querySelector('[data-fancybox]')) return;
      Promise.all(files.photos.map(load)).then(() => {
        lightbox(Array.from(images).filter(image => image.isConnected));
      }).catch(warn);
    };
    // 搜索结果里的图片由主题在输入关键词后插入。
    const results = document.getElementById('local-search-results');
    if (results) {
      const observer = new MutationObserver(() => {
        if (!results.querySelector('[data-fancybox]')) return;
        observer.disconnect();
        anzhiyu.loadLightbox();
      });
      observer.observe(results, { childList: true });
    }
  }

  const weather = document.getElementById('he-plugin-simple');
  if (weather && files.weather) {
    const start = () => Promise.all(files.weather.map(load)).catch(warn);
    window.addEventListener('load', () => {
      if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 1500 });
      else setTimeout(start, 0);
    }, { once: true });
    document.addEventListener('pjax:complete', () => {
      const slot = document.getElementById('he-plugin-simple');
      if (slot && slot !== weather) slot.replaceWith(weather);
    });
  }

  if (!files.music) return;
  const [style, player, meting] = files.music;
  const loadMusic = () => Promise.all([load(style), load(player).then(() => load(meting))]);
  let widget = document.querySelector('#nav-music meting-js');
  const tip = document.getElementById('nav-music-hoverTips');
  const musicPage = () => {
    if (!document.querySelector('#anMusic-page, #body-wrap meting-js')) return;
    if (widget && tip) prepare().catch(warn);
    else loadMusic().catch(warn);
  };
  document.addEventListener('DOMContentLoaded', musicPage);
  document.addEventListener('pjax:complete', musicPage);
  if (!widget || !tip) return;
  // 禁用主题在播放器就绪前每 16 毫秒一次的轮询，改为首次操作时监听播放器生成。
  GLOBAL_CONFIG.navMusic = false;
  const bindList = anzhiyu.addEventListenerConsoleMusicList;
  let listBound = false;
  anzhiyu.addEventListenerConsoleMusicList = () => {
    if (listBound || !widget.querySelector('.aplayer-list')) return;
    bindList();
    listBound = true;
  };
  tip.style.cssText = 'position:relative;opacity:1;width:108px;height:41px';
  tip.textContent = '♫ 播放音乐';
  tip.tabIndex = 0;
  tip.setAttribute('role', 'button');
  tip.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      tip.click();
    }
  });

  function waitForPlayer() {
    if (widget.aplayer) return Promise.resolve(widget.aplayer);
    return new Promise((resolve, reject) => {
      const observer = new MutationObserver(() => {
        if (!widget.aplayer) return;
        observer.disconnect();
        clearTimeout(timer);
        resolve(widget.aplayer);
      });
      observer.observe(widget, { childList: true, subtree: true });
      const timer = setTimeout(() => {
        observer.disconnect();
        reject(new Error('歌单加载超时'));
      }, 12000);
    });
  }

  let initializing;
  let ready = false;
  function prepare() {
    if (initializing) return initializing;
    // 歌单超时后重新连接自定义元素，让下一次点击可以重试。
    if (window.customElements.get('meting-js') && !widget.aplayer) {
      const retry = widget.cloneNode(false);
      widget.replaceWith(retry);
      widget = retry;
    }
    tip.textContent = '加载音乐中…';
    initializing = loadMusic().then(waitForPlayer).then(audio => {
      ready = true;
      tip.removeAttribute('style');
      tip.textContent = '播放音乐';
      anzhiyu.addEventListenerConsoleMusicList();
      audio.on('play', () => { if (!anzhiyu_musicPlaying) anzhiyu.musicToggle(false); });
      audio.on('pause', () => { if (anzhiyu_musicPlaying) anzhiyu.musicToggle(false); });
    }).catch(error => {
      initializing = null;
      tip.textContent = '点击重试';
      throw error;
    });
    return initializing;
  }

  let queued = false;
  for (const method of ['musicToggle', 'musicSkipBack', 'musicSkipForward']) {
    const action = anzhiyu[method];
    anzhiyu[method] = async (...args) => {
      if (ready) return action(...args);
      if (queued) return;
      queued = true;
      try {
        await prepare();
        action(...args);
      } catch (error) {
        warn(error);
      } finally {
        queued = false;
      }
    };
  }
})();
