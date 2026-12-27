// Pure CSS3 styles strictly isolated inside the Studio Shadow DOM.
export const PANEL_STYLES = `
:host {
  all: initial;
  font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--st-text);
}

.studio-root {
  --st-bg: #0f172a;
  --st-surface: #111c33;
  --st-card: #16233d;
  --st-border: #263552;
  --st-text: #e2e8f0;
  --st-muted: #94a3b8;
  --st-accent: #38bdf8;
  --st-accent-bg: rgba(56, 189, 248, 0.14);
  --st-ok: #10b981;
  --st-ok-bg: rgba(16, 185, 129, 0.16);
  --st-err: #ef4444;
  --st-err-bg: rgba(239, 68, 68, 0.16);
  color: var(--st-text);
  font-size: 13px;
  line-height: 1.45;
}

.studio-root.theme-light {
  --st-bg: #f8fafc;
  --st-surface: #ffffff;
  --st-card: #f1f5f9;
  --st-border: #cbd5e1;
  --st-text: #0f172a;
  --st-muted: #475569;
  --st-accent: #1d4ed8;
  --st-accent-bg: rgba(29, 78, 216, 0.1);
  --st-ok: #047857;
  --st-ok-bg: rgba(16, 185, 129, 0.14);
  --st-err: #b91c1c;
  --st-err-bg: rgba(239, 68, 68, 0.12);
}

* { box-sizing: border-box; }

.toolbar {
  position: fixed; top: 0; left: 0; right: 0; height: 52px;
  background: var(--st-surface); border-bottom: 1px solid var(--st-border);
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; padding: 0 14px; pointer-events: auto; z-index: 40;
}

.tb-group { display: flex; align-items: center; gap: 8px; min-width: 0; }

.brand {
  font-weight: 700; font-size: 14px; letter-spacing: -0.01em;
  color: var(--st-text); white-space: nowrap; padding-right: 6px;
}

.select, .btn {
  height: 32px; padding: 0 10px; border-radius: 6px;
  border: 1px solid var(--st-border); background: var(--st-card);
  color: var(--st-text); font-family: inherit; font-size: 12px;
  font-weight: 600; white-space: nowrap; cursor: pointer;
  display: inline-flex; align-items: center; gap: 5px;
  transition: border-color 140ms ease, background 140ms ease;
}

.btn:hover, .select:hover { border-color: var(--st-accent); }
.btn:focus-visible, .select:focus-visible, .tab:focus-visible {
  outline: 2px solid var(--st-accent); outline-offset: 1px;
}

.btn.is-active {
  background: var(--st-accent-bg); border-color: var(--st-accent); color: var(--st-accent);
}

.seg {
  display: inline-flex; background: var(--st-bg);
  border: 1px solid var(--st-border); border-radius: 7px; padding: 2px; gap: 2px;
}

.seg .btn {
  height: 26px; border: 0; background: transparent; padding: 0 9px; color: var(--st-muted);
}

.seg .btn.is-active {
  background: var(--st-surface); color: var(--st-accent);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.health {
  height: 28px; padding: 0 10px; border-radius: 6px; font-size: 12px; font-weight: 600;
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--st-ok-bg); color: var(--st-ok); border: 1px solid transparent;
  white-space: nowrap; cursor: pointer;
}

.health.is-error { background: var(--st-err-bg); color: var(--st-err); }

.sidebar {
  position: fixed; top: 52px; right: 0; bottom: 0; width: 28%; min-width: 280px;
  background: var(--st-surface); border-left: 1px solid var(--st-border);
  display: flex; flex-direction: column; pointer-events: auto;
  transform: translateX(0); transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1); z-index: 35;
}

.sidebar.is-collapsed { transform: translateX(100%); }

.tabs {
  display: flex; align-items: stretch; width: 100%; box-sizing: border-box;
  border-bottom: 1px solid var(--st-border); background: var(--st-bg); overflow: hidden;
}

.tab {
  flex: 1; min-width: 0; border: 0; background: transparent; color: var(--st-muted);
  font-family: inherit; font-size: 11.5px; font-weight: 600; padding: 10px 6px;
  cursor: pointer; border-bottom: 2px solid transparent; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; text-align: center; box-sizing: border-box;
}

.tab:hover { color: var(--st-text); }
.tab.is-active {
  color: var(--st-accent); border-bottom-color: var(--st-accent); background: var(--st-surface);
}

.panel-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding-bottom: 8px; border-bottom: 1px solid var(--st-border);
}

.panel-title {
  margin: 0; font-size: 13px; font-weight: 700; color: var(--st-text); letter-spacing: 0.01em;
}

.help-btn {
  width: 24px; height: 24px; border-radius: 6px; flex-shrink: 0;
  border: 1px solid var(--st-border); background: var(--st-card); color: var(--st-muted);
  font-family: inherit; font-size: 12px; font-weight: 700; padding: 0; cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
}

.help-btn:hover, .help-btn.is-active {
  color: var(--st-accent); border-color: var(--st-accent); background: var(--st-accent-bg);
}

.panel-body {
  flex: 1; overflow-y: auto; padding: 14px 16px 18px;
  display: flex; flex-direction: column; gap: 12px;
}

.tooltip-box {
  background: var(--st-card); border: 1px solid var(--st-accent);
  border-radius: 8px; padding: 10px 12px; font-size: 12px; color: var(--st-text);
}

.card {
  background: var(--st-card); border: 1px solid var(--st-border);
  border-radius: 10px; padding: 14px;
}

.card h3 { margin: 0 0 6px; font-size: 14px; color: var(--st-text); }
.card p { margin: 0; color: var(--st-muted); font-size: 12px; }

.meta-row {
  display: flex; justify-content: space-between; padding: 7px 0;
  border-bottom: 1px solid var(--st-border); font-size: 12px; font-variant-numeric: tabular-nums;
}

.meta-row:last-child { border-bottom: 0; padding-bottom: 0; }
.meta-label { color: var(--st-muted); }
.meta-value { color: var(--st-text); font-weight: 600; }

@media (max-width: 960px) {
  .sidebar { width: 82%; max-width: 340px; }
  .tb-hide-sm { display: none; }
}
`;
