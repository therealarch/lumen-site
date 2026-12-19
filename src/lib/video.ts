/** Understands the video links the client may paste: YouTube, Gumlet, or a direct file. */
export interface VideoInfo {
  kind: 'youtube' | 'gumlet' | 'file' | 'hls' | 'unknown';
  /** URL for an <iframe> (YouTube / Gumlet). */
  embedUrl?: string;
  /** URL for a <video> element (mp4 / webm / m3u8). */
  src?: string;
  /** Auto thumbnail where the platform provides one (YouTube). */
  thumb?: string;
  id?: string;
}

const YT = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/;

export function parseVideo(raw?: string): VideoInfo {
  const url = (raw ?? '').trim();
  if (!url) return { kind: 'unknown' };

  const y = url.match(YT);
  if (y) {
    const id = y[1];
    return {
      kind: 'youtube', id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`,
      thumb: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    };
  }

  let u: URL | undefined;
  try { u = new URL(url); } catch { return { kind: 'unknown' }; }
  const parts = u.pathname.split('/').filter(Boolean);

  if (/gumlet\./i.test(u.hostname)) {
    const i = parts.findIndex((p) => p === 'embed' || p === 'watch');
    if (i >= 0 && parts[i + 1]) {
      const id = parts[i + 1];
      return { kind: 'gumlet', id, embedUrl: `https://play.gumlet.io/embed/${id}` };
    }
    if (/\.m3u8$/i.test(u.pathname) && parts.length >= 2) {
      const id = parts[parts.length - 2];
      return { kind: 'gumlet', id, src: url, embedUrl: `https://play.gumlet.io/embed/${id}` };
    }
    return { kind: 'unknown' };
  }
  if (/\.m3u8$/i.test(u.pathname)) return { kind: 'hls', src: url };
  if (/\.(mp4|webm|mov)$/i.test(u.pathname)) return { kind: 'file', src: url };
  return { kind: 'unknown' };
}

/** Append autoplay when a visitor clicks play. */
export const withAutoplay = (embedUrl: string) =>
  embedUrl + (embedUrl.includes('?') ? '&' : '?') + (embedUrl.includes('gumlet') ? 'autoplay=true' : 'autoplay=1');
