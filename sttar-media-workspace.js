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
    if (event.key === 'Escape') { closeGenerator(); closeCodeWorkspace(); }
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
      const modelId = String(model.modelId || model.id || '');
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
        ? { model: selected, input: text, voice: root.querySelector('#stm-voice').value }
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
        const controller = new AbortController();
        const timeoutMs = modality === 'video' ? 320000 : 120000;
        const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);
        let response;
        try {
          response = await fetch(endpoint, {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + unifiedKey, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: controller.signal
          });
        } catch (requestError) {
          if (requestError && requestError.name === 'AbortError') {
            throw new Error(modality === 'video'
              ? 'Video request timed out after about five minutes. The provider may be busy; try Auto or another enabled video model.'
              : 'Audio request timed out. Try another enabled speech model.');
          }
          throw requestError;
        } finally {
          clearTimeout(timeoutHandle);
        }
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


  const CODE_MODAL_ID = 'sttar-code-workspace';
  const CODE_STYLE_ID = 'sttar-code-workspace-style';
  let codeConversation = [];
  let codeBusy = false;

  function addCodeWorkspaceStyles() {
    if (document.getElementById(CODE_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = CODE_STYLE_ID;
    style.textContent =
      '#sttar-code-workspace{position:fixed;inset:0;z-index:100002;display:flex;flex-direction:column;background:#08090c;color:#f4f4f5;font-family:inherit}' +
      '#sttar-code-workspace *{box-sizing:border-box}' +
      '#sttar-code-workspace .stc-head{min-height:64px;display:flex;align-items:center;gap:12px;padding:10px 18px;border-bottom:1px solid #25262b;background:#0d0e12}' +
      '#sttar-code-workspace .stc-brand{font-size:13px;font-weight:800;letter-spacing:.13em;white-space:nowrap}' +
      '#sttar-code-workspace .stc-sub{font-size:11px;color:#92939b;margin-top:3px}' +
      '#sttar-code-workspace .stc-spacer{flex:1}' +
      '#sttar-code-workspace .stc-btn,#sttar-code-workspace .stc-select,#sttar-code-workspace .stc-input{border:1px solid #303139;border-radius:10px;background:#15161b;color:#f4f4f5;font:inherit;font-size:13px;min-height:40px;padding:9px 12px}' +
      '#sttar-code-workspace .stc-btn{cursor:pointer;font-weight:600;white-space:nowrap}' +
      '#sttar-code-workspace .stc-btn:hover{background:#202128}' +
      '#sttar-code-workspace .stc-primary{background:#f4f4f5;color:#111;border-color:#f4f4f5}' +
      '#sttar-code-workspace .stc-primary:hover{background:#d9d9df}' +
      '#sttar-code-workspace .stc-layout{display:grid;grid-template-columns:248px minmax(0,1fr);min-height:0;flex:1}' +
      '#sttar-code-workspace .stc-side{padding:20px 16px;border-right:1px solid #25262b;background:#0c0d11;overflow:auto}' +
      '#sttar-code-workspace .stc-side h3{font-size:11px;letter-spacing:.12em;color:#92939b;margin:0 0 10px}' +
      '#sttar-code-workspace .stc-side p{font-size:12px;line-height:1.6;color:#b5b6bd;margin:0 0 18px}' +
      '#sttar-code-workspace .stc-note{border:1px solid #303139;background:#121319;border-radius:12px;padding:12px;margin-top:14px}' +
      '#sttar-code-workspace .stc-main{display:flex;flex-direction:column;min-width:0;min-height:0}' +
      '#sttar-code-workspace .stc-status{min-height:28px;padding:7px 20px;font-size:11px;color:#999ba5;border-bottom:1px solid #202127}' +
      '#sttar-code-workspace .stc-messages{flex:1;min-height:0;overflow:auto;padding:24px max(18px,calc((100% - 900px)/2));display:flex;flex-direction:column;gap:16px}' +
      '#sttar-code-workspace .stc-empty{margin:auto;max-width:520px;text-align:center;color:#b8bac2}' +
      '#sttar-code-workspace .stc-empty h2{font-size:22px;color:#f4f4f5;font-weight:700;margin:0 0 8px}' +
      '#sttar-code-workspace .stc-empty p{font-size:13px;line-height:1.6;margin:0}' +
      '#sttar-code-workspace .stc-msg{max-width:900px;width:100%;margin:0 auto;border:1px solid #292b32;border-radius:14px;padding:14px 16px;background:#111218}' +
      '#sttar-code-workspace .stc-msg.user{background:#191a20;border-color:#343640}' +
      '#sttar-code-workspace .stc-msg.error{border-color:#713c42;background:#211316}' +
      '#sttar-code-workspace .stc-msg-label{font-size:10px;font-weight:800;letter-spacing:.1em;color:#9b9daa;margin-bottom:8px;text-transform:uppercase}' +
      '#sttar-code-workspace .stc-msg pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.65 ui-monospace,SFMono-Regular,Menlo,monospace;color:#e7e7eb}' +
      '#sttar-code-workspace .stc-msg-copy{margin-top:10px;border:0;background:transparent;color:#a8aab4;font-size:11px;text-decoration:underline;cursor:pointer;padding:3px}' +
      '#sttar-code-workspace .stc-composer-wrap{padding:12px 18px 18px;border-top:1px solid #25262b;background:#0d0e12}' +
      '#sttar-code-workspace .stc-composer{max-width:900px;margin:0 auto;border:1px solid #363841;border-radius:16px;background:#15161b;padding:10px;display:flex;align-items:flex-end;gap:10px}' +
      '#sttar-code-workspace textarea{display:block;min-width:0;flex:1;min-height:54px;max-height:180px;resize:vertical;border:0;outline:0;background:transparent;color:#f4f4f5;font:13px/1.55 inherit;padding:7px}' +
      '#sttar-code-workspace textarea::placeholder{color:#777984}' +
      '#sttar-code-workspace .stc-hint{max-width:900px;margin:7px auto 0;color:#858792;font-size:10px;line-height:1.5}' +
      '#sttar-code-workspace button:disabled{opacity:.45;cursor:not-allowed}' +
      '@media(max-width:760px){#sttar-code-workspace .stc-head{gap:7px;padding:9px 10px;flex-wrap:wrap}#sttar-code-workspace .stc-brand{font-size:11px}#sttar-code-workspace .stc-sub{display:none}#sttar-code-workspace .stc-select{min-width:0;max-width:42vw;font-size:11px;padding:8px}#sttar-code-workspace .stc-btn{font-size:11px;padding:8px 9px;min-height:36px}#sttar-code-workspace .stc-layout{grid-template-columns:1fr}#sttar-code-workspace .stc-side{display:none}#sttar-code-workspace .stc-messages{padding:14px 10px}#sttar-code-workspace .stc-msg{padding:12px}#sttar-code-workspace .stc-composer-wrap{padding:9px 10px calc(10px + env(safe-area-inset-bottom))}#sttar-code-workspace .stc-composer{gap:6px;padding:7px}#sttar-code-workspace textarea{min-height:48px;font-size:12px}#sttar-code-workspace .stc-hint{font-size:9px}}';
    document.head.appendChild(style);
  }

  function closeCodeWorkspace() {
    const root = document.getElementById(CODE_MODAL_ID);
    if (root) root.remove();
    codeConversation = [];
    codeBusy = false;
    document.querySelectorAll('[data-sttar-code-nav]').forEach(button => {
      button.setAttribute('aria-current', 'false');
      button.classList.remove('text-foreground');
    });
  }

  function openCodeWorkspace() {
    closeCodeWorkspace();
    addCodeWorkspaceStyles();
    const root = document.createElement('div');
    root.id = CODE_MODAL_ID;
    root.innerHTML =
      '<header class="stc-head">' +
        '<div><div class="stc-brand">STTAR CODE</div><div class="stc-sub">Code-focused model chat · code routing enabled</div></div>' +
        '<div class="stc-spacer"></div>' +
        '<select id="stc-model" class="stc-select" aria-label="Select coding model"><option value="auto">Auto · code-aware routing</option></select>' +
        '<button type="button" class="stc-btn" id="stc-agents">Agents</button>' +
        '<button type="button" class="stc-btn" id="stc-new">New chat</button>' +
        '<button type="button" class="stc-btn" id="stc-close" aria-label="Close Code workspace">✕</button>' +
      '</header>' +
      '<div class="stc-layout">' +
        '<aside class="stc-side">' +
          '<h3>MODEL ROUTING</h3>' +
          '<p>Auto sends the request with the code-task routing hint. You can also pin a ready model from the selector.</p>' +
          '<div class="stc-note"><h3>CLAUDE FAMILY</h3><p>Claude aliases use the mapping configured under Keys → Anthropic. An alias does not guarantee an Anthropic-hosted Claude model unless that family is pinned to a Claude provider.</p></div>' +
          '<div class="stc-note"><h3>AGENT MODE</h3><p>This tab is a coding chat. It does not have access to your project files or terminal. Use Agents for Claude Code, Codex, OpenCode and other external coding tools.</p></div>' +
        '</aside>' +
        '<main class="stc-main">' +
          '<div id="stc-status" class="stc-status">Loading your model key and ready models…</div>' +
          '<div id="stc-messages" class="stc-messages"><div class="stc-empty"><h2>Build something.</h2><p>Ask for code, debugging help, refactoring, architecture, or an explanation of an error.</p></div></div>' +
          '<div class="stc-composer-wrap">' +
            '<form id="stc-form" class="stc-composer">' +
              '<textarea id="stc-input" maxlength="24000" placeholder="Ask a coding question…" aria-label="Coding prompt"></textarea>' +
              '<button id="stc-send" type="submit" class="stc-btn stc-primary" disabled>Send</button>' +
            '</form>' +
            '<div class="stc-hint">Enter to send · Shift + Enter for a new line · requests use X-FreeLLM-Task-Type: code</div>' +
          '</div>' +
        '</main>' +
      '</div>';
    document.body.appendChild(root);

    const modelSelect = root.querySelector('#stc-model');
    const status = root.querySelector('#stc-status');
    const messagesNode = root.querySelector('#stc-messages');
    const input = root.querySelector('#stc-input');
    const sendButton = root.querySelector('#stc-send');
    const form = root.querySelector('#stc-form');
    let unifiedKey = '';

    function addOption(group, value, label, seen) {
      if (!value || seen.has(value)) return;
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label || value;
      group.appendChild(option);
      seen.add(value);
    }

    function addCodeMessage(role, message, meta) {
      const empty = messagesNode.querySelector('.stc-empty');
      if (empty) empty.remove();
      const card = document.createElement('article');
      card.className = 'stc-msg' + (role === 'user' ? ' user' : role === 'error' ? ' error' : '');
      const label = document.createElement('div');
      label.className = 'stc-msg-label';
      label.textContent = role === 'user' ? 'YOU' : role === 'error' ? 'REQUEST ERROR' : 'ASSISTANT';
      const pre = document.createElement('pre');
      pre.textContent = message;
      card.appendChild(label);
      card.appendChild(pre);
      if (meta) {
        const detail = document.createElement('div');
        detail.className = 'stc-msg-label';
        detail.style.marginTop = '10px';
        detail.textContent = meta;
        card.appendChild(detail);
      }
      if (role === 'assistant') {
        const copy = document.createElement('button');
        copy.type = 'button';
        copy.className = 'stc-msg-copy';
        copy.textContent = 'Copy reply';
        copy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(message);
            copy.textContent = 'Copied';
          } catch (_) {
            copy.textContent = 'Copy unavailable';
          }
        });
        card.appendChild(copy);
      }
      messagesNode.appendChild(card);
      messagesNode.scrollTop = messagesNode.scrollHeight;
    }

    function resetChat() {
      if (codeBusy) return;
      codeConversation = [];
      messagesNode.innerHTML = '<div class="stc-empty"><h2>Build something.</h2><p>Ask for code, debugging help, refactoring, architecture, or an explanation of an error.</p></div>';
      status.textContent = 'New coding conversation.';
      input.focus();
    }

    root.querySelector('#stc-close').addEventListener('click', closeCodeWorkspace);
    root.querySelector('#stc-new').addEventListener('click', resetChat);
    root.querySelector('#stc-agents').addEventListener('click', () => {
      closeCodeWorkspace();
      window.location.assign('/agents');
    });
    root.addEventListener('click', event => {
      if (event.target === root) closeCodeWorkspace();
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const promptText = input.value.trim();
      if (!promptText || codeBusy || !unifiedKey) return;
      codeBusy = true;
      sendButton.disabled = true;
      sendButton.textContent = 'Working…';
      input.disabled = true;
      addCodeMessage('user', promptText);
      codeConversation.push({ role: 'user', content: promptText });
      input.value = '';
      status.textContent = 'Routing to a code-capable model…';
      const systemPrompt = 'You are a senior software engineering assistant. Focus on accurate, practical programming help. Explain assumptions, identify likely root causes before changing code, provide complete and maintainable examples, preserve existing project conventions, and point out security or compatibility risks. When debugging, ask for missing logs only when essential. Do not claim you executed or tested code unless execution evidence is available. Format code clearly and include file paths when known.';
      try {
        const response = await fetch('/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + unifiedKey,
            'Content-Type': 'application/json',
            'X-FreeLLM-Task-Type': 'code'
          },
          body: JSON.stringify({
            model: modelSelect.value || 'auto',
            messages: [{ role: 'system', content: systemPrompt }].concat(codeConversation),
            stream: false
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const detail = data && data.error && (data.error.message || data.error);
          throw new Error(typeof detail === 'string' ? detail : data.message || ('HTTP ' + response.status));
        }
        const raw = data && data.choices && data.choices[0] && data.choices[0].message
          ? data.choices[0].message.content
          : '';
        const answer = Array.isArray(raw)
          ? raw.map(part => typeof part === 'string' ? part : part && (part.text || '')).join('')
          : String(raw || '');
        if (!answer.trim()) throw new Error('The selected model returned an empty reply.');
        codeConversation.push({ role: 'assistant', content: answer });
        const routed = response.headers.get('X-Routed-Via') || data.model || modelSelect.value || 'auto';
        addCodeMessage('assistant', answer, 'ROUTED VIA ' + routed);
        status.textContent = 'Reply received.';
      } catch (error) {
        const message = error && error.message ? error.message : 'The code request failed.';
        addCodeMessage('error', message);
        status.textContent = 'Request failed. Check your ready models and provider keys.';
      } finally {
        codeBusy = false;
        sendButton.disabled = false;
        sendButton.textContent = 'Send';
        input.disabled = false;
        input.focus();
      }
    });

    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
      }
    });

    (async () => {
      try {
        const key = await dashboardGet('/api/settings/api-key');
        unifiedKey = key.apiKey || '';
        if (!unifiedKey) throw new Error('No unified API key is available. Check Keys first.');
        const response = await fetch('/v1/models?execution_status=ready', {
          headers: { Authorization: 'Bearer ' + unifiedKey }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          const detail = data && data.error && (data.error.message || data.error);
          throw new Error(typeof detail === 'string' ? detail : 'Could not load ready models (' + response.status + ').');
        }
        const rows = Array.isArray(data.data) ? data.data : [];
        const seen = new Set(['auto']);
        const claude = document.createElement('optgroup');
        claude.label = 'Claude family aliases';
        [
          ['claude-sonnet-4-5', 'Claude Sonnet family alias'],
          ['claude-opus-4-5', 'Claude Opus family alias'],
          ['claude-haiku-4-5', 'Claude Haiku family alias']
        ].forEach(item => addOption(claude, item[0], item[1], seen));
        modelSelect.appendChild(claude);

        const coding = document.createElement('optgroup');
        coding.label = 'Code-focused ready models';
        const others = document.createElement('optgroup');
        others.label = 'Other ready chat models';
        rows
          .filter(item => item && typeof item.id === 'string' && item.id.trim())
          .sort((a, b) => a.id.localeCompare(b.id))
          .forEach(item => {
            const label = item.id;
            if (/code|coder|codex|codestral|devstral|starcoder|deepseek|qwen|claude|opus|sonnet/i.test(label)) {
              addOption(coding, item.id, label, seen);
            } else if (others.children.length < 120) {
              addOption(others, item.id, label, seen);
            }
          });
        modelSelect.appendChild(coding);
        modelSelect.appendChild(others);
        sendButton.disabled = false;
        status.textContent = rows.length
          ? rows.length + ' ready model entries loaded. Auto uses the code-task routing hint.'
          : 'No ready model list was returned. Auto may still work if a fallback chain is configured.';
      } catch (error) {
        status.textContent = error && error.message ? error.message : 'Could not initialize Code workspace.';
      }
    })();

    input.focus();
  }

  function ensureCodeNavButton() {
    if (document.querySelector('[data-sttar-code-nav]')) return;
    const links = Array.from(document.querySelectorAll('a[href]'));
    const playground = links.find(link => {
      try { return new URL(link.href, location.origin).pathname.replace(/\/$/, '').endsWith('/playground'); }
      catch (_) { return false; }
    });
    if (!playground || !playground.parentElement) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('data-sttar-code-nav', 'true');
    button.setAttribute('aria-label', 'Open Code workspace');
    button.className = playground.className || 'relative text-sm px-1 py-4 transition-colors text-muted-foreground hover:text-foreground';
    button.textContent = 'Code';
    button.addEventListener('click', () => {
      button.setAttribute('aria-current', 'true');
      openCodeWorkspace();
    });
    playground.insertAdjacentElement('afterend', button);
  }

  const codeNavObserver = new MutationObserver(ensureCodeNavButton);
  codeNavObserver.observe(document.documentElement, { childList: true, subtree: true });
  ensureCodeNavButton();

  const routeObserver = new MutationObserver(() => {
    if (location.pathname !== '/playground' && document.getElementById(MODAL_ID)) closeGenerator();
  });
  routeObserver.observe(document.documentElement, { childList: true, subtree: true });

  addStyles();
})();