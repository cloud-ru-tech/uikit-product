import { describe, expect, it } from 'vitest';

import { isImageUrl } from '../utils/imageUrl';
import { isIconUrl } from '../utils/serviceIcon';

describe('изображения калькулятора', () => {
  it.each(['https://assets.example.com/cloud.svg', '/images/cloud.webp', './cloud.png', 'data:image/png;base64,AQID'])(
    'принимает фон и иконку %s',
    source => {
      expect(isImageUrl(source)).toBe(true);
      expect(isIconUrl(source)).toBe(true);
    },
  );

  it.each([
    undefined,
    '',
    'http://assets.example.com/icon.png',
    '//assets.example.com/a',
    'file:///icon.png',
    'data:text/plain,hello',
    'data:image/svg+xml;base64,AQID',
    'https://[',
  ])('отбрасывает неподдерживаемый источник %s', source => {
    expect(isImageUrl(source)).toBe(false);
    expect(isIconUrl(source)).toBe(false);
  });

  it('сохраняет путь сборщика для фона и символьное имя для иконки', () => {
    expect(isImageUrl('static/media/bg.12ab.webp')).toBe(true);
    expect(isIconUrl('CloudSVG')).toBe(false);
  });
});
