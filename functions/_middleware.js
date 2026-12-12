// Send www.webszovo.hu to the apex domain with a permanent redirect, keeping path and query,
// so search engines index one host only. Every other request passes through untouched.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.webszovo.hu') {
    url.hostname = 'webszovo.hu';
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
