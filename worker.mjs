export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (!response.body || !response.ok || !response.headers.get('content-type')?.startsWith('text/html')) {
      return response;
    }

    const origin = new URL(request.url).origin;
    return new HTMLRewriter()
      .on('link[rel="canonical"]', {
        element(tag) {
          tag.setAttribute('href', new URL(tag.getAttribute('href'), origin).href);
        },
      })
      .on('meta[property="og:image"]', {
        element(tag) {
          tag.setAttribute('content', new URL(tag.getAttribute('content'), origin).href);
        },
      })
      .transform(response);
  },
};
