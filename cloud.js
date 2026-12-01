/* Public project key: access to user data is restricted by Supabase RLS. */
(() => {
  'use strict';
  const base = 'https://tkszwqpxrcvwhifyfdux.supabase.co';
  const key = 'sb_publishable_B1knZdLqeMPP1w5FWC_MtA_HTFDS8Lo';
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem('live-loom-session') || 'null'); if (!session?.expires_at || session.expires_at * 1000 <= Date.now()) session = null; } catch { session = null; }
  const callback = new URL(location.href);
  const authCode = callback.searchParams.get('code');
  const verifier = sessionStorage.getItem('live-loom-pkce');
  if (authCode && verifier) {
    callback.searchParams.delete('code');
    history.replaceState({}, '', callback.pathname + callback.search + callback.hash);
    sessionStorage.removeItem('live-loom-pkce');
    fetch(base + '/auth/v1/token?grant_type=pkce', { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ auth_code: authCode, code_verifier: verifier }) })
      .then(async response => { if (!response.ok) throw new Error('Não foi possível concluir o acesso com Google.'); return response.json(); })
      .then(result => { if (!result.access_token || !result.user?.id) throw new Error('Sessão inválida.'); sessionStorage.setItem('live-loom-session', JSON.stringify(result)); location.replace('/dashboard'); })
      .catch(() => { sessionStorage.setItem('live-loom-auth-error', 'Não foi possível concluir o acesso com Google. Tente novamente.'); location.replace('/'); });
  }
  const headers = () => ({ apikey: key, Authorization: `Bearer ${session?.access_token || key}` });

  async function request(path, options = {}) {
    const response = await fetch(base + path, { ...options, headers: { ...headers(), ...options.headers } });
    if (!response.ok) {
      let detail = {};
      try { detail = await response.json(); } catch {}
      throw new Error(detail.msg || detail.message || detail.error_description || `Erro ${response.status}`);
    }
    return response;
  }
  async function login(email, password, signup, name) {
    const endpoint = signup ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
    const response = await request(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(signup ? { email, password, data: { display_name: name } } : { email, password }) });
    const result = await response.json();
    if (result.access_token && result.user?.id) { session = result; sessionStorage.setItem('live-loom-session', JSON.stringify(session)); }
    return !!session;
  }
  function storedBlob(id, blob) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('clipflow-local', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('media');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result, tx = db.transaction('media', blob ? 'readwrite' : 'readonly');
        const action = blob ? tx.objectStore('media').put(blob, id) : tx.objectStore('media').get(id);
        let result;
        action.onsuccess = () => { result = action.result; };
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      };
    });
  }
  async function localBlob(item) {
    if (!item.url) return storedBlob(item.id);
    if (!/^\/media\/[a-f0-9-]+\.mp4$/i.test(item.url)) throw new Error('Endereço de arquivo local inválido.');
    const response = await fetch(item.url);
    if (!response.ok) throw new Error('Arquivo local não encontrado.');
    return response.blob();
  }
  async function backup(report) {
    const data = JSON.parse(localStorage.getItem('clipflow-state') || '{}');
    const entries = [...(data.videos || []).map(item => [item, 'video']), ...(data.cuts || []).map(item => [item, 'clip'])];
    let saved = 0, failed = 0;
    for (const [item, kind] of entries) {
      try {
        if (!/^[a-f0-9-]{36}$/i.test(item.id)) throw new Error('ID inválido');
        const blob = await localBlob(item);
        if (!blob) throw new Error('Arquivo não encontrado');
        const path = `${session.user.id}/${item.id}`;
        await request(`/storage/v1/object/live-loom-media/${path}`, { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream', 'x-upsert': 'true' }, body: blob });
        const record = { id: item.id, user_id: session.user.id, kind, title: item.name || 'Sem título', storage_path: path, mime_type: blob.type || null, metadata: { aspect: item.aspect, hasSubtitles: item.hasSubtitles, description: item.description, hashtags: item.hashtags, source: item.source } };
        await request('/rest/v1/media_items?on_conflict=id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify(record) });
        saved++;
      } catch { failed++; }
      report(`Enviados: ${saved}. Falharam: ${failed}. Restantes: ${entries.length - saved - failed}.`);
    }
    await request('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ id: session.user.id, display_name: data.name || null, preferences: { aspect: data.aspect, clipSeconds: data.clipSeconds } }) });
    return { saved, failed };
  }
  async function restore(report) {
    const rows = await (await request('/rest/v1/media_items?select=*&order=created_at.desc')).json();
    const data = JSON.parse(localStorage.getItem('clipflow-state') || '{}');
    data.videos ||= []; data.cuts ||= [];
    let restored = 0, failed = 0;
    for (const row of rows) {
      const list = row.kind === 'video' ? data.videos : data.cuts;
      if (list.some(item => item.id === row.id)) continue;
      try {
        if (!row.storage_path.startsWith(session.user.id + '/')) throw new Error('Caminho inválido');
        const blob = await (await request('/storage/v1/object/authenticated/live-loom-media/' + row.storage_path)).blob();
        await storedBlob(row.id, blob);
        list.push({ id: row.id, name: row.title, date: row.created_at, ...row.metadata });
        localStorage.setItem('clipflow-state', JSON.stringify(data));
        restored++;
      } catch { failed++; }
      report(`Recuperados: ${restored}. Falharam: ${failed}.`);
    }
    return { restored, failed };
  }
  function mount(loginPage = false) {
    const panel = loginPage ? document.querySelector('#app') : document.querySelector('.page-nuvem .panel');
    if (!panel || panel.querySelector('#cloud-account')) return;
    const section = document.createElement('section');
    section.id = 'cloud-account';
    section.className = loginPage ? 'auth-screen' : 'cloud-panel';
    section.innerHTML = `<div class="auth-card"><img src="/live-loom-icon.png" alt="" width="48"><h1>Live<span style="color:#ff3846">Loom</span></h1><h2>${loginPage ? 'Entre no seu estúdio' : 'Backup na nuvem'}</h2><p class="muted">Entre para copiar seus vídeos e cortes para sua conta privada. Os arquivos deste navegador só serão enviados quando você solicitar.</p><div data-cloud-logged-out><form data-cloud-login><label>E-mail <input name="email" type="email" autocomplete="email" required></label><label>Senha <input name="password" type="password" autocomplete="current-password" minlength="6" required></label><div class="row"><button class="primary" type="submit">Entrar</button><button type="button" data-cloud-signup>Criar conta</button></div></form></div><div data-cloud-logged-in hidden><p data-cloud-user></p><div class="row"><button type="button" data-cloud-backup>Enviar arquivos deste navegador</button><button type="button" data-cloud-restore>Recuperar arquivos da conta</button><button type="button" data-cloud-logout>Sair</button></div><p class="muted tiny">A recuperação acrescenta arquivos aos dados já existentes neste navegador. O envio é manual e pode falhar para arquivos maiores que o limite do Supabase.</p></div><p role="status" data-cloud-status class="muted"></p></div>`;
    panel.appendChild(section);
    const out = section.querySelector('[data-cloud-logged-out]'), inside = section.querySelector('[data-cloud-logged-in]'), status = section.querySelector('[data-cloud-status]');
    const setStatus = message => { status.textContent = message; };
    const refresh = () => { out.hidden = !!session; inside.hidden = !session; section.querySelector('[data-cloud-user]').textContent = session ? `Conectado: ${session.user.email}` : ''; };
    let signupMode = false;
    const form = section.querySelector('form');
    function showAuthMode(signup) {
      signupMode = signup;
      section.querySelector('h2').textContent = signup ? 'Crie sua conta' : 'Entre no seu estúdio';
      section.querySelector('.auth-card > p').textContent = signup ? 'Comece a criar seus cortes com o Live Loom.' : 'Entre na sua conta para acessar seu estúdio.';
      form.innerHTML = `<button type="button" class="google-login" data-google-login><span aria-hidden="true">G</span> Continuar com Google</button><p class="auth-divider">ou use seu e-mail</p>${signup ? '<label>Nome <input name="name" type="text" autocomplete="name" required maxlength="100"></label>' : ''}<label>E-mail <input name="email" type="email" autocomplete="email" required></label><label>Senha <input name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="6" required></label>${signup ? '<label>Confirmar senha <input name="confirmPassword" type="password" autocomplete="new-password" minlength="6" required></label>' : ''}<div class="row"><button class="primary" type="submit">${signup ? 'Criar conta' : 'Entrar'}</button><button type="button" data-switch-auth>${signup ? 'Já tenho conta' : 'Criar conta'}</button></div>`;
      form.querySelector('[data-google-login]').addEventListener('click', async () => {
        try {
          const bytes = crypto.getRandomValues(new Uint8Array(32));
          const encode = value => btoa(String.fromCharCode(...value)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
          const verifier = encode(bytes);
          const challenge = encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
          sessionStorage.setItem('live-loom-pkce', verifier);
          const params = new URLSearchParams({ provider:'google', redirect_to:location.origin+'/', code_challenge:challenge, code_challenge_method:'s256' });
          location.assign(base+'/auth/v1/authorize?'+params);
        } catch { setStatus('Não foi possível iniciar o acesso com Google.'); }
      });
      form.querySelector('[data-switch-auth]').addEventListener('click', () => { setStatus(''); showAuthMode(!signupMode); });
    }
    async function authenticate(signup) {
      const form = section.querySelector('form');
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      if (signup && data.get('password') !== data.get('confirmPassword')) { setStatus('As senhas não coincidem.'); return; }
      try {
        setStatus('Conectando…');
        const connected = await login(data.get('email'), data.get('password'), signup, data.get('name')?.trim());
        form.reset(); refresh();
        if (connected && loginPage) { history.replaceState({}, '', '/dashboard'); location.reload(); return; }
        setStatus(connected ? 'Conta conectada.' : 'Confira seu e-mail para confirmar o cadastro e depois entre.');
      } catch (error) { setStatus(`Não foi possível conectar: ${error.message}`); }
    }
    form.addEventListener('submit', event => { event.preventDefault(); authenticate(signupMode); });
    showAuthMode(false);
    const authError = sessionStorage.getItem('live-loom-auth-error');
    if (authError) { sessionStorage.removeItem('live-loom-auth-error'); setStatus(authError); }
    section.querySelector('[data-cloud-logout]').addEventListener('click', () => window.cloudSignOut());
    for (const [selector, operation] of [['[data-cloud-backup]', backup], ['[data-cloud-restore]', restore]]) {
      section.querySelector(selector).addEventListener('click', async event => {
        const buttons = inside.querySelectorAll('button'); buttons.forEach(button => { button.disabled = true; });
        try {
          setStatus('Processando arquivos…');
          const result = await operation(setStatus);
          setStatus(`${result.saved ?? result.restored} arquivo(s) concluído(s); ${result.failed} falha(s).${selector.includes('restore') && result.restored ? ' Recarregue a página para atualizar a biblioteca.' : ''}`);
        } catch (error) { setStatus(`Não foi possível concluir: ${error.message}. Entre novamente se a sessão expirou.`); }
        finally { buttons.forEach(button => { button.disabled = false; }); }
      });
    }
    refresh();
  }
  window.mountCloudAccount = mount;
  window.cloudSignedIn = () => !!session;
  window.cloudSignOut = async () => { try { await request('/auth/v1/logout', { method: 'POST', signal: AbortSignal.timeout(5000) }); } catch {} session = null; sessionStorage.removeItem('live-loom-session'); location.assign('/'); };
})();
