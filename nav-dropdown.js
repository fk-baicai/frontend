
(function () {
    if (typeof document === 'undefined') return;

    var header = document.querySelector('.site-header');

    function syncMegaContentLeft() {
        if (!header) return;
        var toggle = header.querySelector('.nav-links .nav-dropdown:first-child .nav-dropdown-toggle');
        if (!toggle) return;

        var headerLeft = header.getBoundingClientRect().left;
        var textNode = null;
        var i;
        for (i = 0; i < toggle.childNodes.length; i++) {
            var node = toggle.childNodes[i];
            if (node.nodeType === 3 && String(node.textContent).trim()) {
                textNode = node;
                break;
            }
        }

        var left;
        if (textNode) {
            var text = textNode.textContent || '';
            var start = 0;
            while (start < text.length && /\s/.test(text.charAt(start))) start += 1;
            var range = document.createRange();
            range.setStart(textNode, start);
            range.setEnd(textNode, Math.min(start + 1, text.length));
            left = range.getBoundingClientRect().left - headerLeft;
        } else {
            var cs = window.getComputedStyle(toggle);
            left =
                toggle.getBoundingClientRect().left -
                headerLeft +
                parseFloat(cs.paddingLeft) +
                parseFloat(cs.borderLeftWidth);
        }

        header.style.setProperty('--nav-mega-content-left', Math.round(left) + 'px');
    }

    function closeAll() {
        document.querySelectorAll('.nav-dropdown.is-open').forEach(function (el) {
            el.classList.remove('is-open');
            var btn = el.querySelector('.nav-dropdown-toggle');
            if (btn) btn.setAttribute('aria-expanded', 'false');
        });
        document.querySelectorAll('.nav-mega-panel').forEach(function (panel) {
            panel.hidden = true;
            panel.classList.remove('is-tools-reveal', 'is-tools-animating');
            if (panel._toolsRevealTimer) {
                clearTimeout(panel._toolsRevealTimer);
                panel._toolsRevealTimer = null;
            }
        });
        if (header) header.classList.remove('is-mega-open');
    }

    function finishToolsRevealAnimation(panel) {
        if (!panel || panel.id !== 'navMegaTools') return;
        if (panel._toolsRevealTimer) {
            clearTimeout(panel._toolsRevealTimer);
            panel._toolsRevealTimer = null;
        }
        panel.classList.remove('is-tools-animating');
        var list = panel.querySelector('.nav-mega-list');
        var links = list ? list.querySelectorAll('.nav-mega-link') : [];
        links.forEach(function (link) {
            link.style.removeProperty('will-change');
            if (panel.classList.contains('is-tools-reveal')) {
                link.style.animation = 'none';
                void link.offsetWidth;
                link.style.removeProperty('animation');
            }
        });
    }

    function toolsPanelAnimating() {
        var panel = document.getElementById('navMegaTools');
        return !!(panel && panel.classList.contains('is-tools-animating'));
    }

    function playToolsMenuReveal(panel, wrap) {
        if (!panel || panel.id !== 'navMegaTools') return;
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var list = panel.querySelector('.nav-mega-list');
        var links = list ? list.querySelectorAll('.nav-mega-link') : [];
        if (!links.length) return;

        panel.classList.remove('is-tools-reveal', 'is-tools-animating');
        if (panel._toolsRevealTimer) {
            clearTimeout(panel._toolsRevealTimer);
            panel._toolsRevealTimer = null;
        }
        var btn = wrap && wrap.querySelector('.nav-dropdown-toggle');
        var originX = 0;
        var originY = 0;
        if (btn) {
            var btnRect = btn.getBoundingClientRect();
            originX = btnRect.left + btnRect.width * 0.42;
            originY = btnRect.top + btnRect.height * 0.55;
        }

        links.forEach(function (link, index) {
            link.style.setProperty('--tools-i', String(index));
            if (reduce || !btn) {
                link.style.removeProperty('--tools-from-x');
                link.style.removeProperty('--tools-from-y');
                return;
            }
            var rect = link.getBoundingClientRect();
            link.style.setProperty('--tools-from-x', originX - rect.left + 'px');
            link.style.setProperty('--tools-from-y', originY - rect.top + 'px');
        });

        if (reduce) {
            panel.classList.add('is-tools-reveal');
            return;
        }
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                links.forEach(function (link) {
                    if (!btn) return;
                    var rect = link.getBoundingClientRect();
                    link.style.setProperty('--tools-from-x', originX - rect.left + 'px');
                    link.style.setProperty('--tools-from-y', originY - rect.top + 'px');
                });
                panel.classList.add('is-tools-reveal', 'is-tools-animating');
                var animMs = (links.length - 1) * 34 + 720 + 120;
                panel._toolsRevealTimer = window.setTimeout(function () {
                    finishToolsRevealAnimation(panel);
                }, animMs);
            });
        });
    }

    function openMega(wrap, panelId) {
        var panel = document.getElementById(panelId);
        if (!panel) return;
        wrap.classList.add('is-open');
        var btn = wrap.querySelector('.nav-dropdown-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'true');
        syncMegaContentLeft();
        panel.hidden = false;
        if (header) header.classList.add('is-mega-open');
        if (panelId === 'navMegaTools') playToolsMenuReveal(panel, wrap);
    }

    document.querySelectorAll('.nav-dropdown').forEach(function (wrap) {
        var btn = wrap.querySelector('.nav-dropdown-toggle');
        if (!btn) return;
        var panelId = btn.getAttribute('data-mega-target') || btn.getAttribute('aria-controls');
        if (!panelId) {
            if (btn.matches && btn.matches('a[href]')) return;
            return;
        }

        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            var isOpen = wrap.classList.contains('is-open');
            closeAll();
            if (!isOpen) openMega(wrap, panelId);
        });
    });

    document.querySelectorAll('.nav-mega-panel').forEach(function (panel) {
        panel.addEventListener('click', function (e) {
            e.stopPropagation();
        });
    });

    document.addEventListener('click', function () {
        closeAll();
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeAll();
    });

    syncMegaContentLeft();
    window.addEventListener('resize', syncMegaContentLeft);
    window.addEventListener('load', syncMegaContentLeft);

    function ensureShipsNavLink() {
        var links = document.querySelector('.nav-links');
        if (!links || links.querySelector('.nav-ships-link')) return;
        var wrap = document.createElement('div');
        wrap.className = 'nav-dropdown';
        var link = document.createElement('a');
        link.className = 'nav-dropdown-toggle nav-ships-link';
        link.href = '/ships';
        link.style.textDecoration = 'none';
        link.textContent = '舰船';
        wrap.appendChild(link);
        var catalog = document.querySelector('.nav-catalog-link');
        var catalogWrap = catalog && catalog.closest('.nav-dropdown');
        if (catalogWrap && catalogWrap.parentNode) {
            catalogWrap.parentNode.insertBefore(wrap, catalogWrap.nextSibling);
            return;
        }
        var tools = document.getElementById('navToolsWrap');
        if (tools && tools.parentNode) {
            tools.parentNode.insertBefore(wrap, tools);
            return;
        }
        links.appendChild(wrap);
    }

    function mergeCatalogNav() {
        var shipBtn = document.querySelector('[data-mega-target="navMegaShip"]');
        var equipBtn = document.querySelector('[data-mega-target="navMegaEquipment"]');
        if (!shipBtn) {
            ensureShipsNavLink();
            placeToolsAfterCatalog();
            var toolsOnly = document.querySelector('#navMegaTools .nav-mega-list');
            if (toolsOnly) decorateToolIcons(toolsOnly);
            return;
        }
        var wrap = shipBtn.closest('.nav-dropdown');
        if (!wrap || wrap.querySelector('.nav-catalog-link')) {
            ensureShipsNavLink();
            placeToolsAfterCatalog();
            var toolsReady = document.querySelector('#navMegaTools .nav-mega-list');
            if (toolsReady) decorateToolIcons(toolsReady);
            return;
        }
        var link = document.createElement('a');
        link.className = 'nav-dropdown-toggle nav-catalog-link';
        link.href = '/ship-components';
        link.style.textDecoration = 'none';
        link.textContent = '组件';
        wrap.replaceChild(link, shipBtn);
        if (equipBtn) {
            var equipWrap = equipBtn.closest('.nav-dropdown');
            if (equipWrap) equipWrap.hidden = true;
        }
        var shipPanel = document.getElementById('navMegaShip');
        var equipPanel = document.getElementById('navMegaEquipment');
        if (shipPanel) shipPanel.hidden = true;
        if (equipPanel) equipPanel.hidden = true;

        var marketBtn = document.querySelector('[data-mega-target="navMegaMarket"]');
        if (marketBtn) {
            var marketWrap = marketBtn.closest('.nav-dropdown');
            if (marketWrap && !marketWrap.querySelector('.nav-market-link')) {
                var marketLink = document.createElement('a');
                marketLink.className = 'nav-dropdown-toggle nav-market-link';
                marketLink.href = '/market.html';
                marketLink.style.textDecoration = 'none';
                marketLink.textContent = '商城';
                marketWrap.replaceChild(marketLink, marketBtn);
            }
        }
        var marketPanel = document.getElementById('navMegaMarket');
        if (marketPanel) marketPanel.hidden = true;

        var salesBtn = document.querySelector('[data-mega-target="navMegaSales"]');
        if (salesBtn) {
            var salesWrap = salesBtn.closest('.nav-dropdown');
            if (salesWrap) salesWrap.hidden = true;
        }
        var salesPanel = document.getElementById('navMegaSales');
        if (salesPanel) salesPanel.hidden = true;
        var toolsList = document.querySelector('#navMegaTools .nav-mega-list');
        if (toolsList && !toolsList.querySelector('[data-nav-sales-in-tools]')) {
            var row = document.createElement('li');
            row.className = 'nav-mega-tools-row';
            row.innerHTML =
                '<a class="nav-mega-link" data-nav-sales-in-tools href="/sales-terminals"><span class="nav-mega-link-title">终端</span><span class="nav-mega-link-desc">星系 · 星球 · 卫星 · 站点 · 在售物品</span></a>';
            toolsList.insertBefore(row, toolsList.firstChild);
        }
        decorateToolIcons(toolsList);
        ensureShipsNavLink();
        placeToolsAfterCatalog();
    }

    var TOOLS_MENU_ORDER = [
        'sales-terminals',
        'blueprint-crafting',
        'executive-hangar',
        'server-ip',
        'minerals',
        'missions',
        'cargo-grid',
    ];

    /** 窄屏单列时服务器 IP 固定在工具列表最后 */
    var TOOLS_MENU_ORDER_MOBILE = [
        'sales-terminals',
        'blueprint-crafting',
        'executive-hangar',
        'minerals',
        'missions',
        'cargo-grid',
        'server-ip',
    ];

    function toolsMenuOrder() {
        return window.matchMedia('(max-width: 900px)').matches ? TOOLS_MENU_ORDER_MOBILE : TOOLS_MENU_ORDER;
    }

    function toolsMenuLinkKey(href) {
        var h = String(href || '').toLowerCase();
        for (var i = 0; i < TOOLS_MENU_ORDER.length; i += 1) {
            if (h.indexOf(TOOLS_MENU_ORDER[i]) !== -1) return TOOLS_MENU_ORDER[i];
        }
        return '';
    }

    /** 四列网格：上排 终端/蓝图/机库/服务器 IP，下排 矿物/任务合约/货物网格 */
    function normalizeToolsMenuOrder(toolsList) {
        if (!toolsList) return;
        var links = Array.from(toolsList.querySelectorAll('.nav-mega-link'));
        if (!links.length) return;
        var map = Object.create(null);
        links.forEach(function (link) {
            var key = toolsMenuLinkKey(link.getAttribute('href'));
            if (key) map[key] = link;
        });
        toolsList.querySelectorAll('.nav-mega-tools-row').forEach(function (row) {
            row.remove();
        });
        toolsMenuOrder().forEach(function (key) {
            if (map[key]) toolsList.appendChild(map[key]);
        });
    }

    var TOOL_MENU_EN = {
        'sales-terminals': 'Terminals',
        'blueprint-crafting': 'Blueprint Crafting',
        'executive-hangar': 'Executive Hangar',
        'server-ip': 'Server IP',
        minerals: 'Mineral Scan',
        missions: 'Mission Contracts',
        'cargo-grid': 'Cargo Grid',
    };

    function attachToolEnglishLabel(link) {
        if (!link) return;
        var key = toolsMenuLinkKey(link.getAttribute('href'));
        var en = key && TOOL_MENU_EN[key];
        if (!en) return;
        var sub = link.querySelector('.nav-mega-link-en');
        if (!sub) {
            sub = document.createElement('span');
            sub.className = 'nav-mega-link-en';
            sub.setAttribute('lang', 'en');
            var title = link.querySelector('.nav-mega-link-title');
            if (title) title.insertAdjacentElement('afterend', sub);
            else link.appendChild(sub);
        }
        sub.textContent = en;
    }

    var TOOL_MENU_ICONS = {
        'sales-terminals':
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 4h18v12H3V4zm2 2v8h14V6H5zm3 12h8v2H8v-2z"/></svg>',
        'blueprint-crafting':
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 2h8l5 5v15H6V2zm7 1.6V8h4.2L13 3.6zM8 12h8v1.6H8V12zm0 3.4h8V17H8v-1.6z"/></svg>',
        'executive-hangar':
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 2.2a7.8 7.8 0 110 15.6 7.8 7.8 0 010-15.6zM9.3 7.4h1.7v3.1h2.7V7.4h1.7v9.2h-1.7v-3.6h-2.7v3.6H9.3V7.4z"/></svg>',
        minerals:
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.2 3.2l6.6 6.6-1.6 1.6-2.2-2.2-8.4 8.4-2.3.5.5-2.3 8.4-8.4-2.2-2.2 1.2-2zM4 18.2l2.2-2.2 1.8 1.8-2.2 2.2H4v-1.8z"/></svg>',
        'cargo-grid':
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16v16H4V4zm2 2v5h5V6H6zm7 0v5h5V6h-5zM6 13v5h5v-5H6zm7 0v5h5v-5h-5z"/></svg>',
        'server-ip':
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 3h16v6H4V3zm2 2v2h2V5H6zm8 0v2h4V5h-4zM4 10h16v6H4v-6zm2 2v2h2v-2H6zm8 0v2h4v-2h-4zM4 17h16v4H4v-4zm2 1.2v1.6h2v-1.6H6z"/></svg>',
        missions:
            '<svg viewBox="0 0 1024 1024" fill="currentColor" aria-hidden="true"><path d="M971.53 1024H48.71V0h610l312.82 323.99V1024zM161.86 910.85h696.52V369.7l-247.7-256.55H161.86v797.7z"/><path d="M422.1 753.25L257.63 588.78l80.01-80.01 84.46 84.46 223.07-223.07 80.01 80.01z"/></svg>',
    };

    function toolPathKey(value) {
        var raw = String(value || '').split('?')[0].split('#')[0].replace(/\\/g, '/');
        var parts = raw.split('/');
        var last = parts[parts.length - 1] || '';
        return last.replace(/\.html$/i, '');
    }

    function syncToolCurrent(link) {
        var here = toolPathKey(window.location.pathname);
        var there = toolPathKey(link.getAttribute('href'));
        if (here && there && here === there) link.classList.add('is-current');
    }

    function resetToolsMenuState() {
        var toolsList = document.querySelector('#navMegaTools .nav-mega-list');
        if (!toolsList) return;
        toolsList.classList.remove('is-follow');
        toolsList.querySelectorAll('.nav-mega-link').forEach(function (link) {
            link.classList.remove('is-current');
        });
    }

    function wireToolsPointer(toolsList) {
        if (!toolsList || toolsList.dataset.pointerBound) return;
        toolsList.dataset.pointerBound = '1';
        toolsList.style.position = 'relative';
        var follow = document.createElement('span');
        follow.className = 'nav-mega-follow';
        follow.setAttribute('aria-hidden', 'true');
        follow.style.position = 'absolute';
        follow.style.left = '0';
        follow.style.top = '0';
        follow.style.pointerEvents = 'none';
        follow.style.zIndex = '0';
        toolsList.appendChild(follow);
        var active = null;

        function pad() {
            var root = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
            return { x: 0.48 * root, y: 0.38 * root };
        }

        function place(target, animate) {
            if (!target) return;
            var listRect = toolsList.getBoundingClientRect();
            if (listRect.width < 1) return;
            var rect = target.getBoundingClientRect();
            var inset = pad();
            var motion = animate !== false && toolsList.classList.contains('is-follow');
            var skipTransition = toolsPanelAnimating();
            if (!motion || skipTransition) follow.style.transition = 'none';
            follow.style.width = rect.width + inset.x * 2 + 'px';
            follow.style.height = rect.height + inset.y * 2 + 'px';
            follow.style.transform =
                'translate3d(' +
                (rect.left - listRect.left - inset.x) +
                'px,' +
                (rect.top - listRect.top - inset.y) +
                'px,0)';
            if (!motion || skipTransition) {
                follow.offsetHeight;
                follow.style.transition = '';
            }
            toolsList.classList.add('is-follow');
            active = target;
        }

        function linkFromPointer(event) {
            var node = event.target;
            if (!node || !node.closest) return null;
            var link = node.closest('.nav-mega-link');
            if (!link || !toolsList.contains(link)) return null;
            return link;
        }

        function syncFollowFromPointer(event, instant) {
            var panel = document.getElementById('navMegaTools');
            if (panel && toolsPanelAnimating()) finishToolsRevealAnimation(panel);
            var link = linkFromPointer(event);
            if (!link) return;
            if (link === active && toolsList.classList.contains('is-follow') && !instant) return;
            place(link, instant ? false : true);
        }

        toolsList.addEventListener('pointerenter', function (event) {
            syncFollowFromPointer(event, true);
        });
        toolsList.addEventListener('pointermove', function (event) {
            syncFollowFromPointer(event, false);
        });
        toolsList.addEventListener('pointerleave', function () {
            toolsList.classList.remove('is-follow');
            active = null;
        });
        toolsList.addEventListener('focusin', function (event) {
            var node = event.target;
            if (!node || !node.closest) return;
            var link = node.closest('.nav-mega-link');
            if (link && toolsList.contains(link)) place(link);
        });
        toolsList.addEventListener('focusout', function (event) {
            var next = event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest('.nav-mega-link');
            if (next && toolsList.contains(next)) return;
            toolsList.classList.remove('is-follow');
            active = null;
        });
        window.addEventListener('resize', function () {
            if (active && toolsList.classList.contains('is-follow')) place(active, false);
        });
    }

    function decorateToolIcons(toolsList) {
        if (!toolsList) return;
        normalizeToolsMenuOrder(toolsList);
        toolsList.classList.remove('is-follow');
        toolsList.querySelectorAll('.nav-mega-link').forEach(function (link) {
            link.classList.remove('is-current');
        });
        toolsList.querySelectorAll('.nav-mega-link').forEach(function (link) {
            syncToolCurrent(link);
            attachToolEnglishLabel(link);
            var desc = link.querySelector('.nav-mega-link-desc');
            if (desc) desc.hidden = true;
            [
                'display',
                'gridTemplateColumns',
                'columnGap',
                'alignItems',
                'minWidth',
                'width',
                'position',
                'zIndex',
                'marginBottom',
            ].forEach(function (prop) {
                link.style.removeProperty(prop);
            });
            var title = link.querySelector('.nav-mega-link-title');
            if (title) title.style.removeProperty('marginBottom');
            var existingIcon = link.querySelector('.nav-mega-link-icon');
            if (existingIcon) {
                existingIcon.removeAttribute('style');
                var existingSvg = existingIcon.querySelector('svg');
                if (existingSvg) existingSvg.removeAttribute('style');
                return;
            }
            var href = link.getAttribute('href') || '';
            var key = Object.keys(TOOL_MENU_ICONS).filter(function (name) {
                return href.indexOf(name) !== -1;
            })[0];
            if (!key) return;
            var missions = key === 'missions';
            var icon = document.createElement('span');
            icon.className = 'nav-mega-link-icon' + (missions ? ' nav-mega-link-icon--missions' : '');
            icon.setAttribute('aria-hidden', 'true');
            icon.innerHTML = TOOL_MENU_ICONS[key];
            link.insertBefore(icon, link.firstChild);
        });
        applyToolsMenuLayout(toolsList);
        wireToolsPointer(toolsList);
        if (!toolsList.dataset.layoutBound) {
            toolsList.dataset.layoutBound = '1';
            window.addEventListener('resize', function () {
                applyToolsMenuLayout(toolsList);
            });
        }
    }

    function applyToolsMenuLayout(toolsList) {
        if (!toolsList) return;
        var narrow = window.matchMedia('(max-width: 900px)').matches;
        normalizeToolsMenuOrder(toolsList);
        toolsList.style.gridTemplateColumns = narrow ? 'minmax(0, 1fr)' : 'repeat(4, minmax(6.75rem, 10.25rem))';
        toolsList.style.columnGap = narrow ? '0' : '2.5rem';
        toolsList.style.rowGap = narrow ? '0.75rem' : '1.05rem';
    }

    function placeToolsAfterCatalog() {
        var catalog = document.querySelector('.nav-ships-link') || document.querySelector('.nav-catalog-link');
        var tools = document.getElementById('navToolsWrap');
        if (!catalog || !tools) return;
        var catalogWrap = catalog.closest('.nav-dropdown');
        if (!catalogWrap || !catalogWrap.parentNode) return;
        if (catalogWrap.nextElementSibling !== tools) {
            catalogWrap.parentNode.insertBefore(tools, catalogWrap.nextSibling);
        }
    }

    function dismissMobileAccountDrawer() {
        var drawer = document.getElementById('loginDrawer');
        if (!drawer || !drawer.classList.contains('active')) return;
        if (typeof window.closeLoginDrawer === 'function') {
            window.closeLoginDrawer();
            return;
        }
        drawer.classList.remove('active');
        var overlay = document.getElementById('overlay');
        if (overlay) overlay.classList.remove('active', 'overlay--login-only');
        document.body.classList.remove('page-scroll-locked');
        document.documentElement.classList.remove('page-scroll-locked');
    }

    function bindMobileHeaderScrollHide() {
        if (!header || header.dataset.mobileScrollHide) return;
        header.dataset.mobileScrollHide = '1';
        var mq = window.matchMedia('(max-width: 900px)');
        var lastY = window.scrollY || 0;
        var ticking = false;

        function syncHeaderScrollAway() {
            if (!mq.matches) {
                header.classList.remove('site-header--scroll-away');
                return;
            }
            var drawer = document.getElementById('loginDrawer');
            if (drawer && drawer.classList.contains('active')) {
                header.classList.remove('site-header--scroll-away');
                return;
            }
            var y = window.scrollY || 0;
            if (y <= 6) {
                header.classList.remove('site-header--scroll-away');
                lastY = y;
                return;
            }
            var dy = y - lastY;
            if (dy > 5) {
                closeAll();
                dismissMobileAccountDrawer();
                header.classList.add('site-header--scroll-away');
            } else if (dy < -5) {
                header.classList.remove('site-header--scroll-away');
            }
            lastY = y;
        }

        window.addEventListener(
            'scroll',
            function () {
                if (!mq.matches) return;
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(function () {
                    syncHeaderScrollAway();
                    ticking = false;
                });
            },
            { passive: true }
        );
        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', function () {
                if (!mq.matches) header.classList.remove('site-header--scroll-away');
            });
        }
    }

    closeAll();
    mergeCatalogNav();
    bindMobileHeaderScrollHide();

    window.addEventListener('pageshow', function () {
        if (header) header.classList.remove('site-header--scroll-away');
        closeAll();
        resetToolsMenuState();
        var toolsList = document.querySelector('#navMegaTools .nav-mega-list');
        if (toolsList) {
            toolsList.querySelectorAll('.nav-mega-link').forEach(function (link) {
                syncToolCurrent(link);
            });
        }
    });

    if (!document.querySelector('script[src*="nav-mega-i18n.js"]')) {
        var navI18n = document.createElement('script');
        navI18n.src = 'nav-mega-i18n.js?v=3';
        navI18n.defer = true;
        document.body.appendChild(navI18n);
    }

    if (!document.querySelector('script[src*="visit-tracker.js"]')) {
        var vs = document.createElement('script');
        vs.src = 'visit-tracker.js?v=2';
        vs.defer = true;
        document.body.appendChild(vs);
    }
})();
