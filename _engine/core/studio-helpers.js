// Shared helpers for Step 2 Studio modules (copy, download, tokens, prompts).
import { emit } from './bus.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function showToast(message) {
  emit('toast:show', { message });
}

// Copies text safely even inside restricted iframe preview environments.
export async function copyText(text, successMsg = 'Copied!') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      fallbackCopy(text);
    }
    showToast(successMsg);
    return true;
  } catch {
    try {
      fallbackCopy(text);
      showToast(successMsg);
      return true;
    } catch {
      showToast('Copy failed — select manually');
      return false;
    }
  }
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

export function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Exported ${filename}`);
}

// Reads :root CSS custom properties from tokens.css text.
export function parseRootTokens(cssText) {
  const rootMatch = String(cssText || '').match(/:root\s*\{([\s\S]*?)\}/);
  const tokens = {};
  if (!rootMatch) return tokens;

  const varRegex = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = varRegex.exec(rootMatch[1])) !== null) {
    tokens[match[1].trim()] = match[2].trim();
  }
  return tokens;
}

// Builds updated tokens.css while keeping all 5-surface contrast blocks intact.
export function buildTokensCss(baseCss, overrides = {}) {
  const keys = Object.keys(overrides);
  if (!keys.length) return baseCss;

  return baseCss.replace(/:root\s*\{([\s\S]*?)\}/, (full, body) => {
    let updated = body;
    const missing = [];
    for (const key of keys) {
      const val = overrides[key];
      const pattern = new RegExp(`(${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*)([^;]+)(;)`);
      if (pattern.test(updated)) {
        updated = updated.replace(pattern, `$1${val}$3`);
      } else {
        missing.push(`  ${key}: ${val};`);
      }
    }
    if (missing.length) {
      updated = `${updated.trimEnd()}\n${missing.join('\n')}\n`;
    }
    return `:root {${updated}}`;
  });
}

// Applies draft CSS variable overrides into the preview iframe without touching source files.
export function applyDraftTokensToFrame(frame, overrides = {}, enabled = true) {
  const doc = frame?.contentDocument;
  if (!doc?.head) return;

  let styleEl = doc.getElementById('studio-draft-tokens');
  if (!enabled || !Object.keys(overrides).length) {
    if (styleEl) styleEl.remove();
    return;
  }

  if (!styleEl) {
    styleEl = doc.createElement('style');
    styleEl.id = 'studio-draft-tokens';
    doc.head.appendChild(styleEl);
  }

  const lines = Object.entries(overrides).map(([k, v]) => `  ${k}: ${v};`);
  const cardRadius = overrides['--card-radius'];
  const cardRule = cardRadius
    ? `\n[data-sec] .nw-card, [data-sec] .nw-hero-panel, [data-sec] .nw-contact-card, [data-sec] .nw-lab-card { border-radius: ${cardRadius}; }`
    : '';
  styleEl.textContent = `:root {\n${lines.join('\n')}\n}${cardRule}`;
}

export function buildSectionExportHtml(section, rawHtml) {
  const cleanHtml = String(rawHtml || '').trim();
  const comment = `<!-- Mini-Astro Section Export: ${section.id} | ${section.name} | surface=${section.surface || 'light'} | file=${section.file} -->`;
  return `${comment}\n${cleanHtml}\n`;
}

export function buildSafePrompt(section) {
  const filePath = `public/site/${section.file}`;
  return [
    '[MODE: SITE-EDIT | STRICT FIREWALL]',
    `Target ONLY this exact file: ${filePath} (Section ${section.id}: ${section.name})`,
    'Read ONLY .ai-memory/01_SITE_MEMORY.md and the target file.',
    'DO NOT edit _engine/, client-admin/, docs/, site.config.json, tokens.css, or any other section.',
    'Use Easy English and existing CSS variables from tokens.css.',
    'Task: [Describe your edit here]'
  ].join('\n');
}

export function buildTokensApplyPrompt(overrides) {
  const lines = Object.entries(overrides).map(([k, v]) => `  ${k}: ${v};`);
  return [
    '[MODE: SITE-EDIT | STRICT FIREWALL]',
    'Target ONLY: public/site/styles/tokens.css',
    'DO NOT modify _engine/, client-admin/, or any section HTML files.',
    'Update these :root design token values:',
    ':root {',
    ...lines,
    '}'
  ].join('\n');
}
