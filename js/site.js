'use strict';

/**
 * gralla.josepsanz.net
 *
 * Single page application over DATA (lib/data.min.js) with the texts of the page language (T):
 * home, search and song views with hash routing (#song, #search=text), the collections
 * drawer, the audio player with the voices and the speed, the score zoom and full screen,
 * and the color mode in rotation auto -> light -> dark
 */

(() => {
    const $ = s => document.querySelector(s);
    const html = document.documentElement;
    const ic = n => ICONS[n] ? String.fromCodePoint(parseInt(ICONS[n], 16)) : '';
    const icon = (n, c = '') => `<span class="icon ${c}" aria-hidden="true">${ic(n)}</span>`;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
    const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const tr = (text, args) => Object.entries(args).reduce((out, [k, v]) => out.split(`__${k}__`).join(v), text);
    const fmt = t => isFinite(t) ? Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') : '0:00';
    const kb = n => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? Math.round(n / 1024) + ' KB' : n + ' bytes';
    const hashes = Object.keys(DATA.songs);
    const catOf = h => DATA.cats.find(c => c.songs.includes(h));
    const cookie = {
        get: name => (document.cookie.split('; ').find(c => c.startsWith(name + '=')) || '').split('=').slice(1).join('='),
        set: (name, value) => {
            const expires = new Date(Date.now() + 365 * 86400000).toUTCString();
            document.cookie = `${name}=${value}; expires=${expires}; path=/`;
        },
    };
    const storage = {
        get: () => {
            try {
                return localStorage.getItem('gralla.mode');
            } catch (e) {
                return null;
            }
        },
        set: value => {
            try {
                if (value === 'auto') {
                    localStorage.removeItem('gralla.mode');
                } else {
                    localStorage.setItem('gralla.mode', value);
                }
            } catch (e) {
                // nothing to do, the mode is only kept for this page view
            }
        },
    };

    // Remember the language of the page, read by the redirect of index.html
    cookie.set('lang', html.lang);

    // Color mode, the button shows the chosen mode and rotates auto -> light -> dark -> auto
    const modeBtn = $('#mode');
    const modes = ['auto', 'light', 'dark'];
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyMode = () => {
        const stored = storage.get();
        const choice = modes.includes(stored) ? stored : 'auto';
        const dark = choice === 'auto' ? media.matches : choice === 'dark';
        html.setAttribute('data-md-mode', dark ? 'dark' : 'light');
        html.setAttribute('data-mode-choice', choice);
        modeBtn.title = modeBtn.dataset[choice];
        modeBtn.setAttribute('aria-label', modeBtn.dataset[choice]);
    };
    applyMode();
    media.addEventListener('change', applyMode);
    modeBtn.addEventListener('click', () => {
        storage.set(modes[(modes.indexOf(html.getAttribute('data-mode-choice')) + 1) % modes.length]);
        applyMode();
    });

    // Language menu, placed below its button
    const lang = $('#lang');
    const langMenu = $('#lang-menu');
    langMenu.addEventListener('toggle', event => {
        if (event.newState === 'open') {
            const rect = lang.getBoundingClientRect();
            langMenu.style.top = `${rect.bottom + 4}px`;
            langMenu.style.left = `${Math.max(8, rect.right - langMenu.offsetWidth)}px`;
        }
    });

    // Drawer with the collections, modal on narrow screens
    const drawer = $('#drawer');
    const scrim = $('#scrim');
    const closeDrawer = () => {
        drawer.classList.remove('open');
        scrim.classList.remove('open');
    };
    $('#menu-btn').addEventListener('click', () => {
        drawer.classList.add('open');
        scrim.classList.add('open');
    });
    scrim.addEventListener('click', closeDrawer);
    const toggleCat = (el, open) => {
        document.querySelectorAll('.cat').forEach(x => {
            x.classList.remove('open');
            x.querySelector('ul').hidden = true;
        });
        el.classList.toggle('open', open);
        el.querySelector('ul').hidden = !open;
    };
    const renderCats = (filter = '') => {
        const f = fold(filter);
        const cats = DATA.cats.filter(c => !f || fold(c.name).includes(f));
        $('#cats-title').textContent = tr(T.nav.collections, {COUNT: cats.length});
        $('#cats').innerHTML = cats.map(c => `<div class="cat" data-id="${c.id}"><button>${icon('folder_open')}<span>${esc(c.name)}</span><span class="n">${c.songs.length}</span></button><ul hidden>${c.songs.map(h => `<li><a href="#${h}">${esc(DATA.songs[h].name)}</a></li>`).join('')}</ul></div>`).join('');
        document.querySelectorAll('.cat > button').forEach(b => b.addEventListener('click', () => toggleCat(b.parentNode, !b.parentNode.classList.contains('open'))));
    };
    $('#cat-filter').addEventListener('input', e => renderCats(e.target.value));
    renderCats();
    const openCat = h => {
        const c = catOf(h);
        const el = c && document.querySelector(`.cat[data-id="${c.id}"]`);
        if (!el) {
            return;
        }
        toggleCat(el, true);
        document.querySelectorAll('.cat li a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + h));
        el.querySelector('a.active')?.scrollIntoView({block: 'center'});
    };

    // Audio player, the speed keeps the pitch
    const audio = new Audio();
    audio.preservesPitch = true;
    const rates = [1, 0.9, 0.75, 0.5];
    let rate = 1;
    let current = null;
    const setRate = r => {
        rate = r;
        audio.playbackRate = r;
        document.querySelectorAll('.speed button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.r === r ? 'true' : 'false'));
        $('#p-rate').innerHTML = icon('speed') + ' ' + Math.round(r * 100) + '%';
    };
    const sync = () => {
        const playing = !audio.paused;
        $('#pp .icon').textContent = ic(playing ? 'pause' : 'play_arrow');
        document.querySelectorAll('.voice').forEach(v => {
            v.querySelector('.icon').textContent = ic(v.classList.contains('playing') && playing ? 'pause' : 'play_arrow');
        });
    };
    const playTrack = (src, label, title, el) => {
        if (current === src) {
            audio.paused ? audio.play() : audio.pause();
            return;
        }
        current = src;
        audio.src = src;
        audio.playbackRate = rate;
        audio.play();
        $('#p-title').textContent = title;
        $('#p-track').textContent = label;
        $('#player').hidden = false;
        document.querySelectorAll('.voice').forEach(v => v.classList.toggle('playing', v === el));
    };
    audio.addEventListener('play', sync);
    audio.addEventListener('pause', sync);
    audio.addEventListener('timeupdate', () => {
        $('#p-cur').textContent = fmt(audio.currentTime);
        $('#p-dur').textContent = fmt(audio.duration);
        $('#p-seek').value = audio.duration ? audio.currentTime / audio.duration * 1000 : 0;
        const bar = document.querySelector('.voice.playing i b');
        if (bar && audio.duration) {
            bar.style.width = (audio.currentTime / audio.duration * 100) + '%';
        }
    });
    $('#p-seek').addEventListener('input', e => {
        if (audio.duration) {
            audio.currentTime = e.target.value / 1000 * audio.duration;
        }
    });
    $('#pp').addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
    $('#p-replay').addEventListener('click', () => {
        audio.currentTime = 0;
        audio.play();
    });
    $('#p-rate').addEventListener('click', () => setRate(rates[(rates.indexOf(rate) + 1) % rates.length]));
    $('#p-close').addEventListener('click', () => {
        audio.pause();
        current = null;
        $('#player').hidden = true;
        document.querySelectorAll('.voice').forEach(v => v.classList.remove('playing'));
        sync();
    });

    // Downloads menu of the song, closed with a click outside or escape
    const closeMenu = () => {
        const menu = $('#dl-menu');
        if (menu) {
            menu.hidden = true;
            $('#dl').setAttribute('aria-expanded', 'false');
        }
    };
    document.addEventListener('click', closeMenu);
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeMenu();
        }
    });
    document.addEventListener('fullscreenchange', () => {
        const fs = $('#fs .icon');
        if (fs) {
            fs.textContent = ic(document.fullscreenElement ? 'fullscreen_exit' : 'fullscreen');
        }
    });

    // Views
    const main = $('#main');
    const item = (h, extra = '') => {
        const s = DATA.songs[h];
        return `<a class="item" href="#${h}"><span class="av">${icon(s.files.some(f => f.last.endsWith('.mp3')) ? 'headphones' : 'description')}</span><span><b>${extra || esc(s.info)}</b><small>${esc(catOf(h).name)} · ${s.pages.length} ${T.search.pages}${s.files.filter(f => f.last.endsWith('.mp3')).length ? ' · ' + s.files.filter(f => f.last.endsWith('.mp3')).length + ' ' + T.search.audios : ''}</small></span></a>`;
    };

    const viewHome = () => {
        document.title = T.site.title;
        const nAudio = hashes.filter(h => DATA.songs[h].files.some(f => f.last.endsWith('.mp3'))).length;
        const nPages = hashes.reduce((a, h) => a + DATA.songs[h].pages.length, 0);
        const last = decodeURIComponent(cookie.get('hash'));
        main.innerHTML = `
          ${DATA.songs[last] ? `<a class="card continue" href="#${last}">${icon('history')}<span><b>${T.home.continue}</b><small>${esc(DATA.songs[last].info)}</small></span>${icon('play_arrow')}</a>` : ''}
          <section class="card hero">
            <h1>${T.home.title}</h1>
            <p>${T.home.lead}</p>
            <div class="stats">
              <div class="stat"><b>${hashes.length}</b><span>${T.home.songs}</span></div>
              <div class="stat"><b>${DATA.cats.length}</b><span>${T.home.collections}</span></div>
              <div class="stat"><b>${nAudio}</b><span>${T.home.audio}</span></div>
              <div class="stat"><b>${nPages}</b><span>${T.home.pages}</span></div>
            </div>
            <div class="ctas">
              <a class="btn btn-filled" href="#" id="random">${icon('casino')}${T.home.random}</a>
              <button class="btn btn-tonal" id="focus-search">${icon('search')}${T.home.search}</button>
            </div>
          </section>
          <div class="grid2">
            <section class="card list">
              <h2 class="sec">${icon('new_releases')}${T.home.latest}</h2>
              ${DATA.latest.map(l => item(l.hash).replace('</a>', `<span class="when">${l.date.split('-').reverse().join('/')}</span></a>`)).join('')}
            </section>
            <section class="card list credits">
              <h2 class="sec">${icon('group')}${T.home.credits}</h2>
              <ul>${T.home.thanks.map(t => `<li>${t}</li>`).join('')}</ul>
            </section>
          </div>`;
        main.querySelectorAll('.credits a').forEach(a => {
            a.target = '_blank';
            a.rel = 'noopener';
        });
        $('#random').addEventListener('click', e => {
            e.preventDefault();
            location.hash = hashes[Math.floor(Math.random() * hashes.length)];
        });
        $('#focus-search').addEventListener('click', () => $('#q').focus());
    };

    // Search as the old site: "-", "_", "/" and "^" are spaces, the songs with more matching
    // words go first, and a text starting with "^" lists the songs whose key starts with it
    const viewSearch = q => {
        document.title = T.search.tab + ': ' + q + ' - ' + T.site.title;
        const words = fold(q.replace(/[-_/^]/g, ' ')).split(/\s+/).filter(Boolean);
        let found;
        if (q.startsWith('^')) {
            found = hashes.filter(h => h.startsWith(q.slice(1)));
        } else {
            const score = h => words.filter(w => fold(DATA.songs[h].info).includes(w)).length;
            found = hashes.map(h => [h, score(h)]).filter(([, n]) => n > 0).sort((x, y) => y[1] - x[1]).map(([h]) => h);
        }
        // Highlight every occurrence of every word, ignoring accents and case
        const mark = text => {
            const folded = fold(text);
            const ranges = [];
            words.forEach(w => {
                for (let i = folded.indexOf(w); i >= 0; i = folded.indexOf(w, i + w.length)) {
                    ranges.push([i, i + w.length]);
                }
            });
            ranges.sort((x, y) => x[0] - y[0]);
            let out = '';
            let pos = 0;
            ranges.forEach(([from, to]) => {
                if (from >= pos) {
                    out += esc(text.slice(pos, from)) + '<mark>' + esc(text.slice(from, to)) + '</mark>';
                    pos = to;
                }
            });
            return out + esc(text.slice(pos));
        };
        const title = found.length === 0 ? T.search.none : found.length === 1 ? T.search.one : T.search.title;
        main.innerHTML = `<h1 class="title">${tr(title, {COUNT: found.length, TEXT: esc(q)})}</h1>
          ${found.length ? `<section class="card list">${found.map(h => item(h, mark(DATA.songs[h].info))).join('')}</section>` : ''}`;
    };

    const viewSong = h => {
        const s = DATA.songs[h];
        const files = s.files;
        const mp3 = files.filter(f => f.last.endsWith('.mp3'));
        const mix = files.find(f => f.last === '.mp3');
        const voices = mp3.filter(f => f.last !== '.mp3');
        const pdf = files.find(f => f.last === '.pdf');
        const src = f => 'files/' + h + '/' + h + f.last;
        const num = l => (l.match(/^-(\d+)\./) || [])[1];
        const ext = l => l.split('.').pop();
        const fileIcon = l => ({pdf: 'picture_as_pdf', mp3: 'headphones', midi: 'graphic_eq'}[ext(l)] || 'code');
        const fileName = l => num(l) ? tr(T.song.types[ext(l) + '_n'], {NUM: num(l)}) : T.song.types[ext(l)] || l;
        const group = (title, list) => list.length ? `<h4>${title}</h4>` + list.map(f => `<a href="${src(f)}" target="_blank">${icon(fileIcon(f.last))}${fileName(f.last)}<small>${kb(f.size)}</small></a>`).join('') : '';
        const voice = (f, label, title) => `<button class="voice" data-src="${src(f)}" data-label="${esc(title)}" title="${esc(title)}">${icon('play_arrow', 'fill')}<span>${label}</span><i><b></b></i></button>`;
        document.title = s.info + ' - ' + T.site.title;
        cookie.set('hash', encodeURIComponent(h));
        main.innerHTML = `
          <section class="song" id="song">
            <div class="songbar">
              ${mp3.length ? `<div class="group listen">
                <span class="lbl" title="${esc(T.song.help)}">${icon('headphones')}${icon('info', 'tip')}</span>
                ${mix ? voice(mix, T.song.all, T.song.all_long) : ''}
                ${voices.map(f => voice(f, num(f.last), tr(T.song.track, {NUM: num(f.last)}))).join('')}
              </div>
              <div class="speed" role="group" aria-label="${esc(T.song.speed)}" title="${esc(T.song.speed)}">${icon('speed')}${rates.slice().reverse().map(r => `<button data-r="${r}" aria-pressed="${r === rate}">${Math.round(r * 100)}</button>`).join('')}</div>` : ''}
              <div class="tools">
              <div class="group">
                ${pdf ? `<a class="pill" href="${src(pdf)}" target="_blank" title="${esc(T.song.pdf)}">${icon('picture_as_pdf')}PDF</a>` : ''}
                <button class="pill" id="dl" title="${esc(T.song.files_long)}" aria-haspopup="menu" aria-expanded="false">${icon('download')}${T.song.files}${icon('arrow_drop_down', 'caret')}</button>
                <div class="menu" id="dl-menu" hidden>${group(T.song.score, files.filter(f => !['midi', 'mp3'].includes(ext(f.last))))}${group(T.song.audio, files.filter(f => ['midi', 'mp3'].includes(ext(f.last))))}</div>
              </div>
              <div class="group">
                <button class="icon-btn" data-z="-1" title="${esc(T.song.zoom_out)}">${icon('zoom_out')}</button>
                <button class="zoom-level" id="zoom-level" title="${esc(T.song.zoom_fit)}">100%</button>
                <button class="icon-btn" data-z="1" title="${esc(T.song.zoom_in)}">${icon('zoom_in')}</button>
                <button class="icon-btn" id="fs" title="${esc(T.song.fullscreen)}">${icon('fullscreen')}</button>
              </div>
              </div>
            </div>
            <div class="pages" id="pages">${s.pages.map((p, i) => `<div class="page"><img src="${src(p)}" width="${p.width}" height="${p.height}" loading="lazy" alt="${esc(s.info)}, ${tr(T.song.page, {NUM: i + 1})}"><span class="num">${i + 1} / ${s.pages.length}</span></div>`).join('')}</div>
          </section>`;
        main.querySelectorAll('.voice').forEach(v => v.addEventListener('click', () => playTrack(v.dataset.src, v.dataset.label, s.info, v)));
        main.querySelectorAll('.speed button').forEach(b => b.addEventListener('click', () => setRate(+b.dataset.r)));
        const dl = $('#dl');
        const menu = $('#dl-menu');
        dl.addEventListener('click', e => {
            e.stopPropagation();
            const r = dl.getBoundingClientRect();
            menu.style.top = (r.bottom + 4) + 'px';
            menu.style.left = Math.max(8, Math.min(r.left, innerWidth - 340)) + 'px';
            menu.hidden = !menu.hidden;
            dl.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
        });
        // Zoom: 100% fits the natural width of the scans or the available width
        const levels = [0.5, 0.75, 1, 1.25, 1.5, 2];
        const pages = $('#pages');
        let zoom = 1;
        // The available width is the content box, without the padding that keeps the shadows visible
        const fit = () => {
            const style = getComputedStyle(pages);
            const width = pages.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
            pages.style.setProperty('--fit', Math.min(width, 1240) + 'px');
        };
        const setZoom = z => {
            zoom = z;
            pages.style.setProperty('--z', z);
            $('#zoom-level').textContent = Math.round(z * 100) + '%';
            main.querySelectorAll('[data-z]').forEach(b => {
                b.disabled = b.dataset.z < 0 ? z === levels[0] : z === levels[levels.length - 1];
            });
        };
        main.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => setZoom(levels[levels.indexOf(zoom) + +b.dataset.z])));
        $('#zoom-level').addEventListener('click', () => setZoom(1));
        new ResizeObserver(fit).observe(pages);
        fit();
        setZoom(1);
        $('#fs').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : $('#song').requestFullscreen?.());
        if (current) {
            main.querySelectorAll('.voice').forEach(v => v.classList.toggle('playing', v.dataset.src === current));
        }
        sync();
    };

    // Old links: songs of skamot without its prefix
    const oldHash = h => DATA.songs['skamot_' + h] ? 'skamot_' + h : h;

    // Static pages of a song and old links with ?hash= show the song without changing the url,
    // as the old site did: the static url is the one indexed by the search engines and shared
    const start = document.body.dataset.song || new URLSearchParams(location.search).get('hash') || '';

    const route = () => {
        const h = oldHash(decodeURIComponent(location.hash.slice(1)) || start);
        closeDrawer();
        closeMenu();
        if (h.startsWith('search=')) {
            $('#q').value = h.slice(7);
            viewSearch(h.slice(7));
        } else if (DATA.songs[h]) {
            viewSong(h);
            openCat(h);
        } else {
            viewHome();
        }
        window.scrollTo(0, 0);
    };
    $('#q').addEventListener('keydown', e => {
        if (e.key === 'Enter' && e.target.value.trim()) {
            location.hash = 'search=' + encodeURIComponent(e.target.value.trim());
        }
    });
    window.addEventListener('hashchange', route);

    setRate(1);
    route();
})();
