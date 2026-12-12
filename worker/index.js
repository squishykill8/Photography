// Runs in front of the website on Cloudflare. It sends visitors who arrive at any other
// address (dzungphotography.com without "www", or the workers.dev address) to the main
// address with a permanent redirect, then serves the built site from dist/.
const MAIN_HOST = 'www.dzungphotography.com';

// Addresses that are served directly (the main one, plus local testing).
const SERVE_HOSTS = new Set([MAIN_HOST, 'localhost', '127.0.0.1']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // The admin panel also works on the workers.dev address (handy while a new domain is
    // still reaching every network). Everything else moves to the main address.
    const isAdmin = url.pathname === '/admin' || url.pathname.startsWith('/admin/') || url.pathname === '/favicon.svg';
    if (!SERVE_HOSTS.has(url.hostname) && !isAdmin) {
      url.hostname = MAIN_HOST;
      url.protocol = 'https:';
      url.port = '';
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
