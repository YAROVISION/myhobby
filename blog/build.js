const fs = require('fs');
const path = require('path');
const {
  WINGED_SUN_SVG,
  SCARAB_SVG,
  ANKH_DIVIDER_SVG,
  LOTUS_CORNER_SVG
} = require('./ornaments');

const ROOT = path.resolve(__dirname, '..');
const DEVLOG_DIR = path.join(ROOT, '05-knowledge', 'devlog');
const PROFILE_PATH = path.join(ROOT, '00-inbox', 'MY-PROFILE.md');
const STATE_PATH = path.join(ROOT, '04-projects', '.digest-state.json');
const OUT_DIR = path.join(ROOT, 'docs');
const POSTS_OUT_DIR = path.join(OUT_DIR, 'posts');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, content: raw };

  const data = {};
  const lines = match[1].split(/\r?\n/);
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      data[key] = val
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean);
    } else {
      data[key] = val.replace(/^["']|["']$/g, '');
    }
  }
  return { data, content: match[2].trim() };
}

function inlineFormat(text) {
  let s = escapeHtml(text);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  return s;
}

function markdownToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let inList = false;
  let inCode = false;
  let codeBuf = [];

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (inCode) {
        out.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
        codeBuf = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }
    if (trimmed === '---') {
      closeList();
      out.push(ANKH_DIVIDER_SVG);
      continue;
    }
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      closeList();
      const level = hMatch[1].length;
      out.push(`<h${level}>${inlineFormat(hMatch[2])}</h${level}>`);
      continue;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!inList) {
        out.push('<ul>');
        inList = true;
      }
      out.push(`<li>${inlineFormat(trimmed.slice(2))}</li>`);
      continue;
    }
    if (trimmed.startsWith('> ')) {
      closeList();
      out.push(`<blockquote><p>${inlineFormat(trimmed.slice(2))}</p></blockquote>`);
      continue;
    }
    closeList();
    out.push(`<p>${inlineFormat(trimmed)}</p>`);
  }
  closeList();
  return out.join('\n');
}

function loadProfile() {
  if (!fs.existsSync(PROFILE_PATH)) {
    return {
      name: 'Костя',
      bio: 'Моїм хобі є захоплення програмуванням, яке почалося з простої верстки сайтів і переросло у дослідження штучного інтелекту.'
    };
  }
  const raw = fs.readFileSync(PROFILE_PATH, 'utf8');
  const nameMatch = raw.match(/\*\*Name\*\*:\s*(.+)/);
  const bioMatch = raw.match(/\*\*Bio\*\*:\s*(.+)/);
  const roleMatch = raw.match(/\*\*Role\*\*:\s*(.+)/);
  return {
    name: nameMatch ? nameMatch[1].trim() : 'Костя',
    bio: bioMatch ? bioMatch[1].trim() : (roleMatch ? roleMatch[1].trim() : 'Розробник')
  };
}

function loadPosts() {
  if (!fs.existsSync(DEVLOG_DIR)) return [];
  const files = fs.readdirSync(DEVLOG_DIR).filter((f) => f.endsWith('.md')).sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(DEVLOG_DIR, file), 'utf8');
    const { data, content } = parseFrontmatter(raw);
    const slug = file.replace(/\.md$/, '');
    return {
      slug,
      title: data.title || slug,
      date: data.date || slug.slice(0, 10),
      period: data.period || data.date || '',
      projects: Array.isArray(data.projects) ? data.projects : [],
      stack: Array.isArray(data.stack) ? data.stack : [],
      era: data.era || 'Літопис',
      summary: data.summary || '',
      html: markdownToHtml(content)
    };
  });
}

function cornerOrnaments() {
  return `
    ${LOTUS_CORNER_SVG.replace('class="lotus-corner"', 'class="lotus-corner lotus-tl"')}
    ${LOTUS_CORNER_SVG.replace('class="lotus-corner"', 'class="lotus-corner lotus-tr"')}
    ${LOTUS_CORNER_SVG.replace('class="lotus-corner"', 'class="lotus-corner lotus-bl"')}
    ${LOTUS_CORNER_SVG.replace('class="lotus-corner"', 'class="lotus-corner lotus-br"')}
  `;
}

function layoutShell({ title, prefix, activeNav, bodyHtml, extraScript = '' }) {
  return `<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">
  <link rel="stylesheet" href="${prefix}styles.css">
</head>
<body>
  <div class="temple-frieze"></div>
  <div class="page-shell">
    <nav class="pharaoh-bar" aria-label="Навігація">
      <div class="pharaoh-nav">
        <a class="stone-btn ${activeNav === 'index' ? 'active' : ''}" href="${prefix}index.html">📜 Літопис</a>
        <a class="stone-btn ${activeNav === 'projects' ? 'active' : ''}" href="${prefix}projects.html">🏛️ Карта проєктів</a>
      </div>
      <div class="pharaoh-nav">
        <button id="themeToggle" class="stone-btn" type="button">🌙 Нічний храм</button>
      </div>
    </nav>
    ${bodyHtml}
    <footer class="site-footer">
      ${ANKH_DIVIDER_SVG}
      <p>Зібрано автоматично з особистої бази знань COG · Стиль натхненний Pharaoh</p>
    </footer>
  </div>
  <div class="temple-frieze"></div>
  <script>
    (function() {
      const root = document.documentElement;
      const btn = document.getElementById('themeToggle');
      const saved = localStorage.getItem('cog-pharaoh-theme');
      if (saved === 'night') root.setAttribute('data-theme', 'night');
      function syncLabel() {
        btn.textContent = root.getAttribute('data-theme') === 'night' ? '☀️ Денний папірус' : '🌙 Нічний храм';
      }
      syncLabel();
      btn.addEventListener('click', function() {
        if (root.getAttribute('data-theme') === 'night') {
          root.removeAttribute('data-theme');
          localStorage.setItem('cog-pharaoh-theme', 'day');
        } else {
          root.setAttribute('data-theme', 'night');
          localStorage.setItem('cog-pharaoh-theme', 'night');
        }
        syncLabel();
      });
    })();
  </script>
  ${extraScript}
</body>
</html>`;
}

function buildIndex(posts, profile, stateProjectsCount) {
  const allStack = [...new Set(posts.flatMap((p) => p.stack))];
  const allEras = [...new Set(posts.map((p) => p.era))];

  const cardsHtml = posts
    .map(
      (p) => `
      <article class="scroll-card" data-date="${escapeHtml(p.date)}" data-stack="${escapeHtml(p.stack.join(','))}">
        <div class="scroll-node">${SCARAB_SVG}</div>
        ${cornerOrnaments()}
        <div class="scroll-meta">
          <span class="era-badge">${escapeHtml(p.era)}</span>
          <span class="date-stamp">📅 ${escapeHtml(p.period || p.date)}</span>
        </div>
        <h2 class="scroll-title"><a href="posts/${escapeHtml(p.slug)}.html">${escapeHtml(p.title)}</a></h2>
        <p class="scroll-summary">${escapeHtml(p.summary)}</p>
        <div class="cartouche-tags">
          ${p.stack.map((s) => `<span class="cartouche-tag">${escapeHtml(s)}</span>`).join('')}
          ${p.projects.map((pr) => `<span class="cartouche-tag project-tag">#${escapeHtml(pr)}</span>`).join('')}
        </div>
        <a class="stone-btn" href="posts/${escapeHtml(p.slug)}.html">Розгорнути сувій →</a>
      </article>`
    )
    .join('\n');

  const bodyHtml = `
    <header class="temple-header">
      ${cornerOrnaments()}
      ${WINGED_SUN_SVG}
      <div class="cartouche-title">
        <h1>Хроніка Розробника · ${escapeHtml(profile.name)}</h1>
      </div>
      <p class="temple-subtitle">${escapeHtml(profile.bio)}</p>
      <div class="hud-stats">
        <div class="hud-tile"><span class="hud-value">${allEras.length}</span><span class="hud-label">Династій (етапів)</span></div>
        <div class="hud-tile"><span class="hud-value">${posts.length}</span><span class="hud-label">Сувоїв-постів</span></div>
        <div class="hud-tile"><span class="hud-value">${stateProjectsCount}</span><span class="hud-label">Проєктів у літописі</span></div>
        <div class="hud-tile"><span class="hud-value">${allStack.length}</span><span class="hud-label">Технологій</span></div>
      </div>
    </header>

    <section class="filter-tablet" aria-label="Фільтри та сортування">
      <div class="filter-row">
        <span class="filter-caption">Порядок:</span>
        <button class="stone-btn active" id="sortAsc" type="button">⏳ Хронологія (2023 → зараз)</button>
        <button class="stone-btn" id="sortDesc" type="button">🔥 Спочатку нові</button>
      </div>
      <div class="filter-row" id="stackFilters">
        <span class="filter-caption">Стек:</span>
        <button class="stone-btn active" data-stack="all" type="button">Усі</button>
        ${allStack.slice(0, 14).map((s) => `<button class="stone-btn" data-stack="${escapeHtml(s)}" type="button">${escapeHtml(s)}</button>`).join('')}
      </div>
    </section>

    <main class="chronicle-stream" id="chronicleStream">
      ${cardsHtml}
    </main>
  `;

  const extraScript = `
  <script>
    (function() {
      const stream = document.getElementById('chronicleStream');
      const cards = Array.from(stream.querySelectorAll('.scroll-card'));
      const sortAsc = document.getElementById('sortAsc');
      const sortDesc = document.getElementById('sortDesc');
      const filterBtns = Array.from(document.querySelectorAll('#stackFilters .stone-btn'));

      function reorder(dir) {
        const sorted = cards.slice().sort((a, b) => {
          return dir === 'asc'
            ? a.dataset.date.localeCompare(b.dataset.date)
            : b.dataset.date.localeCompare(a.dataset.date);
        });
        sorted.forEach((c) => stream.appendChild(c));
        sortAsc.classList.toggle('active', dir === 'asc');
        sortDesc.classList.toggle('active', dir === 'desc');
      }

      sortAsc.addEventListener('click', () => reorder('asc'));
      sortDesc.addEventListener('click', () => reorder('desc'));

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const target = btn.dataset.stack;
          cards.forEach((c) => {
            const list = (c.dataset.stack || '').split(',');
            c.style.display = target === 'all' || list.includes(target) ? '' : 'none';
          });
        });
      });
    })();
  </script>`;

  return layoutShell({
    title: `Хроніка Розробника — ${profile.name}`,
    prefix: '',
    activeNav: 'index',
    bodyHtml,
    extraScript
  });
}

function buildPostPage(post, prevPost, nextPost) {
  const prevHtml = prevPost
    ? `<a class="stone-btn" href="${escapeHtml(prevPost.slug)}.html">← ${escapeHtml(prevPost.title)}</a>`
    : '<span></span>';
  const nextHtml = nextPost
    ? `<a class="stone-btn" href="${escapeHtml(nextPost.slug)}.html">${escapeHtml(nextPost.title)} →</a>`
    : '<span></span>';

  const bodyHtml = `
    <article class="royal-scroll">
      ${cornerOrnaments()}
      <div class="scroll-meta">
        <span class="era-badge">${escapeHtml(post.era)}</span>
        <span class="date-stamp">📅 ${escapeHtml(post.period || post.date)}</span>
      </div>
      <h1>${escapeHtml(post.title)}</h1>
      <div class="cartouche-tags">
        ${post.stack.map((s) => `<span class="cartouche-tag">${escapeHtml(s)}</span>`).join('')}
        ${post.projects.map((pr) => `<span class="cartouche-tag project-tag">#${escapeHtml(pr)}</span>`).join('')}
      </div>
      ${ANKH_DIVIDER_SVG}
      <div class="scroll-body">
        ${post.html}
      </div>
    </article>
    <div class="scroll-footer-nav">
      ${prevHtml}
      ${nextHtml}
    </div>
  `;

  return layoutShell({
    title: `${post.title} — Хроніка`,
    prefix: '../',
    activeNav: 'index',
    bodyHtml
  });
}

function buildProjectsPage(posts, state) {
  const projects = Object.entries(state.projects || {}).sort((a, b) => {
    const dateA = a[1].lastScannedDate || '9999-99-99';
    const dateB = b[1].lastScannedDate || '9999-99-99';
    return dateA.localeCompare(dateB);
  });
  const cards = projects
    .map(([folder, info]) => {
      const related = posts.filter((p) => p.projects.includes(info.slug));
      const links = related
        .map((r) => `<li><a href="posts/${escapeHtml(r.slug)}.html">${escapeHtml(r.title)}</a></li>`)
        .join('');
      return `
      <div class="atlas-card">
        ${cornerOrnaments()}
        <div class="scroll-meta">
          <span class="date-stamp">📁 ${escapeHtml(folder)}</span>
          <span class="date-stamp">${escapeHtml(info.lastScannedDate || '')}</span>
        </div>
        <h3>${escapeHtml(info.title || folder)}</h3>
        ${links ? `<ul>${links}</ul>` : '<p class="scroll-summary">Зафіксовано в реєстрі спостереження.</p>'}
      </div>`;
    })
    .join('\n');

  const bodyHtml = `
    <header class="temple-header">
      ${cornerOrnaments()}
      ${WINGED_SUN_SVG}
      <div class="cartouche-title">
        <h1>Карта Володінь · Проєкти</h1>
      </div>
      <p class="temple-subtitle">Усі папки-проєкти з твого Робочого столу та всіх репозиторіїв</p>
    </header>
    <main class="atlas-grid">
      ${cards}
    </main>
  `;

  return layoutShell({
    title: 'Карта проєктів — Хроніка',
    prefix: '',
    activeNav: 'projects',
    bodyHtml
  });
}

function main() {
  ensureDir(OUT_DIR);
  ensureDir(POSTS_OUT_DIR);

  const profile = loadProfile();
  const posts = loadPosts();
  const state = fs.existsSync(STATE_PATH)
    ? JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'))
    : { projects: {} };

  fs.copyFileSync(path.join(__dirname, 'styles.css'), path.join(OUT_DIR, 'styles.css'));
  if (fs.existsSync(path.join(__dirname, 'favicon.svg'))) {
    fs.copyFileSync(path.join(__dirname, 'favicon.svg'), path.join(OUT_DIR, 'favicon.svg'));
  }
  if (fs.existsSync(path.join(__dirname, 'bg-temple.jpg'))) {
    fs.copyFileSync(path.join(__dirname, 'bg-temple.jpg'), path.join(OUT_DIR, 'bg-temple.jpg'));
  }
  if (fs.existsSync(path.join(__dirname, 'textura.jpg'))) {
    fs.copyFileSync(path.join(__dirname, 'textura.jpg'), path.join(OUT_DIR, 'textura.jpg'));
  }
  if (fs.existsSync(path.join(__dirname, 'CNAME'))) {
    fs.copyFileSync(path.join(__dirname, 'CNAME'), path.join(OUT_DIR, 'CNAME'));
  }
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');

  const stateCount = Object.keys(state.projects || {}).length;
  fs.writeFileSync(path.join(OUT_DIR, 'index.html'), buildIndex(posts, profile, stateCount), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'projects.html'), buildProjectsPage(posts, state), 'utf8');

  posts.forEach((post, i) => {
    const prev = i > 0 ? posts[i - 1] : null;
    const next = i < posts.length - 1 ? posts[i + 1] : null;
    fs.writeFileSync(
      path.join(POSTS_OUT_DIR, `${post.slug}.html`),
      buildPostPage(post, prev, next),
      'utf8'
    );
  });

  console.log(`Built Pharaoh devlog: ${posts.length} posts -> ${OUT_DIR}`);
}

main();
