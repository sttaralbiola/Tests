(() => {
  'use strict';

  const STYLE_ID = 'sttar-media-workspace-style';
  const MODAL_ID = 'sttar-media-workspace-modal';
  let composerPlusClickedAt = 0;
  let menuObserver;
  let activeObjectUrl = null;

  const mediaModes = [
    { id: 'image', title: 'Generate image', detail: 'Create a picture from a prompt', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>' },
    { id: 'video', title: 'Generate video', detail: 'Create a video from a prompt', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></svg>' },
    { id: 'audio', title: 'Generate audio', detail: 'Turn text into spoken audio', icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M8 7v10M4 9v6M16 7v10M20 9v6"/></svg>' }
  ];

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '[data-sttar-media-item] svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}' +
      '#sttar-media-workspace-modal{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.62);backdrop-filter:blur(8px)}' +
      '#sttar-media-workspace-modal .stm-card{width:min(100%,680px);max-height:min(90dvh,860px);overflow:auto;background:var(--background,#111);color:var(--foreground,#f5f5f5);border:1px solid var(--border,#333);border-radius:22px;box-shadow:0 24px 90px rgba(0,0,0,.45)}' +
      '#sttar-media-workspace-modal .stm-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid var(--border,#333)}' +
      '#sttar-media-workspace-modal .stm-body{padding:20px;display:grid;gap:14px}' +
      '#sttar-media-workspace-modal .stm-label{display:block;font-size:12px;font-weight:600;margin-bottom:7px;color:var(--muted-foreground,#aaa)}' +
      '#sttar-media-workspace-modal .stm-control{width:100%;min-width:0;border:1px solid var(--border,#444);border-radius:12px;background:var(--card,var(--background,#111));color:var(--foreground,#fff);padding:11px 12px;font:inherit;font-size:14px;outline:none}' +
      '#sttar-media-workspace-modal .stm-control:focus{border-color:var(--ring,var(--primary,#888));box-shadow:0 0 0 2px color-mix(in srgb,var(--ring,var(--primary,#888)) 25%,transparent)}' +
      '#sttar-media-workspace-modal textarea.stm-control{min-height:116px;resize:vertical;line-height:1.5}' +
      '#sttar-media-workspace-modal .stm-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
      '#sttar-media-workspace-modal .stm-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--border,#444);border-radius:12px;padding:10px 14px;font-size:13px;font-weight:600;cursor:pointer;background:var(--secondary,#222);color:var(--foreground,#fff);min-height:42px}' +
      '#sttar-media-workspace-modal .stm-btn-primary{background:var(--primary,#eee);color:var(--primary-foreground,#111);border-color:transparent}' +
      '#sttar-media-workspace-modal .stm-btn:disabled{opacity:.5;cursor:not-allowed}' +
      '#sttar-media-workspace-modal .stm-preview{border:1px solid var(--border,#333);border-radius:14px;overflow:hidden;background:var(--muted,#181818);padding:10px}' +
      '#sttar-media-workspace-modal .stm-preview img,#sttar-media-workspace-modal .stm-preview video{display:block;width:100%;max-height:360px;object-fit:contain;border-radius:9px}' +
      '#sttar-media-workspace-modal .stm-preview audio{display:block;width:100%}' +
      '#sttar-media-workspace-modal .stm-status{font-size:12px;color:var(--muted-foreground,#aaa);line-height:1.5;overflow-wrap:anywhere}' +
      '#sttar-media-workspace-modal .stm-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:0 20px 20px}' +
      '#sttar-media-workspace-modal .stm-close{width:34px;height:34px;border:0;border-radius:9px;background:transparent;color:inherit;font-size:22px;cursor:pointer}' +
      '#sttar-media-workspace-modal .stm-close:hover{background:var(--muted,#222)}' +
      '#sttar-media-workspace-modal .stm-spin{width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;display:inline-block;animation:stm-spin .7s linear infinite}' +
      '@keyframes stm-spin{to{transform:rotate(360deg)}}' +
      '@media(max-width:560px){#sttar-media-workspace-modal{padding:0;align-items:flex-end}#sttar-media-workspace-modal .stm-card{width:100%;max-height:94dvh;border-radius:20px 20px 0 0;border-bottom:0}#sttar-media-workspace-modal .stm-head{padding:15px 16px}#sttar-media-workspace-modal .stm-body{padding:16px;gap:12px}#sttar-media-workspace-modal .stm-row{grid-template-columns:1fr}#sttar-media-workspace-modal .stm-foot{padding:0 16px 18px;display:grid;grid-template-columns:1fr 1fr}#sttar-media-workspace-modal .stm-foot .stm-btn{width:100%}}';
    document.head.appendChild(style);
  }

  function createMenuItem(mode) {
    const item = document.createElement('div');
    item.setAttribute('role', 'menuitem');
    item.setAttribute('tabindex', '-1');
    item.setAttribute('data-sttar-media-item', mode.id);
    item.className = 'relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground';
    item.innerHTML = mode.icon + '<span class="flex min-w-0 flex-1 flex-col gap-0.5"><span>' + mode.title + '</span><span class="text-[11px] text-muted-foreground">' + mode.detail + '</span></span>';
    item.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const menu = item.closest('[role="menu"]');
      if (menu) menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      setTimeout(() => openGenerator(mode.id), 40);
    });
    return item;
  }

  function installComposerMenuObserver() {
    if (menuObserver) return;
    menuObserver = new MutationObserver(() => {
      if (!composerPlusClickedAt || Date.now() - composerPlusClickedAt > 1800) return;
      const menus = document.querySelectorAll('[role="menu"]');
      menus.forEach(menu => {
        if (menu.querySelector('[data-sttar-media-item]') || !menu.isConnected) return;
        const sep = document.createElement('div');
        sep.setAttribute('role', 'separator');
        sep.setAttribute('aria-orientation', 'horizontal');
        sep.className = '-mx-1 my-1 h-px bg-border';
        menu.appendChild(sep);
        const heading = document.createElement('div');
        heading.textContent = 'GENERATE WITH AI';
        heading.className = 'px-2 py-1 text-[10px] font-semibold tracking-wider text-muted-foreground';
        menu.appendChild(heading);
        mediaModes.forEach(mode => menu.appendChild(createMenuItem(mode)));
        composerPlusClickedAt = 0;
      });
    });
    menuObserver.observe(document.body, { childList: true, subtree: true });
  }

  function isComposerPlus(button) {
    return !!(button && button.matches('button') && button.querySelector('svg.lucide-plus') && button.getAttribute('aria-label'));
  }

  document.addEventListener('pointerdown', event => {
    const button = event.target && event.target.closest ? event.target.closest('button') : null;
    if (isComposerPlus(button)) {
      composerPlusClickedAt = Date.now();
      installComposerMenuObserver();
    }
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeGenerator();
  });

  function dashboardToken() {
    try { return localStorage.getItem('freellmapi_dashboard_token') || ''; }
    catch (_) { return ''; }
  }

  async function dashboardGet(path) {
    const token = dashboardToken();
    if (!token) throw new Error('Your dashboard session is missing. Sign in again and retry.');
    const response = await fetch(path, { headers: { Authorization: 'Bearer ' + token } });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data && data.error && (data.error.message || data.error);
      throw new Error(typeof message === 'string' ? message : 'Could not load media settings (' + response.status + ').');
    }
    return data;
  }

  function appendModelOptions(select, models) {
    const auto = document.createElement('option');
    auto.value = 'auto';
    auto.textContent = 'Auto — choose an available provider';
    select.appendChild(auto);
    models.forEach(model => {
      const option = document.createElement('option');
      const modelId = model.canonicalId || (
        String(model.modelId || '').includes('/')
          ? String(model.modelId)
          : String(model.platform || 'provider') + '/' + String(model.modelId || '')
      );
      option.value = modelId;
      option.textContent = String(model.displayName || model.modelId || modelId) + ' · ' + String(model.platform || 'provider');
      select.appendChild(option);
    });
  }

  function closeGenerator() {
    const root = document.getElementById(MODAL_ID);
    if (root) root.remove();
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
  }

  function openGenerator(modality) {
    closeGenerator();
    addStyles();
    const mode = mediaModes.find(item => item.id === modality);
    if (!mode) return;

    const root = document.createElement('div');
    root.id = MODAL_ID;
    root.innerHTML =
      '<section class="stm-card" role="dialog" aria-modal="true" aria-labelledby="stm-title">' +
        '<header class="stm-head"><div><div id="stm-title" class="text-base font-semibold">' + mode.title + '</div><div class="mt-1 text-xs text-muted-foreground">FreeLLMAPI media workspace</div></div><button type="button" class="stm-close" aria-label="Close">×</button></header>' +
        '<form class="stm-body" id="stm-form">' +
          '<div><label class="stm-label" for="stm-prompt">' + (modality === 'audio' ? 'Text to speak' : 'Describe what you want to create') + '</label><textarea id="stm-prompt" class="stm-control" required maxlength="8000" placeholder="' + (modality === 'audio' ? 'Type the words you want spoken…' : modality === 'video' ? 'A cinematic scene of a quiet city at sunrise…' : 'A clean product photo on a soft studio background…') + '"></textarea></div>' +
          '<div class="stm-row"><div><label class="stm-label" for="stm-model">Model</label><select id="stm-model" class="stm-control"><option value="auto">Auto — choose an available provider</option></select></div>' +
          (modality === 'audio' ? '<div><label class="stm-label" for="stm-voice">Voice</label><select id="stm-voice" class="stm-control"><option>alloy</option><option>nova</option><option>shimmer</option><option>echo</option><option>fable</option><option>onyx</option></select></div>' : '<div><label class="stm-label">Output</label><div class="stm-control" style="min-height:42px;display:flex;align-items:center">One ' + (modality === 'image' ? 'image' : 'MP4 video') + '</div></div>') +
          '</div>' +
          '<div id="stm-status" class="stm-status" role="status">Loading available ' + modality + ' models…</div>' +
          '<div id="stm-preview" class="stm-preview" hidden></div>' +
        '</form>' +
        '<footer class="stm-foot"><button type="button" class="stm-btn" data-stm-close>Close</button><button type="submit" form="stm-form" id="stm-generate" class="stm-btn stm-btn-primary" disabled>Generate ' + (modality === 'image' ? 'image' : modality === 'video' ? 'video' : 'audio') + '</button></footer>' +
      '</section>';

    root.addEventListener('click', event => {
      if (event.target === root || event.target.closest('[data-stm-close]') || event.target.closest('.stm-close')) closeGenerator();
    });
    document.body.appendChild(root);

    const modelSelect = root.querySelector('#stm-model');
    const prompt = root.querySelector('#stm-prompt');
    const status = root.querySelector('#stm-status');
    const generateButton = root.querySelector('#stm-generate');
    const form = root.querySelector('#stm-form');
    const preview = root.querySelector('#stm-preview');
    const close = root.querySelector('.stm-close');
    close.focus();

    let unifiedKey = '';
    let modelReady = false;

    Promise.all([dashboardGet('/api/media'), dashboardGet('/api/settings/api-key')])
      .then(([media, key]) => {
        unifiedKey = key.apiKey || '';
        const available = (media.models || []).filter(item => item.modality === modality && item.enabled);
        modelSelect.innerHTML = '';
        appendModelOptions(modelSelect, available);
        modelReady = !!unifiedKey;
        generateButton.disabled = !modelReady;
        if (!unifiedKey) status.textContent = 'No unified API key was returned. Open Keys and check your dashboard setup.';
        else if (!available.length) status.textContent = 'No enabled ' + modality + ' models were found. Auto routing can still work when a provider is configured; otherwise open Models → ' + (modality === 'image' ? 'Image' : modality === 'video' ? 'Video' : 'Audio') + ' to enable a model.';
        else status.textContent = available.length + ' enabled model option(s) loaded. Auto routing is also available.';
      })
      .catch(error => {
        status.textContent = error.message || 'Could not load media models.';
        generateButton.disabled = true;
      });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const text = prompt.value.trim();
      if (!text || !modelReady || generateButton.disabled) return;

      const selected = modelSelect.value || 'auto';
      const body = modality === 'audio'
        ? { model: selected, input: text, voice: root.querySelector('#stm-voice').value, response_format: 'mp3' }
        : { model: selected, prompt: text, ...(modality === 'image' ? { response_format: 'url' } : {}) };
      const endpoint = modality === 'image'
        ? '/v1/images/generations'
        : modality === 'video'
          ? '/v1/videos/generations'
          : '/v1/audio/speech';

      generateButton.disabled = true;
      generateButton.innerHTML = '<span class="stm-spin" aria-hidden="true"></span> Generating…';
      status.textContent = modality === 'video'
        ? 'Generating video. This can take several minutes; keep this tab open.'
        : 'Sending your prompt to the selected media provider…';
      preview.hidden = true;
      preview.replaceChildren();
      if (activeObjectUrl) { URL.revokeObjectURL(activeObjectUrl); activeObjectUrl = null; }

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + unifiedKey, 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!response.ok) {
          const errorText = await response.text();
          let message = errorText || ('HTTP ' + response.status);
          try {
            const parsed = JSON.parse(errorText);
            message = parsed.error && (parsed.error.message || parsed.error) || parsed.message || message;
          } catch (_) {}
          throw new Error(typeof message === 'string' ? message : 'Generation failed (' + response.status + ').');
        }

        let mediaUrl = '';
        const downloadName = modality === 'image' ? 'generated-image.png' : modality === 'video' ? 'generated-video.mp4' : 'generated-audio';
        let finalDownloadName = downloadName;
        if (modality === 'image') {
          const result = await response.json();
          const first = result.data && result.data[0];
          if (!first) throw new Error('The image provider returned no image.');
          mediaUrl = first.url || (first.b64_json ? 'data:image/png;base64,' + first.b64_json : '');
          if (!mediaUrl) throw new Error('The image provider returned an unsupported response.');
        } else {
          const blob = await response.blob();
          if (!blob.size) throw new Error('The provider returned an empty media file.');
          activeObjectUrl = URL.createObjectURL(blob);
          mediaUrl = activeObjectUrl;
          if (modality === 'audio') {
            const type = (blob.type || '').toLowerCase();
            finalDownloadName += type.includes('wav') ? '.wav' : '.mp3';
          }
        }

        preview.hidden = false;
        let player;
        if (modality === 'image') {
          player = document.createElement('img');
          player.alt = 'Generated image';
          player.src = mediaUrl;
        } else if (modality === 'video') {
          player = document.createElement('video');
          player.controls = true;
          player.playsInline = true;
          player.src = mediaUrl;
        } else {
          player = document.createElement('audio');
          player.controls = true;
          player.src = mediaUrl;
        }
        preview.appendChild(player);
        const link = document.createElement('a');
        link.href = mediaUrl;
        link.download = finalDownloadName;
        link.target = '_blank';
        link.rel = 'noopener';
        link.className = 'mt-2 inline-flex text-xs font-medium underline underline-offset-4';
        link.textContent = 'Open / save generated ' + modality;
        preview.appendChild(link);
        status.textContent = 'Generation complete.';
      } catch (error) {
        status.textContent = error && error.message ? error.message : 'Generation failed. Check your provider keys and enabled media models.';
      } finally {
        generateButton.disabled = false;
        generateButton.textContent = 'Generate ' + (modality === 'image' ? 'image' : modality === 'video' ? 'video' : 'audio');
      }
    });
  }

  const routeObserver = new MutationObserver(() => {
    if (location.pathname !== '/playground' && document.getElementById(MODAL_ID)) closeGenerator();
  });
  routeObserver.observe(document.documentElement, { childList: true, subtree: true });

  addStyles();
})();