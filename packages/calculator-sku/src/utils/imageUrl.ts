const RASTER_DATA_URL = /^data:image\/(?:avif|gif|jpeg|png|webp);base64,[a-z0-9+/]+={0,2}$/i;

/** Относительные пути к ассетам, внешние HTTPS-ссылки и встроенные растровые изображения. */
export function isImageUrl(source?: string): source is string {
  if (!source || source !== source.trim() || /[\t\r\n\\]/.test(source) || source.startsWith('//')) return false;

  try {
    const url = new URL(source, 'https://localhost');
    return url.protocol === 'https:' || (url.protocol === 'data:' && RASTER_DATA_URL.test(source));
  } catch {
    return false;
  }
}
