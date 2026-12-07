(function () {
    'use strict';

    var grid = document.getElementById('homeRsiNewsGrid');
    if (!grid) return;

    var SNAP_KEY = 'ussHomeCommLink.v1';
    var renderedUrls = '';

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function itemKey(items) {
        return (items || []).map(function (item) {
            return (item && item.url) || '';
        }).join('|');
    }

    function readSnap() {
        try {
            var raw = sessionStorage.getItem(SNAP_KEY);
            if (!raw) return null;
            var data = JSON.parse(raw);
            if (!data || !Array.isArray(data.items) || !data.items.length) return null;
            return data;
        } catch (e) {
            return null;
        }
    }

    function writeSnap(data) {
        try {
            sessionStorage.setItem(SNAP_KEY, JSON.stringify({
                items: (data && data.items) || [],
                fetchedAt: (data && data.fetchedAt) || '',
            }));
        } catch (e) { /* ignore quota */ }
    }

    function render(items) {
        if (!items.length) {
            grid.innerHTML = '<p class="home-rsi-news-status">暂时没有拉到官方资讯</p>';
            renderedUrls = '';
            return;
        }
        var key = itemKey(items);
        if (key && key === renderedUrls) {
            var cards = grid.querySelectorAll('.home-rsi-news-card');
            items.forEach(function (item, i) {
                var name = cards[i] && cards[i].querySelector('.home-rsi-news-name .home-rsi-news-marquee');
                if (name) name.textContent = item.title || item.titleEn || '';
            });
            return;
        }
        renderedUrls = key;
        grid.innerHTML = items.map(function (item) {
            var title = item.title || item.titleEn || '';
            var en = item.titleEn && item.titleEn !== title ? item.titleEn : '';
            return (
                '<a class="home-rsi-news-card" href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' +
                '<span class="home-rsi-news-media">' +
                (item.image
                    ? '<img src="' +
                      escapeHtml(item.image) +
                      '" alt="" width="160" height="70" decoding="async" fetchpriority="low" referrerpolicy="no-referrer">'
                    : '') +
                '</span>' +
                '<span class="home-rsi-news-copy">' +
                '<span class="home-rsi-news-name"><span class="home-rsi-news-marquee">' + escapeHtml(title) + '</span></span>' +
                (en ? '<span class="home-rsi-news-en"><span class="home-rsi-news-marquee">' + escapeHtml(en) + '</span></span>' : '') +
                '</span></a>'
            );
        }).join('');
        grid.querySelectorAll('.home-rsi-news-card').forEach(bindMarquee);
    }

    function marqueeNodes(card) {
        return card.querySelectorAll('.home-rsi-news-marquee');
    }

    function startMarquee(el) {
        el.classList.add('is-overflow');
        var view = el.parentElement.clientWidth;
        var full = el.scrollWidth;
        if (full <= view + 1) {
            el.classList.remove('is-overflow');
            return;
        }
        var distance = full - view;
        var ms = Math.min(7000, Math.max(1100, distance * 22));
        el.style.transitionDuration = ms + 'ms';
        el.style.transform = 'translateX(' + (-distance) + 'px)';
    }

    function stopMarquee(el) {
        el.style.transitionDuration = '0.35s';
        el.style.transform = 'translateX(0)';
        window.setTimeout(function () {
            if (el.style.transform === 'translateX(0px)' || el.style.transform === 'translateX(0)') {
                el.classList.remove('is-overflow');
                el.style.transform = '';
                el.style.transitionDuration = '';
            }
        }, 360);
    }

    function bindMarquee(card) {
        card.addEventListener('mouseenter', function () {
            if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            marqueeNodes(card).forEach(startMarquee);
        });
        card.addEventListener('mouseleave', function () {
            marqueeNodes(card).forEach(stopMarquee);
        });
    }

    var snap = readSnap();
    if (snap) render(snap.items.slice(0, 6));

    var api = (window.USS_API_BASE || '') + '/api/rsi/comm-link';
    var refreshTries = 0;

    function needsZh(items) {
        return (items || []).some(function (item) {
            return item && item.titleEn && !/[\u4e00-\u9fff]/.test(String(item.title || ''));
        });
    }

    function pull(cacheMode) {
        return fetch(api, { cache: cacheMode || 'no-store' })
            .then(function (res) {
                return res.json();
            })
            .then(function (data) {
                var items = ((data && data.items) || []).slice(0, 6);
                if (!items.length && snap) return;
                render(items);
                if (items.length) {
                    writeSnap({ items: items, fetchedAt: data && data.fetchedAt });
                    snap = { items: items, fetchedAt: data && data.fetchedAt };
                }
                if (needsZh(items) && refreshTries < 4) {
                    refreshTries += 1;
                    window.setTimeout(function () {
                        pull('no-store');
                    }, 3000 * refreshTries);
                }
            })
            .catch(function () {
                if (!snap) grid.innerHTML = '<p class="home-rsi-news-status">暂时没有拉到官方资讯</p>';
            });
    }

    pull('default');
})();
