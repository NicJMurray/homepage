const pagesAlias = "homepage-8io.pages.dev";

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === pagesAlias) {
      url.protocol = "https:";
      url.hostname = "njmurray.com";
      url.port = "";
      return Response.redirect(url, 301);
    }

    return env.ASSETS.fetch(request);
  },
};
