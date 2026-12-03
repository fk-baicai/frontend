(function () {
    var API = (window.USS_AUTH_API_BASE || 'http://127.0.0.1:3789').replace(/\/$/, '');
    var LS_FLEET_EXCLUSIVE = 'ussMarketSellerShowFleetExclusive';
    var seller = '';
    try { seller = new URLSearchParams(location.search).get('seller') || ''; } catch (e) { seller = ''; }

    var allOrders = [];
    var listTab = 'sell';
    var showFleetExclusive = false;
    var fleetSwitchLabelTimer = null;

    function readShowFleetExclusive() {
        try {
            var raw = localStorage.getItem(LS_FLEET_EXCLUSIVE);
            if (raw == null) return false;
            return raw === '1';
        } catch (e1) { /* ignore */ }
        return false;
    }

    function writeShowFleetExclusive(on) {
        try {
            localStorage.setItem(LS_FLEET_EXCLUSIVE, on ? '1' : '0');
        } catch (e2) { /* ignore */ }
    }

    function fleetExclusive(order) {
        if (window.UssMarket && typeof window.UssMarket.isFleetExclusiveListing === 'function') {
            return window.UssMarket.isFleetExclusiveListing(order);
        }
        return false;
    }

    function filterOrders(orders) {
        if (showFleetExclusive) return orders;
        return (orders || []).filter(function (order) {
            return !fleetExclusive(order);
        });
    }

    function ordersForTab(orders) {
        var rows = filterOrders(orders);
        if (listTab === 'buy') {
            return rows.filter(function (order) {
                return order && order.orderType === 'buy';
            });
        }
        return rows.filter(function (order) {
            return !order || order.orderType !== 'buy';
        });
    }

    function emptyText(sourceLen, visibleLen) {
        if (visibleLen) return '';
        if (listTab === 'buy') {
            return sourceLen ? '当前筛选下没有求购单据。' : '这位卖家当前没有求购单据。';
        }
        return sourceLen
            ? '当前筛选下没有可展示的商品。开启右上角开关可显示抽奖与积分互换挂单。'
            : '这位卖家当前没有在售商品。';
    }

    function syncSellerTabs() {
        var sellBtn = document.getElementById('sellerTabSell');
        var buyBtn = document.getElementById('sellerTabBuy');
        if (sellBtn) {
            sellBtn.classList.toggle('is-active', listTab === 'sell');
            sellBtn.setAttribute('aria-selected', listTab === 'sell' ? 'true' : 'false');
        }
        if (buyBtn) {
            buyBtn.classList.toggle('is-active', listTab === 'buy');
            buyBtn.setAttribute('aria-selected', listTab === 'buy' ? 'true' : 'false');
        }
    }

    function revealFleetSwitchLabel(btn) {
        if (!btn) return;
        btn.classList.add('is-label-reveal');
        if (fleetSwitchLabelTimer) clearTimeout(fleetSwitchLabelTimer);
        fleetSwitchLabelTimer = setTimeout(function () {
            btn.classList.remove('is-label-reveal');
            fleetSwitchLabelTimer = null;
        }, 3200);
    }

    function syncFleetSwitch(btn) {
        if (!btn) return;
        btn.classList.toggle('is-on', !!showFleetExclusive);
        btn.setAttribute('aria-checked', showFleetExclusive ? 'true' : 'false');
        btn.title = showFleetExclusive
            ? '当前显示抽奖与积分互换；点击后按对外访客隐藏'
            : '当前已隐藏抽奖与积分互换（对外预览）；点击后恢复显示';
        btn.setAttribute('aria-label', btn.title);
    }

    function renderSellerList(orders) {
        var listEl = document.getElementById('sellerList');
        var emptyEl = document.getElementById('sellerEmpty');
        if (!listEl) return;
        var visible = ordersForTab(orders);
        if (!visible.length) {
            listEl.innerHTML = '';
            if (emptyEl) {
                emptyEl.hidden = false;
                emptyEl.textContent = emptyText((orders || []).length, 0);
            }
            return;
        }
        if (emptyEl) emptyEl.hidden = true;
        if (window.UssMarket && typeof window.UssMarket.renderListingCardHtml === 'function') {
            listEl.innerHTML = visible.map(function (order) {
                return window.UssMarket.renderListingCardHtml(order);
            }).join('');
        } else {
            listEl.innerHTML = '<p class="market-empty">商品加载失败。</p>';
        }
    }

    function setupSuperAdminToggle() {
        var tools = document.getElementById('sellerAdminTools');
        var btn = document.getElementById('sellerFleetExclusive');
        var isAdmin = window.UssMarket && typeof window.UssMarket.isSuperAdminSession === 'function'
            && window.UssMarket.isSuperAdminSession();
        if (!isAdmin || !tools || !btn) return;
        tools.hidden = false;
        showFleetExclusive = readShowFleetExclusive();
        syncFleetSwitch(btn);
        btn.addEventListener('click', function () {
            showFleetExclusive = !showFleetExclusive;
            writeShowFleetExclusive(showFleetExclusive);
            syncFleetSwitch(btn);
            revealFleetSwitchLabel(btn);
            renderSellerList(allOrders);
        });
    }

    function boot() {
        var listEl = document.getElementById('sellerList');
        var profileEl = document.getElementById('sellerProfile');
        var emptyEl = document.getElementById('sellerEmpty');
        var shareBtn = document.getElementById('sellerShareBtn');
        var pageEl = document.getElementById('sellerPage');
        if (shareBtn && pageEl) {
            shareBtn.addEventListener('click', function () {
                if (!window.UssPageShare) return;
                pageEl.setAttribute('data-share-url', location.href.split('#')[0]);
                pageEl.setAttribute('data-share-clip', 'page');
                window.UssPageShare.share(pageEl, shareBtn);
            });
        }
        setupSuperAdminToggle();
        var tabSell = document.getElementById('sellerTabSell');
        var tabBuy = document.getElementById('sellerTabBuy');
        if (tabSell) {
            tabSell.addEventListener('click', function () {
                if (listTab === 'sell') return;
                listTab = 'sell';
                syncSellerTabs();
                renderSellerList(allOrders);
            });
        }
        if (tabBuy) {
            tabBuy.addEventListener('click', function () {
                if (listTab === 'buy') return;
                listTab = 'buy';
                syncSellerTabs();
                renderSellerList(allOrders);
            });
        }
        syncSellerTabs();
        if (!listEl) return;
        if (!seller) {
            listEl.innerHTML = '';
            if (emptyEl) {
                emptyEl.hidden = false;
                emptyEl.textContent = '缺少卖家信息。';
            }
            return;
        }
        listEl.innerHTML = '<p class="market-empty">加载中…</p>';
        var headers = { Accept: 'application/json' };
        try {
            var raw = sessionStorage.getItem('ussHangzhouAuthSession') || localStorage.getItem('ussHangzhouAuthSession');
            var sess = raw ? JSON.parse(raw) : null;
            if (sess && sess.token) headers.Authorization = 'Bearer ' + sess.token;
        } catch (e3) { /* ignore */ }
        fetch(API + '/api/market/orders?limit=200&seller=' + encodeURIComponent(seller), { headers: headers })
            .then(function (r) { return r.json(); })
            .then(function (data) {
                allOrders = (data && data.orders) || [];
                if (!allOrders.length) {
                    listEl.innerHTML = '';
                    if (emptyEl) {
                        emptyEl.hidden = false;
                        emptyEl.textContent = emptyText(0, 0);
                    }
                    return;
                }
                var sellerInfo = allOrders[0].seller || {};
                if (profileEl && window.UssMarket && typeof window.UssMarket.renderSellerProfileHtml === 'function') {
                    profileEl.innerHTML = window.UssMarket.renderSellerProfileHtml(sellerInfo, '出售者信息', { compact: true });
                }
                renderSellerList(allOrders);
            })
            .catch(function () {
                listEl.innerHTML = '';
                if (emptyEl) {
                    emptyEl.hidden = false;
                    emptyEl.textContent = '商品加载失败。';
                }
            });
        listEl.addEventListener('click', function (ev) {
            var card = ev.target.closest && ev.target.closest('[data-order-id]');
            if (!card || !listEl.contains(card)) return;
            var id = card.getAttribute('data-order-id');
            if (!id) return;
            location.href = 'market.html?order=' + encodeURIComponent(id);
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();