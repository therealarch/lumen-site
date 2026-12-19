import { esc } from './links';
import { parseVideo, withAutoplay } from './video';

const IFRAME_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
const THUMB_FALLBACK = `this.onerror=null;this.src=this.src.replace('maxresdefault','hqdefault')`;

/** HTML for a video player. YouTube uses a click-to-load poster so pages stay fast. */
export function playerHtml(opts: { url: string; title: string; posterUrl?: string; caption?: string }): string {
  const info = parseVideo(opts.url);
  const title = esc(opts.title);
  let inner = '';
  if (info.embedUrl) {
    const poster = opts.posterUrl ?? info.thumb;
    inner = poster
      ? `<button type="button" class="embed" data-embed="${esc(withAutoplay(info.embedUrl))}" data-title="${title}" aria-label="Play video: ${title}">
           <img src="${esc(poster)}" alt="" loading="lazy" decoding="async" onerror="${THUMB_FALLBACK}"><span class="play-btn" aria-hidden="true"></span></button>`
      : `<iframe src="${esc(info.embedUrl)}" title="${title}" loading="lazy" allow="${IFRAME_ALLOW}" allowfullscreen></iframe>`;
  } else if (info.src) {
    const hls = info.kind === 'hls' || /\.m3u8/i.test(info.src);
    inner = `<video controls playsinline preload="metadata" ${opts.posterUrl ? `poster="${esc(opts.posterUrl)}"` : ''} ${hls ? 'data-hls' : ''} src="${esc(info.src)}"></video>`;
  } else {
    inner = `<a class="btn" href="${esc(opts.url)}" target="_blank" rel="noopener">Watch the video</a>`;
  }
  return `<figure class="player-fig"><div class="player">${inner}</div>${opts.caption ? `<figcaption>${esc(opts.caption)}</figcaption>` : ''}</figure>`;
}
