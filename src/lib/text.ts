// Escape text and make [CONFIRM …] / [ADD …] placeholders visible (PRD §9).
export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const flagPlaceholders = (s: string) =>
  escapeHtml(s).replace(/\[(CONFIRM|ADD)[^\]]*\]/g, (m) => `<mark class="placeholder-flag">${m}</mark>`);

export const hasPlaceholder = (s?: string | null) => !!s && /\[(CONFIRM|ADD)/.test(s);
