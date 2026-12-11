// "Login with GitHub" for the site's admin panel (/admin), as a Cloudflare Worker.
//
// The admin panel opens this in a pop-up. It sends you to GitHub to approve, then
// hands the GitHub sign-in back to the admin panel window. It only ever hands it to
// the sites listed in ALLOWED_DOMAINS (see wrangler.toml), and it stores nothing.
//
// Settings:
//   GITHUB_CLIENT_ID     (wrangler.toml)  the GitHub OAuth app's Client ID
//   ALLOWED_DOMAINS      (wrangler.toml)  comma-separated hostnames; "*.example.com" allows subdomains
//   GITHUB_CLIENT_SECRET (secret)         set with: npx wrangler secret put GITHUB_CLIENT_SECRET

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/auth') return startLogin(url, env);
    if (url.pathname === '/callback') return finishLogin(request, url, env);
    return new Response('Admin sign-in helper is running.', { headers: { 'Content-Type': 'text/plain' } });
  },
};

function startLogin(url, env) {
  if (url.searchParams.get('provider') !== 'github') return plain('Only GitHub sign-in is supported.', 400);
  const siteId = url.searchParams.get('site_id') || '';
  if (!isAllowed(siteId, env)) return plain(`Sign-in isn't enabled for "${siteId}".`, 403);
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return plain('Sign-in helper is missing its GitHub keys.', 500);

  const state = crypto.randomUUID();
  const github = new URL('https://github.com/login/oauth/authorize');
  github.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  github.searchParams.set('redirect_uri', `${url.origin}/callback`);
  github.searchParams.set('scope', url.searchParams.get('scope') || 'repo');
  github.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: github.href,
      'Set-Cookie': `oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/callback; Max-Age=600`,
    },
  });
}

async function finishLogin(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = /(?:^|;\s*)oauth_state=([^;]+)/.exec(request.headers.get('Cookie') || '')?.[1];
  if (!code || !state || state !== cookieState) {
    return handoff(env, 'error', { message: 'Sign-in expired or was interrupted. Close this window and try again.' });
  }

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'site-admin-sign-in' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/callback`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.access_token) {
    return handoff(env, 'error', { message: data.error_description || 'GitHub did not approve the sign-in.' });
  }
  return handoff(env, 'success', { provider: 'github', token: data.access_token });
}

// The page shown in the pop-up: it waits for the admin panel to say hello, checks that
// the admin panel is on an allowed site, then passes the result to it and closes.
function handoff(env, status, content) {
  const allowed = JSON.stringify(allowedList(env));
  const payload = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title>
<p style="font-family:system-ui;padding:2rem">${status === 'success' ? 'Signed in. You can close this window.' : 'Sign-in failed. You can close this window and try again.'}</p>
<script>
  const allowed = ${allowed.replace(/</g, '\\u003c')};
  const ok = (origin) => {
    const host = new URL(origin).hostname;
    return allowed.some((d) => d === host || (d.startsWith('*.') && host.endsWith(d.slice(1))));
  };
  window.addEventListener('message', (e) => {
    if (!ok(e.origin) || !window.opener) return;
    window.opener.postMessage(${payload.replace(/</g, '\\u003c')}, e.origin);
    setTimeout(() => window.close(), 500);
  });
  if (window.opener) window.opener.postMessage('authorizing:github', '*');
</script>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  });
}

function allowedList(env) {
  return (env.ALLOWED_DOMAINS || '').split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
}

function isAllowed(host, env) {
  host = host.toLowerCase();
  return allowedList(env).some((d) => d === host || (d.startsWith('*.') && host.endsWith(d.slice(1))));
}

function plain(text, status = 200) {
  return new Response(text, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
