(function () {
    if (typeof document === 'undefined') return;

    var TYPE_ORDER_BY_GROUP = {
        component: ['cooling', 'power', 'shield', 'quantum', 'jump', 'radar'],
        weapon: ['ship_weapon', 'ship_missile', 'missile_rack', 'ship_turret', 'ship_emp'],
        mining: ['mining_laser', 'ship_module', 'mining_gadget'],
        salvage: ['salvage_scraper'],
        fuel_nozzle: ['fuel_nozzle'],
        fps_weapon: [
            'weapon_pistol',
            'weapon_smg',
            'weapon_rifle',
            'weapon_sniper',
            'weapon_shotgun',
            'weapon_lmg',
            'weapon_launcher',
            'weapon_crossbow',
            'weapon_throwable',
            'weapon_melee',
            'weapon_misc',
        ],
        fps_armor: [
            'armor_helmet',
            'armor_torso',
            'armor_legs',
            'armor_arms',
            'armor_backpack',
            'armor_undersuit',
        ],
        fps_magazine: [
            'magazine',
            'attachment_ironsight',
            'attachment_barrel',
            'attachment_bottom',
            'attachment_utility',
            'attachment_other',
        ],
    };

    var NAV_LOC_CONFIG = null;
    var locMemo = Object.create(null);

    function apiBase() {
        var base = (typeof window !== 'undefined' && (window.USS_AUTH_API_BASE || window.USS_REGISTER_API_BASE)) || '';
        return String(base || '').replace(/\/$/, '');
    }

    function joinUrl(path) {
        var base = apiBase();
        if (!base) return path;
        if (path.charAt(0) !== '/') path = '/' + path;
        return base + path;
    }

    function setText(el, text) {
        if (!el || text == null || text === '') return;
        el.textContent = text;
    }

    function groupDesc(groupKey, types) {
        var order = TYPE_ORDER_BY_GROUP[groupKey];
        if (!order || !types) return '';
        var parts = [];
        for (var i = 0; i < order.length; i++) {
            var key = order[i];
            var row = types[key];
            if (row && row.label_zh) parts.push(row.label_zh);
        }
        return parts.join(' · ');
    }

    function applyCatalogPanels(data) {
        if (!data || !data.types) return;
        if (document.querySelector('.nav-catalog-link')) return;
        var types = data.types;
        var groups = data.groups || {};
        document.querySelectorAll('[data-nav-ship-group]').forEach(function (link) {
            var groupKey = link.getAttribute('data-nav-ship-group');
            var g = groups[groupKey];
            var title = link.querySelector('.nav-mega-link-title');
            var desc = link.querySelector('.nav-mega-link-desc');
            if (title && g && g.label_zh) setText(title, g.label_zh);
            var built = groupDesc(groupKey, types);
            if (desc && built) setText(desc, built);
        });
        document.querySelectorAll('[data-nav-equipment-group]').forEach(function (link) {
            var groupKey = link.getAttribute('data-nav-equipment-group');
            var g = groups[groupKey];
            var title = link.querySelector('.nav-mega-link-title');
            var desc = link.querySelector('.nav-mega-link-desc');
            if (title && g && g.label_zh) setText(title, g.label_zh);
            var built = groupDesc(groupKey, types);
            if (desc && built) setText(desc, built);
        });
    }

    function collectLocKeys(config) {
        var keys = [];
        var seen = Object.create(null);
        function add(k) {
            if (!k || seen[k]) return;
            seen[k] = true;
            keys.push(k);
        }
        if (config && config.panels) {
            Object.keys(config.panels).forEach(function (id) {
                add(config.panels[id]);
            });
        }
        if (config && config.links) {
            config.links.forEach(function (row) {
                add(row.title);
                add(row.desc);
            });
        }
        return keys;
    }

    function applyLocMap() {
        if (!NAV_LOC_CONFIG) return;
        var panels = NAV_LOC_CONFIG.panels || {};
        Object.keys(panels).forEach(function (panelId) {
            if (panelId === 'navMegaTools') return;
            var panel = document.getElementById(panelId);
            var key = panels[panelId];
            var zh = locMemo[key];
            if (panel && zh) panel.setAttribute('aria-label', zh);
        });
        (NAV_LOC_CONFIG.links || []).forEach(function (row) {
            if (!row.hrefContains) return;
            document.querySelectorAll('a.nav-mega-link[href*="' + row.hrefContains + '"]').forEach(function (link) {
                var titleEl = link.querySelector('.nav-mega-link-title');
                var descEl = link.querySelector('.nav-mega-link-desc');
                if (titleEl && row.title && locMemo[row.title]) setText(titleEl, locMemo[row.title]);
                if (descEl && row.desc && locMemo[row.desc]) setText(descEl, locMemo[row.desc]);
            });
        });
    }

    function lookupKeys(keys) {
        if (!keys.length) return Promise.resolve();
        var url =
            joinUrl('/api/localization/lookup') +
            '?keys=' +
            encodeURIComponent(keys.join(','));
        return fetch(url)
            .then(function (r) {
                return r.json();
            })
            .then(function (body) {
                var list = (body && body.hits) || [];
                if (!Array.isArray(list)) return;
                list.forEach(function (hit) {
                    if (!hit) return;
                    var query = hit.query || hit.key;
                    var val = hit.value || hit.text_zh;
                    if (query && val) locMemo[query] = val;
                });
            })
            .catch(function () {
                /* ignore */
            });
    }

    function loadNavLocConfig() {
        return fetch('nav-mega-loc-keys.json?v=2')
            .then(function (r) {
                return r.json();
            })
            .then(function (cfg) {
                NAV_LOC_CONFIG = cfg;
                return lookupKeys(collectLocKeys(cfg));
            })
            .catch(function () {
                NAV_LOC_CONFIG = null;
            });
    }

    function loadCatalogTypes() {
        return fetch(joinUrl('/api/sc/components/types'))
            .then(function (r) {
                return r.json();
            })
            .then(function (data) {
                if (data && data.ok) applyCatalogPanels(data);
            })
            .catch(function () {
                /* ignore */
            });
    }

    function boot() {
        Promise.all([loadCatalogTypes(), loadNavLocConfig()]).then(function () {
            applyLocMap();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();