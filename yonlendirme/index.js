// Eski adres play.enesodev.com'a gelenleri yeni adreste aynı sayfaya gönderir
export default {
  fetch(istek) {
    const { pathname, search } = new URL(istek.url);
    const yeni = new URL('https://yoinkknight.enesodev.com');
    yeni.pathname = pathname;
    yeni.search = search;
    return Response.redirect(yeni.href, 301);
  },
};
