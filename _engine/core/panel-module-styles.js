// Extra Shadow DOM styles strictly for Step 2 Studio module controls and toasts.
export const PANEL_MODULE_STYLES = `
.mod-stack { display: flex; flex-direction: column; gap: 12px; }
.field-label {
  display: block; font-size: 11px; font-weight: 600;
  color: var(--st-muted); margin-bottom: 5px;
}
.preset-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
.preset-btn {
  display: flex; align-items: center; gap: 7px; padding: 7px 9px;
  border-radius: 7px; border: 1px solid var(--st-border); background: var(--st-bg);
  color: var(--st-text); font-family: inherit; font-size: 12px; font-weight: 600;
  cursor: pointer; transition: border-color 140ms ease;
}
.preset-btn:hover, .preset-btn.is-active { border-color: var(--st-accent); }
.swatch-dot {
  width: 14px; height: 14px; border-radius: 4px; flex-shrink: 0;
  border: 1px solid rgba(148, 163, 184, 0.35);
}
.color-list { display: flex; flex-direction: column; gap: 8px; }
.color-row {
  display: grid; grid-template-columns: 1fr 34px 72px;
  align-items: center; gap: 8px; font-size: 12px;
}
.color-row input[type="color"] {
  width: 34px; height: 26px; padding: 0; border: 1px solid var(--st-border);
  border-radius: 5px; background: transparent; cursor: pointer;
}
.hex-input {
  width: 72px; height: 26px; padding: 0 6px; border-radius: 5px;
  border: 1px solid var(--st-border); background: var(--st-bg);
  color: var(--st-text); font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px; font-variant-numeric: tabular-nums;
}
.full-select { width: 100%; }
.btn-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.btn-sm { height: 27px; padding: 0 8px; font-size: 11px; }
.btn-accent {
  background: var(--st-accent-bg); border-color: var(--st-accent); color: var(--st-accent);
}
.control-group { display: flex; flex-direction: column; gap: 10px; }
.seg-full { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; }
.seg-4 { display: grid; grid-template-columns: repeat(4, 1fr); width: 100%; }
.sec-item {
  background: var(--st-bg); border: 1px solid var(--st-border);
  border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 8px;
}
.sec-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.sec-title {
  border: 0; background: transparent; padding: 0; text-align: left;
  color: var(--st-text); font-family: inherit; font-size: 12px; font-weight: 700;
  cursor: pointer; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.sec-title:hover { color: var(--st-accent); }
.sec-sub {
  font-size: 10.5px; color: var(--st-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.sec-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.sec-controls .select { height: 26px; font-size: 11px; padding: 0 6px; flex: 1; min-width: 82px; }
.sec-toggle {
  display: inline-flex; align-items: center; gap: 4px; font-size: 11px;
  color: var(--st-muted); cursor: pointer; user-select: none;
}
.badge-tag {
  display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 4px;
  font-size: 10px; font-weight: 700; background: var(--st-accent-bg);
  color: var(--st-accent); white-space: nowrap;
}
.badge-muted {
  background: var(--st-bg); color: var(--st-muted); border: 1px solid var(--st-border);
}
.issue-item {
  border: 1px solid var(--st-border); border-radius: 7px; padding: 8px 10px;
  background: var(--st-bg); font-size: 11.5px; display: flex; flex-direction: column; gap: 3px;
}
.issue-item strong { color: var(--st-text); }
.issue-item span { color: var(--st-muted); }
.toast {
  position: fixed; bottom: 18px; left: 50%; transform: translate(-50%, 24px);
  padding: 9px 16px; border-radius: 8px; background: var(--st-card);
  border: 1px solid var(--st-accent); color: var(--st-text);
  font-size: 12px; font-weight: 600; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  opacity: 0; pointer-events: none; z-index: 90;
  transition: opacity 160ms ease, transform 160ms ease;
}
.toast.is-visible { opacity: 1; transform: translate(-50%, 0); }
.health.is-warning {
  background: rgba(245, 158, 11, 0.18); color: #f59e0b; border-color: rgba(245, 158, 11, 0.35);
}
.studio-root.theme-light .health.is-warning {
  background: rgba(245, 158, 11, 0.16); color: #b45309;
}
.note-box {
  font-size: 11.5px; color: var(--st-muted); background: var(--st-bg);
  border: 1px dashed var(--st-border); border-radius: 7px; padding: 8px 10px;
}
.card-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;
}
.card-head h3 { margin: 0; }
.switch-row {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
}
.sec-item.is-active-sec {
  border-color: var(--st-accent); border-left: 3px solid var(--st-accent);
  background: var(--st-accent-bg);
}
.sec-item[data-card-id] { cursor: pointer; transition: border-color 140ms ease, background 140ms ease; }
.sec-item[data-card-id]:hover { border-color: var(--st-accent); }
.sec-purpose { margin: 0; font-size: 11px; line-height: 1.4; color: var(--st-muted); }
.sec-head-badges { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; }
.badge-active { background: var(--st-accent); color: #0f172a; }
.studio-root.theme-light .badge-active { color: #ffffff; }
.export-switch {
  display: inline-flex; align-items: center; gap: 4px; padding: 2px;
  border-radius: 7px; border: 1px solid var(--st-border); background: var(--st-bg);
}
.export-switch-label {
  font-size: 10.5px; font-weight: 600; color: var(--st-muted); padding: 0 4px 0 6px;
}
.export-pill {
  height: 22px; padding: 0 8px; border-radius: 5px; border: 0; background: transparent;
  color: var(--st-muted); font-family: inherit; font-size: 10.5px; font-weight: 700; cursor: pointer;
}
.export-pill:hover { color: var(--st-text); }
.export-pill.is-active { background: var(--st-accent-bg); color: var(--st-accent); }
.exp-menu {
  position: fixed; z-index: 120; width: 232px; padding: 6px; border-radius: 9px;
  background: #16233d; border: 1px solid #38bdf8; box-shadow: 0 14px 32px rgba(0, 0, 0, 0.42);
  display: flex; flex-direction: column; gap: 4px; pointer-events: auto;
}
.exp-menu.is-light { background: #ffffff; border-color: #1d4ed8; box-shadow: 0 14px 32px rgba(15, 23, 42, 0.2); }
.exp-menu-item {
  width: 100%; text-align: left; padding: 8px 10px; border-radius: 6px;
  border: 1px solid transparent; background: transparent; color: #e2e8f0;
  font-family: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 2px;
}
.exp-menu.is-light .exp-menu-item { color: #0f172a; }
.exp-menu-item strong { font-size: 12px; font-weight: 700; }
.exp-menu-sub { font-size: 10.5px; color: #94a3b8; }
.exp-menu.is-light .exp-menu-sub { color: #475569; }
.exp-menu-item:hover, .exp-menu-item.is-default {
  background: rgba(56, 189, 248, 0.14); border-color: rgba(56, 189, 248, 0.45);
}
.exp-menu.is-light .exp-menu-item:hover, .exp-menu.is-light .exp-menu-item.is-default {
  background: rgba(29, 78, 216, 0.1); border-color: rgba(29, 78, 216, 0.4);
}
`;
