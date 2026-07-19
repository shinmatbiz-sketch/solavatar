'use client';

import { useCallback } from 'react';

interface Props {
  /** Raw SVG markup of the character */
  svgHtml: string;
  /** Filename stem (without extension) */
  name?: string;
}

/**
 * Download the pixel-art character as a PNG (via canvas) or SVG.
 * Both are client-only operations — no server roundtrip.
 */
export function CharacterDownload({ svgHtml, name = 'solpet' }: Props) {
  const downloadSvg = useCallback(() => {
    const blob = new Blob([svgHtml], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [svgHtml, name]);

  const downloadPng = useCallback(() => {
    const SIZE = 512;
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // pixelated scaling for crisp pixel art
    ctx.imageSmoothingEnabled = false;

    const img = new Image();
    const svgBlob = new Blob([svgHtml], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.drawImage(img, 0, 0, SIZE, SIZE);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const pngUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `${name}.png`;
        a.click();
        URL.revokeObjectURL(pngUrl);
      }, 'image/png');
    };
    img.src = url;
  }, [svgHtml, name]);

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={downloadPng}
        className="pixel-btn pixel-btn--ghost px-3 py-1.5 text-xs"
        title="PNG画像でダウンロード（512×512）"
      >
        ⬇ PNG
      </button>
      <button
        type="button"
        onClick={downloadSvg}
        className="pixel-btn pixel-btn--ghost px-3 py-1.5 text-xs"
        title="SVGベクターでダウンロード"
      >
        ⬇ SVG
      </button>
    </div>
  );
}
