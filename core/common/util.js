export function getComplementaryColor(color) {
  color = color.trim();

  // --- HEX format ---
  if (color.startsWith('#')) {
    let hex = color.slice(1);
    let alpha = '';
    
    // Handle 3-digit hex
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    // Handle 4-digit hex with alpha
    else if (hex.length === 4) {
      alpha = hex[3] + hex[3];
      hex = hex.slice(0, 3).split('').map(c => c + c).join('');
    }
    // Handle 8-digit hex with alpha
    else if (hex.length === 8) {
      alpha = hex.slice(6, 8);
      hex = hex.slice(0, 6);
    }
    
    if (hex.length !== 6 || !/^[0-9A-Fa-f]{6}$/.test(hex)) {
      throw new Error('Invalid HEX color format');
    }
    if (alpha && !/^[0-9A-Fa-f]{2}$/.test(alpha)) {
      throw new Error('Invalid HEX alpha channel');
    }
    
    const num = parseInt(hex, 16);
    const r = 255 - ((num >> 16) & 255);
    const g = 255 - ((num >> 8) & 255);
    const b = 255 - (num & 255);
    
    return (
      '#' +
      [r, g, b]
        .map(x => x.toString(16).padStart(2, '0'))
        .join('') +
      alpha
    );
  }

  // --- RGB/RGBA format ---
  if (color.startsWith('rgb')) {
    const matches = color.match(/[\d.]+/g);
    if (!matches || matches.length < 3) {
      throw new Error('Invalid RGB color format');
    }
    const [r, g, b, a] = matches.map(Number);
    if ([r, g, b].some(v => v < 0 || v > 255)) {
      throw new Error('RGB values must be between 0 and 255');
    }
    const hasAlpha = matches.length >= 4;
    return hasAlpha 
      ? `rgba(${255 - r}, ${255 - g}, ${255 - b}, ${a})`
      : `rgb(${255 - r}, ${255 - g}, ${255 - b})`;
  }

  // --- HSL/HSLA format ---
  if (color.startsWith('hsl')) {
    const matches = color.match(/[\d.]+/g);
    if (!matches || matches.length < 3) {
      throw new Error('Invalid HSL color format');
    }
    const [h, s, l, a] = matches.map(Number);
    const hComp = (h + 180) % 360;
    const hasAlpha = matches.length >= 4;
    return hasAlpha
      ? `hsla(${hComp}, ${s}%, ${l}%, ${a})`
      : `hsl(${hComp}, ${s}%, ${l}%)`;
  }

  throw new Error('Unsupported color format');
}

export function getTextColorForBackground(color) {
  function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [255 * f(0), 255 * f(8), 255 * f(4)];
  }

  let r, g, b;

  color = color.trim();

  if (color.startsWith('#')) {
    let hex = color.slice(1);
    
    // Handle 3-digit hex
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    // Handle 4-digit hex with alpha
    else if (hex.length === 4) {
      hex = hex.slice(0, 3).split('').map(c => c + c).join('');
    }
    // Handle 8-digit hex with alpha
    else if (hex.length === 8) {
      hex = hex.slice(0, 6);
    }
    
    if (hex.length !== 6 || !/^[0-9A-Fa-f]{6}$/.test(hex)) {
      throw new Error('Invalid HEX color format');
    }
    
    const num = parseInt(hex, 16);
    r = (num >> 16) & 255;
    g = (num >> 8) & 255;
    b = num & 255;
  } else if (color.startsWith('rgb')) {
    const matches = color.match(/[\d.]+/g);
    if (!matches || matches.length < 3) {
      throw new Error('Invalid RGB color format');
    }
    [r, g, b] = matches.slice(0, 3).map(Number);
    if ([r, g, b].some(v => v < 0 || v > 255)) {
      throw new Error('RGB values must be between 0 and 255');
    }
  } else if (color.startsWith('hsl')) {
    const matches = color.match(/[\d.]+/g);
    if (!matches || matches.length < 3) {
      throw new Error('Invalid HSL color format');
    }
    let [h, s, l] = matches.slice(0, 3).map(Number);
    [r, g, b] = hslToRgb(h, s, l);
  } else {
    throw new Error('Unsupported color format');
  }

  // Relative luminance (WCAG standard)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  // Return high-contrast color
  return luminance > 0.5 ? 'black' : 'white';
}

export function random(min, max) {
    return (max - min) * Math.random() + min;
}