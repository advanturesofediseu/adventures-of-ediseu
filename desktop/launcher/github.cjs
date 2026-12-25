'use strict';
// Never ship a credential. Only a repository member may opt in with their own read token.
const repository = 'advanturesofediseu/adventures-of-ediseu';
const api = 'https://api.github.com/repos/' + repository;
async function githubManifest(get, signal, limited, token = process.env.EDISEU_GITHUB_READ_TOKEN) {
  const headers = { Accept:'application/vnd.github+json', 'User-Agent':'Ediseu-PC', 'Cache-Control':'no-cache' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(6500)]);
  const response = await get(api + '/releases/latest', {headers, signal:timeout, redirect:'error',credentials:'omit'});
  if (!response.ok) return null;
  const release = JSON.parse(await limited(response, 512000));
  if (release.draft || release.prerelease || !/^pc-v[0-9]+(?:\.[0-9]+){0,2}$/.test(release.tag_name)) return null;
  // Only use a fixed, same-repository API URL. Never forward a token to an asset host.
  const src = api + '/contents/dist/pc/latest.json?ref=' + encodeURIComponent(release.tag_name);
  const manifest = await get(src, {signal:timeout, redirect:'error',credentials:'omit', headers:{...headers,Accept:'application/vnd.github.raw+json'}});
  if (!manifest.ok) return null;
  const signed = JSON.parse(await limited(manifest, 1500000));
  return {signed, version:Number(release.tag_name.slice(4).split('.')[0])};
}
module.exports = {repository, githubManifest};
