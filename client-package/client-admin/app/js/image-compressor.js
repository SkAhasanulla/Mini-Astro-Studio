// Zero-dependency browser WebP auto-compressor using <canvas> + toBlob().
function sanitizeBaseName(name) {
  const raw = String(name || 'photo').replace(/\.[^.]+$/, '').toLowerCase();
  const clean = raw.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 42);
  return `${clean || 'photo'}-${Date.now().toString(36).slice(-4)}`;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image file.')); };
    img.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not encode compressed image.'));
    reader.readAsDataURL(blob);
  });
}

export async function compressToWebP(file, options = {}) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  const maxWidth = Number(options.maxWidth) || 1400;
  const targetBytes = (Number(options.targetKB) || 145) * 1024;
  const img = await loadImage(file);

  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);

  const steps = [0.82, 0.76, 0.70, 0.62];
  let blob = null;
  let usedQuality = steps[0];

  for (const q of steps) {
    const candidate = await canvasToBlob(canvas, 'image/webp', q);
    if (!candidate) break;
    blob = candidate;
    usedQuality = q;
    if (candidate.size <= targetBytes) break;
  }

  let ext = 'webp';
  if (!blob || !blob.type.includes('webp')) {
    blob = await canvasToBlob(canvas, 'image/jpeg', 0.76);
    ext = 'jpg';
  }
  if (!blob) throw new Error('Image compression failed in this browser.');

  const dataUrl = await blobToDataUrl(blob);
  const base64 = dataUrl.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
  const originalKB = Math.max(1, Math.round(file.size / 1024));
  const compressedKB = Math.max(1, Math.round(blob.size / 1024));

  return {
    filename: `${sanitizeBaseName(file.name)}.${ext}`,
    mimeType: blob.type,
    width,
    height,
    quality: usedQuality,
    base64,
    dataUrl,
    originalKB,
    compressedKB,
    label: `${formatSize(originalKB)} -> ${compressedKB} KB ${ext.toUpperCase()}`
  };
}

export function formatSize(kb) {
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}
