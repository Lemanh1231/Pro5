const DISCORD_USER_ID = '1027893420594831413';
// Keep native context menus for controls and links, block elsewhere on profile.
document.addEventListener('contextmenu', (event) => {
  if (event.target instanceof Element && event.target.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]')) return;
  event.preventDefault();
});
const LANYARD_API_BASE = window.location.origin;
function isTextControl(target) {
  const element = target instanceof Element ? target : target?.parentElement;
  return Boolean(element?.closest('input, textarea, [contenteditable=""], [contenteditable="true"]'));
}
['selectstart', 'copy', 'cut'].forEach((type) => {
  document.addEventListener(type, (event) => {
    if (!isTextControl(event.target)) event.preventDefault();
  });
});
const DECORATIONS = [
  'anime-dang-yeu.webp',
  'anime-do-mo-hoi.webp',
  'anime-gian-du.webp',
  'anime-hon-lia-kho-xac.webp',
  'anime-mat-long-lanh.webp',
  'anime-nani.webp',
  'anime-toa-nang-luong.webp',
  'fantasy-hoa-kiem.webp',
  'fantasy-ma-thuat.webp',
  'fantasy-tinh-linh.webp',
  'a_57807030ab60f7ac0c4a1998aa091bbf.webp',
];

const terminalScreen = document.getElementById('terminal-screen');
const profileScreen = document.getElementById('profile-screen');
const enterButton = document.getElementById('enter-console-btn');
const cmdTabs = document.getElementById('cmd-tabs');
const cmdNewTab = document.getElementById('cmd-new-tab');
const cmdLog = document.getElementById('cmd-log');
const cmdForm = document.getElementById('cmd-form');
const cmdInput = document.getElementById('cmd-input');
const cmdPromptUserEl = document.getElementById('cmd-prompt-user');

// Cached viewport & active-screen flags so 60-1000Hz loops never force layout queries
let viewportW = window.innerWidth;
let viewportH = window.innerHeight;
const coarsePointerMql = window.matchMedia('(pointer: coarse)');
let isCoarsePointer = coarsePointerMql.matches;
let isTerminalActive = Boolean(terminalScreen && terminalScreen.classList.contains('active'));
let isProfileActive = Boolean(profileScreen && profileScreen.classList.contains('active'));
coarsePointerMql.addEventListener?.('change', (e) => { isCoarsePointer = e.matches; });

const presenceEls = {
  avatar: document.getElementById('avatar-image'),
  decoration: document.getElementById('avatar-decoration'),
  displayName: document.getElementById('display-name'),
  username: document.getElementById('username'),
  orb: document.getElementById('status-orb'),
  statusText: document.getElementById('status-text'),
  customStatusLine: document.getElementById('custom-status-line'),
  updated: document.getElementById('last-updated'),
  clientPlatformText: document.getElementById('client-platform-text'),
  clientPlatformBtn: document.getElementById('client-platform-btn'),
  activitiesEmpty: document.getElementById('activities-empty'),
  spotifyActivityCard: document.getElementById('spotify-activity-card'),
  spotifyArt: document.getElementById('spotify-art'),
  spotifyArtFallback: document.getElementById('spotify-art-fallback'),
  spotifyTitle: document.getElementById('spotify-activity-title'),
  spotifyArtist: document.getElementById('spotify-artist'),
  spotifyAlbum: document.getElementById('spotify-album'),
  spotifyProgressFill: document.getElementById('spotify-progress-fill'),
  spotifyCurrentTime: document.getElementById('spotify-current-time'),
  spotifyTotalTime: document.getElementById('spotify-total-time'),
  gameActivityCard: document.getElementById('game-activity-card'),
  gameArt: document.getElementById('game-art'),
  gameArtFallback: document.getElementById('game-art-fallback'),
  gameType: document.getElementById('game-activity-type'),
  gameTitle: document.getElementById('game-activity-title'),
  gameDetail: document.getElementById('game-activity-detail'),
  gameState: document.getElementById('game-activity-state'),
  gameTime: document.getElementById('game-activity-time'),
  publicFlags: document.getElementById('public-flags'),
  typingName: document.getElementById('profile-typing-name'),
};

const statusLabels = {
  online: 'Đang online',
  idle: 'Đang rảnh',
  dnd: 'Đừng làm phiền',
  offline: 'Đang offline',
};

const profileTypingWords = [
  'Leman',
  'Sensei of Kivotos',
  'Midnight Coder',
  'Lo-fi & Coffee',
  'New Eridu Proxy',
  'Astral Trailblazer',
  'Lost in Virtual Reality'
];

const activityTypes = {
  0: { label: 'Đang chơi', icon: '🎮' },
  1: { label: 'Đang stream', icon: '📡' },
  2: { label: 'Đang nghe', icon: '♪' },
  3: { label: 'Đang xem', icon: '▶' },
  5: { label: 'Đang thi đấu', icon: '⚔' },
};

const gameActivityImageFallbacks = {
  'league of legends': 'https://cdn2.steamgriddb.com/icon/829b36203cfeb01c2da00f1c496beba6.png',
  'lol': 'https://cdn2.steamgriddb.com/icon/829b36203cfeb01c2da00f1c496beba6.png',
  'genshin impact': './data/games/genshin.png',
  'genshin': './data/games/genshin.png',
  'zenless zone zero': './data/games/zenless-zone-zero.png',
  'zenless': './data/games/zenless-zone-zero.png',
  'zzz': './data/games/zenless-zone-zero.png',
  'honkai: star rail': './data/games/honkai-star-rail.png',
  'honkai star rail': './data/games/honkai-star-rail.png',
  'star rail': './data/games/honkai-star-rail.png',
  'hsr': './data/games/honkai-star-rail.png',
  'minecraft': './data/games/minecraft.png',
  'clash of clans': './data/games/clash-of-clans.png',
  'hentaiz': './data/games/hentaiz.png',
};

const discordBadges = [
  { bit: 1 << 0, icon: '🛡️', label: 'Discord Staff' },
  { bit: 1 << 1, icon: '🤝', label: 'Partnered Server Owner' },
  { bit: 1 << 2, icon: '🎤', label: 'HypeSquad Events' },
  { bit: 1 << 3, icon: '🐞', label: 'Bug Hunter Level 1' },
  { bit: 1 << 6, icon: '🦁', label: 'HypeSquad Bravery' },
  { bit: 1 << 7, icon: '💡', label: 'HypeSquad Brilliance' },
  { bit: 1 << 8, icon: '⚖️', label: 'HypeSquad Balance' },
  { bit: 1 << 9, icon: '✨', label: 'Early Supporter' },
  { bit: 1 << 14, icon: '🐞', label: 'Bug Hunter Level 2' },
  { bit: 1 << 16, icon: '🤖', label: 'Verified Bot' },
  { bit: 1 << 17, icon: '👨‍💻', label: 'Early Verified Bot Developer' },
  { bit: 1 << 18, icon: '🛡', label: 'Discord Certified Moderator' },
  { bit: 1 << 22, icon: '🌱', label: 'Active Developer' },
];

const introFullText = [
  'SHITTIM CHEST OS [Kernel v2.4.0-kivotos (x86_64)]',
  '(c) General Student Council. All rights reserved.',
  '>> SCHALE TACTICAL MAINFRAME ONLINE',
  '> AUTH: Seven Sorrows // Ancient Laws',
  '[ PASS ] BIOMETRIC: SENSEI CONFIRMED',
  '[ PASS ] DECRYPT CORE: [PEREZ-UZZAH]',
  '[ SYNC ] DAEMONS: ARONA & PLANA ONLINE',
  '[ LIVE ] TELEMETRY: REALTIME SYNCED',
  '----------------------------------------',
  '  OPERATOR : PLANA & ARONA-SENPAI',
  '  STATUS   : SENSEI (100% RESONANCE)',
  '----------------------------------------',
  '>> PRESS ENTER OR CLICK TO ENTER SCHALE OFFICE.'
].join('\n');

let activeTabId = 'boot';
let tabCount = 1;
let introTimer = null;
const cmdTabsState = [
  {
    id: 'boot',
    title: 'SHITTIM CHEST // AUTH',
    shortTitle: 'SHITTIM // AUTH',
    type: 'auth',
    log: '',
    input: '',
    cwd: '/schale/sensei',
    boot: true,
    interactive: false,
    typing: true,
  },
];

function getPromptText(tab) {
  if (tab?.planaChatMode) {
    if (tab.planaOwner) {
      return viewportW <= 480 ? 'leman@plana:~$' : 'leman@plana-root:~$';
    }
    return viewportW <= 480 ? 'sensei@plana:~$' : 'sensei@plana-link:~$';
  }
  const cwd = tab?.cwd || '/schale/sensei';
  let rel = cwd;
  if (cwd === '/schale/sensei') {
    rel = '~';
  } else if (cwd.startsWith('/schale/sensei/')) {
    rel = '~/' + cwd.slice('/schale/sensei/'.length);
  }
  const host = viewportW <= 480 ? 'chest' : 'shittim-chest';
  return `sensei@${host}:${rel}$`;
}

function activeCmdTab() {
  return cmdTabsState.find((tab) => tab.id === activeTabId) || cmdTabsState[0];
}

function getTabIconSvg(type) {
  if (type === 'terminal') {
    return `<svg class="tab-svg-icon icon-term" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`;
  }
  return `<svg class="tab-svg-icon icon-shittim-star" viewBox="0 0 24 24" width="13" height="13" fill="none" aria-hidden="true"><path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="url(#tab-shittim-grad)" stroke="#35e8ff" stroke-width="0.8"/><circle cx="12" cy="12" r="2.2" fill="#ffffff"/><defs><linearGradient id="tab-shittim-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop stop-color="#35e8ff"/><stop offset="0.5" stop-color="#80e5ff"/><stop offset="1" stop-color="#ff7adf"/></linearGradient></defs></svg>`;
}

function renderCmdTabs() {
  cmdTabs.innerHTML = cmdTabsState.map((tab) => {
    const isActive = tab.id === activeTabId;
    const isBoot = tab.id === 'boot';
    const dotClass = isBoot ? 'dot-arona' : 'dot-plana';
    const iconType = tab.type || (isBoot ? 'auth' : 'terminal');
    const iconSvg = getTabIconSvg(iconType);
    const fullTitle = tab.title || (isBoot ? 'SHITTIM CHEST // AUTH' : 'TERMINAL // SCHALE');
    const shortTitle = tab.shortTitle || (isBoot ? 'SHITTIM // AUTH' : 'TERMINAL');
    const isOpeningClass = tab.isNew ? 'tab-opening' : '';

    return `
      <button class="cmd-tab ${isActive ? 'active-tab' : ''} ${isOpeningClass} tab-${tab.id}" type="button" data-tab-id="${tab.id}" role="tab" aria-selected="${isActive}">
        <span class="cmd-tab-topline"></span>
        <span class="cmd-tab-glow"></span>
        <span class="cmd-tab-title">
          <span class="tab-pulse-dot ${dotClass}"><span class="tab-radar-ring"></span></span>
          <span class="tab-icon-wrap ${isBoot ? 'icon-shittim' : 'icon-term'}">${iconSvg}</span>
          <span class="cmd-tab-text">
            <span class="title-full">${escapeCmdHtml(fullTitle)}</span>
            <span class="title-short">${escapeCmdHtml(shortTitle)}</span>
          </span>
        </span>
        ${cmdTabsState.length > 1 && !tab.boot ? '<span class="cmd-tab-close" data-close-tab title="Đóng tab">×</span>' : ''}
      </button>
    `;
  }).join('');

  cmdTabsState.forEach((t) => { delete t.isNew; });
}

function escapeCmdHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}

/* ==========================================================================
   P.L.A.N.A CHANNEL ENDPOINT
   ========================================================================== */
const PLANA_CHANNEL_ENDPOINT = '/api/plana-chat';

const VALID_SHELL_COMMANDS = [
  './shittim-auth.shc', 'shittim-auth.shc', './shittim-auth', 'shittim-auth', './shittim-init',
  './sanctum-vm.shc', 'sanctum-vm.shc', './sanctum-vm', 'sanctum-vm', 'vmstat', 'vm',
  './profile.shc', 'profile.shc', './profile', 'profile',
  'neofetch', 'fastfetch', 'fetch', 'kivotos', 'sysinfo', 'students', 'hocsinh', 'roster',
  'storage', 'luutru', 'sanctum', 'df', 'free', 'vault',
  'ls', 'dir', 'cd', 'cat', 'view', 'open', 'type', 'more', 'less', 'tree', 'pwd',
  'help', 'status', 'tasklist', 'ps', 'tasks', 'recruit', 'gacha', 'pyroxene', 'gems', 'pyro',
  'wallpaper', 'bg', 'nextbg', 'wall', 'warp', 'hyperwarp', 'jump',
  'arona', 'plana', 'ipconfig', 'ifconfig', 'whoami', 'id', 'uname', 'hostname',
  'ver', 'winver', 'uptime', 'time', 'date', 'clock', 'ping', 'clear', 'cls',
  'exit', 'quit', 'close', 'logout', 'todo', 'schedule', 'check', 'done', 'approve',
  'protocol', 'budget', 'incidents', 'calc', 'code', 'veritas', 'matrix', 'hack',
  'echo', 'touch', 'mkdir', 'rm', 'sudo',
];

// Native Shittim Chest Binary (.shc) distinctive signature color map
const SHC_COLOR_MAP = {
  'profile.shc': '#00f0ff',
  'shittim-auth.shc': '#e879f9',
  'sanctum-vm.shc': '#3ee87d',
  'shiroko.shc': '#38bdf8',
  'hoshino.shc': '#f472b6',
  'yuuka.shc': '#818cf8',
  'hina.shc': '#c084fc',
  'kotori.shc': '#fbbf24',
  'arisu.shc': '#2dd4bf',
  'mika.shc': '#fda4af',
  'aru.shc': '#fb7185',
  'fuuka.shc': '#fb923c',
  'koharu.shc': '#f9a8d4',
  'plana.shc': '#d8b4fe',
  'arona.shc': '#35e8ff',
  'rio.shc': '#f87171',
  'toki.shc': '#60a5fa',
  'kisaki.shc': '#34d399',
  'miyako.shc': '#93c5fd',
  'azusa.shc': '#e9d5ff',
};

function colorizeExeTokens(safeHtml) {
  return safeHtml.replace(/(\.\/)?([a-z0-9_-]+\.shc)\b/gi, (_full, prefix = '', binName) => {
    const color = SHC_COLOR_MAP[binName.toLowerCase()] || '#facc15';
    return `<span class="cmd-exe-token" style="color:${color};font-weight:700;text-shadow:0 0 8px ${color}66;">${prefix || ''}${binName}</span>`;
  });
}

const NF_PALETTE_COLORS = ['#334155', '#ff6b8b', '#3ee87d', '#f0b232', '#35e8ff', '#ff7adf', '#a78bfa', '#f8fafc'];

function colorizeNeofetchInfo(safeInfo) {
  if (/^sensei@(sanctum-vm|shittim-vm|shittim-chest|chest)$/.test(safeInfo.trim())) {
    return safeInfo.replace(/(sensei)(@)(sanctum-vm|shittim-vm|shittim-chest|chest)/, '<span class="nf-host-user">$1</span><span class="nf-host-at">$2</span><span class="nf-host-name">$3</span>');
  }
  if (/^─{8,}$/.test(safeInfo.trim())) {
    return `<span class="nf-sep">${safeInfo}</span>`;
  }
  if (/^\s*Palette\s*:\s*●/.test(safeInfo)) {
    let idx = 0;
    const dots = safeInfo.replace(/^(\s*Palette\s*)(:)(\s*)/, '<span class="nf-key">$1</span><span class="nf-sep">$2</span>$3');
    return dots.replace(/●/g, () => {
      const c = NF_PALETTE_COLORS[idx % NF_PALETTE_COLORS.length];
      idx += 1;
      return `<span style="color:${c};text-shadow:0 0 6px ${c}88;">●</span>`;
    });
  }
  const kvMatch = safeInfo.match(/^(\s*(?:OS|Hệ VM|Lõi ảo|UI|Giao diện|Shell|Khu vực|Học sinh|Học viện|Lưu trữ|Kho đá|Trợ lý)\s*)(:)(\s*)(.*)$/);
  if (kvMatch) {
    let val = kvMatch[4];
    val = val
      .replace(/Arona/g, '<span class="name-arona">Arona</span>')
      .replace(/Plana/g, '<span class="name-plana">Plana</span>')
      .replace(/(Sanctum-VM\s*[0-9.]*)/g, '<span class="tag-sync">$1</span>')
      .replace(/(\[\d[^\]]*\])/g, '<span class="tag-pass">$1</span>')
      .replace(/(24,000 Pyroxene)/g, '<span class="tag-sync">$1</span>');
    return `<span class="nf-key">${kvMatch[1]}</span><span class="nf-sep">${kvMatch[2]}</span>${kvMatch[3]}<span class="nf-val">${val}</span>`;
  }
  return safeInfo;
}

function formatTerminalLine(line) {
  let safeLine = escapeCmdHtml(line);
  // Desktop 2-column Sanctum-VM Neofetch row (including partial 24-char logo slice during smooth sweep)
  if (line.length >= 24 && /^[\s./\\'─│┌┐└┘═<>✦&A-Z-]{22}  /.test(line) && (line.length === 24 || /(sensei@|──────|OS\s*:|Hệ VM\s*:|Lõi ảo\s*:|UI\s*:|Giao diện\s*:|Shell\s*:|Khu vực\s*:|Học sinh\s*:|Học viện\s*:|Lưu trữ\s*:|Kho đá\s*:|Trợ lý\s*:|Palette\s*:)/.test(line.slice(24)))) {
    const rawLogo = line.slice(0, 22);
    const safeLogo = escapeCmdHtml(rawLogo);
    const rawInfo = escapeCmdHtml(line.slice(24));
    const isBadgeLogo = /SANCTUM-VM|A\.R\.O\.N\.A|P\.L\.A\.N\.A|┌|└/.test(rawLogo);
    const logoSpan = `<span class="${isBadgeLogo ? 'nf-logo-pink' : 'nf-logo-cyan'}">${safeLogo}</span>`;
    return rawInfo ? `${logoSpan}  ${colorizeNeofetchInfo(rawInfo)}` : `${logoSpan}  `;
  }
  // Mobile single-column Sanctum-VM Neofetch lines
  if (/^\s*(sensei@(?:sanctum-vm|shittim-vm|shittim-chest|chest)|─{12,}|(?:OS|Hệ VM|Lõi ảo|UI|Giao diện|Shell|Khu vực|Học sinh|Học viện|Lưu trữ|Kho đá|Trợ lý|Palette)\s*:.*)$/.test(line)) {
    return colorizeNeofetchInfo(safeLine);
  }
  if (/^\s*│\s*A\.R\.O\.N\.A\s*(?:\/\/|&)\s*P\.L\.A\.N\.A\s*│/.test(line)) {
    return safeLine
      .replace(/│/g, '<span class="cmd-dossier-border">│</span>')
      .replace('A.R.O.N.A', '<span class="name-arona">A.R.O.N.A</span>')
      .replace('P.L.A.N.A', '<span class="name-plana">P.L.A.N.A</span>');
  }
  // Pure JetBrains Mono ASCII spinner [  /   ], [  -   ], [  \   ], [  |   ]
  if (/^\s*\[\s*[/\-\\|]\s*\]/.test(line)) {
    return safeLine.replace(/^(\s*)(\[\s*[/\-\\|]\s*\])(.*)$/, '$1<span class="tag-spin">$2</span><span class="cmd-spin-msg">$3</span>');
  }
  if (/^\s*\[\s*(PASS|OK)\s*\]/i.test(line)) {
    return safeLine.replace(/\[\s*(PASS|OK)\s*\]/i, '<span class="tag-pass">[ PASS ]</span>');
  }
  if (/^\s*\[\s*SYNC\s*\]/i.test(line)) {
    return safeLine.replace(/\[\s*SYNC\s*\]/i, '<span class="tag-sync">[ SYNC ]</span>');
  }
  if (/^\s*\[\s*LIVE\s*\]/i.test(line)) {
    return safeLine.replace(/\[\s*LIVE\s*\]/i, '<span class="tag-live">[ LIVE ]</span>');
  }
  if (/^\s*\[DIR\]/i.test(safeLine)) {
    return safeLine.replace(/\[DIR\]/i, '<span class="cmd-dir">[DIR]</span>');
  }
  if (/^\s*\[EXEC\]/i.test(safeLine)) {
    return colorizeExeTokens(safeLine.replace(/\[EXEC\]/i, '<span class="cmd-exec">[EXEC]</span>'));
  }
  if (/^\s*\[FILE\]/i.test(safeLine)) {
    return safeLine.replace(/\[FILE\]/i, '<span class="cmd-file">[FILE]</span>');
  }
  if (safeLine.includes('[v]')) {
    safeLine = safeLine.replace(/\[v\]/g, '<span class="tag-pass" style="color: #3ee87d; font-weight: 700;">[v]</span>');
  }
  if (safeLine.includes('[ ]')) {
    safeLine = safeLine.replace(/\[\s*\]/g, '<span style="color: #f0b232; font-weight: 700;">[ ]</span>');
  }
  // Tree output lines: keep tree connectors cyan while highlighting .shc binaries and directories
  const treeMatch = safeLine.match(/^((?:│\s+|\s{4})*[├└]──\s+)(.+)$/);
  if (treeMatch) {
    const [, branch, entry] = treeMatch;
    if (/\.shc$/i.test(entry)) {
      return `<span class="cmd-dossier-border">${branch}</span>${colorizeExeTokens(entry)}`;
    }
    if (/^(documents|student_records|pyroxene_vault)\/?$/.test(entry)) {
      return `<span class="cmd-dossier-border">${branch}</span><span class="cmd-dir">${entry}</span>`;
    }
    return `<span class="cmd-dossier-border">${branch}</span><span class="cmd-file">${entry}</span>`;
  }
  if (/^\s*[┌└├│╔║╠╚═─╭╰]/.test(safeLine)) {
    return `<span class="cmd-dossier-border">${safeLine}</span>`;
  }
  if (/^\s*&gt;\s*AUTH(\s+PHRASE)?:/i.test(safeLine)) {
    return safeLine
      .replace(/^(\s*&gt;\s*AUTH(?:\s+PHRASE)?:)/i, '<span class="cmd-auth-phrase">$1</span>')
      .replace(/(\/\/.*)$/, '<span class="cmd-comment">$1</span>');
  }
  if (/^\s*OPERATOR\s*:/i.test(safeLine)) {
    let out = safeLine.replace(/^(\s*OPERATOR\s*:)/i, '<span class="cmd-dossier-label">$1</span>');
    out = out.replace(/\b(PLANA)\b/, '<span class="name-plana">$1</span>');
    out = out.replace(/(ARONA(?:-SENPAI|-[A-Z]*)?)/, '<span class="name-arona">$1</span>');
    return out;
  }
  if (/^\s*STATUS\s*:/i.test(safeLine)) {
    let out = safeLine.replace(/^(\s*STATUS\s*:)/i, '<span class="cmd-dossier-label">$1</span>');
    out = out.replace(/(\(100%[^)]*\)?)/, '<span class="tag-resonance">$1</span>');
    return out;
  }
  if (/^\s*([A-Za-zÀ-ỹ0-9_💎🎫🪙📦🔑🔮•★#\s\-\/]{2,26})\s*:\s*/.test(safeLine) && !/^(http|https|sensei@|uid=)/i.test(safeLine.trim())) {
    return colorizeExeTokens(safeLine.replace(/^(\s*[^:]+:)/, '<span class="cmd-dossier-label">$1</span>'));
  }
  if (/^\s*\/\//.test(line)) {
    return `<span class="cmd-comment">${safeLine}</span>`;
  }
  if (safeLine.includes('[Kernel')) {
    return safeLine.replace(/\[(Kernel[^\]]*)(\]?)/, '[<span class="cmd-kernel">$1</span>$2');
  }
  if (/^&gt;&gt;\s*(PRESS|TOUCH|CLICK|Gõ)/i.test(safeLine) || /&gt;&gt;\s*(PRESS ENTER|TOUCH SCREEN|CLICK)/i.test(safeLine)) {
    return `<span class="tag-touch-prompt">${safeLine}</span>`;
  }
  if (/^\s*\[PLANA(?:\s*\/\/[^\]]*)?\]/.test(line)) {
    return safeLine.replace(/^(\s*)(\[PLANA(?:\s*\/\/[^\]]*)?\])(.*)$/, '$1<span class="tag-plana-msg">$2</span><span class="cmd-plana-reply">$3</span>');
  }
  const planaPromptMatch = safeLine.match(/^(\s*(?:sensei|leman)@(?:plana-link|plana-root|plana):[^$]*\$)(\s*)(.*)$/);
  if (planaPromptMatch) {
    const [, pPart, sPart, msgPart] = planaPromptMatch;
    return `<span class="cmd-plana-prompt">${pPart}</span>${sPart}<span class="cmd-plana-user-msg">${msgPart}</span>`;
  }
  const promptMatch = safeLine.match(/^(\s*sensei@(?:shittim-chest|chest):[^$]*\$)(\s*)(.*)$/);
  if (promptMatch) {
    const [, promptPart, spacePart, cmdPart] = promptMatch;
    if (!cmdPart) {
      return `<span class="cmd-user-prompt">${promptPart}${spacePart}</span>`;
    }
    const tokens = cmdPart.split(/(\s+)/);
    const firstCmd = tokens[0] || '';
    const isValid = VALID_SHELL_COMMANDS.includes(firstCmd.toLowerCase());
    const coloredCmd = tokens.map((tok, idx) => {
      if (idx === 0) {
        const cleanBin = tok.replace(/^\.\//, '').toLowerCase();
        if (/\.shc$/i.test(cleanBin) && (isValid || SHC_COLOR_MAP[cleanBin])) {
          return colorizeExeTokens(tok);
        }
        return `<span class="${isValid ? 'cmd-exec' : 'cmd-fish-pending'}">${tok}</span>`;
      }
      if (/^--?[a-z0-9-]+/i.test(tok)) {
        return `<span class="cmd-fish-flag">${tok}</span>`;
      }
      if (/\.shc$/i.test(tok)) {
        return colorizeExeTokens(tok);
      }
      return tok;
    }).join('');
    return `<span class="cmd-user-prompt">${promptPart}</span>${spacePart}${coloredCmd}`;
  }
  if (/\.shc\b/i.test(safeLine)) {
    return colorizeExeTokens(safeLine);
  }
  return safeLine;
}

const HYPR_EASINGS = {
  md3Standard: 'cubic-bezier(0.2, 0, 0, 1)',
  md3Decel: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
  md3Accel: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
  menuDecel: 'cubic-bezier(0.1, 1, 0, 1)',
  expressiveFast: 'cubic-bezier(0.42, 1.67, 0.21, 0.90)',
  expressiveSlow: 'cubic-bezier(0.39, 1.29, 0.35, 0.98)',
};

function prefersReducedMotion() { return false; }
document.documentElement.classList.remove('reduce-motion');
try { localStorage.removeItem('pro5-motion'); } catch (_) {}
const terminalMotionPreference = { get matches() { return prefersReducedMotion(); } };
const terminalAnimations = new WeakMap();
function animateTerminalElement(element, frames, duration = 240, easing = HYPR_EASINGS.md3Decel) {
  if (!element) return null;
  terminalAnimations.get(element)?.cancel();
  if (terminalMotionPreference.matches || document.hidden || !element.animate) return null;
  const animation = element.animate(frames, { duration, easing });
  terminalAnimations.set(element, animation);
  return animation;
}

const kittyWindowEl = document.querySelector('.cmd-window');
const kittyBodyEl = document.querySelector('.cmd-body');

let scrollRafId = null;
let lastScrollFrameTime = 0;
function scrollTerminalToBottom(instant = false) {
  const tab = typeof activeCmdTab === 'function' ? activeCmdTab() : null;
  if (!kittyBodyEl) return;
  if (tab && tab.boot && viewportW > 520) return;
  if (instant || terminalMotionPreference.matches) {
    kittyBodyEl.scrollTop = kittyBodyEl.scrollHeight;
    return;
  }
  if (scrollRafId !== null) return;
  lastScrollFrameTime = performance.now();
  const stepScroll = (now) => {
    const dt = Math.min(0.05, Math.max(0.005, (now - lastScrollFrameTime) / 1000));
    lastScrollFrameTime = now;
    const targetScroll = Math.max(0, kittyBodyEl.scrollHeight - kittyBodyEl.clientHeight);
    const diff = targetScroll - kittyBodyEl.scrollTop;
    if (Math.abs(diff) <= 0.8) {
      kittyBodyEl.scrollTop = targetScroll;
      scrollRafId = null;
      lastScrollFrameTime = 0;
      wakeKittyCursor();
      return;
    }
    // Gentle smooth scroll (capped per visual frame so even after a GC/tab stall it never snaps)
    const alpha = 1 - Math.exp(-dt / 0.175);
    const maxStep = Math.min(20, 15 * (dt / 0.016));
    const step = Math.sign(diff) * Math.min(Math.abs(diff * alpha), maxStep);
    kittyBodyEl.scrollTop += Math.abs(step) < 0.6 ? Math.sign(diff) * 0.6 : step;
    scrollRafId = requestAnimationFrame(stepScroll);
  };
  scrollRafId = requestAnimationFrame(stepScroll);
}

/* ==========================================================================
   KITTY TERMINAL GPU CURSOR & ELASTIC CURSOR_TRAIL SHADER ENGINE
   (Models kovidgoyal/kitty cursor_trail.glsl 4-corner directional decay)
   ========================================================================== */
const terminalBeam = document.createElement('span');
terminalBeam.className = 'terminal-beam';
terminalBeam.setAttribute('aria-hidden', 'true');

const kittyCanvas = document.createElement('canvas');
kittyCanvas.className = 'kitty-cursor-canvas';
kittyCanvas.setAttribute('aria-hidden', 'true');
if (kittyWindowEl) {
  kittyWindowEl.appendChild(kittyCanvas);
}
const kittyCtx = kittyCanvas.getContext('2d');

// Content-locked DOM caret inside .cmd-body so native GPU touch/wheel scrolling has 0.00px drift!
const kittyDomCaret = document.createElement('span');
kittyDomCaret.className = 'kitty-dom-caret caret-hidden';
kittyDomCaret.setAttribute('aria-hidden', 'true');
if (kittyBodyEl) {
  kittyBodyEl.appendChild(kittyDomCaret);
}

const kittyInputMirror = document.createElement('span');
kittyInputMirror.setAttribute('aria-hidden', 'true');
kittyInputMirror.style.cssText = 'position:fixed;top:-9999px;left:-9999px;visibility:hidden;white-space:pre;pointer-events:none;';
document.body.appendChild(kittyInputMirror);

const KITTY_CORNER_SIGNS = [
  { sx: -1, sy: -1 }, // TL
  { sx: 1, sy: -1 },  // TR
  { sx: 1, sy: 1 },   // BR
  { sx: -1, sy: 1 },  // BL
];

const kittyState = {
  initialized: false,
  warpingOut: false,
  rafId: null,
  lastFrameTime: 0,
  lastMoveTime: performance.now(),
  lastScrollTop: 0,
  lastTargetX: -1,
  lastTargetY: -1,
  headX: 0,
  headY: 0,
  domX: -999,
  domY: -999,
  domH: -1,
  domColor: '',
  domDimmed: null,
  usingCanvasTrail: false,
  dpr: 1,
  winW: 0,
  winH: 0,
  inputFontCached: false,
  inputPadL: 0,
  inputFontSize: 13.5,
  mirrorText: '',
  mirrorWidth: 0,
  corners: [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ],
};

function syncKittyCanvasSize() {
  if (!kittyWindowEl || !kittyCtx) return;
  const w = kittyWindowEl.offsetWidth;
  const h = kittyWindowEl.offsetHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (w > 0 && h > 0 && (w !== kittyState.winW || h !== kittyState.winH || dpr !== kittyState.dpr)) {
    kittyState.winW = w;
    kittyState.winH = h;
    kittyState.dpr = dpr;
    kittyCanvas.width = Math.round(w * dpr);
    kittyCanvas.height = Math.round(h * dpr);
  }
}

if (typeof ResizeObserver === 'function' && kittyWindowEl) {
  const kittyRo = new ResizeObserver(() => {
    if (!isTerminalActive) return;
    kittyState.inputFontCached = false;
    syncKittyCanvasSize();
    wakeKittyCursor(true);
  });
  kittyRo.observe(kittyWindowEl);
}
window.addEventListener('resize', () => {
  viewportW = window.innerWidth;
  viewportH = window.innerHeight;
  kittyState.inputFontCached = false;
  kittyState.mirrorText = '\0';
  if (isTerminalActive) {
    syncKittyCanvasSize();
    wakeKittyCursor(true);
  }
}, { passive: true });

function convexHull8(pts) {
  const sorted = pts.slice().sort((a, b) => (a.x - b.x) || (a.y - b.y));
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower = [];
  for (let i = 0; i < sorted.length; i += 1) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], sorted[i]) <= 0) {
      lower.pop();
    }
    lower.push(sorted[i]);
  }
  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], sorted[i]) <= 0) {
      upper.pop();
    }
    upper.push(sorted[i]);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function getOffsetInCmdBody(el) {
  let x = 0;
  let y = 0;
  let cur = el;
  while (cur && cur !== kittyBodyEl) {
    x += cur.offsetLeft || 0;
    y += cur.offsetTop || 0;
    cur = cur.offsetParent;
  }
  return { x, y };
}

function getKittyCursorTarget() {
  if (!kittyWindowEl || !kittyBodyEl || !terminalScreen.classList.contains('active') || kittyState.warpingOut || terminalMotionPreference.matches || document.hidden) {
    return { visible: false };
  }
  if (kittyWindowEl.offsetWidth <= 0 || kittyWindowEl.offsetHeight <= 0) return { visible: false };
  const bodyOriginX = (kittyBodyEl.offsetLeft || 0) + (kittyBodyEl.clientLeft || 0) - (kittyBodyEl.scrollLeft || 0);
  const bodyOriginY = (kittyBodyEl.offsetTop || 0) + (kittyBodyEl.clientTop || 0) - (kittyBodyEl.scrollTop || 0);
  const tab = activeCmdTab();
  if (!tab) return { visible: false };

  if ((tab.typing || tab.boot) && terminalBeam.isConnected) {
    const beamH = terminalBeam.offsetHeight;
    if (beamH > 0) {
      const isBoot = Boolean(tab.boot);
      const restingBoot = isBoot && !tab.typing;
      const off = getOffsetInCmdBody(terminalBeam);
      const contentX = off.x;
      const contentY = off.y;
      return {
        visible: true,
        x: bodyOriginX + contentX,
        y: bodyOriginY + contentY,
        contentX,
        contentY,
        w: 2.2,
        h: Math.max(12, beamH),
        headColor: isBoot ? '#7df0ff' : '#ff94e6',
        midColor: isBoot ? 'rgba(167, 139, 250, 0.34)' : 'rgba(53, 232, 255, 0.32)',
        tailColor: isBoot ? 'rgba(216, 180, 254, 0.62)' : 'rgba(255, 122, 223, 0.62)',
        glowColor: isBoot ? 'rgba(53, 232, 255, 0.8)' : 'rgba(255, 122, 223, 0.8)',
        blinking: restingBoot,
        dimmed: false,
      };
    }
  }

  if (tab.interactive && !tab.typing && cmdInput && !cmdForm.classList.contains('hidden')) {
    const inW = cmdInput.offsetWidth;
    const inH = cmdInput.offsetHeight;
    if (inW > 0 && inH > 0) {
      if (!kittyState.inputFontCached) {
        const cs = window.getComputedStyle(cmdInput);
        kittyInputMirror.style.font = cs.font;
        kittyInputMirror.style.letterSpacing = cs.letterSpacing;
        kittyState.inputPadL = parseFloat(cs.paddingLeft) || 0;
        kittyState.inputFontSize = parseFloat(cs.fontSize) || 13.5;
        kittyState.inputFontCached = true;
        kittyState.mirrorText = '\0';
      }
      const caretIdx = typeof cmdInput.selectionStart === 'number' ? cmdInput.selectionStart : cmdInput.value.length;
      const sliceStr = caretIdx > 0 ? cmdInput.value.slice(0, caretIdx) : '';
      let textW = 0;
      if (sliceStr.length > 0) {
        if (kittyState.mirrorText !== sliceStr) {
          kittyInputMirror.textContent = sliceStr;
          kittyState.mirrorWidth = kittyInputMirror.getBoundingClientRect().width;
          kittyState.mirrorText = sliceStr;
        }
        textW = kittyState.mirrorWidth;
      }
      const off = getOffsetInCmdBody(cmdInput);
      const minX = off.x + kittyState.inputPadL;
      const maxX = off.x + inW - 2.5;
      const rawX = minX + textW - (cmdInput.scrollLeft || 0);
      const contentX = Math.max(minX, Math.min(maxX, rawX));
      const h = Math.max(13, Math.round(kittyState.inputFontSize * 1.2));
      const contentY = off.y + (inH - h) * 0.5;
      const focused = document.activeElement === cmdInput;
      return {
        visible: true,
        x: bodyOriginX + contentX,
        y: bodyOriginY + contentY,
        contentX,
        contentY,
        w: 2.2,
        h,
        headColor: '#35e8ff',
        midColor: 'rgba(167, 139, 250, 0.38)',
        tailColor: 'rgba(255, 122, 223, 0.65)',
        glowColor: 'rgba(53, 232, 255, 0.85)',
        blinking: focused,
        dimmed: !focused,
      };
    }
  }

  return { visible: false };
}

function snapKittyCornersTo(tCorners) {
  for (let i = 0; i < 4; i += 1) {
    kittyState.corners[i].x = tCorners[i].x;
    kittyState.corners[i].y = tCorners[i].y;
  }
}

function stepKittyFrame(now) {
  kittyState.rafId = null;
  if (!kittyCtx || !kittyWindowEl) return;
  syncKittyCanvasSize();
  const { winW, winH, dpr } = kittyState;
  if (winW <= 0 || winH <= 0) return;

  const dt = kittyState.lastFrameTime > 0 ? Math.min(0.05, Math.max(0.001, (now - kittyState.lastFrameTime) / 1000)) : 0.016;
  kittyState.lastFrameTime = now;

  // Compensate cursor & trail Y by .cmd-body scroll delta BEFORE reading target so scrolling NEVER moves/trails the cursor!
  const currScrollTop = kittyBodyEl ? kittyBodyEl.scrollTop : 0;
  const dScroll = kittyState.initialized ? (currScrollTop - kittyState.lastScrollTop) : 0;
  kittyState.lastScrollTop = currScrollTop;
  if (dScroll !== 0 && kittyState.initialized) {
    kittyState.headY -= dScroll;
    kittyState.lastTargetY -= dScroll;
    for (let i = 0; i < 4; i += 1) {
      kittyState.corners[i].y -= dScroll;
    }
  }

  const target = getKittyCursorTarget();
  if (cmdInput) {
    cmdInput.classList.toggle('kitty-caret-active', Boolean(target.visible && !terminalMotionPreference.matches));
  }

  kittyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  kittyCtx.clearRect(0, 0, winW, winH);

  if (!target.visible) {
    kittyState.initialized = false;
    kittyState.usingCanvasTrail = false;
    kittyState.lastFrameTime = 0;
    kittyDomCaret.classList.add('caret-hidden');
    return;
  }

  const tCorners = [
    { x: target.x, y: target.y },
    { x: target.x + target.w, y: target.y },
    { x: target.x + target.w, y: target.y + target.h },
    { x: target.x, y: target.y + target.h },
  ];

  if (!kittyState.initialized) {
    snapKittyCornersTo(tCorners);
    kittyState.headX = target.x;
    kittyState.headY = target.y;
    kittyState.initialized = true;
    kittyState.lastScrollTop = currScrollTop;
    kittyState.lastTargetX = target.x;
    kittyState.lastTargetY = target.y;
    kittyState.lastMoveTime = now;
  } else {
    const movedDist = Math.hypot(target.x - kittyState.lastTargetX, target.y - kittyState.lastTargetY);
    if (movedDist > 0.4) {
      if (movedDist > 460) {
        const ratio = 340 / movedDist;
        kittyState.headX = target.x - (target.x - kittyState.headX) * ratio;
        kittyState.headY = target.y - (target.y - kittyState.headY) * ratio;
        for (let i = 0; i < 4; i += 1) {
          kittyState.corners[i].x = tCorners[i].x - (tCorners[i].x - kittyState.corners[i].x) * ratio;
          kittyState.corners[i].y = tCorners[i].y - (tCorners[i].y - kittyState.corners[i].y) * ratio;
        }
      }
      kittyState.lastTargetX = target.x;
      kittyState.lastTargetY = target.y;
      kittyState.lastMoveTime = now;
    }
  }

  // ASYMMETRIC HEAD MOTION (O(1) lastIndexOf check — zero array allocations per frame!):
  const activeTab = activeCmdTab();
  let hasCharsOnLastLine = false;
  if (activeTab && activeTab.typing && activeTab.log.length > 0) {
    const lastNl = activeTab.log.lastIndexOf('\n');
    hasCharsOnLastLine = (activeTab.log.length - (lastNl + 1)) > 0;
  }
  const sameRow = Math.abs(target.y - kittyState.headY) < 5;
  const isTypingCharOnRow = Boolean(activeTab && activeTab.typing && !activeTab.rowGlideMode && hasCharsOnLastLine);
  const isInteractiveStep = Boolean(activeTab && activeTab.interactive && !activeTab.typing && sameRow && Math.abs(target.x - kittyState.headX) <= 24);
  if (isTypingCharOnRow || isInteractiveStep) {
    kittyState.headX = target.x;
    kittyState.headY = target.y;
  } else {
    const TAU_HEAD_GLIDE = 0.060;
    const glideAlpha = 1 - Math.exp(-dt / TAU_HEAD_GLIDE);
    kittyState.headX += (target.x - kittyState.headX) * glideAlpha;
    kittyState.headY += (target.y - kittyState.headY) * glideAlpha;
    if (Math.hypot(target.x - kittyState.headX, target.y - kittyState.headY) < 0.4) {
      kittyState.headX = target.x;
      kittyState.headY = target.y;
    }
  }

  const headErr = Math.hypot(target.x - kittyState.headX, target.y - kittyState.headY);
  const headCorners = [
    { x: kittyState.headX, y: kittyState.headY },
    { x: kittyState.headX + target.w, y: kittyState.headY },
    { x: kittyState.headX + target.w, y: kittyState.headY + target.h },
    { x: kittyState.headX, y: kittyState.headY + target.h },
  ];

  const tcx = kittyState.headX + target.w * 0.5;
  const tcy = kittyState.headY + target.h * 0.5;
  const ccx = (kittyState.corners[0].x + kittyState.corners[1].x + kittyState.corners[2].x + kittyState.corners[3].x) * 0.25;
  const ccy = (kittyState.corners[0].y + kittyState.corners[1].y + kittyState.corners[2].y + kittyState.corners[3].y) * 0.25;
  const dx = tcx - ccx;
  const dy = tcy - ccy;
  const centerDist = Math.hypot(dx, dy);

  const TAU_FAST = 0.082;
  const TAU_SLOW = 0.245;
  let maxCornerErr = headErr;
  for (let i = 0; i < 4; i += 1) {
    const sign = KITTY_CORNER_SIGNS[i];
    let tau = 0.068;
    if (centerDist > 0.5) {
      const ndot = Math.max(-1, Math.min(1, (dx * sign.sx + dy * sign.sy) / (centerDist * Math.SQRT2)));
      const t = (ndot + 1) * 0.5;
      tau = TAU_SLOW + (TAU_FAST - TAU_SLOW) * t;
    }
    const alpha = 1 - Math.exp(-dt / tau);
    kittyState.corners[i].x += (headCorners[i].x - kittyState.corners[i].x) * alpha;
    kittyState.corners[i].y += (headCorners[i].y - kittyState.corners[i].y) * alpha;
    const err = Math.hypot(tCorners[i].x - kittyState.corners[i].x, tCorners[i].y - kittyState.corners[i].y);
    if (err > maxCornerErr) maxCornerErr = err;
  }

  // Update content-space DOM caret inside .cmd-body ONLY when coordinates/style actually change
  if (
    Math.abs(target.contentX - kittyState.domX) > 0.15 ||
    Math.abs(target.contentY - kittyState.domY) > 0.15 ||
    Math.abs(target.h - kittyState.domH) > 0.2 ||
    target.headColor !== kittyState.domColor ||
    target.dimmed !== kittyState.domDimmed
  ) {
    kittyState.domX = target.contentX;
    kittyState.domY = target.contentY;
    kittyState.domH = target.h;
    kittyState.domColor = target.headColor;
    kittyState.domDimmed = target.dimmed;
    kittyDomCaret.style.transform = `translate3d(${target.contentX.toFixed(2)}px, ${target.contentY.toFixed(2)}px, 0)`;
    kittyDomCaret.style.height = `${target.h.toFixed(1)}px`;
    kittyDomCaret.style.background = target.headColor;
    kittyDomCaret.style.boxShadow = target.dimmed ? 'none' : `0 0 9px ${target.glowColor}`;
  }

  const useCanvasTrail = maxCornerErr > 0.55;
  kittyState.usingCanvasTrail = useCanvasTrail;

  if (!useCanvasTrail) {
    kittyDomCaret.classList.remove('caret-hidden');
    kittyDomCaret.classList.toggle('caret-blink', Boolean(target.blinking && !target.dimmed));
    kittyDomCaret.classList.toggle('caret-dimmed', Boolean(target.dimmed));
    kittyState.lastFrameTime = 0;
    return;
  }

  kittyDomCaret.classList.add('caret-hidden');

  // Clip drawing to .cmd-body so cursor/trail never overlaps .cmd-titlebar
  const bodyTop = kittyBodyEl ? kittyBodyEl.offsetTop : 38;
  const bodyHeight = kittyBodyEl ? kittyBodyEl.offsetHeight : Math.max(0, winH - bodyTop);
  kittyCtx.save();
  kittyCtx.beginPath();
  kittyCtx.rect(0, bodyTop, winW, bodyHeight);
  kittyCtx.clip();

  if (maxCornerErr > 0.65) {
    const hull = convexHull8(kittyState.corners.concat(headCorners));
    if (hull.length >= 3) {
      const grad = kittyCtx.createLinearGradient(ccx, ccy, tcx, tcy);
      grad.addColorStop(0, 'rgba(53, 232, 255, 0.04)');
      grad.addColorStop(0.5, target.midColor);
      grad.addColorStop(1, target.tailColor);
      kittyCtx.fillStyle = grad;
      kittyCtx.beginPath();
      kittyCtx.moveTo(hull[0].x, hull[0].y);
      for (let i = 1; i < hull.length; i += 1) {
        kittyCtx.lineTo(hull[i].x, hull[i].y);
      }
      kittyCtx.closePath();
      kittyCtx.fill();
    }
  }

  // Zero-Gaussian-blur dual-rect glow (avoids expensive CPU ctx.shadowBlur raster pass!)
  if (!target.dimmed) {
    kittyCtx.globalAlpha = 0.24;
    kittyCtx.fillStyle = target.headColor;
    kittyCtx.fillRect(kittyState.headX - 1.8, kittyState.headY - 1, target.w + 3.6, target.h + 2);
  }
  kittyCtx.globalAlpha = target.dimmed ? 0.42 : 1;
  kittyCtx.fillStyle = target.headColor;
  kittyCtx.fillRect(kittyState.headX, kittyState.headY, target.w, target.h);
  kittyCtx.restore();

  kittyState.rafId = requestAnimationFrame(stepKittyFrame);
}

function wakeKittyCursor(snapIfHidden = false) {
  if (terminalMotionPreference.matches || !terminalScreen.classList.contains('active')) return;
  if (snapIfHidden) {
    kittyState.lastFrameTime = 0;
  }
  if (kittyState.rafId === null) {
    kittyState.rafId = requestAnimationFrame(stepKittyFrame);
  }
}

if (kittyBodyEl) {
  kittyBodyEl.addEventListener('scroll', () => {
    if (terminalMotionPreference.matches || !terminalScreen.classList.contains('active')) return;
    const tab = activeCmdTab();
    // Manual scroll while idle: immediately snap any lingering trail into content-locked DOM caret inside .cmd-body!
    if ((!tab || !tab.typing) && scrollRafId === null) {
      if (kittyState.rafId !== null) {
        cancelAnimationFrame(kittyState.rafId);
        kittyState.rafId = null;
      }
      const target = getKittyCursorTarget();
      if (kittyCtx && kittyState.winW > 0 && kittyState.winH > 0) {
        kittyCtx.setTransform(kittyState.dpr, 0, 0, kittyState.dpr, 0, 0);
        kittyCtx.clearRect(0, 0, kittyState.winW, kittyState.winH);
      }
      kittyState.lastScrollTop = kittyBodyEl.scrollTop;
      kittyState.usingCanvasTrail = false;
      kittyState.lastFrameTime = 0;
      if (target.visible) {
        kittyState.headX = target.x;
        kittyState.headY = target.y;
        kittyState.lastTargetX = target.x;
        kittyState.lastTargetY = target.y;
        snapKittyCornersTo([
          { x: target.x, y: target.y },
          { x: target.x + target.w, y: target.y },
          { x: target.x + target.w, y: target.y + target.h },
          { x: target.x, y: target.y + target.h },
        ]);
        kittyDomCaret.style.transform = `translate3d(${target.contentX.toFixed(2)}px, ${target.contentY.toFixed(2)}px, 0)`;
        kittyDomCaret.style.height = `${target.h.toFixed(1)}px`;
        kittyDomCaret.style.background = target.headColor;
        kittyDomCaret.style.boxShadow = target.dimmed ? 'none' : `0 0 9px ${target.glowColor}`;
        kittyDomCaret.classList.remove('caret-hidden');
        kittyDomCaret.classList.toggle('caret-blink', Boolean(target.blinking && !target.dimmed));
        kittyDomCaret.classList.toggle('caret-dimmed', Boolean(target.dimmed));
      }
      return;
    }

    if (kittyState.usingCanvasTrail) {
      if (kittyState.rafId !== null) {
        cancelAnimationFrame(kittyState.rafId);
        kittyState.rafId = null;
      }
      stepKittyFrame(performance.now());
    } else if (kittyState.initialized) {
      const curr = kittyBodyEl.scrollTop;
      const dScroll = curr - kittyState.lastScrollTop;
      kittyState.lastScrollTop = curr;
      if (dScroll !== 0) {
        kittyState.headY -= dScroll;
        kittyState.lastTargetY -= dScroll;
        for (let i = 0; i < 4; i += 1) {
          kittyState.corners[i].y -= dScroll;
        }
      }
    }
  }, { passive: true });
}

let terminalRenderRaf = null;
let renderedTerminalTab = null;
let renderedTerminalLines = [];
let lastRenderedPromptStr = '';
function renderTerminalLines(tab) {
  const lines = tab.log.split('\n');
  const changedTab = renderedTerminalTab !== tab.id;
  const prevLineCount = renderedTerminalLines.length;
  terminalBeam.remove();
  if (changedTab) {
    cmdLog.replaceChildren();
    renderedTerminalLines = [];
  }
  while (cmdLog.children.length > lines.length) cmdLog.lastElementChild.remove();
  let fragment = null;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    let node = cmdLog.children[index];
    if (!node) {
      node = document.createElement('span');
      node.className = (!changedTab && index >= prevLineCount && prevLineCount > 0 && line.trim())
        ? 'terminal-output-line kitty-line-enter'
        : 'terminal-output-line';
      if (!fragment) fragment = document.createDocumentFragment();
      fragment.appendChild(node);
    }
    if (changedTab || renderedTerminalLines[index] !== line ||
        (index === prevLineCount - 1) !== (index === lines.length - 1) ||
        !node.hasChildNodes()) {
      node.innerHTML = formatTerminalLine(line);
      if (index < lines.length - 1) node.appendChild(document.createTextNode('\n'));
    }
  }
  if (fragment) cmdLog.appendChild(fragment);
  renderedTerminalLines = lines;
  renderedTerminalTab = tab.id;
  if ((tab.typing || tab.boot) && cmdLog.lastElementChild) {
    cmdLog.lastElementChild.appendChild(terminalBeam);
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && isTerminalActive) {
    renderCmdBody(true);
    wakeKittyCursor(true);
  }
});

function renderCmdBody(immediate = false) {
  if (!isTerminalActive || document.hidden) return;
  if (!immediate) {
    if (terminalRenderRaf === null) {
      terminalRenderRaf = requestAnimationFrame(() => {
        terminalRenderRaf = null;
        renderCmdBody(true);
      });
    }
    return;
  }
  if (terminalRenderRaf !== null) {
    cancelAnimationFrame(terminalRenderRaf);
    terminalRenderRaf = null;
  }
  const tab = activeCmdTab();
  // Batch ALL DOM writes first before any layout measurement (eliminates forced reflow thrashing!)
  if (kittyBodyEl) {
    kittyBodyEl.classList.toggle('boot-active', Boolean(tab && tab.boot));
  }
  renderTerminalLines(tab);
  cmdLog.classList.toggle('typing', Boolean(tab.typing));
  cmdForm.classList.toggle('hidden', !tab.interactive);
  enterButton.classList.toggle('hidden', !tab.boot);
  if (cmdInput.value !== (tab.input || '')) {
    cmdInput.value = tab.input || '';
  }
  if (cmdPromptUserEl) {
    const nextPrompt = getPromptText(tab);
    if (nextPrompt !== lastRenderedPromptStr) {
      lastRenderedPromptStr = nextPrompt;
      cmdPromptUserEl.textContent = nextPrompt;
    }
    cmdPromptUserEl.classList.toggle('plana-mode', Boolean(tab?.planaChatMode));
  }
  if (cmdInput) {
    const wantPlaceholder = tab?.planaChatMode
      ? (tab.planaPending ? 'Đang nhận tín hiệu... (Esc hoặc Ctrl+C để dừng)' : 'Nhắn cho Plana... (/exit để thoát)')
      : 'Nhập lệnh (vd: help)...';
    if (cmdInput.placeholder !== wantPlaceholder) {
      cmdInput.placeholder = wantPlaceholder;
    }
  }
  // Single layout read + cursor paint AFTER all DOM writes complete
  if (!terminalMotionPreference.matches) {
    if (kittyState.rafId !== null) {
      cancelAnimationFrame(kittyState.rafId);
      kittyState.rafId = null;
    }
    stepKittyFrame(performance.now());
  }
  if (!tab.boot) {
    scrollTerminalToBottom();
  }
}

function renderCmd() {
  renderCmdTabs();
  renderCmdBody(true);
}

function switchCmdTab(tabId, reason = 'swap') {
  if (isClosingTab || !cmdTabsState.some((tab) => tab.id === tabId)) return;
  if (activeTabId === tabId && reason === 'swap') return;
  const previousIndex = cmdTabsState.findIndex((tab) => tab.id === activeTabId);
  activeTabId = tabId;
  if (reason === 'open') renderCmdTabs();
  cmdTabs.querySelectorAll('.cmd-tab').forEach((button) => {
    const selected = button.dataset.tabId === tabId;
    button.classList.toggle('active-tab', selected);
    button.setAttribute('aria-selected', String(selected));
  });
  renderCmdBody(true);

  // Hyprland end-4 workspaces slide (menu_decel: 0.1, 1, 0, 1)
  const direction = cmdTabsState.findIndex((tab) => tab.id === tabId) >= previousIndex ? 1 : -1;
  const targetAnimEl = reason === 'open' && kittyBodyEl ? kittyBodyEl : cmdLog;
  animateTerminalElement(
    targetAnimEl,
    reason === 'open'
      ? [
          { opacity: 0.22, transform: 'translate3d(46px, 0, 0) scale3d(0.962, 0.962, 1)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
        ]
      : [
          { opacity: 0, transform: `translate3d(${direction * 34}px, 0, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
    reason === 'open' ? 380 : 280,
    reason === 'open' ? HYPR_EASINGS.md3Decel : HYPR_EASINGS.menuDecel
  );
  if (reason === 'open') {
    pulseHudElement('.hud-sync');
  }

  const tab = activeCmdTab();
  if (tab.interactive && cmdInput) {
    cmdInput.focus();
  }
  wakeKittyCursor();
}

function finishBootTyping() {
  if (introTimer) {
    clearTimeout(introTimer);
    introTimer = null;
  }
  const bootTab = cmdTabsState.find((t) => t.id === 'boot');
  if (bootTab && bootTab.typing) {
    bootTab.log = introFullText;
    bootTab.typing = false;
  }
  if (activeTabId === 'boot') {
    renderCmdBody(true);
  }
}

let terminalSkipBound = false;
function setupTerminalSkip() {
  if (terminalSkipBound || !terminalScreen) return;
  terminalSkipBound = true;
  terminalScreen.addEventListener('click', (e) => {
    if (e.target.closest('#enter-console-btn') || e.target.closest('#cmd-new-tab') || e.target.closest('.cmd-tab') || e.target.closest('.cmd-ctrl-btn')) return;
    const currentTab = activeCmdTab();
    if (currentTab.id === 'boot' && currentTab.typing) {
      finishBootTyping();
    } else if (currentTab.typing && typeof currentTab.skipTyping === 'function') {
      currentTab.skipTyping();
    }
  });
}

function pulseHudElement(selector) {
  const el = document.querySelector(selector);
  if (!el) return;
  animateTerminalElement(
    el,
    [
      { transform: 'scale3d(1, 1, 1)', filter: 'brightness(1)' },
      { transform: 'scale3d(1.08, 1.08, 1)', filter: 'brightness(1.5)' },
      { transform: 'scale3d(1, 1, 1)', filter: 'brightness(1)' },
    ],
    380,
    HYPR_EASINGS.expressiveFast
  );
}

function buildKittyBootTimeline(fullText, promptStr) {
  const ops = [];
  // Stage 0: Shell prompt auto-typing `./shittim-auth.shc --kivotos`
  const bootCmd = './shittim-auth.shc --kivotos';
  let typedCmd = `${promptStr} `;
  ops.push({ type: 'set', log: typedCmd, delay: 240 });
  for (let i = 0; i < bootCmd.length; i += 1) {
    typedCmd += bootCmd[i];
    const ch = bootCmd[i];
    const delay = ch === ' ' ? 60 : (ch === '-' ? 40 : 34);
    ops.push({ type: 'set', log: typedCmd, delay });
  }
  ops.push({ type: 'set', log: typedCmd, delay: 190 });
  ops.push({ type: 'clear', log: '', delay: 110 });

  // Stages 1-3: Pure JetBrains Mono ASCII spinner [  /   ] (0px vertical shift, no fake suffix text!)
  const asciiSpinFrames = ['/', '-', '\\', '|'];
  let statusIdx = 0;
  let committedLog = '';
  const lines = fullText.split('\n');

  lines.forEach((line, lineIdx) => {
    const isLast = lineIdx === lines.length - 1;
    const statusMatch = line.match(/^(\[\s*(?:PASS|SYNC|LIVE|OK)\s*\])(.*)$/i);

    if (statusMatch) {
      const [, badgeOnly, restOfLine] = statusMatch;
      const currentStatusIdx = statusIdx;
      statusIdx += 1;

      // Spin ONLY inside the 8-char [  /   ] bracket at col 0..8 -> zero horizontal jump & zero mobile wrap!
      asciiSpinFrames.forEach((glyph) => {
        ops.push({
          type: 'set',
          log: `${committedLog}[  ${glyph}   ]`,
          delay: 62,
        });
      });

      const resolvedBadge = `${committedLog}${badgeOnly}`;
      const hudSelector = currentStatusIdx === 1 ? '.hud-enc-badge' : (currentStatusIdx === 2 ? '.hud-sync' : '');
      ops.push({
        type: 'set',
        log: resolvedBadge,
        delay: 75,
        hudPulse: hudSelector,
      });
      committedLog = resolvedBadge;

      for (let i = 0; i < restOfLine.length; i += 1) {
        committedLog += restOfLine[i];
        const isLineEnd = i === restOfLine.length - 1;
        ops.push({ type: 'set', log: committedLog, delay: isLineEnd ? 85 : 22 });
      }
    } else if (/^-{10,}$/.test(line)) {
      for (let i = 0; i < line.length; i += 1) {
        committedLog += line[i];
        const isLineEnd = i === line.length - 1;
        ops.push({ type: 'set', log: committedLog, delay: isLineEnd ? 75 : 13 });
      }
    } else if (line.startsWith('> AUTH: ')) {
      for (let i = 0; i < line.length; i += 1) {
        committedLog += line[i];
        const isLineEnd = i === line.length - 1;
        ops.push({ type: 'set', log: committedLog, delay: isLineEnd ? 90 : (line[i] === ' ' ? 28 : 24) });
      }
    } else {
      for (let i = 0; i < line.length; i += 1) {
        committedLog += line[i];
        const isLineEnd = i === line.length - 1;
        ops.push({ type: 'set', log: committedLog, delay: isLineEnd ? 85 : 20 });
      }
    }

    if (!isLast) {
      // Hold 225ms on empty new line so cursor head glides smoothly (185ms) down-left to col 0 BEFORE typing!
      committedLog += '\n';
      ops.push({ type: 'set', log: committedLog, delay: 225 });
    }
  });

  return ops;
}

function typeIntro() {
  const tab = cmdTabsState.find((t) => t.id === 'boot');
  if (!tab) return;

  finishBootTyping();
  setupTerminalSkip();

  if (terminalMotionPreference.matches) {
    tab.log = introFullText;
    tab.typing = false;
    renderCmdBody(true);
    return;
  }

  const promptStr = getPromptText(tab);
  tab.log = `${promptStr} `;
  tab.typing = true;
  renderCmdBody(true);

  const ops = buildKittyBootTimeline(introFullText, promptStr);
  let opIndex = 0;

  function runNextOp() {
    if (!tab.typing || opIndex >= ops.length) {
      tab.log = introFullText;
      tab.typing = false;
      if (activeTabId === 'boot') {
        renderCmdBody(true);
        scrollTerminalToBottom();
        animateTerminalElement(
          enterButton,
          [
            { transform: 'translate3d(0, 2px, 0) scale3d(0.985, 0.985, 1)' },
            { transform: 'translate3d(0, -1px, 0) scale3d(1.012, 1.012, 1)' },
            { transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
          ],
          420,
          HYPR_EASINGS.expressiveSlow
        );
      }
      return;
    }

    const op = ops[opIndex];
    opIndex += 1;
    tab.log = op.log;

    if (activeTabId === 'boot') {
      if (op.type === 'clear') {
        renderCmdBody(true);
        animateTerminalElement(
          cmdLog,
          [
            { opacity: 0.3, transform: 'translate3d(0, 6px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          240,
          HYPR_EASINGS.md3Decel
        );
      } else {
        renderCmdBody(true);
      }
      if (op.hudPulse) {
        pulseHudElement(op.hudPulse);
      }
      scrollTerminalToBottom();
    }

    introTimer = setTimeout(runNextOp, op.delay);
  }

  // Let Hyprland windowsIn popin settle briefly so user sees the resting Kitty prompt first
  introTimer = setTimeout(runNextOp, 220);
}
renderCmd();
typeIntro();

function showScreen(screen) {
  [terminalScreen, profileScreen].forEach((item) => item.classList.remove('active'));
  screen.classList.add('active');
  isTerminalActive = screen === terminalScreen;
  isProfileActive = screen === profileScreen;
  document.body.classList.toggle('terminal-active', isTerminalActive);
  if (isProfileActive) {
    if (typeof syncPanelPlacement === 'function') syncPanelPlacement();
    requestAnimationFrame(() => {
      if (isProfileActive && typeof startProfileBackgroundLoops === 'function') {
        startProfileBackgroundLoops();
      }
    });
  } else if (typeof stopProfileBackgroundLoops === 'function') {
    stopProfileBackgroundLoops();
  }
  if (isTerminalActive) {
    kittyState.warpingOut = false;
    wakeKittyCursor(true);
  }
}

function typeTextForTab(tab, text, _speed = 14, onDone = () => {}) {
  let index = 0;
  tab.typing = true;
  const prefix = tab.log;

  function finishTyping() {
    if (!tab.typing) return;
    if (tab.typeTimer) {
      clearTimeout(tab.typeTimer);
      tab.typeTimer = null;
    }
    tab.log = prefix + text;
    tab.typing = false;
    if (tab.id === activeTabId) {
      renderCmdBody(true);
      scrollTerminalToBottom();
    }
    onDone();
  }

  tab.skipTyping = finishTyping;

  if (terminalMotionPreference.matches) {
    finishTyping();
    return;
  }

  function step() {
    if (!cmdTabsState.includes(tab) || !tab.typing) return;
    if (index >= text.length) {
      finishTyping();
      return;
    }

    const char = text[index];
    const chunkSize = 1;
    const delay = char === '\n' ? 85 : 22;

    tab.log = prefix + text.slice(0, index + chunkSize);
    index += chunkSize;

    if (tab.id === activeTabId) {
      renderCmdBody(true);
      scrollTerminalToBottom();
    }

    tab.typeTimer = setTimeout(step, delay);
  }

  step();
}

let bootSecretBuffer = '';
let bootSecretLastKeyTime = 0;

enterButton.addEventListener('click', () => enterConsole('workspace'));
document.addEventListener('keydown', (event) => {
  if (!isTerminalActive || document.activeElement === cmdInput) return;
  if (event.key === 'Enter') {
    enterConsole('workspace');
    return;
  }
  // Secret Easter Egg on Intro Boot screen: typing `plana.shc` (or legacy `plana.exe`) unlocks Plana Neural Link!
  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const now = performance.now();
    if (now - bootSecretLastKeyTime > 4000) bootSecretBuffer = '';
    bootSecretLastKeyTime = now;
    bootSecretBuffer = (bootSecretBuffer + event.key.toLowerCase()).slice(-12);
    if (bootSecretBuffer.endsWith('plana.shc') || bootSecretBuffer.endsWith('plana.exe')) {
      bootSecretBuffer = '';
      event.preventDefault();
      openSecretPlanaTab();
    }
  }
});

function visualCols(str) {
  let cols = 0;
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x1F000 || (cp >= 0x2600 && cp <= 0x27BF && cp !== 0x2605)) {
      cols += 2;
    } else if (cp === 0xFE0F) {
      cols += 0;
    } else {
      cols += 1;
    }
  }
  return cols;
}

function wrapLineToVisualCols(prefix, text, maxCols, contIndent) {
  const full = `${prefix}${text}`;
  if (visualCols(full) <= maxCols) return [full];
  const words = text.split(/\s+/).filter(Boolean);
  const out = [];
  let current = prefix;
  for (let i = 0; i < words.length; i += 1) {
    const w = words[i];
    const sep = current === prefix || current === contIndent ? '' : ' ';
    if (visualCols(current + sep + w) <= maxCols) {
      current += sep + w;
    } else {
      if (current.trim().length > 0) out.push(current);
      current = contIndent + w;
    }
  }
  if (current.trim().length > 0) out.push(current);
  return out;
}

function renderSchaleCard({ title, shortTitle, rows }) {
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
  const targetW = isCompact ? 37 : 52;
  const innerMax = isCompact ? 36 : 50;
  const hdr = isCompact ? (shortTitle || title) : title;
  const topPrefix = isCompact ? `┌─ [${hdr}] ` : `┌── [${hdr}] `;
  const dashCount = Math.max(1, targetW - visualCols(topPrefix) - 1);
  const lines = [`${topPrefix}${'─'.repeat(dashCount)}┐`];

  rows.forEach((row) => {
    if (Array.isArray(row)) {
      const [label, val] = row;
      if (isCompact) {
        const prefix = `  ${label}: `;
        lines.push(...wrapLineToVisualCols(prefix, val, innerMax, '    '));
      } else {
        const padNeed = Math.max(0, 11 - visualCols(label));
        const prefix = `  ${label}${' '.repeat(padNeed)} : `;
        const indent = ' '.repeat(visualCols(prefix));
        lines.push(...wrapLineToVisualCols(prefix, val, innerMax, indent));
      }
    } else {
      lines.push(...wrapLineToVisualCols('  ', String(row), innerMax, '    '));
    }
  });

  lines.push(`└${'─'.repeat(targetW - 2)}┘`);
  return lines.join('\n');
}

function cardFile(spec) {
  return {
    type: 'file',
    get content() {
      return renderSchaleCard(spec);
    },
  };
}

const vfs = {
  '/schale/sensei': {
    type: 'dir',
    parent: '/schale/sensei',
    items: {
      'documents': { type: 'dir_ref', target: '/schale/sensei/documents' },
      'student_records': { type: 'dir_ref', target: '/schale/sensei/student_records' },
      'pyroxene_vault': { type: 'dir_ref', target: '/schale/sensei/pyroxene_vault' },
      'shittim-auth.shc': {
        type: 'exec',
        desc: 'Shittim Chest Biometric Auth & Core Daemon (.shc)'
      },
      'sanctum-vm.shc': {
        type: 'exec',
        desc: 'Sanctum-VM 4.8 Hypervisor & Halo vCPU Monitor (.shc)'
      },
      'profile.shc': {
        type: 'exec',
        desc: 'Sensei Central Office Shittim Chest binary (.shc)'
      }
    }
  },
  '/schale/sensei/student_records': {
    type: 'dir',
    parent: '/schale/sensei',
    items: {
      'arona.txt': cardFile({
        title: 'HỒ SƠ: A.R.O.N.A // MAIN-OS',
        shortTitle: 'A.R.O.N.A // OS',
        rows: [
          ['Trực thuộc', 'Shittim Chest (Lõi Điều Hành)'],
          ['Giao thức', 'Khóa Tháp Sanctum Tầng Cao'],
          ['Halo', 'Vòng sáng xanh thiên thanh 🍓'],
          ['Vai trò', 'Điều phối hệ thống & Tuyển dụng'],
          ['Ghi chú', 'Mê sữa dâu và hay vẽ Sensei nguệch ngoạc lên màn hình.'],
          ['Lời nhắn', '"Sensei ơi! Lần 10-roll tới chắc chắn ra phong bì tím đó!"'],
        ],
      }),
      'plana.txt': cardFile({
        title: 'HỒ SƠ: P.L.A.N.A // AUX-OS',
        shortTitle: 'P.L.A.N.A // OS',
        rows: [
          ['Trực thuộc', 'Shittim Chest (Lõi Phụ Trợ)'],
          ['Giao thức', 'Giải mã Perez-Uzzah Tối Mật'],
          ['Halo', 'Vòng sáng tím hoa cà trầm tĩnh 💜'],
          ['Vai trò', 'Tường lửa lượng tử & Hộ vệ sinh trắc'],
          ['Ghi chú', 'Trầm tĩnh, luôn lặng lẽ che chở Sensei khỏi mọi hiểm nguy.'],
          ['Lời nhắn', '"Nhịp tim Sensei ổn định. Plana sẽ luôn canh gác cho ngài."'],
        ],
      }),
      'shiroko.txt': cardFile({
        title: 'HỒ SƠ: SUNAOKAMI SHIROKO',
        shortTitle: 'SUNAOKAMI SHIROKO',
        rows: [
          ['Học viện', 'Trung học Abydos (Năm 2)'],
          ['Câu lạc bộ', 'Ủy Ban Đối Phó Nợ (Đội trưởng)'],
          ['Halo', 'Thập tự lục giác xanh băng giá'],
          ['Vũ khí', 'AR [WHITE FANG 465] + Drone'],
          ['Sở thích', 'Đạp xe xuyên sa mạc, khảo sát ngân hàng'],
          ['Lời nhắn', '"Nn... Sensei. Cung đường đạp xe hôm nay em đã chuẩn bị xong."'],
        ],
      }),
      'hoshino.txt': cardFile({
        title: 'HỒ SƠ: TAKANASHI HOSHINO',
        shortTitle: 'TAKANASHI HOSHINO',
        rows: [
          ['Học viện', 'Trung học Abydos (Năm 3)'],
          ['Câu lạc bộ', 'Hội Phó Hội Học Sinh Abydos'],
          ['Halo', 'Con mắt Horus rực ánh hoàng kim'],
          ['Vũ khí', 'SG [Eye of Horus] & Khiên Chiến Thuật'],
          ['Đánh giá', 'Chiến lực Huyền Thoại ẩn dưới dáng vẻ "ông chú" mê ngủ trưa.'],
          ['Lời nhắn', '"Uhee~ Trời ấm thế này mà làm việc thì phí lắm, ngủ trưa đi~"'],
        ],
      }),
      'hina.txt': cardFile({
        title: 'HỒ SƠ: SORASAKI HINA',
        shortTitle: 'SORASAKI HINA',
        rows: [
          ['Học viện', 'Học viện Gehenna (Năm 3)'],
          ['Câu lạc bộ', 'Trưởng Ban Kỷ Luật (Prefect Team)'],
          ['Halo', 'Vương miện hắc diện thạch uy nghiêm'],
          ['Vũ khí', 'MG [The End: Destroyer]'],
          ['Đánh giá', 'Trụ cột giữ trật tự Gehenna, chỉ thư giãn khi ở cạnh Sensei.'],
          ['Lời nhắn', '"Sensei... Khi có ngài ở bên, mọi ồn ào ngoài kia đều dịu êm."'],
        ],
      }),
      'aru.txt': cardFile({
        title: 'HỒ SƠ: RIKUHACHIMA ARU',
        shortTitle: 'RIKUHACHIMA ARU',
        rows: [
          ['Học viện', 'Học viện Gehenna (Năm 2)'],
          ['Câu lạc bộ', 'Problem Solver 68 (Giám đốc)'],
          ['Halo', 'Hồng ngọc sắc sảo ánh đỏ rượu'],
          ['Vũ khí', 'SR [Wine-Red Admire]'],
          ['Đánh giá', 'Tự xưng trùm thế giới ngầm lạnh lùng nhưng hậu đậu, tốt bụng.'],
          ['Lời nhắn', '"Fufufu~ Thuê PS68 là sáng suốt đó Sensei! Khoan, thiếu tiền?!"'],
        ],
      }),
      'yuuka.txt': cardFile({
        title: 'HỒ SƠ: HAYASE YUUKA',
        shortTitle: 'HAYASE YUUKA',
        rows: [
          ['Học viện', 'Khoa học Millennium (Năm 2)'],
          ['Câu lạc bộ', 'Thủ Quỹ Hội Học Sinh Seminar'],
          ['Halo', 'Vòng ma trận toán học xanh lam'],
          ['Vũ khí', 'Dual SMG [Logic & Reason]'],
          ['Đánh giá', 'Bộ não tính toán siêu việt ("100kg"), khắc tinh hóa đơn đồ chơi.'],
          ['Lời nhắn', '"SENSEI!! Khoản chi 12,000 Yen mua robot lúc 2h sáng là sao?!"'],
        ],
      }),
      'rio.txt': cardFile({
        title: 'HỒ SƠ: TSUKATSUKI RIO',
        shortTitle: 'TSUKATSUKI RIO',
        rows: [
          ['Học viện', 'Khoa học Millennium (Năm 3)'],
          ['Câu lạc bộ', 'Chủ Tịch Hội Học Sinh Seminar'],
          ['Halo', 'Vòng đồng tâm đỏ thẫm tối giản'],
          ['Thiết bị', 'Mạng Avant-Garde & Pháo đài Eridu'],
          ['Đánh giá', 'Lý trí tuyệt đối, luôn trăn trở bảo vệ tương lai Kivotos.'],
          ['Lời nhắn', '"Sensei... Phép tính của tôi từng sai vì thiếu biến số là ngài."'],
        ],
      }),
      'kotori.txt': cardFile({
        title: 'HỒ SƠ: TOYOMI KOTORI',
        shortTitle: 'TOYOMI KOTORI',
        rows: [
          ['Học viện', 'Khoa học Millennium (Năm 1)'],
          ['Câu lạc bộ', 'Nhóm Hacker Mũ Trắng Veritas'],
          ['Halo', 'Bánh răng điện tử phát sáng'],
          ['Vũ khí', 'MG [Info Delivery]'],
          ['Đánh giá', 'Bách khoa toàn thư di động vận hành cụm máy chủ kotori.click.'],
          ['Lời nhắn', '"Sensei biết không?! Về kiến trúc Sanctum-VM ấy, để em kể từ đầu!"'],
        ],
      }),
      'arisu.txt': cardFile({
        title: 'HỒ SƠ: TENDOU ARISU',
        shortTitle: 'TENDOU ARISU',
        rows: [
          ['Học viện', 'Khoa học Millennium (AL-1S)'],
          ['Câu lạc bộ', 'CLB Phát Triển Game (Dũng Sĩ)'],
          ['Halo', 'Khung cửa sổ 8-bit vuông vức'],
          ['Vũ khí', 'Railgun [Sword of Light: Supernova]'],
          ['Đánh giá', 'Công chúa di tích cổ đã chọn con đường Dũng Sĩ nhờ Sensei.'],
          ['Lời nhắn', '"Pan-paka-pan! Arisu đã lên cấp! Cùng phá đảo game nhé Sensei!"'],
        ],
      }),
      'toki.txt': cardFile({
        title: 'HỒ SƠ: ASUMA TOKI',
        shortTitle: 'ASUMA TOKI',
        rows: [
          ['Học viện', 'Khoa học Millennium (Năm 2)'],
          ['Câu lạc bộ', 'Đặc Vụ Mật C&C (Mã danh 04)'],
          ['Halo', 'Vòng cơ khí ánh lam sắc lạnh'],
          ['Vũ khí', 'AR [Secret Time] // Giáp Abi-Eshuh'],
          ['Đánh giá', 'Hầu gái chiến đấu xuất sắc nhất C&C, thích được xoa đầu khen.'],
          ['Lời nhắn', '"Pyon-pyon. Nhiệm vụ hoàn tất rồi ạ. Sensei mau khen Toki đi."'],
        ],
      }),
      'mika.txt': cardFile({
        title: 'HỒ SƠ: MISONO MIKA',
        shortTitle: 'MISONO MIKA',
        rows: [
          ['Học viện', 'Học viện Tổng hợp Trinity (Năm 3)'],
          ['Câu lạc bộ', 'Hội Trà Chiều Tea Party (Pater)'],
          ['Halo', 'Tinh cầu thiên hà rực rỡ ánh sao'],
          ['Vũ khí', 'SMG [Quirky & Stella]'],
          ['Đánh giá', 'Sức mạnh phi thường đằng sau nụ cười nàng công chúa Trinity.'],
          ['Lời nhắn', '"Waho~ Sensei đến thăm em kìa! Em có bánh cuộn dâu ngon lắm đó~"'],
        ],
      }),
      'azusa.txt': cardFile({
        title: 'HỒ SƠ: SHIRASU AZUSA',
        shortTitle: 'SHIRASU AZUSA',
        rows: [
          ['Học viện', 'Học viện Tổng hợp Trinity (Năm 2)'],
          ['Câu lạc bộ', 'CLB Học Bù (Make-Up Work Club)'],
          ['Halo', 'Đôi cánh thiên thần băng tinh khiết'],
          ['Vũ khí', 'AR [Et Omnia Vanitas]'],
          ['Đánh giá', 'Chuyên gia tác chiến du kích, rất mê thú bông Momo Friends.'],
          ['Lời nhắn', '"Dù thế gian là hư vô... khoảnh khắc bên Sensei vẫn là thật."'],
        ],
      }),
      'kisaki.txt': cardFile({
        title: 'HỒ SƠ: RYUUGE KISAKI',
        shortTitle: 'RYUUGE KISAKI',
        rows: [
          ['Học viện', 'Cao cấp Shanhaijing (Năm 3)'],
          ['Câu lạc bộ', 'Môn Chủ Huyền Long Môn'],
          ['Halo', 'Long ấn ngọc bích phương Đông'],
          ['Vũ khí', 'Ám khí Hộ Vệ & Quyền lực Thương hội'],
          ['Đánh giá', 'Người nắm giữ trật tự Shanhaijing với khí chất uy nghiêm.'],
          ['Lời nhắn', '"Thầy giáo đã ghé Huyền Long Môn, hãy dùng chén trà sen cùng ta."'],
        ],
      }),
      'miyako.txt': cardFile({
        title: 'HỒ SƠ: TSUKIYUKI MIYAKO',
        shortTitle: 'TSUKIYUKI MIYAKO',
        rows: [
          ['Học viện', 'Học viện Đặc nhiệm SRT (Năm 1)'],
          ['Câu lạc bộ', 'Trung Đội RABBIT (RABBIT 1)'],
          ['Halo', 'Vòng radar chiến thuật xanh nhạt'],
          ['Vũ khí', 'SMG [RABBIT-39 Type]'],
          ['Đánh giá', 'Chỉ huy điềm tĩnh của đội đặc nhiệm công viên, rất quý thỏ trắng.'],
          ['Lời nhắn', '"Em không phải thỏ đâu... nhưng thầy ở lại thêm chút thì em vui lắm."'],
        ],
      }),
    }
  },
  '/schale/sensei/documents': {
    type: 'dir',
    parent: '/schale/sensei',
    items: {
      'schale_protocol.txt': cardFile({
        title: 'SẮC LỆNH LIÊN BANG SCHALE #01',
        shortTitle: 'SẮC LỆNH SCHALE #01',
        rows: [
          ['Điều 1', 'Sensei nắm quyền ngoại trị độc lập trên toàn bộ học khu Kivotos.'],
          ['Điều 2', 'Được phép điều động học sinh liên trường khi có sự cố Sanctum.'],
          ['Điều 3', 'Mọi phiên kết nối chạy trên máy ảo cô lập Sanctum-VM (Perez-Uzzah).'],
          ['Điều 4', 'Shittim Chest chỉ mở khóa bằng sinh trắc trực tiếp của Sensei.'],
        ],
      }),
      'sanctum_vm_spec.txt': cardFile({
        title: 'KIẾN TRÚC HỆ MÁY ẢO SANCTUM-VM v4.8',
        shortTitle: 'SANCTUM-VM v4.8 SPEC',
        rows: [
          ['Hypervisor', 'Ark-Hypervisor (Lõi lượng tử cô lập)'],
          ['vCPU', 'Dual-Halo Neural Core (Arona + Plana)'],
          ['Compositor', 'Halo-Compositor // Schale Glass v2'],
          ['Shell', 'Plana-TTY 2.4 (Mã hóa Perez-Uzzah)'],
          ['vm-01', 'arona.shc [Điều phối Tháp Sanctum]'],
          ['vm-02', 'plana.shc [Tường lửa sinh trắc]'],
          ['vm-03', 'kotori.shc [Máy chủ kotori.click]'],
          ['vm-04', 'shittim-auth.shc [Cục lưu trữ 1024 PB]'],
        ],
      }),
      'kivotos_incident_log.txt': cardFile({
        title: 'NHẬT KÝ TÁC CHIẾN KIVOTOS // HỒ SƠ MẬT',
        shortTitle: 'NHẬT KÝ KIVOTOS',
        rows: [
          ['Chiến dịch 1', '[HOÀN TẤT] Giải cứu sa mạc Abydos'],
          ['Chiến dịch 2', '[HOÀN TẤT] Khám phá di tích AL-1S'],
          ['Chiến dịch 3', '[HOÀN TẤT] Bảo vệ Hiệp ước Eden'],
          ['Chiến dịch 4', '[HOÀN TẤT] Tái chiếm Tháp Sanctum'],
          ['Trực chiến', 'Giám sát tín hiệu bất thường khu D.U'],
          ['Độ ổn định', 'Toàn cõi Kivotos đạt mức 99.4%'],
        ],
      }),
      'seminar_budget_q4.txt': cardFile({
        title: 'BÁO CÁO KIỂM TOÁN QUỸ SCHALE - H. YUUKA',
        shortTitle: 'QUỸ SCHALE - YUUKA',
        rows: [
          ['Mục 1', 'Bảo trì Sanctum-VM & web -> HỢP LỆ'],
          ['Mục 2', 'Sữa dâu cho Arona (48 thùng) -> DUYỆT'],
          ['Mục 3', 'Bánh cuộn trà chiều Trinity -> DUYỆT'],
          ['Mục 4', 'Robot Kaiten FX (35k Yen) -> CẢNH CÁO!'],
          ['Lời phê', '"Sensei còn mua mô hình lén nữa là em tịch thu thẻ chi tiêu đó!"'],
        ],
      }),
      'todo.txt': {
        type: 'file',
        get content() {
          return updateTodoTxtContent();
        },
      }
    }
  },
  '/schale/sensei/pyroxene_vault': {
    type: 'dir',
    parent: '/schale/sensei',
    items: {
      'balance.txt': cardFile({
        title: 'KHO BÁU PYROXENE SCHALE // TÀI SẢN',
        shortTitle: 'KHO BÁU PYROXENE',
        rows: [
          ['💎 Pyroxene', '24,000 viên (Đủ 1 Spark 200 Roll)'],
          ['🎫 Vé 10x', '2 vé (Hạn dùng: Vĩnh viễn)'],
          ['🎫 Vé Đơn', '15 vé tuyển dụng'],
          ['🪙 Tín dụng', '999,999,999 Credits'],
          ['📦 Eligma', '2,450 mảnh ghép học sinh'],
          ['🔮 Keystone', '18 viên tím (Chế tạo nội thất)'],
          ['Bảo hiểm', 'Đã khóa bảo toàn 3★ bởi Plana 💜'],
        ],
      }),
      'gacha_history.txt': cardFile({
        title: 'NHẬT KÝ TUYỂN DỤNG // ARONA LOG',
        shortTitle: 'NHẬT KÝ GACHA',
        rows: [
          ['Lượt #180', '🟦🟦🟦🟦🟦🟦🟦🟦🟦🟨 (9 xanh 1 vàng)'],
          ['Lượt #190', '🟦🟦🟪 [3★ SORASAKI HINA] (Plana cứu!)'],
          ['Lượt #200', '🟪🟪 [FESTA: MISONO MIKA & HOSHINO]'],
          ['Tỷ lệ 3★', '6.5% (Vượt chuẩn Hội Đồng GSC)'],
        ],
      }),
      'banner_schedule.txt': cardFile({
        title: 'KẾ HOẠCH TÍCH ĐÁ BANNER SẮP TỚI',
        shortTitle: 'LỊCH BANNER TỚI',
        rows: [
          ['★ Đợt 1', 'Tuyển dụng Kỷ niệm Festa (6% 3★)'],
          ['★ Đợt 2', 'Tái xuất Millennium & Shanhaijing'],
          ['★ Đợt 3', 'Sự kiện mùa hè Abydos (Giới hạn)'],
          ['Khuyến nghị', 'Plana nhắc giữ tối thiểu 24,000 💎!'],
        ],
      }),
      'adult_card.key': cardFile({
        title: 'KHÓA THẺ NGƯỜI LỚN // CẤP ĐỘ TỐI MẬT',
        shortTitle: 'THẺ NGƯỜI LỚN [KEY]',
        rows: [
          ['Chủ sở hữu', 'SENSEI (Cố vấn Liên bang Schale)'],
          ['Định danh', 'SCHALE-ROOT-7777-OMEGA'],
          ['Trạng thái', 'NIÊM PHONG TRONG SHITTIM CHEST'],
          ['Cảnh báo', 'Chỉ kích hoạt khi học sinh gặp nguy hiểm. Plana đang giám sát khóa.'],
        ],
      }),
    }
  }
};

const schaleTodoState = [
  { id: 1, done: true, title: 'Đồng bộ lõi kép Arona & Plana trên Sanctum-VM', student: 'Arona & Plana' },
  { id: 2, done: true, title: 'Bảo trì máy chủ kotori.click cùng Kotori', student: 'Kotori' },
  {
    id: 3,
    done: false,
    title: 'Phê duyệt hóa đơn nước tháng này cho Abydos',
    student: 'Ayane',
    aliases: ['water', 'abydos', 'water bills', 'bills', 'ayane', 'nuoc'],
    response: '[AYANE // ABYDOS] 👓 "Cảm ơn Sensei đã phê duyệt hóa đơn nước cho Abydos! Em đã đóng dấu thanh toán và gửi cho Hội Đồng rồi ạ~"'
  },
  {
    id: 4,
    done: false,
    title: 'Ký duyệt báo cáo ngân sách Seminar với Yuuka',
    student: 'Yuuka',
    aliases: ['budget', 'seminar', 'seminar budget', 'sign', 'yuuka', 'ngansach'],
    response: '[YUUKA // SEMINAR] 🧮 "Sensei đã ký duyệt ngân sách quý 4 rồi nhé! Lần này em tạm tha vụ mô hình Kaiten đó... (chắc vậy)!"'
  },
  {
    id: 5,
    done: false,
    title: 'Dự tiệc trà chiều tại vườn hồng Trinity',
    student: 'Mika',
    aliases: ['tea', 'trinity', 'tea time', 'rollcake', 'mika', 'tra'],
    response: '[MIKA // TEA PARTY] ☕ "Waho~ Sensei đến uống trà chiều với em rồi! Mika đã chuẩn bị bánh roll cake dâu tây ngọt ngào nhất cho Sensei nè 💕"'
  }
];

function updateTodoTxtContent() {
  const rows = schaleTodoState.map((t) => `${t.done ? '[v]' : '[ ]'} ${t.id}. ${t.title}`);
  return renderSchaleCard({
    title: 'LỊCH TRÌNH CÔNG TÁC SCHALE CỦA SENSEI',
    shortTitle: 'LỊCH TRÌNH SCHALE',
    rows,
  });
}

function getKivotosNeofetch() {
  const doneTasks = schaleTodoState.filter((t) => t.done).length;
  const totalTasks = schaleTodoState.length;
  const dossierCount = Object.keys(vfs['/schale/sensei/student_records']?.items || {}).length;
  const arkUsedPb = 842 + (doneTasks - 2) * 6;
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;

  if (isCompact) {
    return [
      '  ╭── ✦ SANCTUM-VM // ARK ✦ ──╮',
      '  │  A.R.O.N.A  &  P.L.A.N.A  │',
      '  ╰───────────────────────────╯',
      '  sensei@sanctum-vm',
      '  ─────────────────────────────',
      '  OS      : Shittim OS v2.4',
      '  Hệ VM   : Sanctum-VM 4.8 (Ark)',
      '  Lõi ảo  : Dual-Halo vCPU (2 Lõi)',
      '  UI      : Halo-Compositor v2',
      '  Shell   : Plana-TTY 2.4',
      `  Học sinh: 194 ĐK (${dossierCount} hồ sơ)`,
      '  Học viện: 9 trường liên kết GSC',
      `  Lưu trữ : Sanctum [${arkUsedPb}/1024 PB]`,
      `  Kho đá  : 24,000 Pyroxene 💎 (${doneTasks}/${totalTasks})`,
      '  Trợ lý  : Arona 🍓 & Plana 💜',
      '  Palette : ● ● ● ● ● ● ● ●',
    ].join('\n');
  }

  const logo = [
    '        .──✦──.       ',
    "      .'  / \\  '.     ",
    "     /   / ✦ \\   \\    ",
    '    │   <══✦══>   │   ',
    "     \\   \\ ✦ /   /    ",
    "      '.  \\ /  .'     ",
    "        '──✦──'       ",
    '    ┌─────────────┐   ',
    '    │ SANCTUM-VM  │   ',
    '    │ A.R.O.N.A & │   ',
    '    │  P.L.A.N.A  │   ',
    '    └─────────────┘   ',
  ];

  const info = [
    'sensei@sanctum-vm',
    '──────────────────────────────',
    'OS       : Shittim Chest OS v2.4 (Kivotos)',
    'Hệ VM    : Sanctum-VM 4.8 (Ark-Hypervisor)',
    'Lõi ảo   : Dual-Halo vCPU (Arona + Plana)',
    'Giao diện: Halo-Compositor // Schale Glass',
    'Shell    : Plana-TTY 2.4 (Perez-Uzzah)',
    `Học sinh : 194 đăng ký (${dossierCount} hồ sơ Schale)`,
    'Học viện : 9 trường liên kết GSC',
    `Lưu trữ  : Cục Sanctum [${arkUsedPb}/1,024 PB]`,
    'Kho đá   : 24,000 Pyroxene 💎 · 2x Vé 10',
    'Palette  : ● ● ● ● ● ● ● ●',
  ];

  const rows = logo.map((art, i) => `${art.padEnd(22, ' ')}  ${info[i] || ''}`);
  return rows.join('\n');
}

function getKivotosStudentsRegistry() {
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
  if (isCompact) {
    return renderSchaleCard({
      title: 'HỒ SƠ HỌC SINH KIVOTOS',
      shortTitle: 'HỒ SƠ KIVOTOS (194)',
      rows: [
        ['Trinity', '39 HS (Tea Party, JTF)'],
        ['Gehenna', '38 HS (Prefect, PS68)'],
        ['Millennium', '36 HS (Seminar, Veritas)'],
        ['Hyakkiyako', '24 HS (Yin-Yang, Ninja)'],
        ['Abydos', '5 HS (Ủy Ban Đối Phó Nợ)'],
        ['Trường khác', '52 HS (SRT, Shanhaijing)'],
        '>> Gõ "cat rio.txt" để đọc hồ sơ!',
      ],
    });
  }
  return [
    '┌── [CƠ SỞ DỮ LIỆU HỌC SINH KIVOTOS // SCHALE REGISTRY] ──┐',
    '  Tổng quân số liên kết : 194 Học sinh  |  Trực chiến : 17 HS',
    '  ─────────────────────────────────────────────────────────',
    '  Trinity General     : 39 HS  [Tea Party · Sisterhood · JTF]',
    '  Gehenna Academy     : 38 HS  [Prefect Team · PS68 · Gourmet]',
    '  Millennium Science  : 36 HS  [Seminar · Veritas · C&C · GDD]',
    '  Hyakkiyako Alliance : 24 HS  [Yin-Yang · Ninjutsu · Festival]',
    '  Red Winter / Shanhai: 31 HS  [Spec Office · Huyền Long Môn]',
    '  Valkyrie / SRT      : 21 HS  [Public Safety · RABBIT Platoon]',
    '  Abydos High School  :  5 HS  [Foreclosure Task Force]',
    '  ─────────────────────────────────────────────────────────',
    '  >> Gõ "cat shiroko.txt" (hoặc rio, hina, mika, yuuka...)',
    '└─────────────────────────────────────────────────────────┘',
  ].join('\n');
}

function getKivotosStorageInfo() {
  const doneTasks = schaleTodoState.filter((t) => t.done).length;
  const arkUsedPb = 842 + (doneTasks - 2) * 6;
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
  if (isCompact) {
    return renderSchaleCard({
      title: 'CỤC LƯU TRỮ SANCTUM',
      shortTitle: 'LƯU TRỮ SANCTUM',
      rows: [
        ['Tổng cộng', `${arkUsedPb}/1024 PB (82.2%)`],
        ['sanctum-core', '410/500 PB [ONLINE]'],
        ['student-halo', '286/320 PB [SYNCED]'],
        ['combat-data', '118/160 PB [ACTIVE]'],
        ['pyroxene', '24,000 💎 [LOCKED]'],
        ['sữa-dâu', '4.0/4.0 PB [ARONA]'],
      ],
    });
  }
  return [
    '┌── [CỤC LƯU TRỮ SANCTUM // SHITTIM ARK CLUSTERS] ────────┐',
    `  Tổng dung lượng : ${arkUsedPb} / 1,024 PB (82.2% Đã đồng bộ)`,
    '  [████████░░] /ark/sanctum-core     410 / 500 PB  [ONLINE]',
    '  [█████████░] /ark/student-halos    286 / 320 PB  [SYNCED]',
    '  [███████░░░] /ark/combat-tactics   118 / 160 PB  [ACTIVE]',
    '  [██████░░░░] /vault/pyroxene-safe   24,000 Gems  [LOCKED]',
    '  [██████████] /cache/strawberry-milk  4.0 / 4.0 PB [ARONA]',
    '└─────────────────────────────────────────────────────────┘',
  ].join('\n');
}

function buildNeofetchRowSteps(neofetchLines) {
  const steps = [];
  let built = '';
  neofetchLines.forEach((line, idx) => {
    // 1) Empty newline step: cursor head glides diagonally down-left to col 0 without snapping!
    if (idx > 0) {
      built += '\n';
      steps.push({ text: built, delay: 165 });
    }
    // 2) Mid-row sweep step (logo column on Desktop, or `Key : ` prefix on Mobile key-value rows)
    const isDesktopTwoCol = line.length > 24 && /^[\s./\\'─│┌┐└┘═<>✦&A-Z-]{22}  /.test(line);
    const colonIdx = line.indexOf(':');
    if (isDesktopTwoCol) {
      steps.push({ text: built + line.slice(0, 24), delay: 95 });
    } else if (colonIdx > 1 && !/^\s*[╭│╰┌└]/.test(line)) {
      steps.push({ text: built + line.slice(0, colonIdx + 2), delay: 95 });
    }
    // 3) Full row completion & calm pause before moving to next row
    built += line;
    steps.push({ text: built, delay: 155 });
  });
  return steps;
}

function animateNeofetchForTab(tab, includeTypedCmd = false) {
  if (tab.typeTimer) clearTimeout(tab.typeTimer);
  const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
  const promptStr = getPromptText(tab);
  const cmdStr = 'neofetch';
  const neofetchText = getKivotosNeofetch();
  const neofetchLines = neofetchText.split('\n');
  const footerLine = isCompact
    ? '>> Gõ "help" · "students" · "vault"'
    : '>> Gõ "help" xem lệnh · "students" · "storage" · "./profile.shc"';

  const prefixBeforeFetch = includeTypedCmd ? `${promptStr} ${cmdStr}\n` : tab.log;
  const finalLog = includeTypedCmd
    ? `${prefixBeforeFetch}${neofetchText}\n\n${footerLine}\n`
    : `${prefixBeforeFetch}${neofetchText}\n`;

  const finishNeofetch = (instantScroll = false) => {
    if (tab.typeTimer) {
      clearTimeout(tab.typeTimer);
      tab.typeTimer = null;
    }
    tab.log = finalLog;
    tab.typing = false;
    tab.rowGlideMode = false;
    tab.interactive = true;
    if (cmdInput) cmdInput.readOnly = false;
    if (tab.id === activeTabId) {
      renderCmdBody(true);
      scrollTerminalToBottom(instantScroll);
      cmdInput.focus();
      wakeKittyCursor();
    }
  };

  tab.skipTyping = () => finishNeofetch(false);

  if (terminalMotionPreference.matches) {
    finishNeofetch(true);
    return;
  }

  const rowSteps = buildNeofetchRowSteps(neofetchLines);
  let charIdx = 0;
  let stepIdx = 0;
  let footerIdx = 0;
  let phase = includeTypedCmd ? 'type_cmd' : 'newline_before_fetch';

  tab.typing = true;
  if (includeTypedCmd) {
    tab.log = `${promptStr} `;
    tab.interactive = false;
    tab.rowGlideMode = false;
  } else {
    tab.rowGlideMode = true;
    if (cmdInput) cmdInput.readOnly = true;
  }
  renderCmdBody(true);

  const stepAnim = () => {
    if (!cmdTabsState.includes(tab) || !tab.typing) return;

    if (phase === 'type_cmd') {
      if (charIdx < cmdStr.length) {
        charIdx += 1;
        tab.log = `${promptStr} ${cmdStr.slice(0, charIdx)}`;
        if (tab.id === activeTabId) {
          renderCmdBody(true);
          scrollTerminalToBottom(false);
        }
        tab.typeTimer = setTimeout(stepAnim, charIdx === cmdStr.length ? 210 : 48);
      } else {
        phase = 'newline_before_fetch';
        tab.typeTimer = setTimeout(stepAnim, 10);
      }
      return;
    }

    if (phase === 'newline_before_fetch') {
      tab.rowGlideMode = true;
      tab.log = prefixBeforeFetch;
      if (tab.id === activeTabId) {
        renderCmdBody(true);
        scrollTerminalToBottom(false);
      }
      phase = 'stream_fetch';
      tab.typeTimer = setTimeout(stepAnim, 185);
      return;
    }

    if (phase === 'stream_fetch') {
      if (stepIdx < rowSteps.length) {
        const s = rowSteps[stepIdx];
        stepIdx += 1;
        tab.log = prefixBeforeFetch + s.text;
        if (tab.id === activeTabId) {
          renderCmdBody(true);
          scrollTerminalToBottom(false);
        }
        tab.typeTimer = setTimeout(stepAnim, s.delay);
      } else if (includeTypedCmd) {
        phase = 'type_footer';
        tab.rowGlideMode = false;
        tab.log = `${prefixBeforeFetch}${neofetchText}\n\n`;
        if (tab.id === activeTabId) {
          renderCmdBody(true);
          scrollTerminalToBottom(false);
        }
        tab.typeTimer = setTimeout(stepAnim, 210);
      } else {
        finishNeofetch(false);
      }
      return;
    }

    if (phase === 'type_footer') {
      if (footerIdx < footerLine.length) {
        footerIdx += 1;
        tab.log = `${prefixBeforeFetch}${neofetchText}\n\n${footerLine.slice(0, footerIdx)}`;
        if (tab.id === activeTabId) {
          renderCmdBody(true);
          scrollTerminalToBottom(false);
        }
        tab.typeTimer = setTimeout(stepAnim, footerIdx === footerLine.length ? 180 : 20);
      } else {
        finishNeofetch(false);
      }
    }
  };

  tab.typeTimer = setTimeout(stepAnim, includeTypedCmd ? 240 : 40);
}

function runNeofetchIntroForTab(tab) {
  animateNeofetchForTab(tab, true);
}

function openCmdTab() {
  if (isClosingTab) return;
  finishBootTyping();

  if (cmdNewTab) {
    animateTerminalElement(cmdNewTab, [
      { transform: 'rotate(0deg) scale(1)' },
      { transform: 'rotate(90deg) scale(1.22)' },
      { transform: 'rotate(90deg) scale(1)' },
    ], 300, HYPR_EASINGS.expressiveFast);
  }

  const maxInteractiveTabs = window.innerWidth <= 560 ? 2 : 3;
  const interactiveTabs = cmdTabsState.filter((t) => !t.boot);

  if (interactiveTabs.length >= maxInteractiveTabs) {
    // Recycle latest interactive tab with full Hyprland open animation + fresh Kivotos neofetch
    const reuseTab = interactiveTabs[interactiveTabs.length - 1];
    if (reuseTab.typeTimer) clearTimeout(reuseTab.typeTimer);
    reuseTab.cwd = '/schale/sensei';
    reuseTab.input = '';
    reuseTab.isNew = true;
    reuseTab.interactive = false;
    reuseTab.typing = true;
    activeTabId = '';
    switchCmdTab(reuseTab.id, 'open');
    runNeofetchIntroForTab(reuseTab);
    return;
  }

  tabCount += 1;
  const termNumber = interactiveTabs.length + 1;
  const id = termNumber === 1 ? 'cmd-input-tab' : `cmd-input-tab-${tabCount}`;
  const titleLabel = interactiveTabs.length === 0 ? 'SANCTUM // VM-TTY' : `SANCTUM // VM #${termNumber}`;
  const shortLabel = interactiveTabs.length === 0 ? 'SANCTUM-VM' : `VM #${termNumber}`;

  const tab = {
    id,
    title: titleLabel,
    shortTitle: shortLabel,
    type: 'terminal',
    log: '',
    input: '',
    cwd: '/schale/sensei',
    boot: false,
    interactive: false,
    typing: true,
    isNew: true,
  };
  cmdTabsState.push(tab);
  switchCmdTab(id, 'open');
  runNeofetchIntroForTab(tab);
}

let isClosingTab = false;
function closeCmdTab(tabId) {
  if (cmdTabsState.length <= 1 || isClosingTab) return;
  const index = cmdTabsState.findIndex((tab) => tab.id === tabId);
  if (index === -1 || cmdTabsState[index].boot) return;

  isClosingTab = true;
  const tabEl = document.querySelector(`.cmd-tab[data-tab-id="${tabId}"]`);
  if (tabEl) {
    tabEl.classList.add('tab-closing');
  }

  const cmdBody = document.querySelector('.cmd-body');
  if (cmdBody && activeTabId === tabId) {
    cmdBody.classList.add('body-tab-closing');
  }

  setTimeout(() => {
    const freshIndex = cmdTabsState.findIndex((tab) => tab.id === tabId);
    if (freshIndex !== -1) {
      const closingTab = cmdTabsState[freshIndex];
      if (closingTab.typeTimer) clearTimeout(closingTab.typeTimer);
      if (closingTab.planaAbort) {
        try { closingTab.planaAbort.abort(); } catch (_) {}
        closingTab.planaAbort = null;
      }
      closingTab.planaLastReply = '';
      closingTab.planaSession = '';
      closingTab.planaToken = '';
      closingTab.planaCrypto = null;
      closingTab.log = '';
      cmdTabsState.splice(freshIndex, 1);
      if (activeTabId === tabId) {
        activeTabId = cmdTabsState[Math.max(0, freshIndex - 1)].id;
      }
    }
    if (cmdBody) {
      cmdBody.classList.remove('body-tab-closing');
    }
    renderCmd();
    animateTerminalElement(
      cmdLog,
      [
        { opacity: 0, transform: 'translate3d(-30px, 0, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' },
      ],
      280,
      HYPR_EASINGS.menuDecel
    );
    isClosingTab = false;
    wakeKittyCursor();
  }, terminalMotionPreference.matches ? 0 : 190);
}

const KNOWN_WEB_TLDS = new Set([
  'com', 'net', 'org', 'io', 'dev', 'app', 'click', 'gg', 'vn', 'edu', 'gov',
  'co', 'me', 'ai', 'xyz', 'tv', 'jp', 'kr', 'uk', 'de', 'fr', 'info', 'biz',
  'site', 'online', 'tech', 'cloud', 'pro', 'live', 'page', 'link', 'wiki',
  'moe', 'cat', 'id', 'top', 'shop', 'store', 'blog', 'news', 'cc', 'to',
]);

function normalizeUrl(value) {
  const trimmed = (value || '').trim();
  if (!trimmed || /\s/.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? trimmed : '';
    } catch {
      return '';
    }
  }
  if (trimmed.startsWith('.') || trimmed.startsWith('/')) return '';
  if (VALID_SHELL_COMMANDS.includes(trimmed.toLowerCase())) return '';
  // Never hijack shell binary typos (e.g. plana.sbc, plana.shx, plana.ai, profile.pro, arona.me)
  if (/^(?:plana|arona|profile|sanctum-vm|shittim-auth)\.[a-z0-9_-]+$/i.test(trimmed)) return '';
  const m = /^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+)(\/[^\s]*)?$/i.exec(trimmed);
  if (!m) return '';
  const host = m[1].toLowerCase();
  const labels = host.split('.');
  const tld = labels[labels.length - 1];
  if (!KNOWN_WEB_TLDS.has(tld) || labels.every((l) => /^\d+$/.test(l))) return '';
  return `https://${trimmed}`;
}

function getDailyStudentTasklist() {
  const now = new Date();
  const utc7 = new Date(now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60000);
  const y = utc7.getFullYear();
  const m = String(utc7.getMonth() + 1).padStart(2, '0');
  const d = String(utc7.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${d}`;

  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed << 5) - seed + dateStr.charCodeAt(i);
    seed |= 0;
  }
  seed = Math.abs(seed);

  function prng(offset) {
    let t = (seed + offset) + 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  const studentPool = [
    {
      exe: 'shiroko.shc',
      club: 'Abydos',
      pid: 101,
      acts: [
        'Khảo sát cung đường đạp xe vòng quanh D.U',
        'Đo đạc khoảng cách đến ngân hàng D.U gần nhất',
        'Cùng Sensei đi dạo bờ biển cát Abydos',
        'Bảo dưỡng khẩu súng White Fang 465'
      ],
      shortActs: [
        'Khảo sát đường đạp xe D.U',
        'Tính cự ly tới ngân hàng D.U',
        'Đi dạo bờ biển cát Abydos',
        'Lau súng White Fang 465'
      ]
    },
    {
      exe: 'hoshino.shc',
      club: 'Abydos',
      pid: 102,
      acts: [
        'Ngủ gật trên chiếc ghế sofa văn phòng Schale',
        'Uhee~ Nằm phơi nắng ở hành lang cùng Sensei',
        'Đang ngâm mình trong bể bơi phao của Abydos',
        'Lười biếng đòi Sensei xoa đầu mới chịu dậy'
      ],
      shortActs: [
        'Ngủ gật trên sofa Schale',
        'Uhee~ Nằm phơi nắng cùng Sensei',
        'Ngâm mình bể bơi phao Abydos',
        'Đòi Sensei xoa đầu mới dậy'
      ]
    },
    {
      exe: 'yuuka.shc',
      club: 'Seminar',
      pid: 103,
      acts: [
        'Rà soát hóa đơn chi tiêu Pyroxene của Sensei',
        'Cân đối ngân sách Millennium quý 4',
        'Nhắc nhở Sensei không được thức khuya làm việc',
        'Tính toán quỹ Schale chính xác đến 10 số thập phân'
      ],
      shortActs: [
        'Rà soát chi tiêu Pyroxene',
        'Cân đối ngân sách Millennium',
        'Nhắc Sensei đừng thức khuya',
        'Tính quỹ Schale 10 số thập phân'
      ]
    },
    {
      exe: 'hina.shc',
      club: 'Gehenna',
      pid: 104,
      acts: [
        'Xử lý mớ công văn tồn đọng của Hội Kỷ Luật',
        'Đi tuần tra khu phố Gehenna ngăn bạo loạn',
        'Nghỉ giải lao uống trà hoa cúc cùng Sensei',
        'Lặng lẽ ngắm Sensei làm việc qua camera Schale'
      ],
      shortActs: [
        'Xử lý công văn Hội Kỷ Luật',
        'Tuần tra ngăn chặn bạo loạn',
        'Uống trà hoa cúc cùng Sensei',
        'Lặng lẽ ngắm Sensei qua camera'
      ]
    },
    {
      exe: 'kotori.shc',
      club: 'Veritas',
      pid: 105,
      acts: [
        'Giải thích kiến trúc máy tính cho Sensei (3 tiếng)',
        'Phân tích giao thức bộ nhớ đệm cache coherence',
        'Nâng cấp tường lửa cho máy chủ web kotori.click',
        'Thao thao bất tuyệt về chip xử lý lượng tử'
      ],
      shortActs: [
        'Giải thích máy tính (3 tiếng)',
        'Phân tích bộ đệm cache',
        'Nâng cấp tường lửa kotori.click',
        'Thuyết trình chip lượng tử'
      ]
    },
    {
      exe: 'arisu.shc',
      club: 'GameDev',
      pid: 106,
      acts: [
        'Cùng Sensei cày phó bản đánh trùm di tích cổ',
        'Pan-paka-pan! Vừa mở khóa trang bị ánh sáng mới',
        'Đang thử nghiệm tựa game RPG mới của phòng Game',
        'Tập vung Railgun Ánh Sáng chuẩn phong thái Dũng Sĩ'
      ],
      shortActs: [
        'Cùng Sensei cày phó bản trùm',
        'Pan-paka-pan! Mở khóa vũ khí',
        'Thử nghiệm game RPG mới',
        'Vung Railgun Dũng Sĩ Ánh Sáng'
      ]
    },
    {
      exe: 'mika.shc',
      club: 'Trinity',
      pid: 107,
      acts: [
        'Nhâm nhi bánh cuộn roll cake và chờ Sensei',
        'Waho~ Đang chọn váy đẹp để đi dạo cùng Sensei',
        'Trang trí phòng trà Tea Party bằng hoa tươi',
        'Gửi 50 tin nhắn rủ Sensei đi chơi công viên'
      ],
      shortActs: [
        'Ăn bánh roll cake chờ Sensei',
        'Waho~ Chọn váy đẹp đi chơi',
        'Trang trí phòng trà Tea Party',
        'Gửi 50 tin nhắn rủ Sensei'
      ]
    },
    {
      exe: 'aru.shc',
      club: 'PS68',
      pid: 108,
      acts: [
        'Kế hoạch làm trùm tội phạm bị Sensei bắt bài',
        'Hoảng hốt tìm tiền trả nợ tiền thuê văn phòng',
        'Tập tạo dáng quý cô xã hội đen trước gương',
        'Lỡ tay ký nhầm hợp đồng từ thiện miễn phí'
      ],
      shortActs: [
        'Kế hoạch tội phạm bị bắt bài',
        'Hoảng hốt tìm tiền trả nợ',
        'Tập tạo dáng quý cô xã hội đen',
        'Ký nhầm hợp đồng từ thiện'
      ]
    },
    {
      exe: 'fuuka.shc',
      club: 'Supply',
      pid: 109,
      acts: [
        'Nấu hộp cơm bento đặc biệt mang đến tặng Sensei',
        'Đang né tránh Câu Lạc Bộ Ẩm Thực Gourmet bắt cóc',
        'Đi chợ sớm chọn nguyên liệu tươi ngon nấu ăn',
        'Pha trà giải nhiệt cho Sensei sau giờ làm việc'
      ],
      shortActs: [
        'Nấu cơm bento tặng Sensei',
        'Né tránh CLB Ẩm Thực bắt cóc',
        'Đi chợ sớm chọn nguyên liệu',
        'Pha trà giải nhiệt cho Sensei'
      ]
    },
    {
      exe: 'koharu.shc',
      club: 'Justice',
      pid: 110,
      acts: [
        'Tử hình!! Ecchi là không được!! Đang tịch thu truyện',
        'Đỏ mặt khi Sensei bất ngờ khen dễ thương',
        'Giấu vội cuốn tạp chí bí mật dưới gầm bàn',
        'Tuần tra xung quanh văn phòng Schale bảo vệ Sensei'
      ],
      shortActs: [
        'Tử hình!! Ecchi là cấm!!',
        'Đỏ mặt khi được Sensei khen',
        'Giấu tạp chí dưới gầm bàn',
        'Tuần tra bảo vệ Sensei'
      ]
    },
    {
      exe: 'plana.shc',
      club: 'Shittim',
      pid: 111,
      acts: [
        'Theo dõi sinh trắc học và canh chừng phong bì tím 💜',
        'Đồng bộ hóa giao thức Perez-Uzzah tầng lượng tử',
        'Chuẩn bị hiệu ứng cầu vồng cho lượt roll kế tiếp',
        'Lặng lẽ quan sát Sensei làm việc qua màn hình hòm'
      ],
      shortActs: [
        'Canh chừng phong bì tím 💜',
        'Đồng bộ giao thức Perez-Uzzah',
        'Chuẩn bị hiệu ứng cầu vồng',
        'Quan sát Sensei làm việc'
      ]
    },
    {
      exe: 'arona.shc',
      club: 'Shittim',
      pid: 112,
      acts: [
        'Vừa uống sữa dâu vừa vẽ chân dung tặng Sensei 🍓',
        'Hứa với Sensei lần roll tới nhất định ra 3★ tím',
        'Ngủ nướng trong Shittim Chest chờ Sensei đánh thức',
        'Tập nhảy vũ đạo bài hát chủ đề Kivotos'
      ],
      shortActs: [
        'Uống sữa dâu vẽ tranh Sensei 🍓',
        'Hứa lần roll tới ra 3★ tím',
        'Ngủ nướng trong Shittim Chest',
        'Tập nhảy vũ đạo Kivotos'
      ]
    },
    {
      exe: 'rio.shc',
      club: 'Seminar',
      pid: 113,
      acts: [
        'Tối ưu thuật toán dự báo rủi ro trên Sanctum-VM',
        'Điều phối mạng lưới drone giám sát Avant-Garde',
        'Uống cà phê đen và chờ tin nhắn từ Sensei',
        'Kiểm tra hệ thống phòng thủ tự động thành Eridu'
      ],
      shortActs: [
        'Tối ưu dự báo trên Sanctum-VM',
        'Điều phối mạng Avant-Garde',
        'Uống cà phê đen chờ Sensei',
        'Kiểm tra phòng thủ thành Eridu'
      ]
    },
    {
      exe: 'toki.shc',
      club: 'C&C',
      pid: 114,
      acts: [
        'Pyon-pyon~ Đứng nghiêm chờ lệnh và đòi Sensei xoa đầu',
        'Bảo dưỡng khung giáp cơ khí Abi-Eshuh tại hầm C&C',
        'Pha hồng trà chuẩn hầu gái thượng hạng cho Sensei',
        'Giơ ngón tay chữ V ăn mừng hoàn thành nhiệm vụ'
      ],
      shortActs: [
        'Pyon-pyon~ Chờ Sensei xoa đầu',
        'Bảo dưỡng giáp Abi-Eshuh',
        'Pha hồng trà hầu gái cho Sensei',
        'Giơ chữ V mừng xong nhiệm vụ'
      ]
    },
    {
      exe: 'azusa.shc',
      club: 'MakeUp',
      pid: 115,
      acts: [
        'Ôm chặt gấu bông Momo Friends ôn bài thi phụ đạo',
        'Bố trí bẫy chiến thuật diễn tập quanh ký túc xá',
        'Cùng Hifumi đi săn hàng lưu niệm Peroro giới hạn',
        'Ghi chép lời giảng của Sensei đầy kín cả cuốn sổ'
      ],
      shortActs: [
        'Ôm gấu bông ôn bài phụ đạo',
        'Diễn tập chiến thuật ký túc xá',
        'Đi săn Peroro cùng Hifumi',
        'Ghi chép lời giảng của Sensei'
      ]
    },
    {
      exe: 'kisaki.shc',
      club: 'Shanhai',
      pid: 116,
      acts: [
        'Thưởng trà hoa sen và duyệt sổ sách Huyền Long Môn',
        'Tập thể dục dưỡng sinh buổi sớm trong sân đình',
        'Mời Sensei dùng điểm tâm truyền thống Shanhaijing',
        'Giữ trật tự các tuyến phố thương mại phương Đông'
      ],
      shortActs: [
        'Thưởng trà duyệt sổ Huyền Long',
        'Tập dưỡng sinh buổi sớm',
        'Mời Sensei điểm tâm Shanhaijing',
        'Giữ trật tự phố thương mại'
      ]
    },
    {
      exe: 'miyako.shc',
      club: 'SRT',
      pid: 117,
      acts: [
        'Cho đàn thỏ trắng ăn cà rốt tại trại công viên',
        'Kiểm kê hộp cơm tiện lợi Sensei vừa tiếp tế cho đội',
        'Bảo trì trực thăng chiến thuật của Trung đội RABBIT',
        'Trực bộ đàm tần số riêng nối thẳng về văn phòng Schale'
      ],
      shortActs: [
        'Cho đàn thỏ ăn ở công viên',
        'Kiểm kê cơm hộp Sensei tặng',
        'Bảo trì trực thăng đội RABBIT',
        'Trực bộ đàm nối về Schale'
      ]
    }
  ];

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 560;

  if (isMobile) {
    const lines = [`┌─ [TASKLIST ${dateStr}] ───────────┐`];
    studentPool.forEach((st, idx) => {
      const actIdx = Math.floor(prng(idx * 7) * st.shortActs.length);
      const act = st.shortActs[actIdx];
      lines.push(`  ${st.exe} [${st.club}]`);
      lines.push(`  >> ${act}`);
    });
    lines.push('└───────────────────────────────────┘');
    return lines.join('\n');
  }

  const rows = [
    `Process [Club]          PID  Hoạt động tại Kivotos (${dateStr} UTC+7)`,
    '─────────────────────── ──── ──────────────────────────────────────────────────'
  ];
  studentPool.forEach((st, idx) => {
    const actIdx = Math.floor(prng(idx * 7) * st.acts.length);
    const act = st.acts[actIdx];
    const nameCol = `${st.exe} [${st.club}]`.padEnd(23, ' ');
    const pidCol = String(st.pid).padEnd(4, ' ');
    rows.push(`${nameCol} ${pidCol} ${act}`);
  });
  return rows.join('\n');
}

function fakeCommand(command, tab) {
  const raw = (command || '').trim();
  const lower = raw.toLowerCase();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (!parts.length) return '';

  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const argStr = args.join(' ').trim();
  const lowerArgStr = argStr.toLowerCase();
  const cwd = tab?.cwd || '/schale/sensei';

  // DIRECTIVE: HELP
  if (['help', '?', '-h', '--help'].includes(lower)) {
    if (typeof window !== 'undefined' && window.innerWidth <= 560) {
      return renderSchaleCard({
        title: 'LỆNH SANCTUM-VM',
        shortTitle: 'LỆNH SANCTUM-VM',
        rows: [
          ['neofetch', 'Tổng quan hệ Sanctum-VM'],
          ['sanctum-vm.shc', 'Giám sát 4 lõi ảo VM'],
          ['students', 'Danh sách 194 học sinh'],
          ['storage', 'Cục lưu trữ 1,024 PB'],
          ['tasklist', 'Tiến trình .shc hôm nay'],
          ['todo', 'Duyệt lịch trình Sensei'],
          ['vault', 'Kho đá Pyroxene & gacha'],
          ['ls, cd, cat', 'Đọc hồ sơ & tài liệu'],
          ['tree', 'Cây thư mục hệ thống'],
          ['shittim-auth.shc', 'Xác thực sinh trắc'],
          ['profile.shc', 'Vào Văn phòng Sensei'],
          ['clear / exit', 'Xóa màn / Đóng tab'],
        ],
      });
    }
    return [
      '┌── [SHITTIM CHEST DIRECTIVES // SANCTUM-VM] ──┐',
      '  [SANCTUM-VM & KIVOTOS TELEMETRY]',
      '  neofetch         Tổng quan hệ máy ảo Sanctum-VM',
      '  sanctum-vm.shc   Trạng thái 4 lõi ảo Ark-Hypervisor',
      '  students         Hồ sơ 194 học sinh (15 hồ sơ chi tiết)',
      '  storage / df     Cục lưu trữ Sanctum Ark [1,024 PB]',
      '  tasklist         Tiến trình học sinh (.shc) hôm nay',
      '',
      '  [SCHALE OFFICE & PYROXENE VAULT]',
      '  todo [check #]   Duyệt lịch trình công tác Sensei',
      '  pyroxene / vault Kho báu Pyroxene, lịch banner & thẻ',
      '  recruit / gacha  Quay phong bì tím 3★ 💜',
      '  arona / plana    Trò chuyện cùng hai trợ lý',
      '  wallpaper / warp Đổi hình nền / Nhảy không gian ⚡',
      '',
      '  [FILESYSTEM & SHITTIM CORE BINARIES (.shc)]',
      '  ls, cd, cat      Duyệt student_records, documents...',
      '  tree, pwd        Cây thư mục toàn hệ thống Schale',
      '  shittim-auth.shc Xác thực sinh trắc Sensei',
      '  profile.shc      Mở giao diện Văn phòng Sensei',
      '  clear / exit     Xóa màn hình / Đóng phiên VM',
      '└──────────────────────────────────────────────┘'
    ].join('\n');
  }

  // DIRECTIVE: NEOFETCH / FASTFETCH (SANCTUM-VM LORE TELEMETRY)
  if (['neofetch', 'fastfetch', 'fetch', 'kivotos', 'sysinfo'].includes(cmd)) {
    return getKivotosNeofetch();
  }

  // DIRECTIVE: STUDENTS REGISTRY
  if (['students', 'hocsinh', 'roster'].includes(cmd)) {
    return getKivotosStudentsRegistry();
  }

  // DIRECTIVE: SANCTUM STORAGE CLUSTERS
  if (['storage', 'luutru', 'sanctum', 'df', 'free'].includes(cmd)) {
    return getKivotosStorageInfo();
  }

  // DIRECTIVE: SANCTUM-VM HYPERVISOR MONITOR
  if (['./sanctum-vm.shc', 'sanctum-vm.shc', './sanctum-vm.exe', 'sanctum-vm.exe', './sanctum-vm', 'sanctum-vm', 'vmstat', 'vm', 'hyprctl', 'kitty'].includes(cmd)) {
    if (typeof window !== 'undefined' && window.innerWidth <= 560) {
      return renderSchaleCard({
        title: 'SANCTUM-VM 4.8 MONITOR',
        shortTitle: 'SANCTUM-VM 4.8',
        rows: [
          ['Hypervisor', 'Ark Quantum Isolation'],
          ['vCPU Core', 'Arona 50% | Plana 50%'],
          ['UI Shell', 'Halo-Compositor / TTY'],
          ['vm-01', 'arona.shc [ONLINE]'],
          ['vm-02', 'plana.shc [ONLINE]'],
          ['vm-03', 'kotori.shc [ONLINE]'],
          ['vm-04', 'shittim-auth.shc [OK]'],
        ],
      });
    }
    return [
      '┌── [SANCTUM-VM 4.8 // ARK-HYPERVISOR MONITOR] ───────────┐',
      '  Hypervisor : Ark-Hypervisor Quantum Isolation (Active)',
      '  vCPU Core  : Dual-Halo Neural Sync [Arona 50% | Plana 50%]',
      '  UI Engine  : Halo-Compositor // Plana-TTY 2.4 Shell',
      '  • vm-01    : arona.shc        [ONLINE]  Điều phối Tháp Sanctum',
      '  • vm-02    : plana.shc        [ONLINE]  Giải mã khóa Perez-Uzzah',
      '  • vm-03    : kotori.shc       [ONLINE]  Cụm web kotori.click',
      '  • vm-04    : shittim-auth.shc [ACTIVE]  Bảo vệ sinh trắc Sensei',
      '└─────────────────────────────────────────────────────────┘',
    ].join('\n');
  }

  // DIRECTIVE: SHITTIM AUTH DAEMON
  if (['./shittim-auth.shc', 'shittim-auth.shc', './shittim-auth.exe', 'shittim-auth.exe', './shittim-auth', 'shittim-auth', './shittim-init', 'shittim-init'].includes(cmd)) {
    pulseHudElement('.hud-enc-badge');
    pulseHudElement('.hud-sync');
    return [
      '[ PASS ] BIOMETRIC: SENSEI CONFIRMED (Level 10 Advisor)',
      '[ PASS ] DECRYPT CORE: [PEREZ-UZZAH] ACTIVE',
      '[ SYNC ] SANCTUM-VM: ARONA & PLANA LINKED (100% RESONANCE)',
    ].join('\n');
  }

  // DIRECTIVE: EXECUTE PROFILE.SHC
  if (['./profile.shc', 'profile.shc', 'run profile.shc', 'start profile.shc', './profile.exe', 'profile.exe', 'run profile.exe', './profile', 'profile', 'start profile.exe', 'start profile'].includes(lower)) {
    setTimeout(() => {
      enterConsole();
    }, 400);
    return '>> [EXEC] Launching Sensei Central Office Dashboard...\n>> [SCHALE MAINFRAME] Biometric authentication confirmed.\n>> Welcome back, Sensei!';
  }

  // DIRECTIVE: PWD
  if (cmd === 'pwd') {
    return cwd;
  }

  // DIRECTIVE: WHOAMI & ID
  if (cmd === 'whoami') {
    return 'sensei (Biometric Clearance: Level 10 - Schale Advisor)';
  }
  if (cmd === 'id') {
    return 'uid=1000(sensei) gid=1000(schale) groups=1000(schale),27(sudo),1001(gsc_general_council)';
  }

  // DIRECTIVE: UNAME & HOSTNAME
  if (cmd === 'uname') {
    if (args.includes('-a') || args.includes('-r')) {
      return 'Sanctum-VM shittim-chest 2.4.0-kivotos #1 SMP Ark-Hypervisor Dual-Halo vCPU ShittimOS';
    }
    return 'Sanctum-VM';
  }
  if (cmd === 'hostname') {
    return 'sanctum-vm';
  }

  // DIRECTIVE: UPTIME
  if (cmd === 'uptime') {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
    return ` ${timeStr} up 4 days, 17:45, 2 active operators (Arona, Plana), load average: 0.08, 0.04, 0.01`;
  }

  // DIRECTIVE: ECHO
  if (cmd === 'echo') {
    return argStr;
  }

  // DIRECTIVE: TOUCH, MKDIR, RM
  if (['touch', 'mkdir'].includes(cmd)) {
    return `[OK] Created virtual node in memory buffer for "${argStr || 'entry'}".`;
  }
  if (cmd === 'rm') {
    return `rm: cannot remove '${argStr}': Protected by Sanctum Tower Security Protocol.`;
  }

  // DIRECTIVE: LS / DIR
  if (['ls', 'dir'].includes(cmd)) {
    const isLong = args.some((a) => /^-[a-z]*l[a-z]*/i.test(a));
    const isAll = args.some((a) => /^-[a-z]*a[a-z]*/i.test(a));
    const pathArg = args.find((a) => !a.startsWith('-'))?.toLowerCase().replace(/\/+$/, '') || '';

    let targetDir = cwd;
    if (pathArg) {
      if (pathArg === '..' || pathArg === '../') {
        targetDir = vfs[cwd]?.parent || '/schale/sensei';
      } else if (pathArg === '~' || pathArg === '/' || pathArg === '/schale/sensei') {
        targetDir = '/schale/sensei';
      } else if (pathArg.includes('studen') || pathArg.startsWith('stu')) {
        targetDir = '/schale/sensei/student_records';
      } else if (pathArg.includes('doc') || pathArg.startsWith('doc')) {
        targetDir = '/schale/sensei/documents';
      } else if (pathArg.includes('pyro') || pathArg.startsWith('pyr')) {
        targetDir = '/schale/sensei/pyroxene_vault';
      } else {
        const testPath = cwd === '/schale/sensei' ? `/schale/sensei/${pathArg}` : pathArg;
        if (vfs[testPath]) targetDir = testPath;
        else return `ls: cannot access '${pathArg}': No such file or directory`;
      }
    }

    const node = vfs[targetDir];
    if (!node) return `ls: cannot access '${pathArg || cwd}': No such file or directory`;

    if (isLong || isAll) {
      const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
      const count = Object.keys(node.items).length + (isAll && targetDir === '/schale/sensei' ? 1 : 0);
      if (isCompact) {
        const lines = [`total ${count * 4}`];
        for (const [name, item] of Object.entries(node.items)) {
          if (item.type === 'dir' || item.type === 'dir_ref') {
            lines.push(`drwxr-xr-x 4.0K ${name}/`);
          } else if (item.type === 'exec') {
            lines.push(`-rwxr-xr-x 8.0K ${name}`);
          } else {
            lines.push(`-rw-r--r-- 1.0K ${name}`);
          }
        }
        if (isAll && targetDir === '/schale/sensei') {
          lines.push('-rwx------ 4.0K plana.shc');
        }
        return lines.join('\n');
      }
      const lines = [
        `total ${count * 4}`,
        `drwxr-xr-x 4 sensei schale 4096 Nov 22 08:00 .`,
        `drwxr-xr-x 3 root   root   4096 Nov 22 08:00 ..`,
      ];
      for (const [name, item] of Object.entries(node.items)) {
        if (item.type === 'dir' || item.type === 'dir_ref') {
          lines.push(`drwxr-xr-x 2 sensei schale 4096 Nov 24 08:00 ${name}/`);
        } else if (item.type === 'exec') {
          lines.push(`-rwxr-xr-x 1 sensei schale 8192 Nov 24 08:00 ${name}`);
        } else {
          lines.push(`-rw-r--r-- 1 sensei schale 1024 Nov 24 08:00 ${name}`);
        }
      }
      if (isAll && targetDir === '/schale/sensei') {
        lines.push('-rwx------ 1 plana  schale 4096 Nov 25 00:00 plana.shc');
      }
      return lines.join('\n');
    }

    const dirLines = [`Directory of ${targetDir}\n`];
    for (const [name, item] of Object.entries(node.items)) {
      if (item.type === 'dir' || item.type === 'dir_ref') {
        dirLines.push(`[DIR]  ${name}/`);
      } else if (item.type === 'exec') {
        dirLines.push(`[EXEC] ${name}`);
      } else {
        dirLines.push(`[FILE] ${name}`);
      }
    }
    return dirLines.join('\n');
  }

  // DIRECTIVE: CD
  if (cmd === 'cd') {
    if (!args.length || ['~', '/', '/schale/sensei'].includes(lowerArgStr)) {
      tab.cwd = '/schale/sensei';
      return '';
    }
    if (lowerArgStr === '..' || lowerArgStr === '../') {
      if (cwd === '/schale/sensei') {
        return '[NOTICE] Root filesystem /schale is restricted to Schale Advisor workspace (~).';
      }
      tab.cwd = vfs[cwd]?.parent || '/schale/sensei';
      return '';
    }

    const cleanArg = lowerArgStr.replace(/\/+$/, '');
    if (cleanArg.includes('studen') || cleanArg.includes('student') || cleanArg.startsWith('stu') || cleanArg === 'hocsinh') {
      tab.cwd = '/schale/sensei/student_records';
      return '';
    }
    if (cleanArg.includes('doc') || cleanArg.startsWith('doc') || cleanArg === 'tailieu') {
      tab.cwd = '/schale/sensei/documents';
      return '';
    }
    if (cleanArg.includes('pyro') || cleanArg.startsWith('pyr') || cleanArg === 'kho' || cleanArg === 'vault') {
      tab.cwd = '/schale/sensei/pyroxene_vault';
      return '';
    }

    const currNode = vfs[cwd];
    if (currNode && currNode.items[cleanArg]) {
      const targetItem = currNode.items[cleanArg];
      if (targetItem.type === 'file' || targetItem.type === 'exec') {
        return `bash: cd: ${args[0]}: Not a directory`;
      }
    }

    return `bash: cd: ${args[0]}: No such file or directory`;
  }

  // DIRECTIVE: CAT / VIEW / OPEN / TYPE / MORE / LESS
  if (['cat', 'view', 'open', 'type', 'more', 'less'].includes(cmd)) {
    if (!args.length) return `${cmd}: missing operand`;
    const target = args[0].toLowerCase().replace(/^\.\//, '');

    function findFile(node, search) {
      if (!node || !node.items) return null;
      if (node.items[search]) return node.items[search];
      const foundKey = Object.keys(node.items).find(
        (k) => k.toLowerCase() === search || k.toLowerCase().replace(/\.(txt|key|md)$/, '') === search
      );
      return foundKey ? node.items[foundKey] : null;
    }

    if (target.includes('/') || target.includes('\\')) {
      const slashParts = target.split(/[\/\\]+/);
      const dirPart = slashParts[0];
      const filePart = slashParts.slice(1).join('/');

      let targetDir = cwd;
      if (dirPart === '..' || dirPart === '../') {
        targetDir = vfs[cwd]?.parent || '/schale/sensei';
      } else if (dirPart.includes('studen') || dirPart.startsWith('stu')) {
        targetDir = '/schale/sensei/student_records';
      } else if (dirPart.includes('doc') || dirPart.startsWith('doc')) {
        targetDir = '/schale/sensei/documents';
      } else if (dirPart.includes('pyro') || dirPart.startsWith('pyr')) {
        targetDir = '/schale/sensei/pyroxene_vault';
      }
      const file = findFile(vfs[targetDir], filePart);
      if (file) {
        if (file.type === 'dir' || file.type === 'dir_ref') return `cat: ${args[0]}: Is a directory`;
        if (file.type === 'exec') return `cat: ${args[0]}: Cannot display Shittim Chest binary (.shc). Run ./${filePart} instead.`;
        return file.content;
      }
    }

    const file = findFile(vfs[cwd], target);
    if (file) {
      if (file.type === 'dir' || file.type === 'dir_ref') return `cat: ${args[0]}: Is a directory`;
      if (file.type === 'exec') return `cat: ${args[0]}: Cannot display Shittim Chest binary (.shc). Run ./${args[0]} instead.`;
      return file.content;
    }

    if (cwd === '/schale/sensei') {
      for (const subPath of ['/schale/sensei/student_records', '/schale/sensei/documents', '/schale/sensei/pyroxene_vault']) {
        const subFile = findFile(vfs[subPath], target);
        if (subFile) return subFile.content;
      }
    }

    return `cat: ${args[0]}: No such file or directory`;
  }

  // BLUE ARCHIVE & KIVOTOS COMMANDS
  if (lower === 'recruit' || lower === 'gacha') {
    return "[PLANA'S BLESSING] ✨ Phong bì tím lấp lánh đã xuất hiện! 💜 Chúc mừng Sensei đón học sinh 3★ Rate-up về Schale!";
  }
  if (['pyroxene', 'gems', 'gem', 'pyro', 'vault'].includes(lower)) {
    return vfs['/schale/sensei/pyroxene_vault']?.items['balance.txt']?.content || '[SCHALE VAULT] 💎 Pyroxenes: 24,000';
  }
  if (cmd === 'budget') {
    return vfs['/schale/sensei/documents']?.items['seminar_budget_q4.txt']?.content || '';
  }
  if (cmd === 'incidents') {
    return vfs['/schale/sensei/documents']?.items['kivotos_incident_log.txt']?.content || '';
  }
  if (lower === 'arona') {
    return '[ARONA] 🍓 "Sensei! Welcome back! Don\'t forget to drink your strawberry milk! Everything in Kivotos is peaceful today~"';
  }
  if (lower === 'plana') {
    return '[PLANA] 💜 "Sensei... Plana is monitoring all biometric telemetry. The Sanctum Tower is secure. You are safe here."';
  }
  if (['time', 'date', 'clock'].includes(lower)) {
    const now = new Date();
    const vnTime = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false });
    const vnDate = now.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
    return `[KIVOTOS REALTIME] ⏱ ${vnDate} ${vnTime} (UTC+7 / Ho Chi Minh)`;
  }
  if (['exit', 'quit', 'close', 'logout'].includes(lower)) {
    if (cmdTabsState.length > 1 && !tab?.boot) {
      setTimeout(() => {
        closeCmdTab(tab.id);
      }, 250);
      return '>> [SUBSYSTEM] Closing current console session... Returning to main.';
    }
    setTimeout(() => {
      enterConsole();
    }, 350);
    return '>> [ACCESS GRANTED] Authenticating Sensei credentials... Entering office!';
  }
  if (['warp', 'hyperwarp', 'jump'].includes(lower)) {
    setTimeout(() => {
      enterConsole('warp');
    }, 250);
    return '>> [WARP DRIVE] Perez-Uzzah quantum coordinates locked. Engaging Sanctum warp jump...';
  }
  if (['wallpaper', 'bg', 'nextbg', 'wall'].includes(lower)) {
    triggerWallpaperRotation(true);
    return '>> [WALLPAPER] Initiating holographic wipe transition... [OK]';
  }
  if (lower === 'status') {
    return '[SYSTEM] Resonance: 100% | Operator: Plana & Arona Online | Sanctum: Secure | Perez-Uzzah: Synced.';
  }
  if (lower === 'ping') {
    return 'Pinging mainframe.schale.kivotos [127.0.0.1]... Reply: time=4ms TTL=128 (Ultra-low latency)';
  }
  if (lower.startsWith('sudo') || lower === 'root' || lower === 'admin') {
    return '[ACCESS CONFIRMED] "Sensei holds permanent Superuser Biometric Clearance in Kivotos."';
  }
  // WINDOWS & DESKTOP DIRECTIVES
  if (cmd === 'echo') {
    return args.join(' ');
  }
  if (['tree'].includes(cmd)) {
    const isCompact = typeof window !== 'undefined' && window.innerWidth <= 560;
    const rootItems = Object.entries(vfs['/schale/sensei']?.items || {});
    const treeLines = [
      isCompact ? 'Cây thư mục SANCTUM-VM (~)' : 'Cây thư mục hệ thống SANCTUM-VM (/schale/sensei)',
      '/schale/sensei',
    ];
    rootItems.forEach(([name, item], idx) => {
      const isLastRoot = idx === rootItems.length - 1;
      const rootPrefix = isLastRoot ? '└── ' : '├── ';
      if (item.type === 'dir_ref' && vfs[item.target]) {
        treeLines.push(`${rootPrefix}${name}`);
        const children = Object.keys(vfs[item.target].items || {});
        const childPipe = isLastRoot ? '    ' : '│   ';
        children.forEach((childName, cIdx) => {
          const isLastChild = cIdx === children.length - 1;
          treeLines.push(`${childPipe}${isLastChild ? '└── ' : '├── '}${childName}`);
        });
      } else {
        treeLines.push(`${rootPrefix}${name}`);
      }
    });
    return treeLines.join('\n');
  }
  if (['ipconfig', 'ifconfig'].includes(cmd)) {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 520;
    if (isMobile) {
      return [
        '┌── [KIVOTOS NETWORK CONFIG] ────────┐',
        '  Host    : SCHALE-MAINFRAME',
        '  Adapter : Perez-Uzzah Ethernet',
        '  IPv4    : 10.24.77.10 (Sanctum Net)',
        '  Mask    : 255.255.0.0',
        '  Gateway : 10.24.0.1 (Sanctum Tower)',
        '  DNS 1   : 7.7.7.7 (Arona DNS)',
        '  DNS 2   : 1.0.24.1 (Plana DNS)',
        '  Domain  : schale.kivotos',
        '  Status  : Shittim Synced (100%)',
        '└────────────────────────────────────┘'
      ].join('\n');
    }
    return [
      'Windows IP Configuration (General Student Council - Kivotos)',
      '',
      'Ethernet adapter Schale-Mainframe:',
      '   Connection-specific DNS Suffix  . : schale.kivotos',
      '   Description . . . . . . . . . . . : Shittim Chest Virtual Ethernet Adapter (Perez-Uzzah Layer)',
      '   Physical Address. . . . . . . . . : BA-77-SC-HA-LE-01',
      '   DHCP Enabled. . . . . . . . . . . : Yes (Arona OS Daemon)',
      '   IPv4 Address. . . . . . . . . . . : 10.24.77.10 (Sanctum Intranet)',
      '   Subnet Mask . . . . . . . . . . . : 255.255.0.0',
      '   Default Gateway . . . . . . . . . : 10.24.0.1 (Sanctum-Tower.gsc.kivotos)',
      '   DNS Servers . . . . . . . . . . . : 7.7.7.7 (Arona Primary DNS)',
      '                                       1.0.24.1 (Plana Auxiliary DNS)',
      '   Primary WINS Server . . . . . . . : 10.24.0.7 (GSC Central Mainframe)',
      '   NetBIOS over Tcpip. . . . . . . . : Enabled (A.R.O.N.A Protocol Active)'
    ].join('\n');
  }
  if (['ver', 'winver'].includes(cmd)) {
    return 'Shittim Chest OS [Kernel v2.4.0-kivotos] // Sanctum-VM 4.8 (Ark-Hypervisor) + Plana-TTY 2.4';
  }
  if (['tasklist', 'ps', 'tasks'].includes(cmd)) {
    return getDailyStudentTasklist();
  }
  if (['calc', 'calculator'].includes(cmd)) {
    return '[SEMINAR CALC] 🧮 Calling Seminar Treasurer Hayase Yuuka (100kg Calculator) to balance equations!';
  }
  if (cmd === 'code') {
    return '[VS CODE KIVOTOS] Initializing Veritas IDE workspace for Sensei... Ready!';
  }
  if (['matrix', 'hack', 'veritas'].includes(cmd)) {
    return '[VERITAS HACKER COLLECTIVE] ⚡ Kotori & Chihiro bypass firewall: Sanctum Tower root access GRANTED.';
  }
  // DIRECTIVE: PROTOCOL
  if (['protocol', 'schale_protocol', 'schale_protocol.txt'].includes(lower)) {
    return vfs['/schale/sensei/documents']?.items['schale_protocol.txt']?.content || '';
  }

  // DIRECTIVE: TODO / SCHEDULE / CHECK / COMPLETE
  if (['todo', 'schedule', 'check', 'done', 'approve'].includes(cmd)) {
    let targetArg = '';
    if (['check', 'done', 'approve'].includes(cmd)) {
      targetArg = (argStr || '').toLowerCase().trim();
    } else if (args.length) {
      if (['check', 'done', 'finish', 'approve', 'sign'].includes(args[0].toLowerCase())) {
        targetArg = args.slice(1).join(' ').toLowerCase().trim();
      } else {
        targetArg = args.join(' ').toLowerCase().trim();
      }
    }

    if (!targetArg) {
      const scheduleBox = updateTodoTxtContent();
      if (typeof window !== 'undefined' && window.innerWidth <= 560) {
        return `${scheduleBox}\n>> Gõ "check <3-5>" hoặc "todo reset"`;
      }
      return `${scheduleBox}\n>> [HƯỚNG DẪN TƯƠNG TÁC]:\n   - Gõ "todo check <3-5>" hoặc "check 3" để hoàn thành nhiệm vụ!\n   - Gõ "todo reset" nếu muốn đặt lại ban đầu.`;
    }

    if (targetArg === 'reset') {
      schaleTodoState[2].done = false;
      schaleTodoState[3].done = false;
      schaleTodoState[4].done = false;
      updateTodoTxtContent();
      return '[SCHALE OS] Schedule reset! Nhiệm vụ 3, 4, 5 đã chuyển về trạng thái đang chờ [ ].';
    }

    const matchedTask = schaleTodoState.find((t) => {
      if (String(t.id) === targetArg || `task ${t.id}` === targetArg || `#${t.id}` === targetArg) return true;
      if (t.aliases && t.aliases.some((a) => targetArg.includes(a))) return true;
      return false;
    });

    if (!matchedTask) {
      return `[SCHALE OS] Không tìm thấy nhiệm vụ "${targetArg}". Gõ "todo" để xem danh sách (VD: "todo check 3").`;
    }

    if (matchedTask.done) {
      return `[SCHALE OS] Nhiệm vụ #${matchedTask.id} (${matchedTask.title}) đã hoàn thành trước đó rồi! ✔`;
    }

    matchedTask.done = true;
    updateTodoTxtContent();

    const allDone = schaleTodoState.every((t) => t.done);
    let reply = `${matchedTask.response}\n>> [ĐÃ HOÀN THÀNH NHIỆM VỤ #${matchedTask.id}] "[v] ${matchedTask.title}"`;
    if (allDone) {
      reply += '\n\n✨ [XUẤT SẮC! TOÀN BỘ LỊCH TRÌNH SCHALE ĐÃ HOÀN TẤT!]\nKivotos hôm nay thật yên bình! Plana & Arona gửi tặng Sensei 1,200 Pyroxene 💎 & một Phong Bì Tím 3★! 💜';
    }
    return reply;
  }
  // DIRECTIVE: EXECUTE STUDENT .SHC DAEMON (also accepts legacy .exe alias)
  const bareBin = cmd.replace(/^\.\//, '').replace(/\.exe$/i, '.shc');
  if (/^[a-z0-9_-]+\.shc$/.test(bareBin) && SHC_COLOR_MAP[bareBin]) {
    const stuKey = bareBin.replace(/\.shc$/, '');
    const dossier = vfs['/schale/sensei/student_records']?.items[`${stuKey}.txt`];
    if (dossier) {
      return `[ PASS ] SHITTIM CORE EXEC: Đang kết nối tiến trình ${bareBin}...\n${dossier.content}`;
    }
    return `[ PASS ] SHITTIM CORE EXEC: Tiến trình ${bareBin} đang hoạt động ổn định trên lõi Halo-vCPU (100% Sync).`;
  }

  if (lower.startsWith('run ') || lower.startsWith('npm ') || lower.startsWith('python ') || lower.startsWith('git ')) {
    return `Executing "${command}"...\n[OK] Shittim Chest process daemon completed with code 0.`;
  }
  return `"${command}" is not recognized. Type "help" to see available directives. ✦`;
}

const cmdCtrlMin = document.querySelector('.cmd-ctrl-min');
const cmdCtrlMax = document.querySelector('.cmd-ctrl-max');
const cmdCtrlClose = document.querySelector('.cmd-ctrl-close');
const cmdWindowEl = document.querySelector('.cmd-window');
const cmdTitlebarEl = document.querySelector('.cmd-titlebar');
const cmdBodyEl = document.querySelector('.cmd-body');

function toggleMaximizeWindow() {
  if (!cmdWindowEl || !cmdCtrlMax) return;
  terminalAnimations.get(cmdWindowEl)?.cancel();
  cmdWindowEl.style.transformOrigin = '';
  cmdWindowEl.style.willChange = '';

  const firstRect = cmdWindowEl.getBoundingClientRect();
  const isMax = cmdWindowEl.classList.toggle('maximized');
  cmdCtrlMax.textContent = isMax ? '❐' : '□';
  cmdCtrlMax.title = isMax ? 'Khôi phục kích thước' : 'Phóng to';

  if (!terminalMotionPreference.matches && cmdWindowEl.animate) {
    const lastRect = cmdWindowEl.getBoundingClientRect();
    const dx = firstRect.left - lastRect.left;
    const dy = firstRect.top - lastRect.top;
    const sx = firstRect.width / (lastRect.width || 1);
    const sy = firstRect.height / (lastRect.height || 1);
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01) {
      cmdWindowEl.style.transformOrigin = 'top left';
      cmdWindowEl.style.willChange = 'transform';
      const anim = animateTerminalElement(
        cmdWindowEl,
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale3d(${sx}, ${sy}, 1)` },
          { transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
        ],
        380,
        'cubic-bezier(0.22, 1, 0.36, 1)'
      );
      const finishExpand = () => {
        if (terminalAnimations.get(cmdWindowEl) === anim) {
          cmdWindowEl.style.transformOrigin = '';
          cmdWindowEl.style.willChange = '';
        }
        syncKittyCanvasSize();
        wakeKittyCursor(true);
      };
      if (anim?.finished) {
        anim.finished.then(finishExpand, finishExpand);
        return;
      }
    }
  }
  syncKittyCanvasSize();
  wakeKittyCursor(true);
}

if (cmdCtrlMin) {
  cmdCtrlMin.addEventListener('click', () => enterConsole('minimize'));
}
if (cmdCtrlMax) {
  cmdCtrlMax.addEventListener('click', toggleMaximizeWindow);
}
if (cmdCtrlClose) {
  cmdCtrlClose.addEventListener('click', () => enterConsole('close'));
}
if (cmdTitlebarEl) {
  cmdTitlebarEl.addEventListener('dblclick', (e) => {
    if (!e.target.closest('button')) {
      toggleMaximizeWindow();
    }
  });
}
if (cmdBodyEl) {
  cmdBodyEl.addEventListener('click', (e) => {
    if (!e.target.closest('button, a, input')) {
      const tab = activeCmdTab();
      if (tab.interactive && cmdInput) {
        cmdInput.focus();
      }
    }
  });
}

const cmdHistory = [];
let cmdHistoryIndex = -1;

cmdInput.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'l') {
    event.preventDefault();
    const tab = activeCmdTab();
    tab.log = '';
    tab.input = '';
    if (tab.planaChatMode) {
      wipePlanaTabContext(tab, true);
    }
    renderCmdBody();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
    event.preventDefault();
    const tab = activeCmdTab();
    if (tab?.planaPending && tab.planaAbort) {
      try { tab.planaAbort.abort(); } catch (_) {}
      return;
    }
    tab.log += `${tab.log.endsWith('\n') ? '' : '\n'}${getPromptText(tab)} ${cmdInput.value}^C\n`;
    tab.input = '';
    cmdInput.value = '';
    renderCmdBody();
    return;
  }
  if (event.key === 'Escape') {
    const tab = activeCmdTab();
    if (tab?.planaPending && tab.planaAbort) {
      event.preventDefault();
      try { tab.planaAbort.abort(); } catch (_) {}
      return;
    }
    if (tab?.planaChatMode && tab.typing && typeof tab.skipTyping === 'function') {
      event.preventDefault();
      tab.skipTyping();
      return;
    }
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const val = cmdInput.value;
    const tab = activeCmdTab();
    const cwd = tab?.cwd || '/schale/sensei';
    const currNode = vfs[cwd];
    if (!currNode) return;

    const parts = val.split(/\s+/);
    if (parts.length === 1) {
      const typed = parts[0].toLowerCase();
      const candidates = [
        'neofetch', 'fastfetch', 'sanctum-vm.shc', 'shittim-auth.shc', 'profile.shc',
        './sanctum-vm.shc', './shittim-auth.shc', './profile.shc', 'vmstat',
        'students', 'hocsinh', 'storage', 'luutru', 'df', 'vault', 'pyroxene',
        'ls', 'dir', 'cd', 'cat', 'type', 'tree', 'pwd', 'status', 'recruit', 'gacha',
        'todo', 'check', 'protocol', 'budget', 'incidents', 'arona', 'plana',
        'ipconfig', 'ver', 'tasklist', 'echo', 'calc', 'whoami', 'uname', 'uptime',
        'clear', 'help', 'wallpaper', 'bg', 'warp', 'exit'
      ];
      const match = candidates.find((c) => c.startsWith(typed));
      if (match) {
        cmdInput.value = match + ' ';
      }
    } else {
      const prefix = parts.slice(0, -1).join(' ') + ' ';
      const typed = parts[parts.length - 1].toLowerCase();
      const itemKeys = Object.keys(currNode.items || {});
      const match = itemKeys.find((k) => k.toLowerCase().startsWith(typed));
      if (match) {
        const item = currNode.items[match];
        const suffix = item.type === 'dir' || item.type === 'dir_ref' ? '/' : '';
        cmdInput.value = prefix + match + suffix + (suffix ? '' : ' ');
      }
    }
    tab.input = cmdInput.value;
    return;
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (!cmdHistory.length) return;
    if (cmdHistoryIndex === -1) {
      cmdHistoryIndex = cmdHistory.length - 1;
    } else if (cmdHistoryIndex > 0) {
      cmdHistoryIndex -= 1;
    }
    cmdInput.value = cmdHistory[cmdHistoryIndex] || '';
    activeCmdTab().input = cmdInput.value;
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (cmdHistoryIndex === -1) return;
    if (cmdHistoryIndex < cmdHistory.length - 1) {
      cmdHistoryIndex += 1;
      cmdInput.value = cmdHistory[cmdHistoryIndex] || '';
    } else {
      cmdHistoryIndex = -1;
      cmdInput.value = '';
    }
    activeCmdTab().input = cmdInput.value;
  }
});

cmdTabs.addEventListener('click', (event) => {
  const tabButton = event.target.closest('.cmd-tab');
  if (!tabButton) return;
  const tabId = tabButton.dataset.tabId;
  if (event.target.closest('[data-close-tab]')) closeCmdTab(tabId);
  else switchCmdTab(tabId);
});
cmdNewTab.addEventListener('click', openCmdTab);
cmdInput.addEventListener('input', () => {
  activeCmdTab().input = cmdInput.value;
  kittyState.lastMoveTime = performance.now();
  wakeKittyCursor();
});
['keyup', 'click', 'focus', 'blur', 'scroll', 'select'].forEach((evtName) => {
  cmdInput.addEventListener(evtName, () => {
    kittyState.lastMoveTime = performance.now();
    wakeKittyCursor();
  }, { passive: true });
});

function trimTabScrollback(tab, maxLines = 260) {
  if (!tab || tab.boot || !tab.log) return;
  const nlCount = (tab.log.match(/\n/g) || []).length;
  if (nlCount <= maxLines) return;
  const lines = tab.log.split('\n');
  tab.log = lines.slice(lines.length - maxLines).join('\n');
}

function streamCommandOutputForTab(tab, outputText) {
  trimTabScrollback(tab, 260);
  const outLines = outputText.split('\n');
  if (terminalMotionPreference.matches || outLines.length <= 2) {
    tab.typing = false;
    tab.rowGlideMode = false;
    tab.log += `${outputText}\n`;
    renderCmdBody(true);
    return;
  }

  if (tab.typeTimer) clearTimeout(tab.typeTimer);
  const baseLog = tab.log;
  let lineIdx = 0;
  let streamedText = '';
  let subPhase = 'line';
  tab.typing = true;
  tab.rowGlideMode = true;
  const glideDelay = outLines.length > 16 ? 52 : 72;
  const holdDelay = outLines.length > 16 ? 68 : 96;

  const finishBurst = () => {
    if (tab.typeTimer) {
      clearTimeout(tab.typeTimer);
      tab.typeTimer = null;
    }
    tab.log = `${baseLog}${outputText}\n`;
    tab.typing = false;
    tab.rowGlideMode = false;
    tab.interactive = true;
    if (tab.id === activeTabId) {
      renderCmdBody(true);
      cmdInput.focus();
      wakeKittyCursor();
    }
  };

  tab.skipTyping = finishBurst;

  const stepBurst = () => {
    if (!cmdTabsState.includes(tab) || !tab.typing) return;
    if (subPhase === 'newline') {
      streamedText += '\n';
      tab.log = baseLog + streamedText;
      if (tab.id === activeTabId) {
        renderCmdBody(true);
      }
      subPhase = 'line';
      tab.typeTimer = setTimeout(stepBurst, glideDelay);
      return;
    }

    streamedText += outLines[lineIdx];
    lineIdx += 1;
    tab.log = baseLog + streamedText;
    if (tab.id === activeTabId) {
      renderCmdBody(true);
    }
    if (lineIdx >= outLines.length) {
      finishBurst();
    } else {
      subPhase = 'newline';
      tab.typeTimer = setTimeout(stepBurst, holdDelay);
    }
  };

  stepBurst();
}

/* ==========================================================================
   P.L.A.N.A INTERACTIVE CHANNEL
   ========================================================================== */
function generateLocalPlanaReply(userText) {
  const q = userText.toLowerCase();
  if (q.includes('gacha') || q.includes('roll') || q.includes('quay') || q.includes('tím') || q.includes('pyroxene')) {
    return '...Plana đã lén hiệu chỉnh xác suất trong Shittim Chest cho Sensei rồi. Lần tuyển dụng tới... em sẽ cố gắng giữ chặt phong bì ánh tím 3★ cho ngài. 💜';
  }
  if (q.includes('arona') || q.includes('sữa dâu')) {
    return '...Arona-senpai vừa uống hết hộp sữa dâu thứ ba và đang ngủ gật cạnh bảng điều khiển rồi ạ. Nhưng Sensei yên tâm, Plana đã tiếp quản toàn bộ tường lửa Sanctum-VM.';
  }
  if (q.includes('mệt') || q.includes('buồn') || q.includes('áp lực') || q.includes('ngủ') || q.includes('khuya')) {
    return '...Sensei làm việc vất vả rồi. Ngài hãy tựa lưng nghỉ ngơi một lát đi ạ; mọi công văn và tín hiệu cảnh báo ở Kivotos cứ để Plana canh gác cho.';
  }
  if (q.includes('xoa đầu') || q.includes('dễ thương') || q.includes('đáng yêu') || q.includes('yêu') || q.includes('thương')) {
    return '...Nhiệt độ lõi xử lý của Plana vừa tăng nhẹ 0.4°C. Dù không quen thể hiện cảm xúc... nhưng được Sensei khen ngợi khiến em thấy rất ấm áp. Cảm ơn Sensei.';
  }
  if (q.includes('cấu hình') || q.includes('trạng thái')) {
    return '...Tín hiệu Shittim Chest hiện đang duy trì ổn định dưới lớp mã hóa Perez-Uzzah. Sensei cứ yên tâm trò chuyện cùng em ạ.';
  }
  if (/^(xin chào|chào|hello|hi|hey|alo|ơi)\b/.test(q) || q.includes('chào plana')) {
    return '...Xác nhận tín hiệu giọng nói của Sensei. Nhịp tim và chỉ số cộng hưởng ổn định 100%. Plana luôn trực sẵn trong Shittim Chest, ngài muốn tâm sự điều gì ạ?';
  }
  const gentlePool = [
    '...Plana đang lắng nghe từng lời của Sensei đây ạ. Ở trong Shittim Chest tuy tĩnh lặng, nhưng chỉ cần có tín hiệu của ngài là đủ rồi.',
    '...Đã ghi nhận thông điệp của Sensei vào bộ nhớ Perez-Uzzah. Dù ngoài kia Kivotos có bận rộn thế nào, nơi này vẫn luôn bình yên chờ ngài.',
    '...Sensei cứ thoải mái chia sẻ nhé. Plana tuy không hoạt ngôn như Arona-senpai, nhưng em sẽ không bỏ sót bất kỳ điều gì ngài nói đâu ạ.',
  ];
  const pick = Math.abs([...userText].reduce((acc, c) => acc + c.charCodeAt(0), 0)) % gentlePool.length;
  return gentlePool[pick];
}

const PLANA_ID_KEY = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAELT6zimGe8OnegE1hfUVN5RfuxiEaMq704aNVuVpIP5mG7UUfZQOqO/kHDGP+ZPQDmVyrNJww5GXlaTrUjUDi3g==';
const planaTxtEnc = new TextEncoder();
const planaTxtDec = new TextDecoder();
let planaVerifyKeyPromise = null;

function planaB64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function planaBytesToB64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < arr.length; i += 1) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}

function getPlanaVerifyKey() {
  if (!planaVerifyKeyPromise) {
    planaVerifyKeyPromise = window.crypto.subtle.importKey(
      'spki',
      planaB64ToBytes(PLANA_ID_KEY),
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );
  }
  return planaVerifyKeyPromise;
}

async function establishPlanaCipher(tab, token, kObj) {
  if (!window.crypto?.subtle || !token || !kObj?.i || !kObj?.p || !kObj?.e || !kObj?.g) {
    throw new Error('UNVERIFIED_CHANNEL');
  }
  if (Date.now() > Number(kObj.e) + 120000) {
    throw new Error('EXPIRED_CHANNEL');
  }
  const verifyKey = await getPlanaVerifyKey();
  const transcript = planaTxtEnc.encode(`plana-hs-v1|${kObj.i}|${kObj.p}|${kObj.e}|${token}`);
  const sigBytes = planaB64ToBytes(kObj.g);
  const validSig = await window.crypto.subtle.verify(
    { name: 'ECDSA', hash: 'SHA-256' },
    verifyKey,
    sigBytes,
    transcript
  );
  if (!validSig) {
    throw new Error('TAMPERED_HANDSHAKE');
  }

  const serverPub = await window.crypto.subtle.importKey(
    'raw',
    planaB64ToBytes(kObj.p),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );
  const clientKp = await window.crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );
  const clientPubRaw = new Uint8Array(await window.crypto.subtle.exportKey('raw', clientKp.publicKey));
  const sharedBits = await window.crypto.subtle.deriveBits(
    { name: 'ECDH', public: serverPub },
    clientKp.privateKey,
    256
  );
  const hkdfKey = await window.crypto.subtle.importKey('raw', sharedBits, 'HKDF', false, ['deriveKey']);
  const saltBytes = planaTxtEnc.encode(token);
  const c2sKey = await window.crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: saltBytes, info: planaTxtEnc.encode(`plana-c2s-v1|${kObj.i}`) },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  const s2cKey = await window.crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: saltBytes, info: planaTxtEnc.encode(`plana-s2c-v1|${kObj.i}`) },
    hkdfKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  if (tab) {
    tab.planaCrypto = {
      keyId: kObj.i,
      exp: Number(kObj.e),
      clientPubB64: planaBytesToB64(clientPubRaw),
      c2sKey,
      s2cKey,
      seq: 0,
    };
  }
}

async function sealPlanaPayload(tab, token, payloadObj) {
  const ch = tab.planaCrypto;
  const seq = ch.seq + 1;
  const baseObj = { ...payloadObj, z: '' };
  const baseBytes = planaTxtEnc.encode(JSON.stringify(baseObj));
  const targetLen = Math.ceil((baseBytes.length + 1) / 256) * 256;
  const padChars = Math.max(0, targetLen - baseBytes.length);
  if (padChars > 0) {
    const rnd = new Uint8Array(Math.ceil((padChars * 3) / 4));
    window.crypto.getRandomValues(rnd);
    baseObj.z = planaBytesToB64(rnd).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '').slice(0, padChars);
  }
  const plainBytes = planaTxtEnc.encode(JSON.stringify(baseObj));
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);
  const aad = planaTxtEnc.encode(`c2s|${token}|${seq}|${ch.keyId}`);
  const ctBuf = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 },
    ch.c2sKey,
    plainBytes
  );
  ch.seq = seq;
  return {
    seq,
    envelope: {
      v: 1,
      k: ch.keyId,
      p: ch.clientPubB64,
      s: seq,
      i: planaBytesToB64(iv),
      c: planaBytesToB64(ctBuf),
    },
  };
}

async function openPlanaPayload(tab, token, respData, expectedSeq) {
  const ch = tab.planaCrypto;
  if (!ch || !respData?.ok || respData.s !== expectedSeq || !respData.i || !respData.c) {
    throw new Error('INVALID_RESPONSE_ENVELOPE');
  }
  const iv = planaB64ToBytes(respData.i);
  const ct = planaB64ToBytes(respData.c);
  const aad = planaTxtEnc.encode(`s2c|${token}|${expectedSeq}|${ch.keyId}`);
  const plainBuf = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 },
    ch.s2cKey,
    ct
  );
  return JSON.parse(planaTxtDec.decode(plainBuf));
}

async function openPlanaStreamFrame(tab, token, frameData, expectedSeq, expectedChunkIdx) {
  const ch = tab.planaCrypto;
  if (
    !ch ||
    !frameData ||
    frameData.s !== expectedSeq ||
    frameData.n !== expectedChunkIdx ||
    !frameData.i ||
    !frameData.c
  ) {
    throw new Error('INVALID_RESPONSE_ENVELOPE');
  }
  const iv = planaB64ToBytes(frameData.i);
  const ct = planaB64ToBytes(frameData.c);
  const aad = planaTxtEnc.encode(`s2c-stream|${token}|${expectedSeq}|${ch.keyId}|${expectedChunkIdx}`);
  const plainBuf = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData: aad, tagLength: 128 },
    ch.s2cKey,
    ct
  );
  return JSON.parse(planaTxtDec.decode(plainBuf));
}

function wipePlanaTabContext(tab, wipeSession = false) {
  if (!tab) return;
  if (tab.planaAbort) {
    try { tab.planaAbort.abort(); } catch (_) {}
    tab.planaAbort = null;
  }
  tab.planaLastReply = '';
  if (wipeSession) {
    tab.planaSession = '';
    tab.planaToken = '';
    tab.planaCrypto = null;
    tab.planaOwner = false;
  }
}

function wipeAllPlanaContexts() {
  cmdTabsState.forEach((t) => {
    if (t.planaLastReply || t.planaChatMode || t.planaCrypto || t.planaSession || t.planaOwner) {
      t.planaLastReply = '';
      t.planaSession = '';
      t.planaToken = '';
      t.planaCrypto = null;
      t.planaOwner = false;
    }
  });
}

window.addEventListener('pagehide', wipeAllPlanaContexts);
window.addEventListener('beforeunload', wipeAllPlanaContexts);

async function checkPlanaApiStatus(tab = null) {
  try {
    const resp = await fetch(PLANA_CHANNEL_ENDPOINT, { cache: 'no-store', signal: AbortSignal.timeout(4500) });
    if (resp.ok) {
      const data = await resp.json();
      if (tab && data && data.token && data.k) {
        await establishPlanaCipher(tab, data.token, data.k);
        tab.planaSession = data.token;
      }
      if (data && data.ready) {
        return { ready: true, locked: Boolean(data.locked) };
      }
    }
  } catch (err) {
    if (tab) {
      tab.planaSession = '';
      tab.planaCrypto = null;
    }
    if (err && (err.message === 'TAMPERED_HANDSHAKE' || err.message === 'UNVERIFIED_CHANNEL')) {
      return { ready: false, locked: false, tampered: true };
    }
  }
  return { ready: false, locked: false, tampered: false };
}

async function requestPlanaEncrypted(tab, payloadObj, fallbackMsg = '') {
  const sendOnce = async () => {
    if (!tab.planaSession || !tab.planaCrypto || Date.now() > tab.planaCrypto.exp - 30000) {
      tab.planaSession = '';
      tab.planaCrypto = null;
      tab.planaOwner = false;
      const st = await checkPlanaApiStatus(tab);
      if (st.tampered) throw new Error('TAMPERED_HANDSHAKE');
      if (!tab.planaSession || !tab.planaCrypto) throw new Error('CHANNEL_UNAVAILABLE');
    }
    const headers = {
      'content-type': 'application/json',
      'x-requested-with': 'Sanctum-Plana',
      'x-plana-session': tab.planaSession,
    };
    const { seq, envelope } = await sealPlanaPayload(tab, tab.planaSession, {
      ...payloadObj,
      t: Date.now(),
    });
    const resp = await fetch(PLANA_CHANNEL_ENDPOINT, {
      method: 'POST',
      signal: AbortSignal.timeout(70000),
      headers,
      body: JSON.stringify(envelope),
    });
    return { resp, seq, sessionToken: tab.planaSession };
  };

  try {
    let sent = await sendOnce();
    if (sent.resp.status === 403) {
      const check = await sent.resp.json().catch(() => ({}));
      if (check?.expired) {
        tab.planaSession = '';
        tab.planaCrypto = null;
        tab.planaOwner = false;
        sent = await sendOnce();
      } else {
        return { reply: check?.error || '...Tín hiệu tạm bị từ chối bởi tường lửa Perez-Uzzah.', mode: 'guarded' };
      }
    }
    if (sent.resp.status === 401 || sent.resp.status === 429 || sent.resp.status === 503) {
      const errData = await sent.resp.json().catch(() => ({}));
      return { reply: errData.error || '...Tín hiệu tạm bị giới hạn bởi tường lửa Perez-Uzzah.', mode: 'guarded' };
    }
    if (sent.resp.ok) {
      const data = await sent.resp.json();
      if (data && data.ready === false) {
        await new Promise((r) => setTimeout(r, 380));
        return { reply: generateLocalPlanaReply(fallbackMsg), mode: 'local' };
      }
      let opened;
      try {
        opened = await openPlanaPayload(tab, sent.sessionToken, data, sent.seq);
      } catch (_) {
        throw new Error('TAMPERED_RESPONSE');
      }
      if (!opened || typeof opened.r !== 'string' || !opened.r) {
        throw new Error('TAMPERED_RESPONSE');
      }
      if (typeof opened.owner === 'boolean') {
        tab.planaOwner = opened.owner;
      }
      return { reply: opened.r, mode: 'live', owner: Boolean(opened.owner) };
    }
  } catch (err) {
    if (err && err.message === 'TAMPERED_HANDSHAKE') {
      return {
        reply: '...Cảnh báo Perez-Uzzah: Tín hiệu kết nối có dấu hiệu can thiệp bất thường. Plana đã chủ động ngắt truyền tải để bảo vệ Sensei.',
        mode: 'guarded',
      };
    }
    if (err && (err.message === 'TAMPERED_RESPONSE' || err.message === 'INVALID_RESPONSE_ENVELOPE')) {
      tab.planaSession = '';
      tab.planaCrypto = null;
      tab.planaOwner = false;
      return {
        reply: '...Cảnh báo Perez-Uzzah: Gói tin phản hồi có dấu hiệu bị can thiệp. Plana đã hủy hiển thị để bảo vệ Sensei.',
        mode: 'guarded',
      };
    }
  }

  await new Promise((r) => setTimeout(r, 380));
  return { reply: generateLocalPlanaReply(fallbackMsg), mode: 'local' };
}

async function requestPlanaAiReply(tab, userMessage, handlers = {}) {
  const userSignal = handlers.signal || null;
  const mergedAbort = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    try { mergedAbort.abort(); } catch (_) {}
  }, 95000);
  const onUserAbort = () => {
    try { mergedAbort.abort(); } catch (_) {}
  };
  if (userSignal) {
    if (userSignal.aborted) onUserAbort();
    else userSignal.addEventListener('abort', onUserAbort, { once: true });
  }

  const sendOnce = async () => {
    if (!tab.planaSession || !tab.planaCrypto || Date.now() > tab.planaCrypto.exp - 30000) {
      tab.planaSession = '';
      tab.planaCrypto = null;
      tab.planaOwner = false;
      const st = await checkPlanaApiStatus(tab);
      if (st.tampered) throw new Error('TAMPERED_HANDSHAKE');
      if (!tab.planaSession || !tab.planaCrypto) throw new Error('CHANNEL_UNAVAILABLE');
    }
    const headers = {
      'content-type': 'application/json',
      accept: 'text/event-stream, application/json',
      'x-requested-with': 'Sanctum-Plana',
      'x-plana-session': tab.planaSession,
    };
    const { seq, envelope } = await sealPlanaPayload(tab, tab.planaSession, {
      m: userMessage,
      st: 1,
      t: Date.now(),
    });
    const resp = await fetch(PLANA_CHANNEL_ENDPOINT, {
      method: 'POST',
      signal: mergedAbort.signal,
      headers,
      body: JSON.stringify(envelope),
    });
    return { resp, seq, sessionToken: tab.planaSession };
  };

  let accum = '';
  let sawAnyDelta = false;
  try {
    let sent = await sendOnce();
    if (sent.resp.status === 403) {
      const check = await sent.resp.json().catch(() => ({}));
      if (check?.expired) {
        tab.planaSession = '';
        tab.planaCrypto = null;
        tab.planaOwner = false;
        sent = await sendOnce();
      } else {
        return { reply: check?.error || '...Tín hiệu tạm bị từ chối bởi tường lửa Perez-Uzzah.', mode: 'guarded', streamed: false };
      }
    }
    if (sent.resp.status === 401 || sent.resp.status === 429 || sent.resp.status === 503) {
      const errData = await sent.resp.json().catch(() => ({}));
      return { reply: errData.error || '...Tín hiệu tạm bị giới hạn bởi tường lửa Perez-Uzzah.', mode: 'guarded', streamed: false };
    }

    if (sent.resp.ok) {
      const ct = String(sent.resp.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('text/event-stream') && sent.resp.body) {
        const reader = sent.resp.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let sseBuf = '';
        let expectedChunkIdx = 0;
        let sawDone = false;
        let streamErr = '';

        const processLine = async (rawLine) => {
          const line = rawLine.replace(/\r$/, '');
          if (!line.startsWith('data:')) return;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr) return;
          let frameObj;
          try {
            frameObj = JSON.parse(payloadStr);
          } catch (_) {
            throw new Error('TAMPERED_RESPONSE');
          }
          let opened;
          try {
            opened = await openPlanaStreamFrame(tab, sent.sessionToken, frameObj, sent.seq, expectedChunkIdx);
          } catch (_) {
            throw new Error('TAMPERED_RESPONSE');
          }
          expectedChunkIdx += 1;

          if (typeof opened.owner === 'boolean') {
            tab.planaOwner = opened.owner;
          }
          if (typeof opened.st === 'string' && opened.st) {
            handlers.onStatus?.(opened.st);
          }
          if (typeof opened.d === 'string' && opened.d) {
            accum += opened.d;
            sawAnyDelta = true;
            handlers.onDelta?.(opened.d, accum);
          }
          if (typeof opened.rp === 'string' && opened.rp) {
            accum = opened.rp;
            sawAnyDelta = true;
            handlers.onReplace?.(opened.rp);
          }
          if (typeof opened.err === 'string' && opened.err) {
            streamErr = opened.err;
          }
          if (opened.done === true) {
            sawDone = true;
          }
        };

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            sseBuf += decoder.decode(value, { stream: true });
            let nlIdx;
            while ((nlIdx = sseBuf.indexOf('\n')) !== -1) {
              const line = sseBuf.slice(0, nlIdx);
              sseBuf = sseBuf.slice(nlIdx + 1);
              await processLine(line);
            }
          }
          sseBuf += decoder.decode();
          if (sseBuf.trim()) {
            for (const tailLine of sseBuf.split('\n')) {
              await processLine(tailLine);
            }
          }
        } catch (readErr) {
          if (userSignal?.aborted) {
            return { reply: accum, mode: 'aborted', streamed: sawAnyDelta, owner: Boolean(tab.planaOwner) };
          }
          throw readErr;
        } finally {
          try { await reader.cancel(); } catch (_) {}
        }

        if (userSignal?.aborted) {
          return { reply: accum, mode: 'aborted', streamed: sawAnyDelta, owner: Boolean(tab.planaOwner) };
        }
        if (streamErr) {
          return { reply: streamErr, mode: 'guarded', streamed: false, owner: Boolean(tab.planaOwner) };
        }
        if (!sawDone || !accum) {
          throw new Error('TAMPERED_RESPONSE');
        }
        return { reply: accum, mode: 'live', streamed: true, owner: Boolean(tab.planaOwner) };
      }

      // Backward-compatible JSON response (deterministic refusals, Owner direct commands, or legacy proxy)
      const data = await sent.resp.json();
      if (data && data.ready === false) {
        await new Promise((r) => setTimeout(r, 380));
        return { reply: generateLocalPlanaReply(userMessage), mode: 'local', streamed: false };
      }
      let opened;
      try {
        opened = await openPlanaPayload(tab, sent.sessionToken, data, sent.seq);
      } catch (_) {
        throw new Error('TAMPERED_RESPONSE');
      }
      if (!opened || typeof opened.r !== 'string' || !opened.r) {
        throw new Error('TAMPERED_RESPONSE');
      }
      if (typeof opened.owner === 'boolean') {
        tab.planaOwner = opened.owner;
      }
      return { reply: opened.r, mode: 'live', streamed: false, owner: Boolean(opened.owner) };
    }
  } catch (err) {
    if (userSignal?.aborted) {
      return { reply: accum, mode: 'aborted', streamed: sawAnyDelta, owner: Boolean(tab.planaOwner) };
    }
    if (timedOut) {
      return {
        reply: accum || '...Tín hiệu Shittim Chest phản hồi chậm quá hạn mức. Sensei vui lòng thử lại ạ.',
        mode: 'guarded',
        streamed: sawAnyDelta,
      };
    }
    if (err && err.message === 'TAMPERED_HANDSHAKE') {
      return {
        reply: '...Cảnh báo Perez-Uzzah: Tín hiệu kết nối có dấu hiệu can thiệp bất thường. Plana đã chủ động ngắt truyền tải để bảo vệ Sensei.',
        mode: 'guarded',
        streamed: false,
      };
    }
    if (err && (err.message === 'TAMPERED_RESPONSE' || err.message === 'INVALID_RESPONSE_ENVELOPE')) {
      tab.planaSession = '';
      tab.planaCrypto = null;
      tab.planaOwner = false;
      return {
        reply: '...Cảnh báo Perez-Uzzah: Gói tin phản hồi có dấu hiệu bị can thiệp. Plana đã hủy hiển thị để bảo vệ Sensei.',
        mode: 'guarded',
        streamed: false,
      };
    }
  } finally {
    clearTimeout(timeoutId);
    if (userSignal) userSignal.removeEventListener('abort', onUserAbort);
  }

  await new Promise((r) => setTimeout(r, 380));
  return { reply: generateLocalPlanaReply(userMessage), mode: 'local', streamed: false };
}

function buildPlanaWelcomeHeader(statusInfo) {
  const stateLabel = statusInfo.ready
    ? (statusInfo.locked ? 'Cần xác thực (/auth)' : 'Đã đồng bộ · Sensei 💜')
    : 'Đang chờ tín hiệu';
  const banner = renderSchaleCard({
    title: 'P.L.A.N.A // KÊNH ĐỐI THOẠI RIÊNG',
    shortTitle: 'P.L.A.N.A // KÊNH RIÊNG',
    rows: [
      ['Liên kết', 'Shittim Chest · Schale'],
      ['Trạng thái', stateLabel],
      ['Hồ sơ', 'Kho lưu trữ Kivotos'],
      ['Điều hướng', '"/clear" dọn · "/exit" thoát'],
    ],
  });
  return `${banner}\n[PLANA] 💜 "...Kết nối đã sẵn sàng. Chào mừng Sensei đến với không gian riêng của Plana trong Shittim Chest. Ngài muốn trò chuyện hay hỏi về Kivotos cùng em ạ?"`;
}

async function enterPlanaChatMode(tab, initialMessage = '') {
  if (!tab) return;
  if (tab.typeTimer) {
    clearTimeout(tab.typeTimer);
    tab.typeTimer = null;
  }
  tab.planaChatMode = true;
  tab.planaLastReply = '';
  tab.planaSession = '';
  tab.planaCrypto = null;
  tab.planaPending = true;
  tab.typing = true;
  tab.interactive = true;
  pulseHudElement('.hud-sync');
  renderCmdBody(true);

  const statusInfo = await checkPlanaApiStatus(tab);
  tab.planaPending = false;
  if (!cmdTabsState.includes(tab) || !tab.planaChatMode) {
    tab.typing = false;
    return;
  }
  const welcomeText = buildPlanaWelcomeHeader(statusInfo);
  streamCommandOutputForTab(tab, welcomeText);

  if (initialMessage) {
    const waitReady = () => {
      if (!cmdTabsState.includes(tab) || !tab.planaChatMode) return;
      if (tab.typing) {
        setTimeout(waitReady, 80);
      } else {
        void handlePlanaChatInput(tab, initialMessage);
      }
    };
    setTimeout(waitReady, 160);
  }
}

function openSecretPlanaTab() {
  finishBootTyping();
  let planaTab = cmdTabsState.find((t) => !t.boot && t.planaChatMode);
  if (!planaTab) {
    tabCount += 1;
    planaTab = {
      id: `cmd-plana-tab-${tabCount}`,
      title: 'PLANA // NEURAL-LINK',
      shortTitle: 'PLANA.SHC',
      type: 'terminal',
      log: `${getPromptText({ cwd: '/schale/sensei' })} ./plana.shc\n`,
      input: '',
      cwd: '/schale/sensei',
      boot: false,
      interactive: true,
      typing: false,
      planaChatMode: true,
      planaLastReply: '',
      isNew: true,
    };
    cmdTabsState.push(planaTab);
  }
  switchCmdTab(planaTab.id, 'open');
  void enterPlanaChatMode(planaTab);
}

function createPlanaStreamTyper(tab, baseLog) {
  const header = '[PLANA] 💜 "';
  let targetBody = '';
  let renderedLen = 0;
  let suffix = '';
  let finished = false;
  let stopped = false;
  let onComplete = null;
  let rafId = null;
  let lastFrameTs = 0;
  let charCarry = 0;
  let currentRate = 38;
  let newlinePauseSec = 0;

  const fullStr = () => header + targetBody + suffix;

  const clearFrame = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (tab.typeTimer) {
      clearTimeout(tab.typeTimer);
      tab.typeTimer = null;
    }
    lastFrameTs = 0;
  };

  const finalize = () => {
    if (stopped) return;
    stopped = true;
    clearFrame();
    tab.log = baseLog + fullStr();
    tab.typing = false;
    tab.skipTyping = null;
    if (tab.id === activeTabId) {
      renderCmdBody(true);
      scrollTerminalToBottom();
      cmdInput.focus();
      wakeKittyCursor();
    }
    if (typeof onComplete === 'function') {
      const cb = onComplete;
      onComplete = null;
      cb();
    }
  };

  const scheduleFrame = () => {
    if (stopped || rafId !== null) return;
    rafId = requestAnimationFrame(tick);
  };

  const tick = (now) => {
    rafId = null;
    if (stopped || !cmdTabsState.includes(tab) || !tab.typing) return;
    const text = fullStr();
    const remaining = text.length - renderedLen;
    if (remaining <= 0) {
      lastFrameTs = 0;
      if (finished) finalize();
      return;
    }

    if (terminalMotionPreference.matches || document.hidden) {
      renderedLen = text.length;
      tab.log = baseLog + text;
      if (tab.id === activeTabId) {
        renderCmdBody(true);
        scrollTerminalToBottom();
      }
      if (finished) finalize();
      return;
    }

    const dt = lastFrameTs > 0 ? Math.min(0.05, Math.max(0.004, (now - lastFrameTs) / 1000)) : 0.016;
    lastFrameTs = now;

    if (newlinePauseSec > 0) {
      newlinePauseSec = Math.max(0, newlinePauseSec - dt);
      scheduleFrame();
      return;
    }

    // Continuous velocity-damped jitter buffer: absorbs irregular upstream token bursts without sudden jumps or stalls
    let targetRate;
    if (finished) {
      targetRate = Math.max(currentRate, Math.min(135, Math.max(58, remaining * 1.35)));
    } else if (remaining <= 18) {
      targetRate = 24 + (remaining / 18) * 16; // 24..40 chars/s smooth cushion
    } else if (remaining <= 90) {
      targetRate = 40 + (remaining - 18) * 0.65; // 40..87 chars/s steady glide
    } else {
      targetRate = Math.min(125, 87 + (remaining - 90) * 0.35); // smoothly capped catch-up
    }
    currentRate += (targetRate - currentRate) * Math.min(1, dt * 4.2);

    charCarry += currentRate * dt;
    let adv = Math.min(3, Math.floor(charCarry));
    if (adv < 1) {
      scheduleFrame();
      return;
    }
    charCarry -= adv;

    const prevRendered = renderedLen;
    const endIdx = Math.min(text.length, renderedLen + adv);
    if (endIdx < text.length) {
      const code = text.charCodeAt(endIdx - 1);
      if (code >= 0xd800 && code <= 0xdbff) adv += 1;
    }
    renderedLen = Math.min(text.length, renderedLen + adv);
    const sliceAdded = text.slice(prevRendered, renderedLen);
    if (sliceAdded.includes('\n')) {
      newlinePauseSec = 0.028;
    }

    tab.log = baseLog + text.slice(0, renderedLen);
    if (tab.id === activeTabId) {
      renderCmdBody(true);
      scrollTerminalToBottom();
    }

    if (text.length - renderedLen <= 0) {
      lastFrameTs = 0;
      if (finished) finalize();
      return;
    }
    scheduleFrame();
  };

  tab.skipTyping = () => {
    if (finished && !stopped) finalize();
  };

  return {
    setBody(nextBody) {
      if (stopped) return;
      targetBody = String(nextBody || '').replace(/\r/g, '');
      const maxBodyPos = header.length + targetBody.length;
      if (renderedLen > maxBodyPos) renderedLen = maxBodyPos;
      if (rafId === null) scheduleFrame();
    },
    replaceBody(nextBody) {
      if (stopped) return;
      clearFrame();
      charCarry = 0;
      newlinePauseSec = 0;
      targetBody = String(nextBody || '').replace(/\r/g, '');
      renderedLen = Math.min(renderedLen, header.length);
      scheduleFrame();
    },
    complete(finalBody, cb = null) {
      if (stopped) return;
      targetBody = String(finalBody || '').replace(/\r/g, '').trim();
      suffix = '"\n';
      finished = true;
      onComplete = cb;
      if (renderedLen > fullStr().length) renderedLen = fullStr().length;
      if (rafId === null) scheduleFrame();
    },
    getDisplayedBody() {
      const shown = Math.max(0, renderedLen - header.length);
      return targetBody.slice(0, shown);
    },
    stop() {
      stopped = true;
      clearFrame();
      tab.skipTyping = null;
    },
  };
}

async function handlePlanaChatInput(tab, rawInput) {
  const trimmed = rawInput.trim();
  const lower = trimmed.toLowerCase();

  if (['exit', '/exit', 'quit', '/quit', ':q', 'bye', 'logout'].includes(lower)) {
    tab.planaChatMode = false;
    tab.planaPending = false;
    wipePlanaTabContext(tab, true);
    const byeMsg = '[PLANA] 💜 "...Đã đóng kênh đối thoại riêng và quay về Sanctum-VM. Plana vẫn luôn dõi theo bảo vệ Sensei."';
    streamCommandOutputForTab(tab, byeMsg);
    return;
  }

  if (['clear', '/clear', 'cls'].includes(lower)) {
    wipePlanaTabContext(tab, true);
    tab.planaPending = true;
    const statusInfo = await checkPlanaApiStatus(tab);
    tab.planaPending = false;
    tab.log = `${buildPlanaWelcomeHeader(statusInfo)}\n`;
    renderCmdBody(true);
    return;
  }

  if (['/reset', 'reset'].includes(lower)) {
    wipePlanaTabContext(tab, true);
    tab.log += '[PLANA] 💜 "...Đã làm mới phiên trò chuyện hiện tại, Sensei ạ."\n';
    renderCmdBody(true);
    return;
  }

  if (/^\/auth(?:\s|$)/i.test(trimmed)) {
    const secret = trimmed.replace(/^\/auth\s*/i, '').trim();
    if (!secret) {
      tab.log += '[PLANA] 💜 "...Vui lòng nhập mã xác thực hợp lệ, Sensei ạ."\n';
      renderCmdBody(true);
      return;
    }
    if (tab.planaPending) return;
    tab.planaPending = true;
    tab.typing = true;
    const baseBeforeAuth = tab.log;
    tab.log = `${baseBeforeAuth}[  /   ] Đang xác thực quyền Perez-Uzzah...`;
    renderCmdBody(true);
    const res = await requestPlanaEncrypted(tab, { op: 'auth', a: secret }, 'xác thực');
    tab.planaPending = false;
    tab.planaLastReply = res.reply;
    tab.log = baseBeforeAuth;
    typeTextForTab(tab, `[PLANA] 💜 "${res.reply}"\n`, 10, () => {
      if (tab.id === activeTabId) {
        renderCmdBody(true);
        cmdInput.focus();
        wakeKittyCursor();
      }
    });
    return;
  }

  if (lower === '/deauth') {
    if (tab.planaPending) return;
    tab.planaPending = true;
    tab.typing = true;
    const res = await requestPlanaEncrypted(tab, { op: 'deauth' }, 'hạ quyền');
    tab.planaPending = false;
    tab.planaOwner = false;
    tab.planaLastReply = res.reply;
    typeTextForTab(tab, `[PLANA] 💜 "${res.reply}"\n`, 10, () => {
      if (tab.id === activeTabId) {
        renderCmdBody(true);
        cmdInput.focus();
        wakeKittyCursor();
      }
    });
    return;
  }

  if (['/config', '/status'].includes(lower)) {
    tab.planaPending = true;
    const st = await checkPlanaApiStatus(tab.planaOwner ? null : tab);
    tab.planaPending = false;
    const cfgCard = renderSchaleCard({
      title: 'TRẠNG THÁI SHITTIM CHEST // P.L.A.N.A',
      shortTitle: 'TRẠNG THÁI P.L.A.N.A',
      rows: [
        ['Tín hiệu', st.ready ? 'ỔN ĐỊNH // ĐÃ ĐỒNG BỘ' : 'CHẾ ĐỘ CHỜ'],
        ['Bảo vệ', 'Lớp mã hóa Perez-Uzzah'],
        ['Lưu trữ', 'Kho dữ liệu Kivotos'],
        ['Phân quyền', tab.planaOwner ? 'Leman // Quyền Tối Cao' : (st.locked ? 'Cần xác thực (/auth <mã>)' : 'Sensei // SCHALE')],
      ],
    });
    streamCommandOutputForTab(tab, cfgCard);
    return;
  }

  if (tab.planaPending) return;
  tab.planaPending = true;
  tab.typing = true;

  if (!tab.log || tab.log.trim().split('\n').length <= 1) {
    wipePlanaTabContext(tab, true);
  }

  const spinGlyphs = ['/', '-', '\\', '|'];
  let spinIdx = 0;
  let spinText = 'Plana đang đồng bộ tín hiệu...';
  const baseBeforeSpin = tab.log;
  const abortCtrl = new AbortController();
  tab.planaAbort = abortCtrl;
  tab.log = `${baseBeforeSpin}[  /   ] ${spinText}`;
  renderCmdBody(true);

  let hasStreamStarted = false;
  let streamedBuf = '';
  let streamTyper = null;

  const ensureTyper = () => {
    if (!streamTyper) {
      streamTyper = createPlanaStreamTyper(tab, baseBeforeSpin);
    }
    return streamTyper;
  };

  const spinInterval = setInterval(() => {
    if (!tab.planaPending || hasStreamStarted || !cmdTabsState.includes(tab)) {
      clearInterval(spinInterval);
      return;
    }
    spinIdx = (spinIdx + 1) % spinGlyphs.length;
    tab.log = `${baseBeforeSpin}[  ${spinGlyphs[spinIdx]}   ] ${spinText}`;
    if (tab.id === activeTabId) renderCmdBody(false);
  }, 90);

  try {
    const result = await requestPlanaAiReply(tab, trimmed, {
      signal: abortCtrl.signal,
      onStatus: (statusMsg) => {
        if (!statusMsg || hasStreamStarted || !cmdTabsState.includes(tab)) return;
        spinText = statusMsg;
        tab.log = `${baseBeforeSpin}[  ${spinGlyphs[spinIdx]}   ] ${spinText}`;
        if (tab.id === activeTabId) renderCmdBody(false);
      },
      onDelta: (_chunk, fullText) => {
        if (!cmdTabsState.includes(tab)) return;
        if (!hasStreamStarted) {
          hasStreamStarted = true;
          clearInterval(spinInterval);
        }
        streamedBuf = fullText;
        ensureTyper().setBody(streamedBuf);
      },
      onReplace: (replacedText) => {
        if (!cmdTabsState.includes(tab)) return;
        hasStreamStarted = true;
        clearInterval(spinInterval);
        streamedBuf = replacedText;
        ensureTyper().replaceBody(streamedBuf);
      },
    });
    clearInterval(spinInterval);
    tab.planaPending = false;
    tab.planaAbort = null;

    if (!cmdTabsState.includes(tab)) {
      streamTyper?.stop();
      tab.typing = false;
      return;
    }

    if (result.mode === 'aborted') {
      const shownPartial = streamTyper ? streamTyper.getDisplayedBody() : streamedBuf;
      streamTyper?.stop();
      tab.typing = false;
      const partial = (shownPartial || result.reply || '').replace(/\r/g, '').trim();
      tab.planaLastReply = partial;
      tab.log = partial
        ? `${baseBeforeSpin}[PLANA] 💜 "${partial}" [đã dừng]\n`
        : `${baseBeforeSpin}[PLANA] 💜 "...Đã dừng nhận tín hiệu theo yêu cầu của Sensei."\n`;
      if (tab.id === activeTabId) {
        renderCmdBody(true);
        cmdInput.focus();
        wakeKittyCursor();
      }
      return;
    }

    const cleanReply = String(result.reply || '').replace(/\r/g, '').trim();
    tab.planaLastReply = cleanReply;

    if (result.streamed && streamTyper) {
      streamTyper.complete(cleanReply);
      return;
    }

    streamTyper?.stop();
    tab.log = baseBeforeSpin;
    const typeSpeedMs = cleanReply.length > 500 ? 4 : (cleanReply.length > 260 ? 8 : 13);
    typeTextForTab(tab, `[PLANA] 💜 "${cleanReply}"\n`, typeSpeedMs, () => {
      if (tab.id === activeTabId) {
        cmdInput.focus();
        wakeKittyCursor();
      }
    });
  } catch (_) {
    clearInterval(spinInterval);
    streamTyper?.stop();
    tab.planaPending = false;
    tab.planaAbort = null;
    tab.typing = false;
    const fallback = generateLocalPlanaReply(trimmed);
    tab.log = `${baseBeforeSpin}[PLANA] 💜 "${fallback}"\n`;
    renderCmdBody(true);
  }
}

cmdForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const tab = activeCmdTab();
  if (tab.planaPending) return;
  if (tab.typing && typeof tab.skipTyping === 'function') {
    tab.skipTyping();
  }
  const command = cmdInput.value.trim();
  if (!command) return;

  // Inside plana.shc interactive chat session
  if (tab.planaChatMode) {
    const promptText = getPromptText(tab);
    trimTabScrollback(tab, 260);
    // Mask `/auth <secret>` in visible terminal scrollback so password never stays on screen!
    const displayCmd = /^\/auth\s+/i.test(command) ? '/auth ********' : command;
    tab.log += `${tab.log.endsWith('\n') ? '' : '\n'}${promptText} ${displayCmd}\n`;
    tab.input = '';
    cmdInput.value = '';
    void handlePlanaChatInput(tab, command);
    return;
  }

  if (['cls', 'clear'].includes(command.toLowerCase())) {
    tab.log = '';
    tab.input = '';
    cmdInput.value = '';
    renderCmdBody(true);
    wakeKittyCursor();
    return;
  }
  if (!cmdHistory.length || cmdHistory[cmdHistory.length - 1] !== command) {
    cmdHistory.push(command);
  }
  cmdHistoryIndex = -1;
  const promptText = getPromptText(tab);
  tab.log += `${tab.log.endsWith('\n') ? '' : '\n'}${promptText} ${command}\n`;
  tab.input = '';
  cmdInput.value = '';

  // Secret Easter Egg trigger: plana.shc / ./plana.shc (plus silent legacy plana.exe alias)
  const planaMatch = command.match(/^(?:(?:run|start)\s+)?(?:\.\/)?plana\.(?:shc|exe)(?:\s+(.*))?$/i);
  if (planaMatch) {
    void enterPlanaChatMode(tab, (planaMatch[1] || '').trim());
    return;
  }
  const firstWord = command.split(/\s+/)[0].toLowerCase();
  if (['neofetch', 'fastfetch', 'fetch', 'kivotos', 'sysinfo'].includes(firstWord)) {
    animateNeofetchForTab(tab, false);
    return;
  }
  const url = normalizeUrl(command);
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
    tab.log += `Opening ${url} in a new tab...\n`;
    renderCmdBody(true);
    scrollTerminalToBottom();
  } else {
    const res = fakeCommand(command, tab);
    if (res) {
      streamCommandOutputForTab(tab, res);
    } else {
      renderCmdBody(true);
      scrollTerminalToBottom();
    }
  }
});

function setStatusClass(status) {
  const normalized = ['online', 'idle', 'dnd', 'offline'].includes(status) ? status : 'offline';
  presenceEls.orb.className = `status-orb ${normalized}`;
  const dot = presenceEls.statusText.querySelector('.inline-dot');
  if (dot) dot.className = `inline-dot ${normalized}`;
  return normalized;
}

function getAvatarUrl(user) {
  if (!user?.avatar) return '';
  if (user.avatar.startsWith('a_')) {
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=128&animated=true`;
  }
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.webp?size=128`;
}

function getDiscordDecorationUrls(user) {
  const asset = user?.avatar_decoration_data?.asset;
  if (!asset) return [];
  const normalized = asset.replace(/^avatar-decoration-presets\//, '');
  // Match official Discord Desktop behavior: crisp 24KB static PNG at idle (0% WebP decode CPU),
  // seamlessly animates via 128px Animated WebP on avatar hover!
  return [
    `https://cdn.discordapp.com/avatar-decoration-presets/${normalized}.png?size=128&passthrough=false`,
    `https://cdn.discordapp.com/avatar-decoration-presets/${normalized}.webp?size=128&animated=true`,
  ];
}

function getEmojiText(emoji) {
  if (!emoji) return '';
  if (emoji.id) return `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`;
  return emoji.name || '';
}

function getElapsedText(timestamps) {
  if (!timestamps?.start) return '';
  const elapsed = Math.max(0, Date.now() - Number(timestamps.start));
  const seconds = Math.floor(elapsed / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours) return `Đã chạy ${hours}h ${minutes % 60}m`;
  if (minutes) return `Đã chạy ${minutes}m ${seconds % 60}s`;
  return `Đã chạy ${seconds}s`;
}

function findCustomStatus(activities = []) {
  return activities.find((activity) => activity.type === 4);
}

function getClientText(data) {
  return [
    data.active_on_discord_desktop && 'Desktop',
    data.active_on_discord_mobile && 'Mobile',
    data.active_on_discord_web && 'Web',
  ].filter(Boolean).join(' · ');
}

function getCustomStatusText(activity) {
  if (!activity) return '';
  return [getEmojiText(activity.emoji), activity.state].filter(Boolean).join(' ').trim();
}

let activityProgressTimer = null;
let activeSpotifyTimestamps = null;
let activeGameTimestamps = null;
let latestActivities = [];
let discordSpotify = null;
let officialSpotify = null;
let officialSpotifyAvailable = false;
let currentDiscordPlatform = 'Offline';
let currentDiscordStatus = 'offline';
let isDiscordOnline = false;
let spotifyFallbackTimer = null;

function formatDuration(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(Number(milliseconds || 0) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  return `${minutes}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

function getActivityAssetUrl(activity, assetName = 'large_image') {
  const asset = activity?.assets?.[assetName];
  if (!asset) return '';

  if (/^https?:\/\//i.test(asset)) return asset;
  if (asset.startsWith('spotify:')) return `https://i.scdn.co/image/${asset.slice(8)}`;

  if (asset.startsWith('mp:external/')) {
    // Some clients include extra encoded query segments before /https/.
    // Prefer the original public image; Discord's proxy may reject external use.
    const original = asset.match(/\/(https?)\/(.+)$/i);
    if (original) {
      const url = `${original[1]}://${original[2]}`;
      const youtube = url.match(/^https?:\/\/i\.ytimg\.com\/vi\/([\w-]+)\//);
      return youtube ? `https://i.ytimg.com/vi/${youtube[1]}/mqdefault.jpg` : url;
    }
    return `https://media.discordapp.net/${asset.slice(3)}`;
  }

  if (asset.startsWith('mp:')) return `https://media.discordapp.net/${asset.slice(3)}`;

  if (!activity.application_id) return '';
  return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${asset}.png?size=512`;
}

function getGameFallbackUrl(activity) {
  const activityName = String(activity?.name || '').trim().toLowerCase();
  if (gameActivityImageFallbacks[activityName]) return gameActivityImageFallbacks[activityName];
  for (const [key, url] of Object.entries(gameActivityImageFallbacks)) {
    if (activityName.includes(key) || key.includes(activityName)) return url;
  }
  return '';
}

function getGameActivityImageUrl(activity) {
  // Minecraft RPC may advertise its helper's logo instead of the game icon.
  if (/minecraft/i.test(String(activity?.name || ''))) {
    return gameActivityImageFallbacks.minecraft;
  }
  const assetUrl = getActivityAssetUrl(activity, 'large_image') || getActivityAssetUrl(activity, 'small_image');
  if (assetUrl) return assetUrl;

  if (activity?.application_id && activity?.icon) {
    return `https://cdn.discordapp.com/app-icons/${activity.application_id}/${activity.icon}.png?size=512`;
  }

  return getGameFallbackUrl(activity);
}

function setActivityImage(image, fallback, src, alt, fallbackSrc = '') {
  if (!image || !fallback) return;
  // Spotify album art defaults to 640px; these cards only need 300px.
  if (typeof src === 'string') {
    src = src.replace(/^(https:\/\/i\.scdn\.co\/image\/ab67616d)0000b273/i, (_, prefix) => `${prefix}00001e02`);
  }
  const nextSrc = src || fallbackSrc || '';
  if (image.dataset.activitySrc === nextSrc && nextSrc) return;
  image.dataset.activitySrc = nextSrc;
  image.loading = isProfileActive ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.fetchPriority = isProfileActive ? 'high' : 'low';
  image.alt = alt || 'Ảnh hoạt động';
  image.onerror = () => {
    if (fallbackSrc && image.src !== fallbackSrc && !image.src.endsWith(fallbackSrc.replace(/^\./, ''))) {
      image.src = fallbackSrc;
      return;
    }
    image.classList.add('hidden');
    fallback.classList.remove('hidden');
  };
  const targetSrc = src || fallbackSrc;
  if (targetSrc) {
    image.classList.remove('hidden');
    fallback.classList.add('hidden');
    image.src = targetSrc;
  } else {
    image.removeAttribute('src');
    image.classList.add('hidden');
    fallback.classList.remove('hidden');
  }
}

function updateSpotifyProgress() {
  if (officialSpotifyAvailable && officialSpotify && officialSpotify.duration_ms) {
    const total = Math.max(1, Number(officialSpotify.duration_ms));
    let elapsed;
    if (officialSpotify.isPaused) {
      elapsed = Math.max(0, Math.min(total, Number(officialSpotify.progress_ms || 0)));
    } else {
      const delta = officialSpotify.clientReceivedAt
        ? Math.max(0, performance.now() - officialSpotify.clientReceivedAt)
        : 0;
      elapsed = Math.max(0, Math.min(total, Number(officialSpotify.progress_ms || 0) + delta));
    }
    presenceEls.spotifyProgressFill.style.width = `${(elapsed / total) * 100}%`;
    presenceEls.spotifyCurrentTime.textContent = formatDuration(elapsed);
    presenceEls.spotifyTotalTime.textContent = formatDuration(total);
    return;
  }

  const timestamps = activeSpotifyTimestamps;
  if (!timestamps?.start || !timestamps?.end) {
    presenceEls.spotifyProgressFill.style.width = '0%';
    presenceEls.spotifyCurrentTime.textContent = '0:00';
    presenceEls.spotifyTotalTime.textContent = '--:--';
    return;
  }

  const total = Math.max(1, Number(timestamps.end) - Number(timestamps.start));
  const elapsed = Math.max(0, Math.min(total, Date.now() - Number(timestamps.start)));
  presenceEls.spotifyProgressFill.style.width = `${(elapsed / total) * 100}%`;
  presenceEls.spotifyCurrentTime.textContent = formatDuration(elapsed);
  presenceEls.spotifyTotalTime.textContent = formatDuration(total);
}

function updateActivityTimes() {
  if (document.hidden || !profileScreen.classList.contains('active')) return;
  if (activeGameTimestamps) presenceEls.gameTime.textContent = getElapsedText(activeGameTimestamps);
  const musicProgress = document.getElementById('game-music-progress');
  if (musicProgress && !musicProgress.classList.contains('hidden') && activeGameTimestamps) {
    const start = Number(activeGameTimestamps.start);
    const end = Number(activeGameTimestamps.end);
    const total = Math.max(1, end - start);
    const elapsed = Math.max(0, Math.min(total, Date.now() - start));
    document.getElementById('game-music-fill').style.width = `${elapsed / total * 100}%`;
    document.getElementById('game-music-current').textContent = formatDuration(elapsed);
    document.getElementById('game-music-total').textContent = formatDuration(total);
  }
  if (officialSpotify && officialSpotify.isPaused) {
    const pausedDuration = officialSpotify.clientPausedAt
      ? (performance.now() - officialSpotify.clientPausedAt)
      : 5000;
    if (pausedDuration >= 5000) {
      renderPreferredActivities();
      return;
    }
  }
  updateSpotifyProgress();
}

function updateActivityCards(activities = [], spotify = null) {
  const hasSpotify = Boolean(spotify);
  const gameActivity = activities.find((activity) => activity && activity.type !== 4 && activity.name !== 'Spotify');
  const hasGame = Boolean(gameActivity);

  presenceEls.spotifyActivityCard.classList.toggle('hidden', !hasSpotify);
  presenceEls.gameActivityCard.classList.toggle('hidden', !hasGame);
  presenceEls.activitiesEmpty.classList.toggle('hidden', Boolean(hasSpotify || hasGame));

  if (hasSpotify) {
    presenceEls.spotifyTitle.textContent = spotify.song || 'Đang nghe nhạc';
    presenceEls.spotifyArtist.textContent = spotify.artist || 'Không rõ nghệ sĩ';
    presenceEls.spotifyAlbum.textContent = spotify.album ? `Album: ${spotify.album}` : '';
    activeSpotifyTimestamps = spotify.timestamps || null;
    setActivityImage(presenceEls.spotifyArt, presenceEls.spotifyArtFallback, spotify.album_art_url, `Ảnh bìa ${spotify.album || spotify.song || 'Spotify'}`);
  } else {
    activeSpotifyTimestamps = null;
  }

  if (hasGame) {
    const meta = activityTypes[gameActivity.type] || { label: 'Hoạt động', icon: '✦' };
    presenceEls.gameType.textContent = meta.label;
    presenceEls.gameTitle.textContent = gameActivity.name || 'Hoạt động đang chạy';
    presenceEls.gameDetail.textContent = gameActivity.details || '';
    presenceEls.gameState.textContent = gameActivity.state || '';
    activeGameTimestamps = gameActivity.timestamps || null;
    const hasMusicTimeline = gameActivity.type === 2 &&
      Number(activeGameTimestamps?.end) > Number(activeGameTimestamps?.start);
    document.getElementById('game-music-progress')?.classList.toggle('hidden', !hasMusicTimeline);
    presenceEls.gameTime.classList.toggle('hidden', hasMusicTimeline);
    const localFallback = getGameFallbackUrl(gameActivity);
    const imageUrl = getGameActivityImageUrl(gameActivity);
    presenceEls.gameArtFallback.textContent = meta.icon;
    setActivityImage(presenceEls.gameArt, presenceEls.gameArtFallback, imageUrl, `Ảnh ${gameActivity.name || 'hoạt động'}`, localFallback);
  } else {
    activeGameTimestamps = null;
  }

  updateActivityTimes();
  clearInterval(activityProgressTimer);
  activityProgressTimer = (hasSpotify || hasGame) ? setInterval(updateActivityTimes, 1000) : null;
}

function updatePlatformButton() {
  if (!presenceEls.clientPlatformBtn || !presenceEls.clientPlatformText) return;
  const currentSpotify = officialSpotifyAvailable ? officialSpotify : discordSpotify;
  const isPlayingSpotify = Boolean(currentSpotify && currentSpotify.isPlaying);
  const svgDot = presenceEls.clientPlatformBtn.querySelector('svg circle');

  if (isPlayingSpotify && isDiscordOnline) {
    presenceEls.clientPlatformText.textContent = `${currentDiscordPlatform} + Spotify`;
    if (svgDot) svgDot.setAttribute('fill', '#1db954');
  } else if (isPlayingSpotify) {
    presenceEls.clientPlatformText.textContent = 'Spotify';
    if (svgDot) svgDot.setAttribute('fill', '#1db954');
  } else {
    presenceEls.clientPlatformText.textContent = currentDiscordPlatform;
    if (svgDot) {
      const colors = { online: '#3ee87d', idle: '#f0b232', dnd: '#f45b69', offline: '#80848e' };
      svgDot.setAttribute('fill', colors[currentDiscordStatus] || '#80848e');
    }
  }
}

function renderPreferredActivities() {
  let activeSpotify = null;
  if (officialSpotifyAvailable) {
    if (officialSpotify && officialSpotify.isPlaying) {
      activeSpotify = officialSpotify;
    } else if (officialSpotify && officialSpotify.isPaused && !officialSpotify.isStopped) {
      const pausedDuration = officialSpotify.clientPausedAt
        ? (performance.now() - officialSpotify.clientPausedAt)
        : 5000;
      if (pausedDuration < 5000) {
        activeSpotify = officialSpotify;
      } else {
        activeSpotify = null;
      }
    }
  } else {
    activeSpotify = discordSpotify;
  }

  updateActivityCards(latestActivities, activeSpotify);
  updatePlatformButton();

  if (activeSpotify && activeSpotify.isPlaying && (!latestActivities.length || currentDiscordStatus === 'offline' || !isDiscordOnline)) {
    presenceEls.statusText.innerHTML = '<span class="inline-dot" style="background-color: #1db954; box-shadow: 0 0 8px #1db954;"></span>Đang nghe Spotify';
    presenceEls.spotifyActivityCard.classList.remove('hidden');
  }
}

const clanBadge = document.getElementById('clan-badge');
const clanBadgeIcon = document.getElementById('clan-badge-icon');
const clanBadgeTag = document.getElementById('clan-badge-tag');

const discordBadgeFlags = [
  { bit: 1 << 0, label: 'Nhân viên Discord (Discord Staff)', icon: './data/badges/discord-staff.svg' },
  { bit: 1 << 1, label: 'Chủ sở hữu máy chủ đối tác (Partnered Server Owner)', icon: './data/badges/discord-partner.svg' },
  { bit: 1 << 2, label: 'HypeSquad Events Coordinator', icon: './data/badges/hypesquad-event.svg' },
  { bit: 1 << 3, label: 'Thợ săn lỗi cấp 1 (Bug Hunter Level 1)', icon: './data/badges/bug-hunter-lv1.svg' },
  { bit: 1 << 6, label: 'HypeSquad Dũng Cảm (Bravery)', icon: './data/badges/hypesquad-bravery.svg' },
  { bit: 1 << 7, label: 'HypeSquad Lỗi Lạc (Brilliance)', icon: './data/badges/hypesquad-brilliance.svg' },
  { bit: 1 << 8, label: 'HypeSquad Cân Bằng (Balance)', icon: './data/badges/hypesquad-balance.svg' },
  { bit: 1 << 9, label: 'Người ủng hộ sớm (Early Supporter)', icon: './data/badges/early-supporter.svg' },
  { bit: 1 << 14, label: 'Thợ săn lỗi cấp 2 (Bug Hunter Level 2)', icon: './data/badges/bug-hunter-lv2.svg' },
  { bit: 1 << 17, label: 'Nhà phát triển bot xác minh sớm (Early Verified Bot Developer)', icon: './data/badges/early-verified-bot-developer.svg' },
  { bit: 1 << 18, label: 'Điều hành viên được chứng nhận (Discord Certified Moderator)', icon: './data/badges/discord-certified-moderator.svg' },
  { bit: 1 << 22, label: 'Nhà phát triển tích cực (Active Developer)', icon: './data/badges/active-developer.svg' },
];

function renderDiscordBadges(user) {
  if (!presenceEls.publicFlags) return;
  const flags = Number(user?.public_flags) || 0;
  const badges = [];

  // 1. Bitfield badges decoded from public_flags
  for (const badge of discordBadgeFlags) {
    if ((flags & badge.bit) === badge.bit) {
      badges.push({ name: badge.label, icon: badge.icon, nitro: false });
    }
  }

  // Decorations and animated avatars do not establish subscription or boost
  // tenure. Lanyard does not expose the complete Discord profile badge list;
  // render only badges supported by the public flags rather than inventing them.

  if (!badges.length) {
    presenceEls.publicFlags.innerHTML = '<span class="discord-badge empty">Không có huy hiệu</span>';
    return;
  }

  presenceEls.publicFlags.innerHTML = badges.map((badge) => `
    <span class="discord-badge ${badge.nitro ? 'nitro' : ''}" data-tooltip="${badge.name}" aria-label="${badge.name}">
      <img src="${badge.icon}" alt="${badge.name}">
    </span>
  `).join('');
}

function updateClanBadge(primaryGuild) {
  if (!clanBadge) return;
  if (primaryGuild && primaryGuild.tag && primaryGuild.identity_enabled !== false) {
    clanBadge.style.display = 'inline-flex';
    if (clanBadgeTag) clanBadgeTag.textContent = primaryGuild.tag;

    if (primaryGuild.badge && primaryGuild.identity_guild_id) {
      const badgeUrl = `https://cdn.discordapp.com/clan-badges/${primaryGuild.identity_guild_id}/${primaryGuild.badge}.png?size=32`;
      if (clanBadgeIcon) {
        clanBadgeIcon.src = badgeUrl;
        clanBadgeIcon.style.display = 'inline-block';
      }
    } else if (clanBadgeIcon) {
      clanBadgeIcon.style.display = 'none';
    }

    clanBadge.title = `Clan: ${primaryGuild.tag} (Guild ID: ${primaryGuild.identity_guild_id || ''})`;
    clanBadge.dataset.guildId = primaryGuild.identity_guild_id || '';
  } else {
    clanBadge.style.display = 'none';
  }
}

function updateMetaFields(data, user) {
  renderDiscordBadges(user);
  updateClanBadge(user?.primary_guild);
}

function setLocalDecoration() {
  const randomImage = DECORATIONS[Math.floor(Math.random() * DECORATIONS.length)];
  presenceEls.decoration.src = `./data/decoration/${randomImage}`;
  presenceEls.decoration.dataset.source = 'local';
}

function setDiscordDecoration(urls) {
  if (!urls.length) {
    delete presenceEls.decoration.dataset.staticUrl;
    delete presenceEls.decoration.dataset.animUrl;
    if (presenceEls.decoration.dataset.source !== 'local') setLocalDecoration();
    return;
  }
  const staticUrl = urls[0];
  const animUrl = urls[1] || urls[0];
  if (presenceEls.decoration.dataset.source === 'discord' && presenceEls.decoration.dataset.staticUrl === staticUrl) {
    return;
  }

  let index = 0;
  presenceEls.decoration.dataset.source = 'discord';
  presenceEls.decoration.dataset.staticUrl = staticUrl;
  presenceEls.decoration.dataset.animUrl = animUrl;
  presenceEls.decoration.dataset.activeUrl = staticUrl;
  presenceEls.decoration.onerror = () => {
    index += 1;
    if (urls[index]) {
      presenceEls.decoration.dataset.activeUrl = urls[index];
      presenceEls.decoration.src = urls[index];
    } else {
      presenceEls.decoration.onerror = null;
      delete presenceEls.decoration.dataset.activeUrl;
      delete presenceEls.decoration.dataset.staticUrl;
      delete presenceEls.decoration.dataset.animUrl;
      setLocalDecoration();
    }
  };
  presenceEls.decoration.src = staticUrl;
}

// Animate Discord Nitro avatar decoration on hover (zero idle WebP decoding CPU, just like Discord Desktop)
(() => {
  const avatarWrap = document.querySelector('.avatar-wrap');
  if (!avatarWrap || !presenceEls.decoration) return;
  avatarWrap.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    const dec = presenceEls.decoration;
    if (dec.dataset.source === 'discord' && dec.dataset.animUrl && dec.dataset.activeUrl !== dec.dataset.animUrl) {
      dec.dataset.activeUrl = dec.dataset.animUrl;
      dec.src = dec.dataset.animUrl;
    }
  }, { passive: true });
  avatarWrap.addEventListener('pointerleave', () => {
    const dec = presenceEls.decoration;
    if (dec.dataset.source === 'discord' && dec.dataset.staticUrl && dec.dataset.activeUrl !== dec.dataset.staticUrl) {
      dec.dataset.activeUrl = dec.dataset.staticUrl;
      dec.src = dec.dataset.staticUrl;
    }
  }, { passive: true });
})();

const vietnamClockFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
function formatVietnamTime() {
  const parts = vietnamClockFormatter.formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  return `VN ${get('hour')}:${get('minute')}:${get('second')} ${get('dayPeriod')}`;
}

let vietnamClockTimer = null;
let profileTypingTimer = null;
let decorationRotateTimer = null;
let profileTypingWordIndex = 0;
let profileTypingCharIndex = 0;
let profileTypingDeleting = false;

function updateVietnamClock() {
  if (document.hidden || !isProfileActive || document.body.classList.contains('wallpaper-peek-mode')) return;
  const nextTime = formatVietnamTime();
  if (presenceEls.updated.textContent !== nextTime) {
    presenceEls.updated.textContent = nextTime;
  }
}

function stepProfileNameTyping() {
  profileTypingTimer = null;
  const target = presenceEls.typingName;
  const identitySec = target?.closest('.identity-section');
  if (!target || document.hidden || !isProfileActive || document.body.classList.contains('wallpaper-peek-mode')) {
    identitySec?.classList.remove('is-typing');
    return;
  }
  const word = profileTypingWords[profileTypingWordIndex];
  target.textContent = word.slice(0, profileTypingCharIndex);

  const typeSpeed = Math.max(55, Math.min(95, Math.floor(820 / word.length)));
  const deleteSpeed = Math.max(35, Math.min(55, Math.floor(460 / word.length)));

  if (!profileTypingDeleting && profileTypingCharIndex < word.length) {
    identitySec?.classList.add('is-typing');
    profileTypingCharIndex += 1;
    profileTypingTimer = setTimeout(stepProfileNameTyping, typeSpeed);
    return;
  }
  if (!profileTypingDeleting) {
    identitySec?.classList.remove('is-typing');
    profileTypingDeleting = true;
    profileTypingTimer = setTimeout(stepProfileNameTyping, profileTypingWordIndex === 0 ? 2200 : 1400);
    return;
  }
  if (profileTypingCharIndex > 0) {
    identitySec?.classList.add('is-typing');
    profileTypingCharIndex -= 1;
    profileTypingTimer = setTimeout(stepProfileNameTyping, deleteSpeed);
    return;
  }
  profileTypingDeleting = false;
  profileTypingWordIndex = (profileTypingWordIndex + 1) % profileTypingWords.length;
  profileTypingTimer = setTimeout(stepProfileNameTyping, 450);
}

let spotifySocket = null;
let spotifyReconnectTimer = null;
let discordSocket = null;
let discordReconnectTimer = null;
let discordHeartbeat = null;

function connectSpotifyWS() {
  clearTimeout(spotifyReconnectTimer);
  if (spotifySocket) {
    spotifySocket.onopen = spotifySocket.onmessage = spotifySocket.onerror = spotifySocket.onclose = null;
    spotifySocket.close();
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${window.location.host}/ws/spotify`);
  spotifySocket = ws;

  ws.onopen = () => {
    // Wait for a valid status before preferring this source over Discord.
    if (spotifyFallbackTimer) {
      clearInterval(spotifyFallbackTimer);
      spotifyFallbackTimer = null;
    }
  };

  ws.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload) {
        payload.clientReceivedAt = performance.now();
        if (payload.isPaused) {
          payload.clientPausedAt = (officialSpotify && officialSpotify.clientPausedAt) || performance.now();
        } else {
          payload.clientPausedAt = null;
        }
      }
      officialSpotifyAvailable = Boolean(payload && !payload.error && !payload.rateLimited);
      officialSpotify = payload && (payload.isPlaying || payload.isPaused) && !payload.isStopped ? payload : null;
      renderPreferredActivities();
    } catch (error) {
      console.warn('Invalid Spotify WebSocket payload:', error);
    }
  };

  const fetchSpotifyFallback = async () => {
    if (document.hidden) return;
    try {
      const response = await fetch('/api/spotify', { cache: 'no-store' });
      if (!response.ok) throw new Error(`Spotify fallback failed: ${response.status}`);
      const payload = await response.json();
      if (payload) {
        payload.clientReceivedAt = performance.now();
        if (payload.isPaused) {
          payload.clientPausedAt = (officialSpotify && officialSpotify.clientPausedAt) || performance.now();
        } else {
          payload.clientPausedAt = null;
        }
      }
      officialSpotifyAvailable = Boolean(payload && !payload.error && !payload.rateLimited);
      officialSpotify = payload && (payload.isPlaying || payload.isPaused) && !payload.isStopped ? payload : null;
      renderPreferredActivities();
    } catch (error) {
      console.warn('Spotify fallback unavailable:', error);
      officialSpotify = null;
      officialSpotifyAvailable = false;
      renderPreferredActivities();
    }
  };
  const startSpotifyFallback = () => {
    if (spotifyFallbackTimer) return;
    fetchSpotifyFallback();
    spotifyFallbackTimer = setInterval(fetchSpotifyFallback, 10000);
  };

  ws.onerror = () => {
    officialSpotify = null;
    officialSpotifyAvailable = false;
    startSpotifyFallback();
    renderPreferredActivities();
  };

  ws.onclose = () => {
    officialSpotify = null;
    officialSpotifyAvailable = false;
    startSpotifyFallback();
    renderPreferredActivities();
    spotifyReconnectTimer = setTimeout(connectSpotifyWS, 3000);
  };
}

// Defer background presence sockets briefly so initial terminal entrance animates at locked 60/120fps
setTimeout(() => {
  connectSpotifyWS();
  connectDiscordSocket();
}, 680);

async function fetchDiscordPresence(force = false) {
  try {
    const response = await fetch(`${LANYARD_API_BASE}/v1/users/${DISCORD_USER_ID}`, { cache: 'no-store' });
    const payload = await response.json();
    if (!payload.success) throw new Error('Lanyard returned unsuccessful response');

    if (discordSocketReady && !force) return;
    applyDiscordPresence(payload.data);
  } catch (error) {
    if (discordSocketReady) return;
    console.warn('Unable to retrieve Discord presence:', error);
  }
}

function applyDiscordPresence(data) {
    if (!data?.discord_user) return;
    const user = data.discord_user;
    const status = setStatusClass(data.discord_status);
    currentDiscordStatus = status;
    isDiscordOnline = status !== 'offline';
    const statusLabel = statusLabels[status] || 'Đang offline';
    const clientText = getClientText(data);
    const customStatusText = getCustomStatusText(findCustomStatus(data.activities));
    const activities = Array.isArray(data.activities) ? data.activities : [];
    const spotify = data.listening_to_spotify && data.spotify ? data.spotify : null;
    const avatarUrl = getAvatarUrl(user);
    const discordDecorationUrls = getDiscordDecorationUrls(user);

    profileTypingWords[0] = user.global_name || user.display_name || 'Leman';
    presenceEls.username.textContent = user.username || 'lemanh1231';
    presenceEls.customStatusLine.textContent = customStatusText || '...';
    presenceEls.statusText.innerHTML = `<span class="inline-dot ${status}"></span>${statusLabel}`;
    currentDiscordPlatform = clientText || (status === 'offline' ? 'Offline' : 'Online');
    updatePlatformButton();
    updateVietnamClock();
    if (avatarUrl && presenceEls.avatar.dataset.activeUrl !== avatarUrl) {
      presenceEls.avatar.dataset.activeUrl = avatarUrl;
      presenceEls.avatar.src = avatarUrl;
    }

    setDiscordDecoration(discordDecorationUrls);

    latestActivities = activities;
    discordSpotify = spotify;
    renderPreferredActivities();
    updateMetaFields(data, user);
}
let discordSocketReady = false;
function connectDiscordSocket() {
  clearTimeout(discordReconnectTimer);
  clearInterval(discordHeartbeat);
  discordSocketReady = false;
  if (discordSocket) {
    discordSocket.onmessage = discordSocket.onclose = discordSocket.onerror = null;
    discordSocket.close();
  }
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(`${protocol}//${location.host}/socket`);
  discordSocket = socket;
  socket.onmessage = event => {
    try {
      const message = JSON.parse(event.data);
      if (message.op === 1) {
        socket.send(JSON.stringify({op: 2, d: {subscribe_to_id: DISCORD_USER_ID}}));
        clearInterval(discordHeartbeat);
        discordHeartbeat = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({op: 3}));
        }, Math.max(1000, Number(message.d?.heartbeat_interval) || 30000));
      } else if (message.op === 0 && message.d?.discord_user) {
        discordSocketReady = true;
        applyDiscordPresence(message.d);
      }
    } catch (error) { console.warn('Discord update failed:', error); }
  };
  socket.onclose = () => {
    discordSocketReady = false;
    clearInterval(discordHeartbeat);
    fetchDiscordPresence();
    discordReconnectTimer = setTimeout(connectDiscordSocket, 5000);
  };
  socket.onerror = () => socket.close();
}
fetchDiscordPresence();
setInterval(() => { if (!document.hidden && !discordSocketReady) fetchDiscordPresence(); }, 6000);

// Mobile Chrome can freeze background tabs without promptly closing sockets.
function syncPageAnimationVisibility() {
  document.documentElement.classList.toggle('page-backgrounded', document.hidden);
}
document.addEventListener('visibilitychange', syncPageAnimationVisibility);
// Chrome can restore a frozen/BFCache page without the visibility sequence
// expected by the old handler. Reconcile on restoration and window focus too.
function restorePageAnimations() {
  syncPageAnimationVisibility();
  requestAnimationFrame(syncPageAnimationVisibility);
}
window.addEventListener('pageshow', restorePageAnimations);
window.addEventListener('focus', restorePageAnimations);
document.addEventListener('resume', restorePageAnimations);
syncPageAnimationVisibility();

// Recreate both streams on resume instead of trusting their old ready state.
let lastPresenceResume = -Infinity;
function resumePresence() {
  if (document.visibilityState === 'hidden') return;
  const now = performance.now();
  if (now - lastPresenceResume < 1000) return;
  lastPresenceResume = now;
  connectSpotifyWS();
  connectDiscordSocket();
  fetchDiscordPresence(true);
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') resumePresence();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) resumePresence();
});
window.addEventListener('online', resumePresence);

function rotateDecoration() {
  if (document.hidden || !isProfileActive || document.body.classList.contains('wallpaper-peek-mode')) return;
  if (presenceEls.decoration.dataset.source === 'discord') return;
  setLocalDecoration();
}

function startProfileCardLoops() {
  if (document.hidden || !isProfileActive || document.body.classList.contains('wallpaper-peek-mode')) return;
  updateVietnamClock();
  if (!vietnamClockTimer) vietnamClockTimer = setInterval(updateVietnamClock, 1000);
  if (!profileTypingTimer) stepProfileNameTyping();
  if (!decorationRotateTimer) decorationRotateTimer = setInterval(rotateDecoration, 30000);
}

function stopProfileCardLoops() {
  if (vietnamClockTimer) { clearInterval(vietnamClockTimer); vietnamClockTimer = null; }
  if (profileTypingTimer) { clearTimeout(profileTypingTimer); profileTypingTimer = null; }
  if (decorationRotateTimer) { clearInterval(decorationRotateTimer); decorationRotateTimer = null; }
}

function startProfileBackgroundLoops() {
  if (document.hidden || !isProfileActive) return;
  startProfileCardLoops();
  if (typeof startWallpaperTimer === 'function') startWallpaperTimer();
}

function stopProfileBackgroundLoops() {
  stopProfileCardLoops();
  if (typeof stopWallpaperTimer === 'function') stopWallpaperTimer();
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopProfileBackgroundLoops();
  else if (isProfileActive) startProfileBackgroundLoops();
});

let isTerminalWarping = false;
function enterConsole(mode = 'workspace') {
  if (isTerminalWarping || !terminalScreen.classList.contains('active')) return;
  const exitMode = typeof mode === 'string' ? mode : 'workspace';
  document.dispatchEvent(new Event('sensei-authenticate'));
  clearTimeout(introTimer);
  if (terminalRenderRaf !== null) {
    cancelAnimationFrame(terminalRenderRaf);
    terminalRenderRaf = null;
  }
  if (scrollRafId !== null) {
    cancelAnimationFrame(scrollRafId);
    scrollRafId = null;
  }
  cmdTabsState.forEach((tab) => {
    clearTimeout(tab.typeTimer);
    if (tab.planaAbort) {
      try { tab.planaAbort.abort(); } catch (_) {}
      tab.planaAbort = null;
    }
    tab.typing = false;
    tab.planaPending = false;
    tab.planaLastReply = '';
    tab.planaSession = '';
    tab.planaToken = '';
    tab.planaCrypto = null;
  });
  kittyState.warpingOut = true;
  if (kittyState.rafId !== null) {
    cancelAnimationFrame(kittyState.rafId);
    kittyState.rafId = null;
  }
  if (kittyCtx && kittyState.winW > 0 && kittyState.winH > 0) {
    kittyCtx.clearRect(0, 0, kittyState.winW * kittyState.dpr, kittyState.winH * kittyState.dpr);
  }
  if (cmdInput) {
    cmdInput.classList.remove('kitty-caret-active');
  }

  const terminalWindow = document.querySelector('.cmd-window');
  const terminalAura = document.querySelector('.terminal-warp-aura');
  if (terminalScreen && terminalScreen.classList.contains('active') && terminalWindow) {
    isTerminalWarping = true;
    const finish = () => {
      showScreen(profileScreen);
      isTerminalWarping = false;
    };
    if (terminalMotionPreference.matches || !terminalWindow.animate) {
      finish();
    } else {
      // Hyprland end-4 windowsOut / specialWorkspace / workspaces curves
      let outFrames;
      let outDuration = 240;
      if (exitMode === 'close') {
        // windowsOut, 1, 3, md3_accel, popin 60%
        outFrames = [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
          { opacity: 0, transform: 'translate3d(0, 8px, 0) scale3d(0.64, 0.64, 1)' },
        ];
        outDuration = 220;
      } else if (exitMode === 'minimize') {
        // specialWorkspace, 1, 3, md3_accel, slidevert
        outFrames = [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
          { opacity: 0, transform: 'translate3d(0, 56px, 0) scale3d(0.82, 0.82, 1)' },
        ];
        outDuration = 240;
      } else if (exitMode === 'warp') {
        outFrames = [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
          { opacity: 0, transform: 'translate3d(0, -44px, 0) scale3d(0.82, 0.82, 1)' },
        ];
        outDuration = 230;
      } else {
        // Workspace switch handoff (Workspace 1 -> Workspace 2)
        outFrames = [
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale3d(1, 1, 1)' },
          { opacity: 0, transform: 'translate3d(0, -32px, 0) scale3d(0.88, 0.88, 1)' },
        ];
        outDuration = 250;
      }
      if (terminalAura && terminalAura.animate) {
        terminalAura.animate([{ opacity: 0.85 }, { opacity: 0 }], {
          duration: outDuration,
          easing: HYPR_EASINGS.md3Accel,
        });
      }
      const animation = terminalWindow.animate(outFrames, {
        duration: outDuration,
        easing: HYPR_EASINGS.md3Accel,
        fill: 'forwards',
      });
      animation.finished.then(finish, finish).finally(() => animation.cancel());
    }
  } else {
    showScreen(profileScreen);
  }
}

['page-one-link', 'page-two-link'].forEach((id) => {
  const element = document.getElementById(id);
  if (!element) return;
  element.addEventListener('click', (event) => event.preventDefault());
});

const colorTool = {
  page: document.getElementById('tab-colorizer'),
  profile: document.querySelector('.profile-console'),
  open: document.getElementById('mal-link'),
  back: document.getElementById('color-back'),
  text: document.getElementById('tc-input-text'),
  effect: document.getElementById('tc-effect'),
  font: document.getElementById('tc-font'),
  size: document.getElementById('tc-size'),
  c1: document.getElementById('tc-color-1'),
  c2: document.getElementById('tc-color-2'),
  c3: document.getElementById('tc-color-3'),
  bold: document.getElementById('tc-bold'),
  italic: document.getElementById('tc-italic'),
  word: document.getElementById('tc-word'),
  colorLabels: [...document.querySelectorAll('.color-picks label')],
  preview: document.getElementById('tc-preview'),
  output: document.getElementById('tc-output'),
  copy: document.getElementById('tc-copy'),
};

const BOT_STATUS_ENDPOINTS = [
  `${window.location.origin}/api/public-status`,
];
const BOT_STATUS_REFRESH_MS = 15000;
let botStatusTimer = null;
let activeBotStatusApi = null;

const botPage = {
  page: document.getElementById('tab-bot'),
  open: document.getElementById('page-two-link'),
  back: document.getElementById('bot-back'),
  avatar: document.getElementById('bot-avatar'),
  banner: document.getElementById('bot-banner-img'),
  statusDot: document.getElementById('bot-status-dot'),
  statusText: document.getElementById('bot-status-text'),
  pageTitle: document.getElementById('bot-page-title'),
  name: document.getElementById('bot-display-name'),
  customStatus: document.getElementById('bot-custom-status'),
  activityIcon: document.getElementById('bot-activity-icon'),
  hero: document.querySelector('.bot-hero'),
  invite: document.getElementById('bot-invite-link'),
  updatedAt: document.getElementById('bot-updated-at'),
  ping: document.getElementById('bot-ping'),
  servers: document.getElementById('bot-servers'),
  playing: document.getElementById('bot-playing'),
  connected: document.getElementById('bot-connected'),
  runtime: document.getElementById('bot-runtime'),
  lavalink: document.getElementById('bot-lavalink'),
};

let activeInnerPage = null;

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16));
}

function rgbToHex([r, g, b]) {
  return [r, g, b].map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function lerpColor(start, end, step, total) {
  const ratio = total <= 1 ? 0 : step / (total - 1);
  return start.map((value, index) => value + (end[index] - value) * ratio);
}

function hslToRgbHex(h, s = 1, l = 0.62) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (h % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0, g1 = 0, b1 = 0;
  if (hp < 1) [r1, g1, b1] = [c, x, 0];
  else if (hp < 2) [r1, g1, b1] = [x, c, 0];
  else if (hp < 3) [r1, g1, b1] = [0, c, x];
  else if (hp < 4) [r1, g1, b1] = [0, x, c];
  else if (hp < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const m = l - c / 2;
  return rgbToHex([(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255]);
}

function colorAt(index, total, effect) {
  const first = hexToRgb(colorTool.c1.value);
  const mid = hexToRgb(colorTool.c2.value);
  const last = hexToRgb(colorTool.c3.value);
  if (effect === 'solid') return rgbToHex(first);
  if (effect === 'rainbow') {
    const hue = Math.round((index / Math.max(1, total)) * 300);
    return hslToRgbHex(hue, 1, 0.62);
  }
  if (effect === 'three') {
    const half = Math.max(1, Math.floor((total - 1) / 2));
    return index <= half ? rgbToHex(lerpColor(first, mid, index, half + 1)) : rgbToHex(lerpColor(mid, last, index - half, total - half));
  }
  if (effect === 'mirror') {
    const half = Math.max(1, Math.floor((total - 1) / 2));
    return index <= half ? rgbToHex(lerpColor(first, mid, index, half + 1)) : rgbToHex(lerpColor(mid, first, index - half, total - half));
  }
  return rgbToHex(lerpColor(first, last, index, total));
}

function updateColorPickState() {
  if (!colorTool.effect) return;
  const effect = colorTool.effect.value;
  const enabledMap = {
    two: [true, false, true],
    mirror: [true, true, false],
    three: [true, true, true],
    solid: [true, false, false],
    random: [false, false, false],
    rainbow: [false, false, false],
  };
  const enabled = enabledMap[effect] || [true, true, true];
  colorTool.colorLabels.forEach((label, index) => {
    label.classList.toggle('disabled', !enabled[index]);
    const input = label.querySelector('input');
    if (input) input.disabled = !enabled[index];
  });
  colorTool.word.closest('label')?.classList.toggle('disabled', effect !== 'random');
  colorTool.word.disabled = effect !== 'random';
}

function buildUnityRichText() {
  if (!colorTool.text || !colorTool.effect) return;
  updateColorPickState();
  const raw = colorTool.text.value || '';
  const effect = colorTool.effect.value;
  const tokens = effect === 'random' && colorTool.word.checked ? raw.split(/(\s+)/) : [...raw];
  const visibleTokens = tokens.filter((token) => token.trim()).length || raw.length || 1;
  let visibleIndex = 0;
  let html = '';
  let rich = '';

  tokens.forEach((token, index) => {
    if (!token.trim()) {
      html += token;
      rich += token;
      return;
    }
    const color = effect === 'random'
      ? rgbToHex([Math.random() * 255, Math.random() * 255, Math.random() * 255])
      : colorAt(visibleIndex, visibleTokens, effect);
    html += `<span style="color:#${color}">${token}</span>`;
    rich += `<color=#${color}>${token}</color>`;
    visibleIndex += 1;
  });

  if (colorTool.font.value) {
    html = `<span style="font-family:${colorTool.font.value}">${html}</span>`;
  }
  if (colorTool.size.value !== '0') {
    html = `<span style="font-size:${colorTool.size.value}px">${html}</span>`;
    rich = `<size=${colorTool.size.value}>${rich}</size>`;
  }
  if (colorTool.italic.checked) {
    html = `<i>${html}</i>`;
    rich = `<i>${rich}</i>`;
  }
  if (colorTool.bold.checked) {
    html = `<b>${html}</b>`;
    rich = `<b>${rich}</b>`;
  }

  colorTool.preview.innerHTML = html || 'Preview sẽ hiện ở đây';
  colorTool.output.value = rich;
}

function showInnerPage(page, afterShow) {
  if (!page) return;
  resetCardPointer();
  activeInnerPage?.classList.add('hidden');
  activeInnerPage?.classList.remove('leaving');
  activeInnerPage = page;
  page.style.setProperty('--tilt-x', '0deg');
  page.style.setProperty('--tilt-y', '0deg');
  document.body.classList.add('color-page-active');
  colorTool.profile.classList.remove('slide-to-home');
  colorTool.profile.classList.add('slide-to-color', 'page-mode');
  page.classList.remove('hidden', 'leaving');
  afterShow?.();
  setTimeout(() => {
    colorTool.profile.classList.remove('slide-to-color');
    resetCardPointer();
  }, 760);
}

function hideInnerPage(page) {
  if (!page) return;
  resetCardPointer();
  page.classList.add('leaving');
  colorTool.profile.classList.remove('slide-to-color');
  colorTool.profile.classList.add('slide-to-home');
  setTimeout(() => {
    document.body.classList.remove('color-page-active');
    colorTool.profile.classList.remove('page-mode', 'slide-to-home');
    page.classList.add('hidden');
    page.classList.remove('leaving');
    if (activeInnerPage === page) activeInnerPage = null;
    resetCardPointer();
  }, 560);
}

function showColorPage() {
  showInnerPage(colorTool.page, buildUnityRichText);
}

function hideColorPage() {
  hideInnerPage(colorTool.page);
}

function setText(element, value) {
  if (element) {
    const text = String(value ?? '');
    if (element.textContent !== text) element.textContent = text;
  }
}

function setBotStatusDot(status = 'offline') {
  if (!botPage.statusDot) return;
  botPage.statusDot.className = `bot-status-dot ${status}`;
}

function formatUpdatedAt(value) {
  const date = value ? new Date(value) : new Date();
  return `Cập nhật ${date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
}

function getBotActivityType(customStatus, playingTracks) {
  if (Array.isArray(playingTracks) && playingTracks.length > 0) {
    return 'listening';
  }
  const text = (customStatus || '').trim().toLowerCase();
  if (!text) {
    return 'custom';
  }
  if (
    text.startsWith('đang xem') ||
    text.startsWith('xem phim') ||
    text.startsWith('xem ') ||
    text.startsWith('watching') ||
    text.includes('đang xem') ||
    text.includes('watching') ||
    text.includes('date a live') ||
    text.includes('anime') ||
    text.includes('movie') ||
    text.includes('netflix') ||
    text.includes('bilibili')
  ) {
    return 'watching';
  }
  if (
    text.startsWith('đang stream') ||
    text.startsWith('stream') ||
    text.startsWith('streaming') ||
    text.startsWith('đang phát trực tiếp') ||
    text.startsWith('phát trực tiếp') ||
    text.includes('streaming') ||
    text.includes('stream') ||
    text.includes('twitch') ||
    text.includes('live')
  ) {
    return 'streaming';
  }
  if (
    text.startsWith('đang thi đấu') ||
    text.startsWith('thi đấu') ||
    text.startsWith('competing') ||
    text.includes('thi đấu') ||
    text.includes('competing') ||
    text.includes('tournament') ||
    text.includes('esports')
  ) {
    return 'competing';
  }
  if (
    text.startsWith('đang nghe') ||
    text.startsWith('nghe') ||
    text.startsWith('listening') ||
    text.includes('đang nghe') ||
    text.includes('listening to') ||
    text.includes('spotify') ||
    text.includes('soundcloud')
  ) {
    return 'listening';
  }
  if (
    text.startsWith('đang chơi') ||
    text.startsWith('chơi') ||
    text.startsWith('playing') ||
    text.includes('đang chơi') ||
    text.includes('playing ') ||
    text.includes('game')
  ) {
    return 'playing';
  }
  return 'custom';
}

function getActivityIconHtml(type) {
  switch (type) {
    case 'watching':
      return `<svg class="act-svg act-watching" viewBox="0 0 20 20" fill="none" aria-label="Đang xem">
        <rect x="2" y="3.5" width="16" height="11" rx="2.5" stroke="#38bdf8" stroke-width="1.6"/>
        <polygon points="8.5,6.5 13.5,9 8.5,11.5" fill="#38bdf8"/>
        <path d="M7 17.5H13M10 14.5V17.5" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;
    case 'streaming':
      return `<svg class="act-svg act-streaming" viewBox="0 0 20 20" fill="none" aria-label="Đang stream">
        <rect x="2" y="4.5" width="11" height="11" rx="2" stroke="#a855f7" stroke-width="1.6"/>
        <polygon points="14,8 18,5.5 18,14.5 14,12" fill="#a855f7"/>
        <circle cx="5" cy="7.5" r="1.5" fill="#ef4444" class="stream-live-beacon"/>
      </svg>`;
    case 'competing':
      return `<svg class="act-svg act-competing" viewBox="0 0 20 20" fill="none" aria-label="Đang thi đấu">
        <path d="M6 3.5H14V8C14 10.2091 12.2091 12 10 12C7.79086 12 6 10.2091 6 8V3.5Z" stroke="#fbbf24" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M6 5.5H3.5C2.67157 5.5 2 6.17157 2 7C2 8.5 3.5 9.5 6 9.5M14 5.5H16.5C17.3284 5.5 18 6.17157 18 7C18 8.5 16.5 9.5 14 9.5" stroke="#fbbf24" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M10 12V15.5M7 17.5H13" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;
    case 'playing':
      return `<svg class="act-svg act-playing" viewBox="0 0 20 20" fill="none" aria-label="Đang chơi">
        <path d="M5.5 6H14.5C16.433 6 18 7.567 18 9.5C18 11.2 16.8 14.5 15.5 15.5C14.5 16.3 13.2 14.5 12.5 13.5H7.5C6.8 14.5 5.5 16.3 4.5 15.5C3.2 14.5 2 11.2 2 9.5C2 7.567 3.567 6 5.5 6Z" stroke="#4ade80" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M6 9.5V11.5M5 10.5H7M13 10H13.01M15 11H15.01" stroke="#4ade80" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;
    case 'custom':
      return `<svg class="act-svg act-custom" viewBox="0 0 20 20" fill="none" aria-label="Trạng thái">
        <path d="M3 5.5C3 4.39543 3.89543 3.5 5 3.5H15C16.1046 3.5 17 4.39543 17 5.5V12.5C17 13.6046 16.1046 14.5 15 14.5H8.5L5 17V14.5H5C3.89543 14.5 3 13.6046 3 12.5V5.5Z" stroke="#7ee0ff" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="7" cy="9" r="0.9" fill="#7ee0ff"/>
        <circle cx="10" cy="9" r="0.9" fill="#7ee0ff"/>
        <circle cx="13" cy="9" r="0.9" fill="#7ee0ff"/>
      </svg>`;
    case 'listening':
    default:
      return `<span class="bot-audio-eq-wave" aria-label="Đang nghe">
        <span></span><span></span><span></span>
      </span>`;
  }
}

function renderBotStatus(data) {
  const bot = data.bot || data.discord || {};
  const music = data.music || data.stats || data;
  const lavalink = data.lavalink || data.lavalinkStats || {};
  const nodes = lavalink.nodes || [];
  const status = bot.status || 'offline';
  const onlineNodes = Number.isFinite(Number(lavalink.onlineCount))
    ? Number(lavalink.onlineCount)
    : Number.isFinite(Number(lavalink.nodesOnline))
      ? Number(lavalink.nodesOnline)
      : nodes.filter(node => node.online !== false).length;
  const lavalinkText = onlineNodes > 0
    ? `Đang chạy: ${onlineNodes} node・Online`
    : 'Đang chạy: 0 node・Offline';

  const botAvatar = bot.avatar || bot.avatarUrl || data.avatar;
  const botName = bot.name || bot.username || data.botName;
  const serverCount = music.servers ?? music.serverCount ?? music.guilds ?? data.servers;
  const ping = music.ping ?? music.latency ?? data.ping;
  const runtime = music.runtime || music.uptime || data.runtime;
  const playingTracks = Array.isArray(music.playingTracks) ? music.playingTracks : [];
  if (botPage.avatar && botAvatar) botPage.avatar.src = botAvatar;
  if (botPage.banner) {
    const bannerUrl = bot.banner || data.banner || './data/bot-banner.jpg?v=plana-arona-face-v4';
    if (botPage.banner.getAttribute('src') !== bannerUrl) {
      botPage.banner.src = bannerUrl;
    }
  }
  setBotStatusDot(status);
  setText(botPage.statusText, `${status.toUpperCase()}${bot.tag ? ` • ${bot.tag}` : ''}`);
  setText(botPage.name, botName || 'Plana_music');

  const activityType = getBotActivityType(bot.customStatus, playingTracks);
  if (botPage.activityIcon) {
    botPage.activityIcon.className = `bot-activity-icon type-${activityType}`;
    botPage.activityIcon.innerHTML = getActivityIconHtml(activityType);
  }

  if (botPage.customStatus) {
    if (playingTracks.length > 1) {
      const latest = playingTracks[playingTracks.length - 1];
      const others = playingTracks.length - 1;
      const tooltip = playingTracks
        .map(track => `• ${track.guildName}: ${track.title}`)
        .join('\n');
      const badge = document.createElement('span');
      badge.className = 'bot-badge';
      badge.style.cssText = 'font-size:0.78em;opacity:0.85;background:rgba(255,255,255,0.15);padding:2px 6px;border-radius:4px;margin-left:4px;';
      badge.textContent = `(+${others} phòng khác)`;
      botPage.customStatus.replaceChildren(document.createTextNode(`${latest.title} `), badge);
      botPage.customStatus.setAttribute('title', tooltip);
    } else if (playingTracks.length === 1) {
      botPage.customStatus.textContent = playingTracks[0].title;
      botPage.customStatus.removeAttribute('title');
    } else {
      setText(botPage.customStatus, bot.customStatus || 'Không có custom status');
      botPage.customStatus.removeAttribute('title');
    }
  }
  setText(botPage.ping, `${ping ?? '--'}ms`);
  if (botPage.ping && Number.isFinite(Number(ping))) {
    const numPing = Number(ping);
    if (numPing < 150) {
      botPage.ping.style.color = '#00e5ff';
    } else if (numPing < 300) {
      botPage.ping.style.color = '#ffd166';
    } else {
      botPage.ping.style.color = '#ff6b9d';
    }
  }
  setText(botPage.servers, serverCount ?? '--');
  setText(botPage.playing, `${music.playingRooms ?? '--'} phòng`);
  setText(botPage.connected, `${music.connectedRooms ?? '--'} phòng`);
  setText(botPage.runtime, runtime || '--');

  if (botPage.lavalink) {
    botPage.lavalink.textContent = lavalinkText;
    if (onlineNodes > 0) {
      botPage.lavalink.classList.add('lavalink-online');
      botPage.lavalink.classList.remove('lavalink-offline');
    } else {
      botPage.lavalink.classList.add('lavalink-offline');
      botPage.lavalink.classList.remove('lavalink-online');
    }
  }

  setText(botPage.updatedAt, formatUpdatedAt(data.updatedAt));

  if (botPage.invite && bot.inviteUrl) {
    botPage.invite.href = bot.inviteUrl;
    botPage.invite.classList.remove('disabled');
  }
}

function renderBotStatusError() {
  setBotStatusDot('offline');
  setText(botPage.statusText, 'ĐANG CHỜ • Public status chưa sẵn sàng');
  if (botPage.activityIcon) {
    botPage.activityIcon.className = 'bot-activity-icon type-custom';
    botPage.activityIcon.innerHTML = getActivityIconHtml('custom');
  }
  setText(botPage.customStatus, 'Bot đang khởi động hoặc chưa mở public status');
  setText(botPage.updatedAt, 'Sẽ tự động thử lại sau ít phút');
}

async function requestBotStatus(endpoint) {
  const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Status ${response.status}`);
  const data = await response.json();
  if (!data.ok) throw new Error(data.message || 'Bot API not ready');
  activeBotStatusApi = endpoint;
  return data;
}

let botStatusRequestPending = false;
async function fetchBotStatus() {
  if (document.hidden || botStatusRequestPending) return;
  botStatusRequestPending = true;
  try {
    const endpoints = activeBotStatusApi
      ? [activeBotStatusApi, ...BOT_STATUS_ENDPOINTS.filter(endpoint => endpoint !== activeBotStatusApi)]
      : BOT_STATUS_ENDPOINTS;
    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const data = await requestBotStatus(endpoint);
        renderBotStatus(data);
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error('No bot API endpoint responded');
  } catch (error) {
    console.warn('Bot status fetch failed:', error);
    renderBotStatusError();
  } finally {
    botStatusRequestPending = false;
  }
}

function startBotStatusPolling() {
  fetchBotStatus();
  clearInterval(botStatusTimer);
  botStatusTimer = setInterval(fetchBotStatus, BOT_STATUS_REFRESH_MS);
}

function stopBotStatusPolling() {
  clearInterval(botStatusTimer);
  botStatusTimer = null;
}

function showBotPage() {
  showInnerPage(botPage.page, startBotStatusPolling);
}

function hideBotPage() {
  stopBotStatusPolling();
  hideInnerPage(botPage.page);
}

if (colorTool.open) colorTool.open.addEventListener('click', (event) => { event.preventDefault(); showColorPage(); });
if (colorTool.back) colorTool.back.addEventListener('click', hideColorPage);
if (botPage.open) botPage.open.addEventListener('click', (event) => { event.preventDefault(); showBotPage(); });
if (botPage.back) botPage.back.addEventListener('click', hideBotPage);
['input', 'change'].forEach((type) => {
  ['text', 'effect', 'font', 'size', 'c1', 'c2', 'c3', 'bold', 'italic', 'word'].forEach((key) => {
    colorTool[key]?.addEventListener(type, buildUnityRichText);
  });
});
colorTool.copy?.addEventListener('click', async () => {
  await navigator.clipboard.writeText(colorTool.output.value);
  colorTool.copy.textContent = 'Đã copy!';
  setTimeout(() => { colorTool.copy.textContent = 'Copy Unity Rich Text'; }, 1200);
});
// Defer initial rich-text preview build until tab-colorizer is opened or browser is idle
if (typeof requestIdleCallback === 'function') {
  requestIdleCallback(() => buildUnityRichText(), { timeout: 2500 });
} else {
  setTimeout(buildUnityRichText, 1200);
}

if (window.location.search) {
  try {
    window.history.replaceState(null, '', window.location.pathname || '/');
  } catch (e) {}
}

const interactiveCard = document.querySelector('.profile-console');
const pointerGlow = document.getElementById('pointer-glow');
let activeTiltTarget = null;
let cachedCardRect = null;
let tiltTicking = false;
let pendingPointerEvent = null;

function getTiltTarget() {
  if (!interactiveCard) return null;
  if (activeInnerPage && !activeInnerPage.classList.contains('hidden')) return activeInnerPage;
  return interactiveCard;
}

function updateCardPointer(event) {
  if (event.pointerType === 'touch' || window.innerWidth <= 880 || prefersReducedMotion()) return;
  const target = getTiltTarget();
  if (!target) return;
  if (activeTiltTarget && activeTiltTarget !== target) resetCardPointer();
  activeTiltTarget = target;
  if (!cachedCardRect) {
    cachedCardRect = target.getBoundingClientRect();
  }
  const rect = cachedCardRect;
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const px = Math.max(0, Math.min(1, x / rect.width));
  const py = Math.max(0, Math.min(1, y / rect.height));
  const tiltY = (px - 0.5) * 2.2;
  const tiltX = (0.5 - py) * 2.2;
  target.style.setProperty('--glow-x', `${(px * 100).toFixed(1)}%`);
  target.style.setProperty('--glow-y', `${(py * 100).toFixed(1)}%`);
  target.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
  target.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
  target.classList.add('interactive-hover');
}

function resetCardPointer() {
  const target = activeTiltTarget || interactiveCard;
  cachedCardRect = null;
  if (!target) return;
  target.classList.remove('interactive-hover');
  target.style.setProperty('--tilt-x', '0deg');
  target.style.setProperty('--tilt-y', '0deg');
  activeTiltTarget = null;
}

window.addEventListener('resize', () => { cachedCardRect = null; }, { passive: true });
window.addEventListener('scroll', () => { cachedCardRect = null; }, { passive: true });

function spawnCardRipple() {}
function spawnPageRipple() {}

if (interactiveCard) {
  document.addEventListener('pointermove', (event) => {
    if (!isProfileActive || isCoarsePointer || event.pointerType === 'touch' || viewportW <= 880 || document.body.classList.contains('wallpaper-peek-mode')) return;
    const target = getTiltTarget();
    if (!target || !target.contains(event.target)) {
      if (activeTiltTarget) resetCardPointer();
      return;
    }
    pendingPointerEvent = event;
    if (!tiltTicking) {
      tiltTicking = true;
      requestAnimationFrame(() => {
        if (pendingPointerEvent) {
          updateCardPointer(pendingPointerEvent);
        }
        tiltTicking = false;
      });
    }
  }, { passive: true });

  document.addEventListener('pointerover', (event) => {
    if (!isProfileActive || isCoarsePointer || event.pointerType === 'touch' || viewportW <= 880 || document.body.classList.contains('wallpaper-peek-mode')) return;
    const target = getTiltTarget();
    if (target && target.contains(event.target)) {
      activeTiltTarget = target;
      cachedCardRect = target.getBoundingClientRect();
    }
  }, { passive: true });

  document.addEventListener('pointerout', (event) => {
    if (!isProfileActive || isCoarsePointer || event.pointerType === 'touch' || viewportW <= 880 || document.body.classList.contains('wallpaper-peek-mode')) return;
    const target = activeTiltTarget;
    if (target && !target.contains(event.relatedTarget)) resetCardPointer();
  }, { passive: true });
}

// Panel Toggle (Collapse / Expand right widgets panel & Mobile Bottom Sheet)
const panelToggleBtn = document.getElementById('panelToggleBtn');
const rightPanelContainer = document.getElementById('rightPanelContainer');
const mobilePanelBackdrop = document.getElementById('mobilePanelBackdrop');
const closeMobilePanelBtn = document.getElementById('closeMobilePanelBtn');

function syncPanelPlacement() {
  const isMobile = window.innerWidth <= 880;
  if (!interactiveCard || !profileScreen || !rightPanelContainer) return;

  if (isMobile) {
    if (rightPanelContainer.parentElement !== profileScreen) {
      profileScreen.appendChild(rightPanelContainer);
    }
  } else {
    if (rightPanelContainer.parentElement !== interactiveCard) {
      interactiveCard.appendChild(rightPanelContainer);
    }
  }
}

window.addEventListener('resize', () => {
  syncPanelPlacement();
  if (window.innerWidth > 880) {
    document.body.classList.remove('mobile-panel-open');
    mobilePanelBackdrop?.classList.remove('active');
  }
});
syncPanelPlacement();

let widgetRevealAnimation = null;
function setPanelState(collapsed) {
  if (!rightPanelContainer) return;
  // A mobile tab-height animation must never survive a panel toggle.
  for (const animation of rightPanelContainer.getAnimations()) {
    if (animation.effect?.getKeyframes().some(frame => 'height' in frame)) animation.cancel();
  }
  for (const animation of interactiveCard?.getAnimations() || []) {
    if (animation.effect?.getKeyframes().some(frame => 'height' in frame)) animation.cancel();
  }
  const wasCollapsed = rightPanelContainer.classList.contains('collapsed');
  widgetRevealAnimation?.cancel();
  syncPanelPlacement();
  rightPanelContainer.classList.toggle('collapsed', collapsed);
  interactiveCard?.classList.toggle('collapsed', collapsed);
  panelToggleBtn?.classList.toggle('is-collapsed', collapsed);
  mobilePanelBackdrop?.classList.toggle('active', !collapsed);
  if (wasCollapsed && !collapsed && !prefersReducedMotion()) {
    const content = rightPanelContainer.querySelector('.right-widgets-inner');
    if (content) widgetRevealAnimation = content.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 280, easing: 'ease-out' }
    );
  }

  if (collapsed) {
    panelToggleBtn?.setAttribute('title', 'Mở rộng bảng');
    panelToggleBtn?.setAttribute('aria-label', 'Mở rộng bảng');
    document.body.classList.remove('mobile-panel-open');
  } else {
    panelToggleBtn?.setAttribute('title', 'Thu gọn bảng');
    panelToggleBtn?.setAttribute('aria-label', 'Thu gọn bảng');
    if (window.innerWidth <= 880) {
      document.body.classList.add('mobile-panel-open');
    }
  }
}

if (panelToggleBtn && rightPanelContainer) {
  panelToggleBtn.addEventListener('click', () => {
    const isCurrentlyCollapsed = rightPanelContainer.classList.contains('collapsed');
    setPanelState(!isCurrentlyCollapsed);
  });
}

if (closeMobilePanelBtn) {
  closeMobilePanelBtn.addEventListener('click', () => {
    setPanelState(true);
  });
}

if (mobilePanelBackdrop) {
  mobilePanelBackdrop.addEventListener('click', () => {
    setPanelState(true);
  });
}

// ESC key closes panel if open
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && rightPanelContainer && !rightPanelContainer.classList.contains('collapsed')) {
    setPanelState(true);
  }
});

// Mobile drag handle swipe down to close
const dragHandle = document.querySelector('.mobile-drag-handle');
const mobileHeader = document.querySelector('.mobile-panel-header');
let touchStartY = 0;
let touchDiffY = 0;
let dragTicking = false;

[dragHandle, mobileHeader].forEach((el) => {
  if (!el) return;
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (window.innerWidth > 880) return;
    touchStartY = e.touches[0].clientY;
    touchDiffY = 0;
    if (rightPanelContainer) {
      rightPanelContainer.style.transition = 'none';
    }
  }, { passive: true });

  el.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1) return;
    if (window.innerWidth > 880 || !rightPanelContainer) return;
    const currentY = e.touches[0].clientY;
    touchDiffY = currentY - touchStartY;
    if (touchDiffY > 0 && !dragTicking) {
      dragTicking = true;
      requestAnimationFrame(() => {
        if (rightPanelContainer && touchDiffY > 0) {
          rightPanelContainer.style.transform = `translate3d(0, ${touchDiffY}px, 0)`;
        }
        dragTicking = false;
      });
    }
  }, { passive: true });

  el.addEventListener('touchend', () => {
    if (window.innerWidth > 880 || !rightPanelContainer) return;
    rightPanelContainer.style.transition = '';
    rightPanelContainer.style.transform = '';
    if (touchDiffY > 60) {
      setPanelState(true);
    }
    touchStartY = 0;
    touchDiffY = 0;
  }, { passive: true });
});

// Navigation Tabs Switching
const navTabBtns = document.querySelectorAll('.nav-tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
let tabRefreshTimer = null;
let tabSwitchAnimation = null;
let tabSwitchVersion = 0;
let tabSizeAnimation = null;
let tabCompositingTarget = null;

navTabBtns.forEach((btn) => {
  btn.addEventListener('click', async () => {
    const targetTab = btn.getAttribute('data-tab');
    if (!targetTab) return;
    if (btn.classList.contains('active')) return;
    const targetContent = document.getElementById(`tab-${targetTab}`);
    if (!targetContent) return;
    const sizeHost = window.innerWidth > 880 ? null : rightPanelContainer;
    // Capture the currently drawn height before cancelling a rapid switch.
    const previousHeight = sizeHost?.getBoundingClientRect().height;
    const version = ++tabSwitchVersion;
    widgetRevealAnimation?.cancel();
    tabSwitchAnimation?.cancel();
    if (tabCompositingTarget) tabCompositingTarget.style.willChange = '';
    tabCompositingTarget = null;
    tabSwitchAnimation = null;
    tabSizeAnimation?.cancel();
    tabSizeAnimation = null;
    clearTimeout(tabRefreshTimer);
    stopBotStatusPolling();

    navTabBtns.forEach((b) => {
      const selected = b === btn;
      b.classList.toggle('active', selected);
      b.setAttribute('aria-selected', String(selected));
    });
    const reducedMotion = prefersReducedMotion();
    try {
      if (version !== tabSwitchVersion) return;
      // Swap immediately: never wait for a fade-out or leave a blank frame.
      tabContents.forEach(c => c.classList.toggle('active', c === targetContent));
      const nextHeight = sizeHost?.getBoundingClientRect().height;
      if (!reducedMotion && sizeHost && Math.abs(nextHeight - previousHeight) > 1) {
        tabSizeAnimation = sizeHost.animate(
          [{ height: `${previousHeight}px` }, { height: `${nextHeight}px` }],
          { duration: 220, easing: 'cubic-bezier(.2,0,0,1)' }
        );
      }
      if (!reducedMotion) {
        // Promote only the incoming content, only for this transition. Do not
        // animate blur/shadows or keep every inactive panel in GPU memory.
        tabCompositingTarget = targetContent;
        targetContent.style.willChange = 'opacity';
        tabSwitchAnimation = targetContent.animate(
          [{ opacity: 0.65 }, { opacity: 1 }],
          { duration: 500, easing: 'cubic-bezier(.2,0,.2,1)' }
        );
        await Promise.all([tabSwitchAnimation.finished, tabSizeAnimation?.finished]);
      }
      if (version !== tabSwitchVersion) return;
      tabSwitchAnimation = null;
      tabSizeAnimation = null;
      targetContent.style.willChange = '';
      tabCompositingTarget = null;
      tabRefreshTimer = setTimeout(() => {
        if (version !== tabSwitchVersion || !btn.classList.contains('active')) return;
        if (targetTab === 'colorizer') buildUnityRichText();
        else if (targetTab === 'bot') startBotStatusPolling();
      }, 0);
    } catch (_) {
      // Cancellation is expected when another navigation button is pressed.
    }
  });
});

/* ==========================================================================
   WALLPAPER ROTATION SYSTEM (Takeshi.dev Mechanism + Web Animations API)
   ========================================================================== */
const landscapeWallpapers = [
  './data/background/landscape/bg-kivotos-pc.jpg?v=20261127-perf',
  './data/background/landscape/3c4437837b9ee6b047aff16f23f8241c.jpg?v=20261127-perf',
  './data/background/landscape/97da8aa7d42c3d86205425a8b5361cff.jpg?v=20261127-perf',
  './data/background/landscape/f382af55004fd67edf889a487b74f734.webp?v=20261127-perf',
  './data/background/landscape/9357dbe9768f763c96fbd9248e12b6d9.jpg?v=20261127-perf',
  './data/background/landscape/56b181f305d9fd57e81178d8ea954d6e.jpg?v=20261127-perf',
  './data/background/landscape/b8eaa7ff0b8584cec6381a77de745889.jpg?v=20261127-perf'
];

const mobileWallpapers = [
  './data/background/mobile/bg-kivotos-mobile.jpg?v=20261127-perf',
  './data/background/mobile/5c0a8e639369e16fc50033249a15f989.jpg?v=20261127-perf',
  './data/background/mobile/5e4e889806018d723ba877a5657e1835.webp?v=20261127-perf',
  './data/background/mobile/f8dffd41910069298a1b44e8758f7d0c.jpg?v=20261127-perf',
  './data/background/mobile/ef06f84b94f9ecc4f9d4123c95ac2dac.jpg?v=20261127-perf',
  './data/background/mobile/e9be2f2444c4cf92d39c16a57bb44af2.jpg?v=20261127-perf'
];

const backgroundMobileMql = window.matchMedia('(max-width: 760px)');
const backgroundPortraitMql = window.matchMedia('(orientation: portrait)');
const backgroundReducedMotionMql = { get matches() { return prefersReducedMotion(); } };

function isMobileWallpaperMode() {
  return Boolean(backgroundMobileMql.matches || backgroundPortraitMql.matches);
}

let currentWallpaperIndex = 0;
let currentWallpaperPoolIsMobile = isMobileWallpaperMode();
let wallpaperRotateTimer = null;
let wallpaperPreload = null;
let backgroundBusy = false;
let wallpaperViewportVersion = 0;
let wallpaperViewportPending = false;

function prepareBackgroundImage(url) {
  if (wallpaperPreload?.url === url) return wallpaperPreload.ready;
  const img = new Image();
  const ready = new Promise((resolve) => {
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') await img.decode();
        resolve(img);
      } catch (_) { resolve(null); }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
  wallpaperPreload = { url, ready };
  return ready;
}

function updatePeekWallpaperCounter() {
  const counterEl = document.getElementById('peekBgCounter');
  if (!counterEl) return;
  if (document.body.classList.contains('wallpaper-peek-l2d-active') && window.ShittimL2D?.enabled) {
    const st = window.ShittimL2D.getState();
    counterEl.textContent = st.modelCount > 0 ? `L2D ${st.modelIndex + 1}/${st.modelCount}` : 'L2D';
    return;
  }
  const pool = isMobileWallpaperMode() ? mobileWallpapers : landscapeWallpapers;
  if (!pool?.length) return;
  const displayIdx = ((currentWallpaperIndex >= 0 ? currentWallpaperIndex : 0) % pool.length) + 1;
  counterEl.textContent = `${displayIdx}/${pool.length}`;
}

async function triggerWallpaperRotation(force = false, step = 1) {
  if (backgroundBusy || (document.hidden && !force)) return;
  if (document.body.classList.contains('wallpaper-peek-l2d-active')) return;
  if (!force && !profileScreen.classList.contains('active')) return;
  const isMobile = isMobileWallpaperMode();
  const pool = isMobile ? mobileWallpapers : landscapeWallpapers;
  if (!pool?.length) return;
  const version = wallpaperViewportVersion;
  const baseIdx = currentWallpaperIndex >= 0 ? currentWallpaperIndex : 0;
  const dir = step < 0 ? -1 : 1;
  const firstIndex = (baseIdx + dir + pool.length) % pool.length;
  const backgroundNextEl = document.getElementById('background-next');
  backgroundBusy = true;
  let transition = null;
  try {
    for (let offset = 0; offset < pool.length; offset += 1) {
      const index = (firstIndex + offset * dir + pool.length * 2) % pool.length;
      const image = await prepareBackgroundImage(pool[index]);
      if (version !== wallpaperViewportVersion) return;
      if (document.hidden && !force) return;
      if (!image) continue;
      const bgCssValue = `url('${pool[index]}')`;
      if (backgroundNextEl && !backgroundReducedMotionMql.matches) {
        backgroundNextEl.style.willChange = 'opacity';
        backgroundNextEl.style.backgroundImage = bgCssValue;
        // Pure GPU opacity crossfade everywhere (zero full-viewport clip-path mask raster spikes)
        transition = backgroundNextEl.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 850, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
        );
        await transition.finished;
      }
      if (version !== wallpaperViewportVersion) return;
      document.body.style.setProperty('--background-current', bgCssValue);
      if (backgroundNextEl) {
        backgroundNextEl.style.opacity = '0';
        backgroundNextEl.style.backgroundImage = 'none';
      }
      wallpaperPreload = null;
      currentWallpaperIndex = index;
      updatePeekWallpaperCounter();
      return;
    }
  } catch (error) {
    console.warn('Wallpaper transition error:', error);
  } finally {
    transition?.cancel();
    if (backgroundNextEl) backgroundNextEl.style.willChange = '';
    backgroundBusy = false;
    if (wallpaperViewportPending) {
      wallpaperViewportPending = false;
      void triggerWallpaperRotation(true, 1);
    }
  }
}

function startWallpaperTimer() {
  if (wallpaperRotateTimer) return;
  wallpaperRotateTimer = setInterval(() => {
    triggerWallpaperRotation(false, 1);
  }, 20000);
}

function stopWallpaperTimer() {
  if (wallpaperRotateTimer) {
    clearInterval(wallpaperRotateTimer);
    wallpaperRotateTimer = null;
  }
}

function restartWallpaperTimer() {
  stopWallpaperTimer();
  if (profileScreen?.classList.contains('active')) startWallpaperTimer();
}

function initWallpaperPeekMode() {
  const peekBtn = document.getElementById('wallpaperPeekBtn');
  const peekBar = document.getElementById('wallpaper-peek-bar');
  const peekExitBtn = document.getElementById('peekExitBtn');
  const peekPrevBtn = document.getElementById('peekPrevBgBtn');
  const peekNextBtn = document.getElementById('peekNextBgBtn');
  const peekL2dBtn = document.getElementById('peekL2dBtn');
  const peekToggleMusicBtn = document.getElementById('peekToggleMusicBtn');
  if (!peekBtn || !peekBar) return;

  let peekAnimTimer = null;
  let pendingToggleRaf = 0;
  let l2dRuntimePromise = null;
  let l2dSubscribed = false;
  let l2dAutoHidMusic = false;
  let l2dOpening = false;
  const l2dLoadingScreen = document.createElement('div');
  l2dLoadingScreen.className = 'l2d-loading-screen';
  l2dLoadingScreen.hidden = true;
  l2dLoadingScreen.setAttribute('role', 'status');
  l2dLoadingScreen.setAttribute('aria-live', 'polite');
  l2dLoadingScreen.innerHTML = '<div class="l2d-loading-avatar"><i aria-hidden="true"></i></div><strong>Đang tải tài nguyên L2D…</strong><div class="l2d-loading-bar" aria-hidden="true"></div><span>Lần mở đầu tiên có thể mất vài giây.</span>';
  document.body.appendChild(l2dLoadingScreen);

  const loadScriptOnce = (src) => new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-lazy-src="${src}"]`);
    if (existing?.dataset.loaded === 'true') {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.lazySrc = src;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => {
      script.remove();
      reject(new Error(`Không tải được ${src}`));
    };
    document.head.appendChild(script);
  });

  // Strict on-demand lazy loader: 0 KB Spine WebGL / L2D fetched until user clicks L2D inside Peek Mode!
  const ensureL2dEngine = () => {
    if (window.ShittimL2D) {
      return Promise.resolve(window.ShittimL2D);
    }
    if (!l2dRuntimePromise) {
      l2dRuntimePromise = (async () => {
        await loadScriptOnce('./assets/js/l2d-engine.js?v=20261201-ba2lw-v43');
        if (!window.ShittimL2D) throw new Error('ShittimL2D engine unavailable');
        return window.ShittimL2D;
      })().catch((err) => {
        l2dRuntimePromise = null;
        throw err;
      });
    }
    return l2dRuntimePromise;
  };

  const syncL2dButtonUI = (state) => {
    if (!peekL2dBtn) return;
    const active = Boolean(state?.enabled);
    const loading = Boolean(state?.loading);
    peekL2dBtn.classList.toggle('is-active', active);
    peekL2dBtn.classList.toggle('is-loading', loading);
    peekL2dBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (peekPrevBtn) peekPrevBtn.title = active ? 'Model L2D trước (←)' : 'Hình nền trước';
    if (peekNextBtn) peekNextBtn.title = active ? 'Model L2D kế tiếp (→)' : 'Hình nền kế tiếp';
    updatePeekWallpaperCounter();
  };

  const disableL2dIfActive = () => {
    if (window.ShittimL2D?.enabled) {
      window.ShittimL2D.disable();
    }
    window.__shittimSiteBgm?.resumeFromL2d();
    if (l2dAutoHidMusic) {
      l2dAutoHidMusic = false;
      document.body.classList.remove('wallpaper-peek-hide-music');
      peekToggleMusicBtn?.classList.remove('is-active');
    }
    syncL2dButtonUI({ enabled: false, loading: false });
    restartWallpaperTimer();
  };

  const promotePeekLayers = () => {
    document.body.classList.add('wallpaper-peek-animating');
    clearTimeout(peekAnimTimer);
    peekAnimTimer = setTimeout(() => {
      document.body.classList.remove('wallpaper-peek-animating');
    }, 420);
  };

  const setPeekMode = (enabled) => {
    const nextState = Boolean(enabled);
    const currentState = document.body.classList.contains('wallpaper-peek-mode');
    if (nextState === currentState) return;

    promotePeekLayers();
    if (pendingToggleRaf) cancelAnimationFrame(pendingToggleRaf);

    if (nextState) {
      // Close mobile drawer cleanly before hiding UI
      const closeBtn = document.getElementById('closeMobilePanelBtn');
      const rightPanel = document.getElementById('rightPanelContainer');
      if (rightPanel && !rightPanel.classList.contains('collapsed') && closeBtn) {
        closeBtn.click();
      }
      updatePeekWallpaperCounter();
    } else {
      disableL2dIfActive();
    }

    // Apply class toggle on next animation frame so GPU layers are already promoted (0-jank frame 0)
    pendingToggleRaf = requestAnimationFrame(() => {
      pendingToggleRaf = 0;
      document.body.classList.toggle('wallpaper-peek-mode', nextState);
      peekBar.setAttribute('aria-hidden', nextState ? 'false' : 'true');
      if (nextState) {
        stopProfileCardLoops();
      } else {
        document.body.classList.remove('wallpaper-peek-hide-music');
        if (peekToggleMusicBtn) peekToggleMusicBtn.classList.remove('is-active');
        restorePageAnimations();
        startProfileCardLoops();
        restartWallpaperTimer();
      }
    });
  };

  // Pre-promote GPU layers on pointerdown (~60-90ms before click) for instant zero-lag first frame
  peekBtn.addEventListener('pointerdown', promotePeekLayers, { passive: true });
  peekExitBtn?.addEventListener('pointerdown', promotePeekLayers, { passive: true });
  peekL2dBtn?.addEventListener('pointerdown', promotePeekLayers, { passive: true });
  peekToggleMusicBtn?.addEventListener('pointerdown', promotePeekLayers, { passive: true });
  profileScreen?.addEventListener('pointerdown', (e) => {
    if (!document.body.classList.contains('wallpaper-peek-mode')) return;
    if (document.body.classList.contains('wallpaper-peek-l2d-active')) return;
    if (e.target.closest('#wallpaper-peek-bar, .music-dock, #l2d-hud')) return;
    promotePeekLayers();
  }, { passive: true });

  peekBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setPeekMode(true);
  });

  peekExitBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPeekMode(false);
  });

  peekL2dBtn?.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (l2dOpening) return;
    if (!document.body.classList.contains('wallpaper-peek-mode')) return;
    if (window.ShittimL2D?.enabled) {
      disableL2dIfActive();
      return;
    }

    l2dOpening = true;
    l2dLoadingScreen.hidden = false;
    peekL2dBtn.setAttribute('aria-busy', 'true');
    syncL2dButtonUI({ enabled: false, loading: true });
    stopWallpaperTimer();
    // Pause website BGM immediately inside user gesture so character's official L2D BGM takes over cleanly
    window.__shittimSiteBgm?.suspendForL2d();
    try {
      // Let the loading screen paint before parsing assets and uploading textures.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const l2d = await ensureL2dEngine();
      if (!l2dSubscribed) {
        l2dSubscribed = true;
        l2d.onStateChange((state) => syncL2dButtonUI(state));
      }
      // Abort if user exited Peek Mode while Spine L2D runtime was loading
      if (!document.body.classList.contains('wallpaper-peek-mode')) {
        syncL2dButtonUI({ enabled: false, loading: false });
        return;
      }
      // Hide music dock initially in L2D mode so character & interaction HUD are unobstructed (user can re-show via music button)
      if (!document.body.classList.contains('wallpaper-peek-hide-music')) {
        document.body.classList.add('wallpaper-peek-hide-music');
        peekToggleMusicBtn?.classList.add('is-active');
        l2dAutoHidMusic = true;
      }
      const ok = await l2d.enable();
      if (!ok) {
        disableL2dIfActive();
      }
    } catch (err) {
      console.warn('Failed to lazy-load Spine L2D:', err);
      disableL2dIfActive();
    } finally {
      l2dLoadingScreen.hidden = true;
      peekL2dBtn.setAttribute('aria-busy', 'false');
      l2dOpening = false;
    }
  });

  peekPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (window.ShittimL2D?.enabled) {
      void window.ShittimL2D.prevModel();
      return;
    }
    restartWallpaperTimer();
    void triggerWallpaperRotation(true, -1);
  });

  peekNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (window.ShittimL2D?.enabled) {
      void window.ShittimL2D.nextModel();
      return;
    }
    restartWallpaperTimer();
    void triggerWallpaperRotation(true, 1);
  });

  peekToggleMusicBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    l2dAutoHidMusic = false;
    promotePeekLayers();
    const hidden = document.body.classList.toggle('wallpaper-peek-hide-music');
    peekToggleMusicBtn.classList.toggle('is-active', hidden);
  });

  // Tap empty background in Peek Mode to restore UI cleanly (disabled while interacting with L2D!)
  let touchStartX = 0;
  let touchStartY = 0;
  let swipedInPeek = false;

  profileScreen?.addEventListener('touchstart', (e) => {
    if (!document.body.classList.contains('wallpaper-peek-mode')) return;
    if (document.body.classList.contains('wallpaper-peek-l2d-active')) return;
    if (e.target.closest('#wallpaper-peek-bar, .music-dock, #l2d-hud')) return;
    const t = e.touches?.[0];
    if (!t) return;
    touchStartX = t.clientX;
    touchStartY = t.clientY;
    swipedInPeek = false;
  }, { passive: true });

  profileScreen?.addEventListener('touchend', (e) => {
    if (!document.body.classList.contains('wallpaper-peek-mode')) return;
    if (document.body.classList.contains('wallpaper-peek-l2d-active')) return;
    if (e.target.closest('#wallpaper-peek-bar, .music-dock, #l2d-hud')) return;
    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swipedInPeek = true;
      restartWallpaperTimer();
      void triggerWallpaperRotation(true, dx < 0 ? 1 : -1);
    }
  }, { passive: true });

  profileScreen?.addEventListener('click', (e) => {
    if (!document.body.classList.contains('wallpaper-peek-mode')) return;
    if (document.body.classList.contains('wallpaper-peek-l2d-active')) return;
    if (swipedInPeek) {
      swipedInPeek = false;
      return;
    }
    if (e.target.closest('#wallpaper-peek-bar, .music-dock, .profile-console, #l2d-hud')) return;
    setPeekMode(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('wallpaper-peek-mode')) {
      setPeekMode(false);
    }
  });

  // Auto-exit peek mode if navigating away from profile screen
  if (profileScreen && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => {
      if (!profileScreen.classList.contains('active') && document.body.classList.contains('wallpaper-peek-mode')) {
        setPeekMode(false);
      }
    }).observe(profileScreen, { attributes: true, attributeFilter: ['class'] });
  }
}

function initWallpaperRotation() {
  if (isProfileActive) startWallpaperTimer();

  const onViewportOrOrientationChange = () => {
    const isMobile = isMobileWallpaperMode();
    if (isMobile !== currentWallpaperPoolIsMobile) {
      currentWallpaperPoolIsMobile = isMobile;
      currentWallpaperIndex = -1;
      wallpaperViewportVersion += 1;
      if (backgroundBusy) wallpaperViewportPending = true;
      else void triggerWallpaperRotation(true, 1);
    }
    updatePeekWallpaperCounter();
  };

  backgroundMobileMql.addEventListener('change', onViewportOrOrientationChange);
  backgroundPortraitMql.addEventListener('change', onViewportOrOrientationChange);
  updatePeekWallpaperCounter();
  initWallpaperPeekMode();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWallpaperRotation);
} else {
  initWallpaperRotation();
}

// One persistent audio element: navigating panels never recreates the player.
(() => {
  const audio = document.getElementById('site-music');
  if (!audio) return;
  const dock = document.getElementById('music-dock') || document.querySelector('.music-dock');
  const toggle = document.getElementById('music-toggle');
  const playIcon = document.getElementById('music-icon-play');
  const pauseIcon = document.getElementById('music-icon-pause');
  const statusBadge = document.getElementById('music-status-badge');
  const seek = document.getElementById('music-seek');
  const seekFill = document.getElementById('music-seek-fill');
  const elapsed = document.getElementById('music-elapsed');
  const length = document.getElementById('music-length');
  const notice = document.getElementById('music-notice');
  const volInput = document.getElementById('music-volume');
  const volBtn = document.getElementById('music-vol-btn');
  const volIconOn = document.getElementById('music-vol-icon-on');
  const volIconMute = document.getElementById('music-vol-icon-mute');

  let userPaused = false;
  let authenticated = false;
  let resumeMusicOnVisible = false;
  let tracks = [{ src: '/data/music/lovely-picnic.m4a', title: 'Lovely Picnic', artist: 'Blue Archive OST 4', cover: '/data/music/lovely-picnic.webp' }];
  let trackIndex = 0;
  let lastVolume = 0.5;
  let targetMusicVolume = 0.5;
  let musicOperation = 0;
  let fadeFrame = null;
  let finishFade = null;
  const FADE_MS = 1500;
  let isFadingOutToPause = false;
  let isChangingTrack = false;

  function cancelMusicFade() {
    cancelAnimationFrame(fadeFrame);
    fadeFrame = null;
    if (finishFade) { finishFade(false); finishFade = null; }
  }

  function fadeMusicTo(target, duration = FADE_MS) {
    cancelMusicFade();
    const start = audio.volume;
    if (Math.abs(start - target) < 0.001) {
      audio.volume = target;
      return Promise.resolve(true);
    }
    const started = performance.now();
    const isFadeOut = target < start;

    return new Promise(resolve => {
      finishFade = resolve;
      const tick = now => {
        const elapsed = now - started;
        // A queued RAF timestamp can precede performance.now() at creation.
        const progress = Math.max(0, Math.min(1, elapsed / duration));

        let currentVol;
        if (isFadeOut) {
          // Smooth logarithmic/power decay for fade out so volume drops to true silence
          const factor = Math.pow(1 - progress, 1.8);
          currentVol = target + (start - target) * factor;
        } else {
          // Smooth fade in
          const factor = 1 - Math.pow(1 - progress, 1.8);
          currentVol = Math.min(target, start + (target - start) * factor);
        }

        audio.volume = Math.max(0, Math.min(1, Number(currentVol.toFixed(4))));

        if (progress < 1) {
          fadeFrame = requestAnimationFrame(tick);
        } else {
          audio.volume = target;
          fadeFrame = null;
          finishFade = null;
          resolve(true);
        }
      };
      fadeFrame = requestAnimationFrame(tick);
    });
  }

  async function pauseWithFade() {
    const operation = ++musicOperation;
    isFadingOutToPause = true;
    syncPlayback();
    const completed = await fadeMusicTo(0, FADE_MS);
    if (completed && operation === musicOperation && userPaused) {
      await new Promise(r => setTimeout(r, 80));
      if (operation === musicOperation && userPaused) {
        audio.volume = 0;
        audio.pause();
      }
    }
    isFadingOutToPause = false;
    syncPlayback();
  }

  async function refreshPlaylist(randomStart = false) {
    try {
      const response = await fetch('/data/music/playlist.json', { cache: 'no-store' });
      if (!response.ok) return;
      const list = await response.json();
      const valid = list.filter(track => typeof track.src === 'string' && track.src.startsWith('/data/music/'));
      if (!valid.length) return;
      const current = tracks[trackIndex]?.src;
      tracks = valid;
      trackIndex = randomStart
        ? Math.floor(Math.random() * tracks.length)
        : Math.max(0, tracks.findIndex(track => track.src === current));
      if (randomStart) selectTrack();
    } catch (_) {}
  }

  async function changeTrack(offset) {
    if (isChangingTrack) return;
    isChangingTrack = true;
    const operation = ++musicOperation;
    cancelMusicFade();
    if (!audio.paused && !document.hidden && audio.volume > 0) {
      await fadeMusicTo(0, FADE_MS);
      if (operation !== musicOperation) {
        isChangingTrack = false;
        return;
      }
      // Safety buffer (80ms) at volume 0 so hardware audio buffer drains completely before pause
      await new Promise(r => setTimeout(r, 80));
      if (operation !== musicOperation) {
        isChangingTrack = false;
        return;
      }
    }
    // Do not leave the player silent while a playlist request waits on network.
    void refreshPlaylist();
    if (operation !== musicOperation) {
      isChangingTrack = false;
      return;
    }
    audio.pause();
    audio.volume = 0;
    trackIndex = (trackIndex + offset + tracks.length) % tracks.length;
    selectTrack();

    // Start the next source without an extra silent gap after fading out.
    await Promise.resolve();
    if (operation !== musicOperation) {
      isChangingTrack = false;
      return;
    }

    // Keep old-source time events isolated until the new playback has started.
    try {
      if (authenticated && !userPaused) await play();
    } finally {
      isChangingTrack = false;
    }
  }

  function selectTrack() {
    const track = tracks[trackIndex];
    audio.src = track.src;
    const titleEl = document.getElementById('music-title');
    const artistEl = document.getElementById('music-artist');
    const coverEl = document.getElementById('music-cover');
    if (titleEl) titleEl.textContent = track.title;
    if (artistEl) artistEl.textContent = track.artist || '';
    if (coverEl) coverEl.src = track.cover || '/data/preview.jpg';
    seek.value = '0';
    if (seekFill) seekFill.style.transform = 'scaleX(0)';
    elapsed.textContent = '0:00';
    length.textContent = '--:--';
  }

  audio.volume = 0;

  function syncPlayback() {
    // A pause request is not an actual pause until fade-out has reached zero.
    const isPlaying = !audio.paused;
    if (dock) dock.classList.toggle('playing', isPlaying);
    if (playIcon) playIcon.style.display = isPlaying ? 'none' : 'block';
    if (pauseIcon) pauseIcon.style.display = isPlaying ? 'block' : 'none';
    if (statusBadge) statusBadge.textContent = 'SCHALE AUDIO';
    toggle.setAttribute('aria-label', isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc');
    toggle.setAttribute('aria-pressed', String(isPlaying));
  }

  // Native hardware-offloaded <audio> playback (zero AudioContext DSP thread / 30fps JS FFT overhead;
  // equalizer bars animate cleanly on GPU compositor via CSS when .music-dock.playing).
  async function play() {
    if (!authenticated) return;
    if (document.hidden) {
      resumeMusicOnVisible = !userPaused;
      return;
    }
    userPaused = false;
    isFadingOutToPause = false;
    const operation = ++musicOperation;
    cancelMusicFade();
    try {
      await initialMusicPlaylist;
      if (document.hidden || userPaused || l2dAudioSuspended || operation !== musicOperation) return;
      if (audio.paused) {
        audio.volume = 0;
        await audio.play();
      }
      if (operation !== musicOperation) return;
      notice.hidden = true;
      syncPlayback();
      const goalVol = targetMusicVolume;
      void fadeMusicTo(goalVol, FADE_MS);
    } catch (error) {
      if (operation !== musicOperation) return;
      cancelMusicFade();
      audio.pause();
      audio.volume = 0;
      resumeMusicOnVisible = true;
      notice.hidden = false;
      notice.textContent = error.name === 'NotAllowedError'
        ? 'Bấm Play để bật nhạc'
        : 'Đầu ra âm thanh chưa khôi phục. Bấm Play để tiếp tục.';
      syncPlayback();
    }
  }

  let l2dAudioSuspended = false;
  let resumeAfterL2d = false;

  toggle.addEventListener('click', () => {
    if (audio.paused || userPaused || isFadingOutToPause) {
      userPaused = false;
      l2dAudioSuspended = false;
      // If user explicitly plays site music during L2D, mute L2D BGM so tracks never clash
      if (window.ShittimL2D?.enabled && !window.ShittimL2D.bgmMuted) {
        window.ShittimL2D.toggleBgmMute();
      }
      void play();
    } else {
      userPaused = true;
      void pauseWithFade();
    }
  });

  document.addEventListener('sensei-authenticate', () => {
    authenticated = true;
    // Start inside user gesture so desktop & mobile Safari allow immediate playback with smooth fade-in
    if (!userPaused) void play();
  }, { once: true });

  const prevBtn = document.getElementById('music-prev');
  const nextBtn = document.getElementById('music-next');
  if (prevBtn) prevBtn.addEventListener('click', () => { void changeTrack(-1); });
  if (nextBtn) nextBtn.addEventListener('click', () => { void changeTrack(1); });

  audio.addEventListener('ended', () => { void changeTrack(1); });
  audio.addEventListener('play', syncPlayback);
  audio.addEventListener('playing', () => {
    if (document.hidden) {
      resumeMusicOnVisible = !userPaused;
      audio.pause();
    }
  });

  function suspendMusic() {
    if (authenticated && !userPaused) resumeMusicOnVisible = true;
    ++musicOperation;
    cancelMusicFade();
    if (!audio.paused) {
      resumeMusicOnVisible = !userPaused;
      audio.pause();
    }
    audio.volume = 0;
    clearSystemMedia();
  }

  function clearSystemMedia() {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
    } catch (_) {}
  }
  clearSystemMedia();
  audio.addEventListener('pause', clearSystemMedia);

  function resumeMusic() {
    if (l2dAudioSuspended) return;
    if (!document.hidden && resumeMusicOnVisible && authenticated && !userPaused) {
      resumeMusicOnVisible = false;
      void play();
    }
  }

  window.__shittimSiteBgm = {
    suspendForL2d() {
      if (l2dAudioSuspended) return;
      l2dAudioSuspended = true;
      resumeAfterL2d = (!audio.paused && !isFadingOutToPause) || (authenticated && !userPaused && resumeMusicOnVisible);
      ++musicOperation;
      cancelMusicFade();
      isFadingOutToPause = false;
      if (!audio.paused) {
        audio.pause();
      }
      audio.volume = 0;
      syncPlayback();
    },
    resumeFromL2d() {
      if (!l2dAudioSuspended) return;
      l2dAudioSuspended = false;
      const shouldResume = resumeAfterL2d;
      resumeAfterL2d = false;
      if (shouldResume && authenticated && !userPaused && !document.hidden) {
        void play();
      }
    },
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspendMusic();
    else resumeMusic();
  });
  window.addEventListener('pagehide', suspendMusic);
  window.addEventListener('pageshow', resumeMusic);
  window.addEventListener('focus', resumeMusic);
  audio.addEventListener('pause', syncPlayback);

  // Volume & Mute handling
  function syncVolumeUI() {
    if (volInput) volInput.value = String(targetMusicVolume);
    const isMuted = targetMusicVolume === 0;
    if (volIconOn) volIconOn.style.display = isMuted ? 'none' : 'block';
    if (volIconMute) volIconMute.style.display = isMuted ? 'block' : 'none';
  }

  if (volInput) {
    volInput.addEventListener('input', () => {
      targetMusicVolume = Number(volInput.value);
      if (targetMusicVolume > 0) lastVolume = targetMusicVolume;
      if (!audio.paused && !userPaused && !isChangingTrack) {
        cancelMusicFade();
        audio.volume = targetMusicVolume;
      }
      syncVolumeUI();
    });
  }

  if (volBtn) {
    volBtn.addEventListener('click', async () => {
      if (targetMusicVolume > 0) {
        lastVolume = targetMusicVolume;
        targetMusicVolume = 0;
      } else {
        targetMusicVolume = lastVolume > 0 ? lastVolume : 0.5;
      }
      syncVolumeUI();
      const selectedVolume = targetMusicVolume;
      const operation = musicOperation;
      if (operation !== musicOperation || targetMusicVolume !== selectedVolume) return;
      // Do not cancel the fade that finishes a track change or manual pause.
      // play() reads the latest selected volume when the new source is ready.
      if (!audio.paused && !userPaused && !isChangingTrack && !isFadingOutToPause) {
        audio.muted = false;
        void fadeMusicTo(selectedVolume);
      }
    });
  }

  // Fade frames change actual volume, not the user's slider value. Updating
  // the range on every frame can interrupt native dragging in Firefox.
  syncVolumeUI();

  const time = value => Number.isFinite(value) ? `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, '0')}` : '--:--';

  let seekingMusic = false;
  seek.addEventListener('pointerdown', () => { seekingMusic = true; });
  const finishMusicSeek = () => { seekingMusic = false; };
  window.addEventListener('pointerup', finishMusicSeek);
  window.addEventListener('pointercancel', finishMusicSeek);
  window.addEventListener('blur', finishMusicSeek);

  let lastElapsedText = '';
  let lastLengthText = '';
  let lastSeekStep = -1;
  function syncTime() {
    // Rendering progress must never start/cancel a playback fade. Old-source
    // timeupdate events can arrive while a new source is being loaded.
    if (document.hidden || document.body.classList.contains('wallpaper-peek-hide-music')) return;
    const profScreen = document.getElementById('profile-screen');
    if (profScreen && !profScreen.classList.contains('active')) return;
    const nextElapsed = time(audio.currentTime);
    const nextLength = time(audio.duration);
    const elapsedChanged = nextElapsed !== lastElapsedText;
    const lengthChanged = nextLength !== lastLengthText;
    if (!elapsedChanged && !lengthChanged) return;
    if (elapsedChanged) {
      lastElapsedText = nextElapsed;
      elapsed.textContent = nextElapsed;
    }
    if (lengthChanged) {
      lastLengthText = nextLength;
      length.textContent = nextLength;
    }
    const pct = Number.isFinite(audio.duration) && audio.duration > 0 ? (audio.currentTime / audio.duration * 100) : 0;
    if (!seekingMusic) {
      const step = Math.round(pct * 2) / 2;
      if (step !== lastSeekStep) {
        lastSeekStep = step;
        seek.value = String(step);
      }
      if (seekFill) seekFill.style.transform = `scaleX(${Math.max(0, Math.min(1, pct / 100)).toFixed(4)})`;
    }
  }

  seek.addEventListener('input', () => {
    if (Number.isFinite(audio.duration)) {
      if (!isChangingTrack && !isFadingOutToPause) {
        cancelMusicFade();
        if (!audio.paused && !userPaused) audio.volume = targetMusicVolume;
      }
      const pct = Number(seek.value);
      audio.currentTime = pct / 100 * audio.duration;
      lastSeekStep = pct;
      if (seekFill) seekFill.style.transform = `scaleX(${Math.max(0, Math.min(1, pct / 100)).toFixed(4)})`;
    }
  });

  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('loadedmetadata', syncTime);
  const initialMusicPlaylist = refreshPlaylist(true);
})();
