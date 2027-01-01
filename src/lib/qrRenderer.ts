import QRCode from 'qrcode';
import {
  ContactData,
  extractSocialHandle,
  formatPhoneDisplay,
  SHIRAZ_LOGO_URL,
} from './vcard';

export type QrStyle = 'rounded' | 'square' | 'dots';
export type QrEcLevel = 'M' | 'Q' | 'H';
export type QrThemeId = 'ivory-gold' | 'classic' | 'bronze' | 'obsidian-gold';

export interface QrTheme {
  id: QrThemeId;
  label: string;
  foreground: string;
  finderOuter: string;
  finderInner: string;
  background: string;
  ring: string;
  swatchTop: string;
  swatchBottom: string;
  inverted?: boolean;
}

export const QR_THEMES: QrTheme[] = [
  {
    id: 'ivory-gold',
    label: 'عاجي وذهبي',
    foreground: '#12100C',
    finderOuter: '#12100C',
    finderInner: '#9A742B',
    background: '#FAF7F1',
    ring: '#C9A45C',
    swatchTop: '#FAF7F1',
    swatchBottom: '#9A742B',
  },
  {
    id: 'classic',
    label: 'أبيض وأسود',
    foreground: '#000000',
    finderOuter: '#000000',
    finderInner: '#000000',
    background: '#FFFFFF',
    ring: '#1A1814',
    swatchTop: '#FFFFFF',
    swatchBottom: '#000000',
  },
  {
    id: 'bronze',
    label: 'برونزي دافئ',
    foreground: '#261D10',
    finderOuter: '#5D4317',
    finderInner: '#8D6726',
    background: '#FBF9F4',
    ring: '#B58D45',
    swatchTop: '#FBF9F4',
    swatchBottom: '#5D4317',
  },
  {
    id: 'obsidian-gold',
    label: 'فحمي وذهبي',
    foreground: '#E6CA8E',
    finderOuter: '#C9A45C',
    finderInner: '#F4DFB0',
    background: '#0F0D0A',
    ring: '#C9A45C',
    swatchTop: '#0F0D0A',
    swatchBottom: '#E6CA8E',
    inverted: true,
  },
];

export interface QrRenderOptions {
  payload: string;
  size: number;
  style: QrStyle;
  theme: QrTheme;
  ecLevel: QrEcLevel;
  showLogo: boolean;
  quietZoneModules?: number;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imageCache.delete(src);
      reject(err);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

let cachedLogoDataUrl: string | null = null;

async function getLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const img = await loadImage(SHIRAZ_LOGO_URL);
    const size = 360;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, size, size);
    cachedLogoDataUrl = canvas.toDataURL('image/png');
    return cachedLogoDataUrl;
  } catch {
    return null;
  }
}

function isFinderCell(row: number, col: number, count: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= count - 7;
  const inBottomLeft = row >= count - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function getLogoRadiusRatio(ecLevel: QrEcLevel): number {
  if (ecLevel === 'H') return 0.115;
  if (ecLevel === 'Q') return 0.095;
  return 0.075;
}

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  options: QrRenderOptions
): Promise<void> {
  const {
    payload,
    size,
    style,
    theme,
    ecLevel,
    showLogo,
    quietZoneModules = 3,
  } = options;

  const qr = QRCode.create(payload || 'BEGIN:VCARD\nVERSION:3.0\nEND:VCARD', {
    errorCorrectionLevel: showLogo && ecLevel === 'M' ? 'Q' : ecLevel,
  });

  const count = qr.modules.size;
  const totalModules = count + quietZoneModules * 2;
  const moduleSize = size / totalModules;
  const origin = quietZoneModules * moduleSize;

  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background fill
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, size, size);

  const centerX = size / 2;
  const centerY = size / 2;
  const clearRadius = showLogo ? size * getLogoRadiusRatio(ecLevel) + moduleSize * 0.9 : 0;

  // Data modules
  ctx.fillStyle = theme.foreground;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (isFinderCell(row, col, count)) continue;
      if (!qr.modules.get(row, col)) continue;

      const x = origin + col * moduleSize;
      const y = origin + row * moduleSize;

      if (showLogo) {
        const dx = x + moduleSize / 2 - centerX;
        const dy = y + moduleSize / 2 - centerY;
        if (Math.hypot(dx, dy) < clearRadius) continue;
      }

      if (style === 'dots') {
        ctx.beginPath();
        ctx.arc(
          x + moduleSize / 2,
          y + moduleSize / 2,
          moduleSize * 0.43,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (style === 'rounded') {
        const pad = moduleSize * 0.05;
        drawRoundedRect(
          ctx,
          x + pad,
          y + pad,
          moduleSize - pad * 2,
          moduleSize - pad * 2,
          moduleSize * 0.28
        );
        ctx.fill();
      } else {
        ctx.fillRect(x, y, moduleSize + 0.35, moduleSize + 0.35);
      }
    }
  }

  // Finder patterns (drawn cleanly for instant scanning lock-on)
  const finderOrigins = [
    [0, 0],
    [count - 7, 0],
    [0, count - 7],
  ];

  const useRoundedFinders = style !== 'square';

  for (const [fCol, fRow] of finderOrigins) {
    const fx = origin + fCol * moduleSize;
    const fy = origin + fRow * moduleSize;
    const outerSize = 7 * moduleSize;
    const midSize = 5 * moduleSize;
    const innerSize = 3 * moduleSize;

    ctx.fillStyle = theme.finderOuter;
    if (useRoundedFinders) {
      drawRoundedRect(ctx, fx, fy, outerSize, outerSize, moduleSize * 1.4);
      ctx.fill();
    } else {
      ctx.fillRect(fx, fy, outerSize, outerSize);
    }

    ctx.fillStyle = theme.background;
    if (useRoundedFinders) {
      drawRoundedRect(
        ctx,
        fx + moduleSize,
        fy + moduleSize,
        midSize,
        midSize,
        moduleSize * 0.9
      );
      ctx.fill();
    } else {
      ctx.fillRect(fx + moduleSize, fy + moduleSize, midSize, midSize);
    }

    ctx.fillStyle = theme.finderInner;
    if (style === 'dots') {
      drawRoundedRect(
        ctx,
        fx + 2 * moduleSize,
        fy + 2 * moduleSize,
        innerSize,
        innerSize,
        moduleSize * 1.5
      );
      ctx.fill();
    } else if (style === 'rounded') {
      drawRoundedRect(
        ctx,
        fx + 2 * moduleSize,
        fy + 2 * moduleSize,
        innerSize,
        innerSize,
        moduleSize * 0.7
      );
      ctx.fill();
    } else {
      ctx.fillRect(fx + 2 * moduleSize, fy + 2 * moduleSize, innerSize, innerSize);
    }
  }

  // Center Shiraz emblem
  if (showLogo) {
    const logoRadius = size * getLogoRadiusRatio(ecLevel);
    const backingRadius = logoRadius + Math.max(4, size * 0.012);

    // Backing disc
    ctx.beginPath();
    ctx.arc(centerX, centerY, backingRadius, 0, Math.PI * 2);
    ctx.fillStyle = theme.background;
    ctx.fill();

    // Subtle hairline gold ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, logoRadius + Math.max(2, size * 0.004), 0, Math.PI * 2);
    ctx.strokeStyle = theme.ring;
    ctx.lineWidth = Math.max(1.5, size * 0.0038);
    ctx.stroke();

    try {
      const logoImg = await loadImage(SHIRAZ_LOGO_URL);
      ctx.save();
      ctx.beginPath();
      ctx.arc(centerX, centerY, logoRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(
        logoImg,
        centerX - logoRadius,
        centerY - logoRadius,
        logoRadius * 2,
        logoRadius * 2
      );
      ctx.restore();
    } catch {
      // Fallback monogram if image cannot load
      ctx.beginPath();
      ctx.arc(centerX, centerY, logoRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#0B0A08';
      ctx.fill();
      ctx.fillStyle = '#C9A45C';
      ctx.font = `600 ${Math.round(logoRadius * 0.72)}px Cinzel, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SC', centerX, centerY + 2);
    }
  }
}

export async function generateQrSvgString(
  options: QrRenderOptions
): Promise<string> {
  const {
    payload,
    size,
    style,
    theme,
    ecLevel,
    showLogo,
    quietZoneModules = 3,
  } = options;

  const qr = QRCode.create(payload || 'BEGIN:VCARD\nVERSION:3.0\nEND:VCARD', {
    errorCorrectionLevel: showLogo && ecLevel === 'M' ? 'Q' : ecLevel,
  });

  const count = qr.modules.size;
  const totalModules = count + quietZoneModules * 2;
  const moduleSize = size / totalModules;
  const origin = quietZoneModules * moduleSize;
  const center = size / 2;
  const clearRadius = showLogo ? size * getLogoRadiusRatio(ecLevel) + moduleSize * 0.9 : 0;

  const elements: string[] = [];
  elements.push(
    `<rect width="${size}" height="${size}" fill="${theme.background}" />`
  );

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (isFinderCell(row, col, count)) continue;
      if (!qr.modules.get(row, col)) continue;

      const x = origin + col * moduleSize;
      const y = origin + row * moduleSize;

      if (showLogo) {
        const dx = x + moduleSize / 2 - center;
        const dy = y + moduleSize / 2 - center;
        if (Math.hypot(dx, dy) < clearRadius) continue;
      }

      if (style === 'dots') {
        elements.push(
          `<circle cx="${(x + moduleSize / 2).toFixed(2)}" cy="${(y + moduleSize / 2).toFixed(2)}" r="${(moduleSize * 0.43).toFixed(2)}" fill="${theme.foreground}" />`
        );
      } else if (style === 'rounded') {
        const pad = moduleSize * 0.05;
        const d = (moduleSize - pad * 2).toFixed(2);
        elements.push(
          `<rect x="${(x + pad).toFixed(2)}" y="${(y + pad).toFixed(2)}" width="${d}" height="${d}" rx="${(moduleSize * 0.28).toFixed(2)}" fill="${theme.foreground}" />`
        );
      } else {
        const d = (moduleSize + 0.15).toFixed(2);
        elements.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${d}" height="${d}" fill="${theme.foreground}" />`
        );
      }
    }
  }

  const finderOrigins = [
    [0, 0],
    [count - 7, 0],
    [0, count - 7],
  ];
  const rOuter = style === 'square' ? 0 : moduleSize * 1.4;
  const rMid = style === 'square' ? 0 : moduleSize * 0.9;
  const rInner =
    style === 'dots' ? moduleSize * 1.5 : style === 'rounded' ? moduleSize * 0.7 : 0;

  for (const [fCol, fRow] of finderOrigins) {
    const fx = origin + fCol * moduleSize;
    const fy = origin + fRow * moduleSize;
    elements.push(
      `<rect x="${fx.toFixed(2)}" y="${fy.toFixed(2)}" width="${(7 * moduleSize).toFixed(2)}" height="${(7 * moduleSize).toFixed(2)}" rx="${rOuter.toFixed(2)}" fill="${theme.finderOuter}" />`
    );
    elements.push(
      `<rect x="${(fx + moduleSize).toFixed(2)}" y="${(fy + moduleSize).toFixed(2)}" width="${(5 * moduleSize).toFixed(2)}" height="${(5 * moduleSize).toFixed(2)}" rx="${rMid.toFixed(2)}" fill="${theme.background}" />`
    );
    elements.push(
      `<rect x="${(fx + 2 * moduleSize).toFixed(2)}" y="${(fy + 2 * moduleSize).toFixed(2)}" width="${(3 * moduleSize).toFixed(2)}" height="${(3 * moduleSize).toFixed(2)}" rx="${rInner.toFixed(2)}" fill="${theme.finderInner}" />`
    );
  }

  let defs = '';
  if (showLogo) {
    const logoRadius = size * getLogoRadiusRatio(ecLevel);
    const backingRadius = logoRadius + Math.max(4, size * 0.012);
    const logoDataUrl = await getLogoDataUrl();
    elements.push(
      `<circle cx="${center}" cy="${center}" r="${backingRadius.toFixed(2)}" fill="${theme.background}" />`
    );
    elements.push(
      `<circle cx="${center}" cy="${center}" r="${(logoRadius + Math.max(2, size * 0.004)).toFixed(2)}" fill="none" stroke="${theme.ring}" stroke-width="${Math.max(1.5, size * 0.0038).toFixed(2)}" />`
    );

    if (logoDataUrl) {
      defs = `<defs><clipPath id="shiraz-logo-clip"><circle cx="${center}" cy="${center}" r="${logoRadius.toFixed(2)}" /></clipPath></defs>`;
      elements.push(
        `<image href="${logoDataUrl}" x="${(center - logoRadius).toFixed(2)}" y="${(center - logoRadius).toFixed(2)}" width="${(logoRadius * 2).toFixed(2)}" height="${(logoRadius * 2).toFixed(2)}" clip-path="url(#shiraz-logo-clip)" />`
      );
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Shiraz Center QR Code">${defs}${elements.join('')}</svg>`;
}

export async function exportPosterCardPng(
  contact: ContactData,
  qrOptions: Omit<QrRenderOptions, 'size'>,
  modeLabel: string
): Promise<string> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not create canvas context');

  // Deep obsidian background
  ctx.fillStyle = '#0B0A08';
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient warm gold glow at top
  const topGlow = ctx.createRadialGradient(width / 2, 220, 40, width / 2, 220, 620);
  topGlow.addColorStop(0, 'rgba(201, 164, 92, 0.16)');
  topGlow.addColorStop(1, 'rgba(11, 10, 8, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  // Outer luxury hairline frame
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.42)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 36);
  ctx.stroke();

  // Inner subtle frame
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.16)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 28);
  ctx.stroke();

  // Top emblem
  const emblemCenterY = 205;
  const emblemRadius = 96;
  ctx.beginPath();
  ctx.arc(width / 2, emblemCenterY, emblemRadius + 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  try {
    const logoImg = await loadImage(SHIRAZ_LOGO_URL);
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, emblemCenterY, emblemRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(
      logoImg,
      width / 2 - emblemRadius,
      emblemCenterY - emblemRadius,
      emblemRadius * 2,
      emblemRadius * 2
    );
    ctx.restore();
  } catch {
    ctx.beginPath();
    ctx.arc(width / 2, emblemCenterY, emblemRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#14120F';
    ctx.fill();
  }

  // Brand wordmark
  ctx.fillStyle = '#E4C98B';
  ctx.font = '600 54px Cinzel, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SHIRAZ CENTER', width / 2, 362);

  // Contact name subtitle
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '500 30px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(contact.fullName.trim(), width / 2, 418);

  // Quiet hairline divider
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, 464);
  ctx.lineTo(width / 2 + 140, 464);
  ctx.stroke();

  // QR plate
  const qrCanvas = document.createElement('canvas');
  const qrPixelSize = 600;
  await renderQrToCanvas(qrCanvas, {
    ...qrOptions,
    size: qrPixelSize,
    quietZoneModules: 3,
  });

  const plateSize = 668;
  const plateX = (width - plateSize) / 2;
  const plateY = 508;

  ctx.fillStyle = qrOptions.theme.background;
  drawRoundedRect(ctx, plateX, plateY, plateSize, plateSize, 32);
  ctx.fill();

  ctx.strokeStyle = 'rgba(201, 164, 92, 0.55)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, plateX, plateY, plateSize, plateSize, 32);
  ctx.stroke();

  ctx.drawImage(
    qrCanvas,
    plateX + (plateSize - qrPixelSize) / 2,
    plateY + (plateSize - qrPixelSize) / 2,
    qrPixelSize,
    qrPixelSize
  );

  // Mode caption
  ctx.fillStyle = '#C9A45C';
  ctx.font = '600 28px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText(modeLabel, width / 2, 1236);

  // Phone number (LTR)
  ctx.direction = 'ltr';
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '500 38px "IBM Plex Mono", monospace';
  ctx.fillText(formatPhoneDisplay(contact.phone), width / 2, 1296);

  // Social handles line
  const igHandle = extractSocialHandle(contact.instagramUrl, '@shiraz.hair.duhok');
  const ttHandle = extractSocialHandle(contact.tiktokUrl, '@centershiraz');
  ctx.fillStyle = '#ABA394';
  ctx.font = '400 24px "IBM Plex Mono", monospace';
  ctx.fillText(`IG ${igHandle}  ·  TikTok ${ttHandle}`, width / 2, 1352);

  // Bottom Arabic CTA
  ctx.direction = 'rtl';
  ctx.fillStyle = '#D4CBB8';
  ctx.font = '500 24px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('وجّه كاميرا الهاتف لمسح الباركود وحفظ جهة الاتصال', width / 2, 1418);

  return canvas.toDataURL('image/png', 1.0);
}

export function triggerFileDownload(href: string, filename: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
