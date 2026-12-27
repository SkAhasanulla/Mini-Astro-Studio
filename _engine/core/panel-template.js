// Pure HTML markup builders and tab metadata for the Studio Shadow DOM shell.
export const STUDIO_TABS = [
  {
    id: 'theme',
    label: 'Theme',
    moduleSlot: 'mod-01-theme.js',
    help: 'Change your brand colors, fonts, and button style here. Every change updates all pages at once.'
  },
  {
    id: 'layout',
    label: 'Layout',
    moduleSlot: 'mod-02-layout.js',
    help: 'Adjust container width, spacing, and header or footer style here. Use this to keep your pages balanced.'
  },
  {
    id: 'sections',
    label: 'Sections',
    moduleSlot: 'mod-03-sections.js',
    help: 'Turn sections on or off and switch their surface style here. You can also test ideas inside Section Lab.'
  },
  {
    id: 'forms',
    label: 'Forms',
    moduleSlot: 'mod-04-forms.js',
    help: 'Manage your contact form fields and simple submit messages here. Keeps forms clean and spam-safe.'
  },
  {
    id: 'export',
    label: 'Export',
    moduleSlot: 'mod-05-export.js',
    help: 'Check your website health and prepare static files for Cloudflare Pages. All studio code stays out of dist/.'
  }
];

export function renderToolbarMarkup(state) {
  const sitePages = (state.siteConfig?.pages || []).filter((p) => !p.isLab);
  const pageOptions = sitePages.length
    ? sitePages
        .map(
          (p) =>
            `<option value="${p.slug}" ${state.page === p.slug ? 'selected' : ''}>${p.label}</option>`
        )
        .join('')
    : '<option value="home">Home</option><option value="contact">Contact</option>';

  const isLab = state.viewMode === 'lab';
  const healthClass = state.healthStatus === 'error'
    ? 'is-error'
    : (state.healthStatus === 'warning' ? 'is-warning' : '');
  const themeIcon = state.studioTheme === 'dark' ? '☀️' : '🌙';
  const themeLabel = state.studioTheme === 'dark' ? 'Light' : 'Dark';

  return `
    <header class="toolbar" role="toolbar" aria-label="Mini-Astro Studio toolbar">
      <div class="tb-group">
        <span class="brand">Mini-Astro Studio</span>
        <select class="select" data-action="page-select" aria-label="Select page">
          ${pageOptions}
        </select>
        <div class="seg" role="group" aria-label="View mode">
          <button type="button" class="btn ${!isLab ? 'is-active' : ''}" data-action="mode" data-value="site">Site</button>
          <button type="button" class="btn ${isLab ? 'is-active' : ''}" data-action="mode" data-value="lab">Section Lab</button>
        </div>
      </div>

      <div class="tb-group tb-hide-sm">
        <div class="seg" role="group" aria-label="Viewport size">
          <button type="button" class="btn ${state.viewport === 'desktop' ? 'is-active' : ''}" data-action="viewport" data-value="desktop">Desktop 100%</button>
          <button type="button" class="btn ${state.viewport === 'tablet' ? 'is-active' : ''}" data-action="viewport" data-value="tablet">Tablet 768px</button>
          <button type="button" class="btn ${state.viewport === 'mobile' ? 'is-active' : ''}" data-action="viewport" data-value="mobile">Mobile 375px</button>
        </div>
        <button type="button" class="btn ${state.xrayEnabled ? 'is-active' : ''}" data-action="xray" aria-pressed="${state.xrayEnabled}">X-Ray</button>
      </div>

      <div class="tb-group">
        <button type="button" class="health ${healthClass}" data-action="health" title="Click to re-check preview status">
          ${state.healthMessage}
        </button>
        <button type="button" class="btn" data-action="theme" title="Switch Studio light or dark theme">
          ${themeIcon} ${themeLabel}
        </button>
        <button type="button" class="btn" data-action="sidebar" aria-expanded="${state.sidebarOpen}">
          ${state.sidebarOpen ? 'Hide Panel' : 'Show Panel'}
        </button>
      </div>
    </header>
  `;
}

export function renderTabsMarkup(activeTab) {
  return `
    <nav class="tabs" role="tablist" aria-label="Studio tools">
      ${STUDIO_TABS.map(
        (tab) => `
          <button
            type="button"
            role="tab"
            aria-selected="${tab.id === activeTab}"
            class="tab ${tab.id === activeTab ? 'is-active' : ''}"
            data-action="tab"
            data-value="${tab.id}"
            title="${tab.label} tools"
          >${tab.label}</button>
        `
      ).join('')}
    </nav>
  `;
}

export function renderTabHeaderMarkup(tab, showHelp) {
  return `
    <div class="panel-head">
      <h2 class="panel-title">${tab.label}</h2>
      <button
        type="button"
        class="help-btn${showHelp ? ' is-active' : ''}"
        data-action="help"
        data-value="${tab.id}"
        aria-expanded="${showHelp}"
        aria-label="Help for ${tab.label}"
        title="Show quick help for ${tab.label}"
      >?</button>
    </div>
    ${showHelp ? `<div class="tooltip-box" role="note">${tab.help}</div>` : ''}
  `;
}

export function renderPlaceholderTab(tab, state) {
  const activePage = state.siteConfig?.pages?.find((p) => p.slug === state.page);
  const sectionCount = activePage?.sections?.length ?? 0;

  return `
    <div class="card">
      <h3>${tab.label} Controls</h3>
      <p>Ready for module hook (${tab.moduleSlot}). This area mounts live controls automatically using registerTabModule('${tab.id}', renderFn).</p>
    </div>
    <div class="card">
      <div class="meta-row">
        <span class="meta-label">Active Page</span>
        <span class="meta-value">${activePage?.label || state.page}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">View Mode</span>
        <span class="meta-value">${state.viewMode === 'lab' ? 'Section Lab' : 'Site'}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Sections Loaded</span>
        <span class="meta-value">${sectionCount}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Detected Base Path</span>
        <span class="meta-value">${state.basePath || 'Detecting...'}</span>
      </div>
    </div>
  `;
}
