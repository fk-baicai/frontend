(function () {
    if (typeof document === 'undefined') return;

    var IS_EQUIPMENT_PAGE =
        (typeof window !== 'undefined' && window.USS_EQUIPMENT_PAGE === true) ||
        /\/personal-equipment(?:\.html)?$/i.test(
            (typeof window !== 'undefined' && window.location && window.location.pathname) || ''
        );
    var API_BASE = (
        (typeof window !== 'undefined' &&
            (window.USS_SC_COMPONENTS_API_BASE || window.USS_AUTH_API_BASE || window.USS_REGISTER_API_BASE)) ||
        ''
    ).replace(/\/$/, '');
    var PAGE_SIZE = 40;
    var LOAD_MORE_ROOT_MARGIN = 240;
    var UI_LANG_LS_KEY = 'uss_sc_catalog_ui_lang';
    var GROUP_META = {
        component: {
            label_zh: '载具部件',
            label_en: 'Vehicle parts',
            kicker: 'COMPONENTS',
            lead: ['冷却器', '发电机', '护盾', '量子驱动器', '跳跃模块', '雷达', '飞行刀片', '刮削波束', '燃料喷嘴'],
        },
        weapon: {
            label_zh: '武器',
            label_en: 'Weapons',
            kicker: 'WEAPONS',
            lead: ['武器', '导弹', '导弹架', '炮塔', 'EMP'],
        },
        mining: {
            label_zh: '采矿',
            label_en: 'Mining Lasers',
            kicker: 'MINING',
            lead: ['采矿激光', '采矿模组', '器具'],
        },
        fps_weapon: {
            label_zh: '个人武器',
            label_en: 'FPS Weapons',
            kicker: 'WEAPONS',
            lead: ['手枪', '冲锋枪', '步枪', '狙击枪', '霰弹枪', '轻机枪', '发射器', '十字弩', '可投掷物品', '近战武器', '工具'],
        },
        fps_magazine: {
            label_zh: '附件',
            label_en: 'Weapon Attachments',
            kicker: 'ATTACHMENTS',
            lead: ['弹匣', '瞄具附件', '枪管', '枪管下挂件', '工具', '其他'],
        },
        fps_armor: {
            label_zh: '个人护甲',
            label_en: 'Armor',
            kicker: 'ARMOR',
            lead: ['头盔', '胸甲', '腿甲', '臂甲', '背包', '基底服'],
        },
    };
    var DEFAULT_TYPE_BY_GROUP = {
        component: 'cooling',
        weapon: 'ship_weapon',
        mining: 'mining_laser',
        fps_weapon: 'weapon_pistol',
        fps_armor: 'armor_helmet',
        fps_magazine: 'magazine',
    };
    var GROUP_ORDER = ['component', 'weapon', 'mining', 'fps_weapon', 'fps_magazine', 'fps_armor'];
    var SHIP_CATALOG_VIEWS = [
        { id: 'price', label_zh: '舰船价格表', label_en: 'Ship prices' },
        { id: 'loaner', label_zh: '借船表', label_en: 'Loaners' },
        { id: 'rental', label_zh: '租船表', label_en: 'Rentals' },
    ];
    var TYPE_ORDER_BY_GROUP = {
        component: ['cooling', 'power', 'shield', 'quantum', 'jump', 'radar', 'flight', 'salvage_scraper', 'fuel_nozzle'],
        weapon: ['ship_weapon', 'ship_missile', 'missile_rack', 'ship_turret', 'ship_emp'],
        mining: ['mining_laser', 'ship_module', 'mining_gadget'],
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
    var TYPE_FALLBACK_LABELS = {
        cooling: '冷却器',
        power: '发电机',
        shield: '护盾',
        quantum: '量子驱动器',
        jump: '跳跃模块',
        radar: '雷达',
        flight: '飞行刀片',
        ship_weapon: '武器',
        ship_missile: '导弹',
        missile_rack: '导弹架',
        mining_laser: '采矿激光',
        ship_module: '采矿模组',
        mining_gadget: '器具',
        ship_turret: '炮塔',
        ship_emp: 'EMP',
        salvage_scraper: '刮削波束',
        fuel_nozzle: '燃料喷嘴',
        personal_weapon: '武器',
        personal_armor: '护甲',
        magazine: '弹匣',
        attachment_ironsight: '瞄具附件',
        attachment_barrel: '枪管',
        attachment_bottom: '枪管下挂件',
        attachment_utility: '工具',
        attachment_missile: '导弹',
        attachment_other: '其他',
        weapon_pistol: '手枪',
        weapon_smg: '冲锋枪',
        weapon_rifle: '步枪',
        weapon_sniper: '狙击枪',
        weapon_shotgun: '霰弹枪',
        weapon_lmg: '轻机枪',
        weapon_launcher: '发射器',
        weapon_crossbow: '十字弩',
        weapon_throwable: '可投掷物品',
        weapon_melee: '近战武器',
        weapon_misc: '工具',
        armor_helmet: '头盔',
        armor_torso: '胸甲',
        armor_legs: '腿甲',
        armor_arms: '臂甲',
        armor_backpack: '背包',
        armor_undersuit: '基底服',
    };

    var TYPE_FALLBACK_LABELS_EN = {
        cooling: 'Coolers',
        power: 'Power Plants',
        shield: 'Shield Generators',
        quantum: 'Quantum Drives',
        jump: 'Jump Modules',
        radar: 'Radar',
        flight: 'Flight Blades',
        ship_weapon: 'Ship Weapons',
        ship_missile: 'Ship Missiles',
        missile_rack: 'Missile Racks',
        mining_laser: 'Mining Lasers',
        ship_module: 'Mining Modules',
        mining_gadget: 'Mining Gadgets',
        ship_turret: 'Ship Turrets',
        ship_emp: 'EMP',
        salvage_scraper: 'Scraper Modules',
        fuel_nozzle: 'Fuel Nozzles',
        magazine: 'Magazines',
        attachment_ironsight: 'Iron Sights',
        attachment_barrel: 'Barrel Attachments',
        attachment_bottom: 'Bottom Attachments',
        attachment_utility: 'Utility Attachments',
        attachment_missile: 'Missile Attachments',
        attachment_other: 'Other Attachments',
        weapon_pistol: 'Pistols',
        weapon_smg: 'SMGs',
        weapon_rifle: 'Assault Rifles',
        weapon_sniper: 'Sniper Rifles',
        weapon_shotgun: 'Shotguns',
        weapon_lmg: 'LMGs',
        weapon_launcher: 'Launchers',
        weapon_crossbow: 'Crossbow',
        weapon_throwable: 'Throwables',
        weapon_melee: 'Melee',
        weapon_misc: 'Utility',
        armor_helmet: 'Helmets',
        armor_torso: 'Torso',
        armor_legs: 'Legs',
        armor_arms: 'Arms',
        armor_backpack: 'Backpacks',
        armor_undersuit: 'Undersuits',
    };

    var LEGACY_AGGREGATE_TYPES = {
        personal_weapon: true,
        personal_armor: true,
    };

    function isBrowsableTypeKey(typeKey) {
        if (LEGACY_AGGREGATE_TYPES[typeKey]) return false;
        if (isFpsGroupKey(state.group) && typeKey === 'attachment_missile') return false;
        return true;
    }

    function isFpsGroupKey(groupKey) {
        return String(groupKey || '').indexOf('fps_') === 0;
    }

    function isGroupForCurrentPage(groupKey) {
        var key = String(groupKey || '').trim();
        if (!key || key === 'other' || key === 'module') return false;
        return Object.prototype.hasOwnProperty.call(GROUP_META, key);
    }

    function isCatalogEnglish() {
        return state.uiLang === 'us';
    }

    function syncCatalogUiLangGlobal() {
        window.USS_CATALOG_UI_LANG = state.uiLang || 'cn';
        try {
            document.body.classList.toggle('sc-catalog-lang-us', isCatalogEnglish());
            document.body.classList.toggle('sc-catalog-lang-cn', !isCatalogEnglish());
        } catch (e) {
            /* ignore */
        }
    }

    function resolveGroupLabel(groupKey, cfg) {
        var c = cfg || {};
        if (isCatalogEnglish()) {
            if (c.label_en != null && String(c.label_en).trim() !== '') return String(c.label_en).trim();
            return groupKey || '—';
        }
        return c.label_zh || (GROUP_META[groupKey] && GROUP_META[groupKey].label_zh) || groupKey;
    }

    function resolveTypeLabel(typeKey, typeObj) {
        if (isCatalogEnglish()) {
            if (typeObj && typeof typeObj === 'object' && typeObj.label_en != null && String(typeObj.label_en).trim() !== '') {
                return String(typeObj.label_en).trim();
            }
            return typeKey || '—';
        }
        if (typeObj && typeof typeObj === 'object' && typeObj.label_zh) return typeObj.label_zh;
        if (hasTypesCatalog()) return typeKey || '—';
        if (TYPE_FALLBACK_LABELS[typeKey]) return TYPE_FALLBACK_LABELS[typeKey];
        return typeKey || '—';
    }

    function catalogItemDisplayName(item) {
        if (!item) return '';
        if (isCatalogEnglish()) return item.name_en || '';
        var wiki = window.ShipComponentWiki;
        if (item.type === 'flight' && wiki && typeof wiki.lookupFlightBladeZh === 'function') {
            var locZh = wiki.lookupFlightBladeZh(item);
            if (locZh) return locZh;
        }
        return item.name_zh || item.name_en || '';
    }

    function catalogClassDisplay(item) {
        if (!item) return '—';
        if (isCatalogEnglish()) return item.class_en || '—';
        return item.class_short_zh || item.class_zh || item.class_en || '—';
    }

    function shipCatalogTabLabel() {
        if (isCatalogEnglish()) {
            var cfg = state.groups && state.groups.ship_catalog;
            if (cfg && cfg.label_en) return String(cfg.label_en).trim();
            return 'Ships';
        }
        return '舰船表';
    }

    function shipCatalogViewLabel(viewId) {
        var hit = SHIP_CATALOG_VIEWS.find(function (row) {
            return row.id === viewId;
        });
        if (!hit) return viewId;
        return isCatalogEnglish() ? hit.label_en : hit.label_zh;
    }

    function navigateToShipCatalogView(viewId) {
        if (!viewId) viewId = 'price';
        if (state.shipCatalogView === viewId) return;
        state.shipCatalogView = viewId;
        updateUrlState();
        updateHero();
        renderTabs();
        if (window.USSShipCatalog && typeof window.USSShipCatalog.setView === 'function') {
            window.USSShipCatalog.setView(viewId);
        }
        var root = document.getElementById('scShipCatalog');
        if (root) root.setAttribute('data-ship-view', viewId);
    }

    function facetAllTagLabel() {
        return isCatalogEnglish() ? 'All' : '全部';
    }

    function hasTypesCatalog() {
        return Object.keys(state.types || {}).length > 0;
    }

    function applyMetaTypeCounts(meta) {
        if (!meta || !meta.types || typeof meta.types !== 'object') return;
        Object.keys(meta.types).forEach(function (key) {
            if (!isBrowsableTypeKey(key)) return;
            var count = Number(meta.types[key]) || 0;
            var existing = state.types[key];
            if (existing && typeof existing === 'object') {
                existing.count = count;
                if (!existing.label_zh) existing.label_zh = resolveTypeLabel(key, existing);
                if (!existing.group) existing.group = inferGroupFromTypeKey(key) || existing.group;
                return;
            }
            state.types[key] = {
                key: key,
                label_zh: resolveTypeLabel(key, null),
                group: inferGroupFromTypeKey(key) || 'component',
                count: count,
            };
        });
    }
    function normalizeGroupState() {
        if (state.group === 'module') {
            state.group = 'mining';
            if (state.type !== 'mining_laser') state.type = 'ship_module';
        }
        if (state.group === 'equipment') {
            state.group = 'fps_weapon';
            if (state.type === 'personal_armor') state.group = 'fps_armor';
            else if (state.type === 'magazine' || String(state.type || '').indexOf('attachment_') === 0)
                state.group = 'fps_magazine';
            else if (state.type === 'personal_weapon') state.type = 'weapon_pistol';
        }
        if (state.group === 'ship_catalog') return;
        if (GROUP_ORDER.indexOf(state.group) < 0) {
            state.group = 'component';
        }
    }

    function normalizeCategoriesPayload(types, groups) {
        var nextTypes = types || {};
        Object.keys(nextTypes).forEach(function (key) {
            if (!isBrowsableTypeKey(key)) {
                delete nextTypes[key];
                return;
            }
            var t = nextTypes[key];
            if (t && t.group === 'module') {
                nextTypes[key] = Object.assign({}, t, { group: 'mining' });
            } else if (t && (t.group === 'salvage' || t.group === 'fuel_nozzle')) {
                nextTypes[key] = Object.assign({}, t, { group: 'component' });
            }
        });
        var nextGroups = {};
        Object.keys(groups || {}).forEach(function (key) {
            if (!isGroupForCurrentPage(key)) return;
            var fromApi = groups[key] || {};
            var merged = Object.assign({}, fromApi);
            if (GROUP_META[key] && GROUP_META[key].kicker) merged.kicker = GROUP_META[key].kicker;
            nextGroups[key] = merged;
        });
        GROUP_ORDER.forEach(function (key) {
            if (!isGroupForCurrentPage(key)) return;
            if (nextGroups[key]) return;
            if (state.groups && state.groups[key]) {
                nextGroups[key] = Object.assign({}, state.groups[key]);
                return;
            }
            if (GROUP_META[key]) {
                nextGroups[key] = {
                    kicker: GROUP_META[key].kicker,
                    label_zh: hasTypesCatalog() ? undefined : GROUP_META[key].label_zh,
                };
            }
        });
        delete nextGroups.module;
        delete nextGroups.salvage;
        delete nextGroups.fuel_nozzle;
        if (!nextGroups.mining && groups && groups.mining) {
            nextGroups.mining = Object.assign({}, groups.mining, { kicker: GROUP_META.mining.kicker });
        } else if (!nextGroups.mining && GROUP_META.mining) {
            nextGroups.mining = {
                kicker: GROUP_META.mining.kicker,
                label_zh: hasTypesCatalog() ? undefined : GROUP_META.mining.label_zh,
            };
        }
        Object.keys(nextGroups).forEach(function (key) {
            if (!isGroupForCurrentPage(key)) delete nextGroups[key];
        });
        return { types: nextTypes, groups: nextGroups };
    }

    function groupKeysForRender() {
        var keys = GROUP_ORDER.filter(function (key) {
            if (!isGroupForCurrentPage(key)) return false;
            return state.groups[key] || GROUP_META[key];
        });
        Object.keys(state.groups || {}).forEach(function (key) {
            if (!key || keys.indexOf(key) >= 0) return;
            if (!isGroupForCurrentPage(key)) return;
            if (Object.keys(typesForGroup(key)).length) keys.push(key);
        });
        return keys.length ? keys : GROUP_ORDER.filter(isGroupForCurrentPage);
    }

    function typeKeysForGroup(groupKey, filtered) {
        var keys = Object.keys(filtered || {});
        var order = TYPE_ORDER_BY_GROUP[groupKey];
        if (!order || !order.length) return keys;
        return keys.slice().sort(function (a, b) {
            var ai = order.indexOf(a);
            var bi = order.indexOf(b);
            if (ai < 0) ai = order.length + 1;
            if (bi < 0) bi = order.length + 1;
            if (ai !== bi) return ai - bi;
            return a.localeCompare(b, 'zh-CN');
        });
    }
    var state = {
        group: IS_EQUIPMENT_PAGE ? 'fps_weapon' : 'component',
        groups: {},
        type: IS_EQUIPMENT_PAGE ? 'weapon_pistol' : 'cooling',
        types: {},
        meta: null,
        items: [],
        total: 0,
        page: 1,
        hasMore: false,
        loading: false,
        loadingMore: false,
        expanded: {},
        searchTimer: null,
        suggestTimer: null,
        suggestController: null,
        suggestItems: [],
        listFetchController: null,
        loadMoreController: null,
        hydrateController: null,
        sortKey: 'size',
        sortDir: 'asc',
        blueprintExpandedByItem: {},
        armorVariantExpanded: {},
        armorVariantGrouping: null,
        view: 'card',
        uiLang: 'cn',
        pinnedIds: [],
        facets: null,
        filters: {
            size: '',
            grade: '',
            class: '',
            damage_type: '',
            signal_type: '',
        },
        shipCatalogView: 'price',
    };

    var ACQUIRE_BTN_LABEL = '获取';

    var els = {
        gate: document.getElementById('scGate'),
        groupTabs: document.getElementById('scGroupTabs'),
        tabs: document.getElementById('scTabs'),
        heroKicker: document.getElementById('scHeroKicker'),
        heroTitle: document.getElementById('scHeroTitle'),
        leadNav: document.getElementById('scLeadNav'),
        body: document.getElementById('scTableBody'),
        tableHead: document.getElementById('scTableHead'),
        tableShell: document.getElementById('scTableShell'),
        metaBar: document.getElementById('scMetaBar'),
        footnote: document.getElementById('scFootnote'),
        versionBadge: document.getElementById('scVersionBadge'),
        search: document.getElementById('scSearch'),
        suggest: document.getElementById('scSearchSuggest'),
        loadSentinel: document.getElementById('scLoadSentinel'),
        cardGrid: document.getElementById('scCardGrid'),
        facetBar: document.getElementById('scFacetBar'),
        viewCard: document.getElementById('scViewCard'),
        viewList: document.getElementById('scViewList'),
        langCn: document.getElementById('scLangCn'),
        langUs: document.getElementById('scLangUs'),
        mobileHint: document.getElementById('scMobileScrollHint'),
    };

    var VIEW_LS_KEY = 'uss_sc_catalog_view';
    var PIN_LS_KEY = IS_EQUIPMENT_PAGE ? 'uss_sc_equip_pins' : 'uss_sc_catalog_pins';
    var PIN_SVG =
        '<svg class="sc-pin-btn__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<path fill="currentColor" d="M16 9V4h1V2H7v2h1v5c0 1.85-1.16 3.43-2.8 4.03-.4.15-.7.52-.7.97V17h5.2V22h1.6v-5H19v-1c0-.45-.3-.82-.7-.97C16.16 12.43 15 10.85 15 9h1z"/>' +
        '</svg>';

    function readStoredCatalogView() {
        try {
            var raw = localStorage.getItem(VIEW_LS_KEY);
            if (raw === 'list' || raw === 'card') return raw;
        } catch (e) {
            /* ignore */
        }
        return 'card';
    }

    function readStoredCatalogUiLang() {
        try {
            var raw = localStorage.getItem(UI_LANG_LS_KEY);
            if (raw === 'us' || raw === 'cn') return raw;
        } catch (e) {
            /* ignore */
        }
        return 'cn';
    }

    function isPersonalEquipmentCatalog() {
        if (isFpsGroupKey(state.group)) return true;
        try {
            var path = String(window.location.pathname || '');
            return /personal-equipment/i.test(path);
        } catch (e) {
            return false;
        }
    }

    function catalogSearchChromeStrings() {
        var fps = isPersonalEquipmentCatalog();
        if (isCatalogEnglish()) {
            return {
                placeholder: fps ? 'Search gear (EN/CN)…' : 'Search components (EN/CN)…',
                srOnly: fps ? 'Search gear by name' : 'Search components by name',
                suggestAria: fps ? 'Gear search matches' : 'Component search matches',
                suggestLabel: 'Matches',
            };
        }
        return {
            placeholder: fps ? '搜索装备（中/英）…' : '搜索配件（中/英）…',
            srOnly: fps ? '搜索装备名称' : '搜索配件名称',
            suggestAria: fps ? '搜索匹配装备' : '搜索匹配配件',
            suggestLabel: '匹配结果',
        };
    }

    function syncCatalogSearchChrome() {
        if (!els.search) return;
        var copy = catalogSearchChromeStrings();
        els.search.placeholder = copy.placeholder;
        var wrap = els.search.closest('.sc-search-wrap');
        if (wrap) {
            var sr = wrap.querySelector('.sc-sr-only');
            if (sr) sr.textContent = copy.srOnly;
        }
        if (els.suggest) els.suggest.setAttribute('aria-label', copy.suggestAria);
    }

    function applyCatalogUiLang() {
        syncCatalogUiLangGlobal();
        var isUs = isCatalogEnglish();
        if (els.langCn) {
            els.langCn.classList.toggle('is-active', !isUs);
            els.langCn.setAttribute('aria-pressed', !isUs ? 'true' : 'false');
        }
        if (els.langUs) {
            els.langUs.classList.toggle('is-active', isUs);
            els.langUs.setAttribute('aria-pressed', isUs ? 'true' : 'false');
        }
        syncCatalogSearchChrome();
    }

    function setCatalogUiLang(lang) {
        state.uiLang = lang === 'us' ? 'us' : 'cn';
        try {
            localStorage.setItem(UI_LANG_LS_KEY, state.uiLang);
        } catch (e) {
            /* ignore */
        }
        applyCatalogUiLang();
        try {
            window.dispatchEvent(new CustomEvent('uss-catalog-ui-lang', { detail: { lang: state.uiLang } }));
        } catch (e) {
            /* ignore */
        }
        invalidateTypeColumnMinWidthCache();
        invalidateWikiStatColumnMinWidthCache();
        updateHero();
        renderGroupTabs();
        renderTabs();
        rebuildTableStructure();
        syncTableColumns();
        renderCatalog();
        updateMetaBar();
        if (state.suggestItems && state.suggestItems.length) renderSuggest();
    }

    function isCardView() {
        return state.view !== 'list';
    }

    function applyCatalogView() {
        var card = isCardView();
        document.body.classList.toggle('sc-view-card', card);
        document.body.classList.toggle('sc-view-list', !card);
        if (els.cardGrid) els.cardGrid.hidden = !card;
        if (els.tableShell) els.tableShell.hidden = card;
        if (els.mobileHint) els.mobileHint.hidden = card;
        if (els.viewCard) {
            els.viewCard.classList.toggle('is-active', card);
            els.viewCard.setAttribute('aria-pressed', card ? 'true' : 'false');
        }
        if (els.viewList) {
            els.viewList.classList.toggle('is-active', !card);
            els.viewList.setAttribute('aria-pressed', card ? 'false' : 'true');
        }
    }

    function setCatalogView(mode) {
        state.view = mode === 'list' ? 'list' : 'card';
        try {
            localStorage.setItem(VIEW_LS_KEY, state.view);
        } catch (e) {
            /* ignore */
        }
        applyCatalogView();
        renderCatalog();
        updateMetaBar();
    }

    var CATALOG_FILTER_KEYS = ['size', 'grade', 'class', 'damage_type', 'signal_type'];

    function resetCatalogFilters() {
        state.filters = { size: '', grade: '', class: '', damage_type: '', signal_type: '' };
    }

    function writeCatalogFiltersToParams(searchParams) {
        if (!searchParams || !state.filters) return;
        CATALOG_FILTER_KEYS.forEach(function (key) {
            var v = String(state.filters[key] || '').trim();
            var skip =
                (key === 'size' && !showSizeFacet()) ||
                (key === 'grade' && !showGradeFacet()) ||
                (key === 'damage_type' && !showDamageTypeFacet()) ||
                (key === 'signal_type' && !showSignalTypeFacet());
            if (v && !skip) searchParams.set(key, v);
            else searchParams.delete(key);
        });
    }

    function readCatalogFiltersFromParams(searchParams) {
        if (!searchParams) return;
        CATALOG_FILTER_KEYS.forEach(function (key) {
            state.filters[key] = String(searchParams.get(key) || '').trim();
        });
    }

    function bindCatalogViewToggle() {
        if (els.viewCard && !els.viewCard.dataset.bound) {
            els.viewCard.dataset.bound = '1';
            els.viewCard.addEventListener('click', function () {
                setCatalogView('card');
            });
        }
        if (els.viewList && !els.viewList.dataset.bound) {
            els.viewList.dataset.bound = '1';
            els.viewList.addEventListener('click', function () {
                setCatalogView('list');
            });
        }
        if (els.langCn && !els.langCn.dataset.bound) {
            els.langCn.dataset.bound = '1';
            els.langCn.addEventListener('click', function () {
                setCatalogUiLang('cn');
            });
        }
        if (els.langUs && !els.langUs.dataset.bound) {
            els.langUs.dataset.bound = '1';
            els.langUs.addEventListener('click', function () {
                setCatalogUiLang('us');
            });
        }
    }

    function normalizeSizeKey(size) {
        var s = String(size == null ? '' : size).trim();
        if (!s) return '';
        var prefixed = s.match(/^s\s*0*(\d+)$/i);
        if (prefixed) return String(parseInt(prefixed[1], 10));
        if (/^\d+$/.test(s)) return String(parseInt(s, 10));
        return '';
    }

    function uniqueSizeKeys(values) {
        var seen = Object.create(null);
        var out = [];
        (values || []).forEach(function (val) {
            var key = normalizeSizeKey(val);
            if (key === '') return;
            if (seen[key]) return;
            seen[key] = 1;
            out.push(key);
        });
        out.sort(function (a, b) {
            return Number(a) - Number(b);
        });
        return out;
    }

    function facetOptionList(key) {
        var facets = state.facets || {};
        var fromApi = [];
        if (key === 'size') fromApi = uniqueSizeKeys(facets.sizes || []);
        else if (key === 'grade') fromApi = facets.grades || [];
        else if (key === 'class') fromApi = facets.classes || [];
        else if (key === 'damage_type') fromApi = facets.damage_types || [];
        else if (key === 'signal_type') fromApi = facets.signal_types || [];
        if (fromApi.length) return fromApi;
        var seen = Object.create(null);
        var out = [];
        (state.items || []).forEach(function (item) {
            var val = '';
            if (key === 'size') val = item.size != null ? String(item.size) : '';
            else if (key === 'grade') val = String(item.grade || item.grade_letter || '');
            else if (key === 'class') val = String(item.class_short_zh || '');
            else if (key === 'damage_type') val = itemDamageTypeRaw(item);
            else if (key === 'signal_type') val = itemMissileSignalTypeRaw(item);
            val = val.trim();
            if (!val || seen[val]) return;
            seen[val] = 1;
            out.push(val);
        });
        if (key === 'size') return uniqueSizeKeys(out);
        out.sort(function (a, b) {
            return String(a).localeCompare(String(b), 'zh-CN');
        });
        return out;
    }

    function facetLabel(key) {
        if (isCatalogEnglish()) {
            if (key === 'size') return 'Size';
            if (key === 'grade') return 'Grade';
            if (key === 'class') return 'Class';
            if (key === 'damage_type') return 'Damage type';
            if (key === 'signal_type') return 'Signal type';
            return key;
        }
        if (key === 'size') return '尺寸';
        if (key === 'grade') return '等级';
        if (key === 'class') return '用途';
        if (key === 'damage_type') return '伤害类型';
        if (key === 'signal_type') return '信号类型';
        return key;
    }

    function facetClassOptionLabel(shortZh) {
        if (!isCatalogEnglish()) return shortZh;
        var key = String(shortZh || '').trim();
        if (!key) return key;
        var map = (state.facets && state.facets.class_labels_en) || {};
        if (map[key]) return map[key];
        var items = state.items || [];
        for (var i = 0; i < items.length; i++) {
            if (String(items[i].class_short_zh || '') === key && items[i].class_en) {
                return String(items[i].class_en).trim();
            }
        }
        return key;
    }

    function facetOptionDisplayLabel(key, val) {
        if (key === 'size') return sizeOptionLabel(val);
        if (key === 'class') return facetClassOptionLabel(val);
        if (key === 'damage_type' || key === 'signal_type') {
            if (isCatalogEnglish()) return String(val || '');
            return damageTypeOptionLabel(val);
        }
        return val;
    }

    function sizeOptionLabel(value) {
        var n = Number(value);
        if (Number.isFinite(n)) return 'S' + n;
        return String(value);
    }

    function manufacturerOptionLabel(value) {
        var raw = String(value || '').trim();
        if (isCatalogEnglish()) {
            if (isPlaceholderManufacturerText(raw)) return '—';
            return raw || '—';
        }
        var fake = { manufacturer: value, manufacturer_zh: '' };
        var zh = itemManufacturerLabel(fake);
        return zh && zh !== value ? zh : value;
    }

    function catalogTypeSkipsFacets() {
        return (
            state.type === 'fuel_nozzle' ||
            state.type === 'salvage_scraper' ||
            state.type === 'flight'
        );
    }

    function showSizeFacet() {
        if (catalogTypeSkipsFacets()) return false;
        return state.group !== 'fps_armor';
    }

    function showGradeFacet() {
        if (catalogTypeSkipsFacets()) return false;
        if (state.type === 'flight') return false;
        return state.group !== 'weapon' && state.group !== 'mining';
    }

    function showDamageTypeFacet() {
        return state.group === 'fps_weapon';
    }

    function showSignalTypeFacet() {
        return state.type === 'ship_missile';
    }

    function itemMissileSignalTypeRaw(item) {
        var m = item && item.wiki_fields && item.wiki_fields.missile;
        if (!m || m.signal_type == null) return '';
        return String(m.signal_type).trim();
    }

    function itemDamageTypeRaw(item) {
        var wf = item && item.wiki_fields;
        if (!wf) return '';
        var pw = wf.personal_weapon;
        if (pw && pw.class) return String(pw.class).trim();
        if (wf.grenade && wf.grenade.damage_type) return String(wf.grenade.damage_type).trim();
        var desc = wf.description_data;
        if (Array.isArray(desc)) {
            for (var i = 0; i < desc.length; i++) {
                if (String(desc[i].name || '').toLowerCase() === 'damage type' && desc[i].value) {
                    return String(desc[i].value).trim();
                }
            }
        }
        return '';
    }

    function damageTypeOptionLabel(value) {
        var wiki = window.ShipComponentWiki;
        if (wiki && typeof wiki.formatWikiScalar === 'function') {
            return wiki.formatWikiScalar(value) || value;
        }
        return value;
    }

    function itemDamageTypeShown(item) {
        try {
            var cols = getWikiTableColumns();
            for (var i = 0; i < cols.length; i++) {
                if (cols[i] && cols[i].label === '伤害类型' && typeof cols[i].get === 'function') {
                    var v = cols[i].get(item);
                    if (v != null && String(v).trim()) return String(v).trim();
                }
            }
        } catch (e) {
            /* ignore */
        }
        var raw = itemDamageTypeRaw(item);
        return damageTypeOptionLabel(raw) || raw;
    }

    function matchesDamageTypeFilter(item) {
        if (!showDamageTypeFacet()) return true;
        var sel = String(state.filters.damage_type || '').trim();
        if (!sel) return true;
        var raw = itemDamageTypeRaw(item);
        if (raw && raw === sel) return true;
        if (raw && raw.toLowerCase() === sel.toLowerCase()) return true;
        var shown = itemDamageTypeShown(item);
        if (!shown) return false;
        if (shown === sel) return true;
        var selLabel = damageTypeOptionLabel(sel);
        if (shown === selLabel) return true;
        if (raw && damageTypeOptionLabel(raw) === sel) return true;
        if (raw && damageTypeOptionLabel(raw) === selLabel) return true;
        return false;
    }

    function matchesSignalTypeFilter(item) {
        if (!showSignalTypeFacet()) return true;
        var sel = String(state.filters.signal_type || '').trim();
        if (!sel) return true;
        var raw = itemMissileSignalTypeRaw(item);
        if (raw && raw === sel) return true;
        if (raw && raw.toLowerCase() === sel.toLowerCase()) return true;
        var selLabel = damageTypeOptionLabel(sel);
        if (raw && damageTypeOptionLabel(raw) === sel) return true;
        if (raw && damageTypeOptionLabel(raw) === selLabel) return true;
        return false;
    }

    function catalogIdentityKey(item) {
        var id = normalizeItemId(item && item.id_item);
        if (id) return 'id\0' + id;
        function n(s) {
            return String(s == null ? '' : s).trim().toLowerCase();
        }
        return [
            n(item && item.type),
            n((item && item.name_en) || (item && item.name_zh)),
            n(item && item.size),
            n((item && (item.grade || item.grade_letter)) || ''),
            n((item && (item.class_en || item.class_short_zh)) || ''),
            n(item && item.manufacturer),
        ].join('\0');
    }

    function uniqueCatalogItems(items) {
        var best = Object.create(null);
        var order = [];
        (items || []).forEach(function (item) {
            var key = catalogIdentityKey(item);
            if (!key || key === '\0\0\0\0\0') return;
            var prev = best[key];
            if (!prev) {
                best[key] = item;
                order.push(key);
                return;
            }
            var prevScore = Number(prev.purchase_count) || 0;
            var nextScore = Number(item.purchase_count) || 0;
            if (nextScore > prevScore) best[key] = item;
        });
        return order.map(function (key) {
            return best[key];
        });
    }

    function catalogBrowsableItems() {
        return uniqueCatalogItems(
            state.items.filter(function (item) {
                return isBrowsableItem(item) && matchesDamageTypeFilter(item) && matchesSignalTypeFilter(item);
            })
        );
    }

    function readStoredPinnedIds() {
        try {
            var raw = localStorage.getItem(PIN_LS_KEY);
            var parsed = JSON.parse(raw || '[]');
            if (!Array.isArray(parsed)) return [];
            var seen = Object.create(null);
            var out = [];
            parsed.forEach(function (id) {
                var n = normalizeItemId(id);
                if (!n || seen[n]) return;
                seen[n] = true;
                out.push(n);
            });
            return out.slice(0, 40);
        } catch (e) {
            return [];
        }
    }

    function persistPinnedIds() {
        try {
            localStorage.setItem(PIN_LS_KEY, JSON.stringify(state.pinnedIds || []));
        } catch (e) {
            /* ignore */
        }
    }

    function isItemPinned(id) {
        var n = normalizeItemId(id);
        return !!(n && (state.pinnedIds || []).indexOf(n) >= 0);
    }

    function applyPinnedOrder(items) {
        var pins = state.pinnedIds || [];
        if (!items || !items.length || !pins.length) return items;
        var byId = Object.create(null);
        items.forEach(function (item) {
            var id = normalizeItemId(item && item.id_item);
            if (id && !byId[id]) byId[id] = item;
        });
        var pinned = [];
        var used = Object.create(null);
        pins.forEach(function (id) {
            if (!byId[id]) return;
            pinned.push(byId[id]);
            used[id] = true;
        });
        if (!pinned.length) return items;
        var rest = items.filter(function (item) {
            return !used[normalizeItemId(item.id_item)];
        });
        return pinned.concat(rest);
    }

    function togglePinnedItem(idItem) {
        var id = normalizeItemId(idItem);
        if (!id) return;
        var next = (state.pinnedIds || []).slice();
        var idx = next.indexOf(id);
        if (idx >= 0) next.splice(idx, 1);
        else next.push(id);
        state.pinnedIds = next;
        persistPinnedIds();
        var scrollY = window.scrollY;
        renderCatalog(snapshotExpandedState());
        window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
    }

    function createPinButton(item) {
        var id = normalizeItemId(item && item.id_item);
        var pinned = isItemPinned(id);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sc-pin-btn' + (pinned ? ' is-pinned' : '');
        btn.dataset.pinId = id;
        btn.setAttribute('aria-pressed', pinned ? 'true' : 'false');
        btn.setAttribute('aria-label', pinned ? '取消置顶' : '置顶对比');
        btn.title = pinned ? '取消置顶' : '置顶对比';
        btn.innerHTML = PIN_SVG;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            togglePinnedItem(id);
            btn.blur();
        });
        return btn;
    }

    function renderFacetBar() {
        if (!els.facetBar) return;
        if (catalogTypeSkipsFacets()) {
            els.facetBar.innerHTML = '';
            els.facetBar.hidden = true;
            return;
        }
        var keys = [];
        if (showSizeFacet()) keys.push('size');
        if (showGradeFacet()) keys.push('grade');
        if (isClassColumnVisible()) keys.push('class');
        if (showDamageTypeFacet()) keys.push('damage_type');
        if (showSignalTypeFacet()) keys.push('signal_type');
        els.facetBar.innerHTML = '';
        var shown = 0;
        keys.forEach(function (key) {
            var opts = facetOptionList(key);
            if (!opts.length) return;
            shown += 1;
            var group = document.createElement('div');
            group.className = 'sc-facet-group';
            var labelText = facetLabel(key);
            if (
                key !== 'size' &&
                key !== 'grade' &&
                key !== 'class' &&
                key !== 'damage_type' &&
                key !== 'signal_type'
            ) {
                var lab = document.createElement('span');
                lab.className = 'sc-facet__label';
                lab.textContent = labelText;
                group.appendChild(lab);
            }
            group.setAttribute('aria-label', labelText);
            var row = document.createElement('div');
            row.className = 'sc-facet-tags';
            function addTag(value, label) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className =
                    'sc-facet-tag' +
                    (String(state.filters[key] || '') === String(value) ? ' is-active' : '');
                btn.setAttribute('data-facet', key);
                btn.textContent = label;
                btn.addEventListener('click', function () {
                    state.filters[key] = String(value || '');
                    updateUrlState();
                    loadList();
                });
                row.appendChild(btn);
            }
            addTag('', facetAllTagLabel());
            opts.forEach(function (val) {
                addTag(val, facetOptionDisplayLabel(key, val));
            });
            group.appendChild(row);
            els.facetBar.appendChild(group);
        });
        els.facetBar.hidden = !shown;
    }

    function cardChipTone(kind, text) {
        var t = String(text || '');
        if (kind === 'size') return 'size';
        if (kind === 'grade') return 'grade';
        if (/军|戰鬥|战斗|军用|Military/i.test(t)) return 'mil';
        if (/竞|竞赛|Competition|Racing/i.test(t)) return 'race';
        if (/工|工业|Industrial/i.test(t)) return 'ind';
        if (/隐|匿|Stealth/i.test(t)) return 'stealth';
        return 'civ';
    }

    function cardHighlightStats(item) {
        var out = [];
        var wiki = window.ShipComponentWiki;
        var maxStats = item && item.type === 'flight' ? 6 : 4;
        getWikiTableColumns().forEach(function (col) {
            if (!col || !col.label || typeof col.get !== 'function') return;
            if (out.length >= maxStats) return;
            if (col.key === 'wiki_pw_dmg' && wiki && typeof wiki.listPersonalWeaponShotDamageChips === 'function') {
                var pw = item.wiki_fields && item.wiki_fields.personal_weapon;
                var dmgChips = wiki.listPersonalWeaponShotDamageChips(pw) || [];
                dmgChips.forEach(function (chip) {
                    if (out.length >= 4) return;
                    if (chip && chip.value) out.push({ label: chip.label, value: String(chip.value) });
                });
                return;
            }
            var val = col.get(item);
            if (val == null || val === '' || val === '—') return;
            if (typeof val === 'object') {
                if (val.text == null || val.text === '' || val.text === '—') return;
                out.push({
                    label: col.label,
                    value: String(val.text),
                    delta: val.delta ? String(val.delta) : '',
                    tone: val.tone || '',
                });
                return;
            }
            out.push({ label: col.label, value: String(val) });
        });
        return out;
    }

    function bindCardImageFallback(img, item, media) {
        var layers = orderedImageLayers(item);
        var gallery = [];
        layers.forEach(function (row) {
            if (row && row.source === 'user' && row.url && gallery.indexOf(row.url) < 0) gallery.push(row.url);
        });
        var urls = gallery.slice();
        collectNameImageCandidates(item).forEach(function (u) {
            if (urls.indexOf(u) < 0) urls.push(u);
        });
        function fail() {
            if (img && img.parentNode) img.remove();
            if (media) {
                media.querySelectorAll('.sc-img-hit').forEach(function (el) {
                    el.remove();
                });
                media.classList.add('sc-item-card__media--empty');
                if (!String(media.textContent || '').trim()) media.textContent = '暂无图片';
            }
        }
        if (!urls.length) {
            fail();
            return;
        }
        var userCount = layers.filter(function (r) {
            return r.source === 'user';
        }).length;
        var start = userCount ? Math.floor(Math.random() * userCount) : 0;
        var idx = Math.min(start, urls.length - 1);
        var lastGood = '';
        var lastGoodIdx = idx;
        var paging = false;
        img.addEventListener('load', function () {
            lastGood = img.currentSrc || img.src;
            lastGoodIdx = idx;
        });
        img.addEventListener('error', function onErr() {
            if (paging && lastGood) {
                paging = false;
                idx = lastGoodIdx;
                img.src = lastGood;
                return;
            }
            idx += 1;
            if (idx >= urls.length) {
                img.removeEventListener('error', onErr);
                fail();
                return;
            }
            img.src = urls[idx];
        });
        img.src = urls[idx];
        if (gallery.length > 1) {
            var svg =
                '<svg class="sc-img-hit__icon" viewBox="0 0 1024 1024" aria-hidden="true"><path fill="currentColor" d="M613.3 512.4L274.9 850.8c-24.9 24.9-24.9 65.6 0 90.5 24.9 24.9 65.6 24.9 90.5 0L749 557.7c6.2-6.2 10.9-13.4 14-21.1 5.4-13.5 6.1-28.5 2-42.4-0.6-2-1.3-3.9-2-5.9-3.1-7.7-7.8-14.9-14-21.1L365.4 83.5c-24.9-24.9-65.6-24.9-90.5 0-24.9 24.9-24.9 65.6 0 90.5l338.4 338.4z"/></svg>';
            var prev = document.createElement('button');
            prev.type = 'button';
            prev.className = 'sc-img-hit sc-img-hit--prev';
            prev.setAttribute('aria-label', '上一张');
            prev.innerHTML = svg;
            var next = document.createElement('button');
            next.type = 'button';
            next.className = 'sc-img-hit sc-img-hit--next';
            next.setAttribute('aria-label', '下一张');
            next.innerHTML = svg;
            function go(delta, ev) {
                if (ev) {
                    ev.preventDefault();
                    ev.stopPropagation();
                }
                if (gallery.length < 2) return;
                paging = true;
                idx = (idx + delta + gallery.length) % gallery.length;
                img.src = gallery[idx];
            }
            prev.addEventListener('click', function (e) {
                go(-1, e);
            });
            next.addEventListener('click', function (e) {
                go(1, e);
            });
            media.appendChild(prev);
            media.appendChild(next);
        }
    }

    function renderItemCard(item) {
        var names = resolveItemDisplayNames(item);
        var id = resolveComponentId(item);
        var card = document.createElement('article');
        card.className = 'sc-item-card' + (isItemPinned(item.id_item) ? ' is-pinned' : '');
        card.dataset.id = normalizeItemId(item.id_item);
        card.appendChild(createPinButton(item));
        var hit = document.createElement('a');
        hit.className = 'sc-item-card__hit';
        if (id) {
            bindComponentDetailAnchor(hit, item, id);
        } else {
            hit.removeAttribute('href');
        }
        var media = document.createElement('div');
        media.className = 'sc-item-card__media';
        var img = document.createElement('img');
        img.alt = names.primary || '配件图片';
        img.loading = 'lazy';
        img.decoding = 'async';
        media.appendChild(img);
        bindCardImageFallback(img, item, media);
        hit.appendChild(media);

        var body = document.createElement('div');
        body.className = 'sc-item-card__body';
        var title = document.createElement('h3');
        title.className = 'sc-item-card__title';
        title.innerHTML =
            '<span class="sc-item-card__name-zh">' +
            escapeHtml(names.primary || '—') +
            '</span>' +
            (names.subtitle
                ? '<span class="sc-item-card__name-en">' + escapeHtml(names.subtitle) + '</span>'
                : '');
        body.appendChild(title);

        var chips = document.createElement('div');
        chips.className = 'sc-item-card__chips';
        var sizeLabel = item.size_label || (item.size != null ? 'S' + item.size : '');
        var grade = showGradeFacet() ? item.grade || item.grade_letter || '' : '';
        var klass = catalogClassDisplay(item);
        if (klass === '—') klass = '';
        [
            { kind: 'size', text: showSizeFacet() ? sizeLabel : '' },
            { kind: 'grade', text: grade },
            { kind: 'class', text: klass },
        ].forEach(function (chip) {
            if (!chip.text || chip.text === '—') return;
            var span = document.createElement('span');
            span.className = 'sc-meta-tag sc-meta-tag--' + cardChipTone(chip.kind, chip.text);
            span.textContent = chip.text;
            chips.appendChild(span);
        });
        if (chips.childNodes.length) body.appendChild(chips);

        var stats = cardHighlightStats(item);
        if (stats.length) {
            var dl = document.createElement('dl');
            dl.className = 'sc-item-card__stats';
            stats.forEach(function (stat) {
                var wrap = document.createElement('div');
                wrap.className = 'sc-item-card__stat';
                var ddHtml = escapeHtml(stat.value);
                if (stat.delta) {
                    var deltaCls =
                        stat.tone === 'good' ? ' sc-mod-good' : stat.tone === 'bad' ? ' sc-mod-bad' : '';
                    ddHtml +=
                        '<span class="sc-stat-delta' + deltaCls + '">' + escapeHtml(stat.delta) + '</span>';
                }
                wrap.innerHTML = '<dt>' + escapeHtml(stat.label) + '</dt><dd>' + ddHtml + '</dd>';
                dl.appendChild(wrap);
            });
            body.appendChild(dl);
        }

        var foot = document.createElement('div');
        foot.className = 'sc-item-card__foot';
        var mfg = document.createElement('span');
        mfg.className = 'sc-item-card__mfg';
        mfg.textContent = itemManufacturerLabel(item) || '—';
        var price = document.createElement('span');
        price.className = 'sc-item-card__price';
        price.textContent = formatPrice(item.price_buy_min);
        foot.appendChild(mfg);
        foot.appendChild(price);
        body.appendChild(foot);
        hit.appendChild(body);
        card.appendChild(hit);
        return card;
    }

    function renderCards() {
        if (!els.cardGrid) return;
        els.cardGrid.innerHTML = '';
        var items = applyPinnedOrder(sortItems(catalogBrowsableItems()));
        if (!items.length) {
            els.cardGrid.innerHTML = '<p class="sc-card-grid__empty">无匹配配件</p>';
            return;
        }
        items.forEach(function (item) {
            els.cardGrid.appendChild(renderItemCard(item));
        });
    }

    function appendCards(items) {
        if (!els.cardGrid || !items || !items.length) return;
        var empty = els.cardGrid.querySelector('.sc-card-grid__empty, .sc-card-grid__loading');
        if (empty) empty.remove();
        if ((state.pinnedIds || []).length) {
            renderCards();
            return;
        }
        sortItems(items.filter(isBrowsableItem).filter(matchesDamageTypeFilter)).forEach(function (item) {
            if (els.cardGrid.querySelector('[data-id="' + normalizeItemId(item.id_item) + '"]')) return;
            els.cardGrid.appendChild(renderItemCard(item));
        });
    }

    function renderCatalog(preservedExpanded) {
        if (isCardView()) renderCards();
        else renderTable(preservedExpanded);
        renderFacetBar();
    }

    function setCatalogLoading(message) {
        var hint = message || '加载中…';
        if (isCardView() && els.cardGrid) {
            els.cardGrid.innerHTML = '<p class="sc-card-grid__loading">' + escapeHtml(hint) + '</p>';
        }
        if (els.body) {
            els.body.innerHTML = '<tr><td colspan="' + getColCount() + '">' + escapeHtml(hint) + '</td></tr>';
        }
    }

    var loadMoreObserver = null;
    var tableColumnSyncRaf = 0;
    var desktopTableShellWidth = 0;
    var expandColumnWidthCache = 0;

    var SORT_GETTERS = {
        name: function (item) {
            return catalogItemDisplayName(item);
        },
        type: function (item) {
            if (item.type === 'ship_module') return resolveShipModuleActivationType(item) || '';
            return typeLabel(item.type);
        },
        class: function (item) {
            return catalogClassDisplay(item);
        },
        grade: function (item) {
            return item.grade || item.grade_letter || '';
        },
        size: function (item) {
            return item.size_num != null ? Number(item.size_num) : -1;
        },
        mfg: function (item) {
            return itemManufacturerLabel(item);
        },
        mass: function (item) {
            return item.mass != null && Number.isFinite(Number(item.mass)) ? Number(item.mass) : null;
        },
        volume: function (item) {
            return item.volume != null && Number.isFinite(Number(item.volume)) ? Number(item.volume) : null;
        },
        speed: function (item) {
            return item.max_speed != null && Number.isFinite(Number(item.max_speed)) ? Number(item.max_speed) : null;
        },
        price: function (item) {
            return item.price_buy_min != null && Number.isFinite(Number(item.price_buy_min))
                ? Number(item.price_buy_min)
                : null;
        },
        loc: function (item) {
            if (!item.cheapest_location) return '';
            if (isCatalogEnglish()) {
                return (
                    item.cheapest_location.location_label_en ||
                    item.cheapest_location.terminal_name ||
                    ''
                );
            }
            return item.cheapest_location.location_label_zh || item.cheapest_location.terminal_name || '';
        },
    };

    var LIST_FETCH_TIMEOUT_MS = 90000;
    var LIST_FETCH_RETRY_DELAYS = [0, 2000, 3000, 5000, 8000, 12000];

    function apiUrl(path) {
        return API_BASE + path;
    }

    function shouldRetryListFetch(res, data, err) {
        if (err) {
            if (err.name === 'AbortError') return true;
            return true;
        }
        if (!res) return true;
        if (res.status === 503 || res.status === 502 || res.status === 504) return true;
        if (data && data.code === 'SC_001') return true;
        return false;
    }

    function renderListLoadingHint(attempt, maxAttempts, message) {
        if (!els.body) return;
        var hint = message || '配件数据加载中';
        if (attempt > 0) hint += '（' + attempt + '/' + maxAttempts + '）';
        els.body.innerHTML =
            '<tr><td colspan="' + getColCount() + '">' + escapeHtml(hint) + '…</td></tr>';
        if (isCardView() && els.cardGrid) {
            els.cardGrid.innerHTML = '<p class="sc-card-grid__loading">' + escapeHtml(hint) + '…</p>';
        }
    }

    async function fetchJsonWithRetry(url, options, retryOpts) {
        var opts = retryOpts || {};
        var maxAttempts = opts.maxAttempts || 6;
        var externalSignal = options && options.signal;
        var lastErr = null;
        for (var attempt = 0; attempt < maxAttempts; attempt++) {
            if (externalSignal && externalSignal.aborted) {
                var abortErr = new Error('Aborted');
                abortErr.name = 'AbortError';
                throw abortErr;
            }
            if (attempt > 0) {
                renderListLoadingHint(attempt + 1, maxAttempts, opts.loadingMessage);
                var delay = LIST_FETCH_RETRY_DELAYS[Math.min(attempt, LIST_FETCH_RETRY_DELAYS.length - 1)];
                await new Promise(function (resolve) {
                    setTimeout(resolve, delay);
                });
            }
            var ctrl = new AbortController();
            var onExternalAbort = function () {
                ctrl.abort();
            };
            if (externalSignal) externalSignal.addEventListener('abort', onExternalAbort);
            var timer = setTimeout(function () {
                ctrl.abort();
            }, opts.timeoutMs || LIST_FETCH_TIMEOUT_MS);
            try {
                var fetchOpts = Object.assign({}, options || {}, { signal: ctrl.signal });
                var res = await fetch(url, fetchOpts);
                var data = {};
                try {
                    data = await res.json();
                } catch (parseErr) {
                    data = { ok: false, message: '响应解析失败' };
                }
                if (!res.ok || !data.ok) {
                    if (attempt < maxAttempts - 1 && shouldRetryListFetch(res, data, null)) {
                        lastErr = new Error((data && data.message) || '加载失败');
                        continue;
                    }
                    throw new Error((data && data.message) || '加载失败');
                }
                return { res: res, data: data };
            } catch (e) {
                lastErr = e;
                if (e && e.name === 'AbortError' && attempt >= maxAttempts - 1) {
                    lastErr = new Error('加载超时，请确认后端与配件服务已启动后刷新页面');
                }
                if (attempt < maxAttempts - 1 && shouldRetryListFetch(null, null, e)) continue;
                throw lastErr;
            } finally {
                clearTimeout(timer);
                if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
            }
        }
        throw lastErr || new Error('加载失败');
    }

    function displayFmt() {
        return (typeof window !== 'undefined' && window.ScDisplayFormat) || null;
    }

    function formatVolume(n) {
        var f = displayFmt();
        if (f) return f.formatDisplayVolumeScuFromRaw(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return (Number(n) / 1000000).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' SCU';
    }

    function formatPrice(n) {
        var f = displayFmt();
        if (f) return f.formatDisplayPrice(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' aUEC';
    }

    function formatMass(n) {
        var f = displayFmt();
        if (f) return f.formatDisplayMass(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' kg';
    }

    function formatSpeed(n) {
        var f = displayFmt();
        if (f) return f.formatDisplaySpeed(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m/s';
    }

    function isWikiMode() {
        return state.meta && state.meta.data_source === 'wiki';
    }

    function getWikiTableColumns() {
        if (!isWikiMode() || !window.ShipComponentWiki) return [];
        var cols = window.ShipComponentWiki.getWikiTableColumns(state.type);
        if (cols && cols.length) return cols;
        if (state.type && state.type.indexOf('weapon_') === 0) {
            return window.ShipComponentWiki.getWikiTableColumns('weapon_pistol');
        }
        if (state.type && state.type.indexOf('armor_') === 0) {
            if (state.type === 'armor_backpack') {
                return window.ShipComponentWiki.getWikiTableColumns('armor_backpack');
            }
            return window.ShipComponentWiki.getWikiTableColumns('armor_helmet');
        }
        return [];
    }

    function findWikiColumn(key) {
        if (key === 'wiki_comp_dur' && window.ShipComponentWiki && window.ShipComponentWiki.getComponentDurabilityColumn) {
            return window.ShipComponentWiki.getComponentDurabilityColumn();
        }
        return getWikiTableColumns().find(function (c) {
            return c.key === key;
        });
    }

    function ensureDurabilityColumnAfterSize(order) {
        if (!order) return order;
        var next = order.filter(function (key) {
            return key !== 'wiki_fn_hp';
        });
        if (next.indexOf('wiki_comp_dur') >= 0) return next;
        var sizeIdx = next.indexOf('size');
        var insertAt;
        if (sizeIdx >= 0) {
            insertAt = sizeIdx + 1;
        } else {
            var typeIdx = next.indexOf('type');
            insertAt = typeIdx >= 0 ? typeIdx + 1 : 1;
        }
        next.splice(insertAt, 0, 'wiki_comp_dur');
        return next;
    }

    function resolveComponentId(item) {
        if (!item) return '';
        var raw = item.id_item != null && item.id_item !== '' ? item.id_item : item.uuid;
        return raw != null ? String(raw).trim() : '';
    }

    function createComponentNoteButton(componentId, label) {
        if (!componentId) return null;
        var note = document.createElement('span');
        note.className = 'sc-mission-note';
        note.setAttribute('role', 'button');
        note.tabIndex = 0;
        note.setAttribute('data-component-note', componentId);
        note.setAttribute('data-label', label || '');
        note.setAttribute('aria-label', '查看' + (label || '配件') + '的留言');
        return note;
    }

    function paintComponentNoteButtons() {
        if (window.ItemNotes && typeof window.ItemNotes.paint === 'function') {
            window.ItemNotes.paint();
        }
    }

    function isShipComponentsListPath(pathname) {
        return /\/ship-components(?:\.html)?$/i.test(String(pathname || ''));
    }

    function isEquipmentListPath(pathname) {
        return /\/personal-equipment(?:\.html)?$/i.test(String(pathname || ''));
    }

    function isCatalogListPath(pathname) {
        return isShipComponentsListPath(pathname) || isEquipmentListPath(pathname);
    }

    function catalogListPathnameForGroup() {
        var p = String(window.location.pathname || '');
        if (isShipComponentsListPath(p)) return p;
        var html = /\.html$/i.test(p);
        return html ? p.replace(/[^/]+$/, 'ship-components.html') : '/ship-components';
    }

    function resolveGroupForTypeKey(typeKey) {
        var key = String(typeKey || '').trim();
        var t = state.types && state.types[key];
        return (t && t.group) || inferGroupFromTypeKey(key) || '';
    }

    function navigateToOtherCatalogIfNeeded(typeKey, query) {
        var group = resolveGroupForTypeKey(typeKey);
        if (!group || isGroupForCurrentPage(group)) return false;
        var path = catalogListPathnameForGroup(group);
        try {
            var url = new URL(path, window.location.href);
            url.searchParams.set('group', group);
            url.searchParams.set('type', typeKey);
            if (query) url.searchParams.set('q', query);
            else url.searchParams.delete('q');
            CATALOG_FILTER_KEYS.forEach(function (key) {
                url.searchParams.delete(key);
            });
            window.location.assign(url.pathname + url.search);
        } catch (e) {
            var href =
                path +
                '?group=' +
                encodeURIComponent(group) +
                '&type=' +
                encodeURIComponent(typeKey);
            if (query) href += '&q=' + encodeURIComponent(query);
            window.location.assign(href);
        }
        return true;
    }

    function listPagePathname() {
        var p = window.location.pathname || '';
        if (isCatalogListPath(p)) return p;
        try {
            var stored = sessionStorage.getItem(LIST_RETURN_PATHNAME_KEY) || '';
            if (isCatalogListPath(stored)) return stored;
        } catch (e) {
            /* ignore */
        }
        return IS_EQUIPMENT_PAGE ? '/personal-equipment' : '/ship-components';
    }

    function detailPagePathname() {
        var list = listPagePathname();
        if (isEquipmentListPath(list)) {
            return list.replace(/personal-equipment(\.html)?$/i, function (_m, ext) {
                return 'ship-component-detail' + (ext || '');
            });
        }
        return list.replace(/ship-components(\.html)?$/i, function (_m, ext) {
            return 'ship-component-detail' + (ext || '');
        });
    }

    function bindComponentDetailAnchor(el, item, componentId) {
        if (!el || !componentId) return;
        el.href = componentDetailUrl(componentId);
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
        var stashListReturn = function () {
            rememberListReturnState(item && item.id_item);
            rememberComponentDetailId(componentId);
        };
        el.addEventListener('mousedown', stashListReturn);
        el.addEventListener('click', stashListReturn);
    }

    function componentDetailUrl(idItem) {
        var id = String(idItem || '').trim();
        if (!id) return detailPagePathname();
        try {
            var url = new URL(detailPagePathname(), window.location.href);
            url.searchParams.set('id', id);
            url.searchParams.set('group', state.group);
            url.searchParams.set('type', state.type);
            var q = els.search ? String(els.search.value || '').trim() : '';
            if (q) url.searchParams.set('q', q);
            writeCatalogFiltersToParams(url.searchParams);
            return url.pathname + url.search;
        } catch (e) {
            var href =
                detailPagePathname() +
                '?id=' +
                encodeURIComponent(id) +
                '&group=' +
                encodeURIComponent(state.group) +
                '&type=' +
                encodeURIComponent(state.type);
            var qFallback = els.search ? String(els.search.value || '').trim() : '';
            if (qFallback) href += '&q=' + encodeURIComponent(qFallback);
            CATALOG_FILTER_KEYS.forEach(function (key) {
                var v = String(state.filters[key] || '').trim();
                if (v) href += '&' + encodeURIComponent(key) + '=' + encodeURIComponent(v);
            });
            return href;
        }
    }

    function rememberComponentDetailId(id) {
        var cid = String(id || '').trim();
        if (!cid) return;
        try {
            sessionStorage.setItem('scComponentDetailId', cid);
        } catch (e) {
            /* ignore */
        }
    }

    var LIST_RETURN_URL_KEY = 'scComponentListReturnUrl';
    var LIST_RETURN_GROUP_KEY = 'scComponentListReturnGroup';
    var LIST_RETURN_TYPE_KEY = 'scComponentListReturnType';
    var LIST_RETURN_PATHNAME_KEY = 'scComponentListReturnPathname';
    var LIST_RETURN_SCROLL_KEY = 'scComponentListReturnScrollY';
    var LIST_RETURN_PAGE_KEY = 'scComponentListReturnPage';
    var LIST_RETURN_EXPANDED_KEY = 'scComponentListReturnExpandedId';
    var LIST_RETURN_FOCUS_ITEM_KEY = 'scComponentListReturnFocusItemId';
    var LIST_RETURN_ARMOR_VARIANTS_KEY = 'scComponentListReturnArmorVariants';
    var LIST_RESTORE_FLAG_KEY = 'scComponentListRestorePending';
    var DETAIL_RETURN_SOURCE_KEY = 'scDetailReturnSource';
    var BP_CRAFT_RETURN_URL_KEY = 'scBlueprintCraftReturnUrl';
    var BP_CRAFT_RESTORE_FLAG_KEY = 'scBlueprintCraftRestorePending';

    function normalizeItemId(id) {
        return String(id || '').trim();
    }

    function isItemExpanded(id) {
        var key = normalizeItemId(id);
        return !!(key && state.expanded[key]);
    }

    function captureExpandedStateFromDom() {
        if (!els.body) return;
        els.body.querySelectorAll('tr.sc-detail-row[data-detail-for]').forEach(function (row) {
            var id = normalizeItemId(row.dataset.detailFor);
            if (id) state.expanded[id] = true;
        });
        els.body.querySelectorAll('tr[data-id] .sc-expand-btn.is-open').forEach(function (btn) {
            var row = btn.closest('tr[data-id]');
            if (!row) return;
            var id = normalizeItemId(row.dataset.id);
            if (id) state.expanded[id] = true;
        });
    }

    function snapshotExpandedState() {
        captureExpandedStateFromDom();
        var snap = Object.create(null);
        Object.keys(state.expanded || {}).forEach(function (key) {
            if (!state.expanded[key]) return;
            var id = normalizeItemId(key);
            if (id) snap[id] = true;
        });
        return snap;
    }

    function applyExpandedSnapshot(snapshot) {
        state.expanded = snapshot || Object.create(null);
    }

    function getRenderedItemIds() {
        var ids = Object.create(null);
        function add(id) {
            if (id) ids[id] = true;
        }
        if (els.body) {
            els.body.querySelectorAll('tr[data-id]').forEach(function (row) {
                add(normalizeItemId(row.dataset.id));
            });
        }
        if (els.cardGrid) {
            els.cardGrid.querySelectorAll('[data-id]').forEach(function (node) {
                add(normalizeItemId(node.getAttribute('data-id')));
            });
        }
        return ids;
    }

    function appendTableRows(items, scrollY) {
        if (!items || !items.length) return 0;
        if (isCardView()) {
            appendCards(items);
            if (scrollY != null && scrollY >= 0) {
                window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
            }
            return items.length;
        }
        if (!els.body) return 0;
        if (isArmorVariantGroupingEnabled() || (state.pinnedIds || []).length) {
            var snap = snapshotExpandedState();
            renderTable(snap);
            if (scrollY != null && scrollY >= 0) {
                window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
            }
            return items.length;
        }
        var anchor = els.body.querySelector('.sc-load-more-row');
        var appended = 0;
        sortItems(items.filter(isBrowsableItem)).forEach(function (item) {
            var tr = renderRow(item);
            if (anchor) els.body.insertBefore(tr, anchor);
            else els.body.appendChild(tr);
            appended += 1;
        });
        if (appended) {
            scheduleSyncTableColumns();
            fixExpandedDetailRowLayout();
        }
        ensureExpandedDetailPresent();
        fixExpandedDetailRowLayout();
        syncExpandedShellClass();
        if (scrollY != null && scrollY >= 0) {
            window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
        }
        return appended;
    }

    function syncExpandButtonState(row, expanded) {
        if (!row) return;
        var btn = row.querySelector('.sc-expand-btn');
        if (!btn) return;
        btn.textContent = expanded ? '收起' : ACQUIRE_BTN_LABEL;
        btn.classList.toggle('is-open', !!expanded);
        btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }

    function findDataRowByItemId(id) {
        if (!els.body || !id) return null;
        var rows = els.body.querySelectorAll('tr[data-id]');
        for (var i = 0; i < rows.length; i++) {
            if (normalizeItemId(rows[i].dataset.id) === id) return rows[i];
        }
        return null;
    }

    function getDataRowStripeIndex(row) {
        if (!els.body || !row) return -1;
        var dataRows = Array.prototype.slice.call(
            els.body.querySelectorAll('tr:not(.sc-detail-row):not(.sc-load-more-row)')
        );
        return dataRows.indexOf(row);
    }

    function syncDataRowStripes() {
        if (!els.body) return;
        var dataRows = els.body.querySelectorAll('tr:not(.sc-detail-row):not(.sc-load-more-row)');
        for (var i = 0; i < dataRows.length; i++) {
            dataRows[i].classList.toggle('sc-row--striped', i % 2 === 1);
        }
    }

    function syncDetailRowStripe(parentRow, detailRow) {
        if (!parentRow || !detailRow) return;
        var idx = getDataRowStripeIndex(parentRow);
        detailRow.classList.toggle('sc-detail-row--striped', idx >= 0 && idx % 2 === 1);
    }

    function syncAllDetailRowStripes() {
        if (!els.body) return;
        els.body.querySelectorAll('tr.sc-detail-row[data-detail-for]').forEach(function (detailRow) {
            var parentRow = findDataRowByItemId(detailRow.dataset.detailFor);
            syncDetailRowStripe(parentRow, detailRow);
        });
    }

    function syncTableRowStripes() {
        syncDataRowStripes();
        syncAllDetailRowStripes();
    }

    function syncAcquirePanelAlignment() {
        if (!els.body) return;
        els.body.querySelectorAll('tr.sc-detail-row[data-detail-for]').forEach(function (detailRow) {
            var inner = detailRow.querySelector('.sc-detail-inner.sc-acquire-panel');
            if (!inner) return;
            var dataRow = detailRow.previousElementSibling;
            var nameTd = dataRow && dataRow.querySelector('td.sc-col-name');
            var expandTd = dataRow && dataRow.querySelector('td.sc-col-expand');
            var detailTd = detailRow.querySelector('td');
            if (!nameTd || !expandTd || !detailTd) {
                inner.style.removeProperty('--sc-acquire-pad-left');
                inner.style.removeProperty('--sc-acquire-pad-right');
                return;
            }
            var detailRect = detailTd.getBoundingClientRect();
            var nameAnchor = nameTd.querySelector('.sc-name-zh') || nameTd.querySelector('.sc-name-link') || nameTd;
            var nameRect = nameAnchor.getBoundingClientRect();
            var expandBtn = expandTd.querySelector('.sc-expand-btn');
            var expandActions = expandTd.querySelector('.sc-row-actions');
            var anchorRight;
            if (expandBtn) {
                anchorRight = expandBtn.getBoundingClientRect().right;
            } else if (expandActions) {
                anchorRight = expandActions.getBoundingClientRect().right;
            } else {
                var expandRect = expandTd.getBoundingClientRect();
                var expandStyle = window.getComputedStyle(expandTd);
                anchorRight = expandRect.right - parseFloat(expandStyle.paddingRight || 0);
            }
            var padLeft = Math.round(Math.max(0, nameRect.left - detailRect.left));
            var padRight = Math.round(Math.max(0, detailRect.right - anchorRight));
            inner.style.setProperty('--sc-acquire-pad-left', padLeft + 'px');
            inner.style.setProperty('--sc-acquire-pad-right', padRight + 'px');
        });
    }

    function fixExpandedDetailRowLayout() {
        if (!els.body || !els.tableShell) return;
        var shellW = els.tableShell.clientWidth;
        if (!shellW) return;
        els.body.querySelectorAll('tr.sc-detail-row > td').forEach(function (td) {
            td.style.boxSizing = 'border-box';
            td.style.width = shellW + 'px';
            td.style.minWidth = shellW + 'px';
            td.style.maxWidth = shellW + 'px';
        });
        syncTableRowStripes();
        syncAcquirePanelAlignment();
    }

    function buildAcquirePanelHtml(item) {
        var locs = item.purchase_locations || [];
        return (
            '<div class="sc-acquire-grid">' +
            '<section class="sc-acquire-col sc-acquire-col--shops" aria-label="购买地点">' +
            '<h3 class="sc-acquire-heading">购买地点</h3>' +
            '<div class="sc-acquire-body" data-acquire-shops>' +
            renderAcquireLocationsHtml(locs) +
            '</div></section>' +
            '<section class="sc-acquire-col sc-acquire-col--blueprint" aria-label="蓝图任务">' +
            '<h3 class="sc-acquire-heading">蓝图任务</h3>' +
            '<div class="sc-acquire-body" data-acquire-blueprint data-blueprint-panel><p class="sc-acquire-loading">加载蓝图任务…</p></div>' +
            '</section></div>'
        );
    }

    function ensureExpandedDetailPresent() {
        if (!els.body) return false;
        var id = getExpandedItemId();
        if (!id) return false;
        state.expanded[id] = true;
        var dataRow = findDataRowByItemId(id);
        if (!dataRow) return false;
        var next = dataRow.nextElementSibling;
        if (
            next &&
            next.classList.contains('sc-detail-row') &&
            normalizeItemId(next.dataset.detailFor) === id
        ) {
            syncDetailRowStripe(dataRow, next);
            syncExpandButtonState(dataRow, true);
            syncExpandedShellClass();
            return true;
        }
        var item = state.items.find(function (x) {
            return normalizeItemId(x.id_item) === id;
        });
        if (!item) return false;
        els.body.querySelectorAll('tr.sc-detail-row[data-detail-for]').forEach(function (row) {
            if (normalizeItemId(row.dataset.detailFor) === id) row.remove();
        });
        var detailRow = renderDetailRow(item);
        dataRow.insertAdjacentElement('afterend', detailRow);
        syncDetailRowStripe(dataRow, detailRow);
        syncExpandButtonState(dataRow, true);
        syncExpandedShellClass();
        return true;
    }

    function syncExpandedShellClass() {
        if (!els.tableShell) return;
        var open = !!getExpandedItemId();
        els.tableShell.classList.toggle('has-detail-open', open);
        if (open && isMobileTableLayout()) els.tableShell.scrollLeft = 0;
    }

    function getExpandedItemId() {
        var keys = Object.keys(state.expanded || {});
        for (var i = 0; i < keys.length; i++) {
            if (state.expanded[keys[i]]) return normalizeItemId(keys[i]);
        }
        if (els.body) {
            var detailRow = els.body.querySelector('.sc-detail-row[data-detail-for]');
            if (detailRow && detailRow.dataset.detailFor) return normalizeItemId(detailRow.dataset.detailFor);
            var openBtn = els.body.querySelector('.sc-expand-btn.is-open');
            if (openBtn) {
                var row = openBtn.closest('tr[data-id]');
                if (row && row.dataset.id) return normalizeItemId(row.dataset.id);
            }
        }
        return '';
    }

    function applyListScrollRestore(scrollY) {
        if (!scrollY || scrollY <= 0) return;
        var apply = function () {
            window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
        };
        requestAnimationFrame(apply);
        setTimeout(apply, 100);
        setTimeout(apply, 400);
        setTimeout(apply, 1200);
    }

    function inferGroupFromTypeKey(typeKey) {
        var key = String(typeKey || '').trim();
        if (!key) return '';
        var catalog = state.types && state.types[key];
        if (catalog && catalog.group) {
            return catalog.group === 'module' ? 'mining' : catalog.group;
        }
        if (key === 'ship_weapon' || key === 'ship_turret' || key === 'ship_missile' || key === 'missile_rack' || key === 'ship_emp') return 'weapon';
        if (key === 'mining_laser' || key === 'ship_module' || key === 'mining_gadget') return 'mining';
        if (key === 'salvage_scraper' || key === 'fuel_nozzle') return 'component';
        if (key === 'personal_weapon' || key.indexOf('weapon_') === 0) return 'fps_weapon';
        if (key === 'personal_armor' || key.indexOf('armor_') === 0) return 'fps_armor';
        if (key === 'magazine' || key.indexOf('attachment_') === 0) return 'fps_magazine';
        if (
            key === 'cooling' ||
            key === 'power' ||
            key === 'shield' ||
            key === 'quantum' ||
            key === 'jump' ||
            key === 'radar' ||
            key === 'flight'
        ) {
            return 'component';
        }
        var t = state.types && state.types[key];
        return (t && t.group) || '';
    }

    function buildListPageUrl(group, type, q) {
        var g = group != null ? group : state.group;
        var t = type != null ? type : state.type;
        var query = q != null ? q : els.search ? String(els.search.value || '').trim() : '';
        try {
            var url = new URL(listPagePathname(), window.location.href);
            url.searchParams.set('group', g);
            url.searchParams.set('type', t);
            if (query) url.searchParams.set('q', query);
            else url.searchParams.delete('q');
            writeCatalogFiltersToParams(url.searchParams);
            return url.pathname + url.search;
        } catch (e) {
            var href = listPagePathname() + '?group=' + encodeURIComponent(g) + '&type=' + encodeURIComponent(t);
            if (query) href += '&q=' + encodeURIComponent(query);
            CATALOG_FILTER_KEYS.forEach(function (key) {
                var v = String(state.filters[key] || '').trim();
                if (v) href += '&' + encodeURIComponent(key) + '=' + encodeURIComponent(v);
            });
            return href;
        }
    }

    function isListRestorePending() {
        try {
            return sessionStorage.getItem(LIST_RESTORE_FLAG_KEY) === '1';
        } catch (e) {
            return false;
        }
    }

    function readPendingArmorVariantRestoreKeys() {
        try {
            var raw = sessionStorage.getItem(LIST_RETURN_ARMOR_VARIANTS_KEY);
            if (!raw) return [];
            var parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed
                .map(function (key) {
                    return String(key || '').trim();
                })
                .filter(Boolean);
        } catch (e) {
            return [];
        }
    }

    function getVariantGroupKeyForItemId(itemId) {
        var grouping = state.armorVariantGrouping;
        if (!grouping || !itemId) return '';
        var id = normalizeItemId(itemId);
        if (grouping.leaderOf[id]) return grouping.leaderOf[id].groupKey;
        return grouping.variantOf[id] || '';
    }

    function applyArmorVariantRestore(keys) {
        if (!isArmorVariantGroupingEnabled() || !keys || !keys.length) return;
        keys.forEach(function (key) {
            if (key) state.armorVariantExpanded[key] = true;
        });
    }

    function scrollToListItem(itemId) {
        if (!itemId || !els.body) return false;
        var id = normalizeItemId(itemId);
        if (!id) return false;
        var row = null;
        els.body.querySelectorAll('tr[data-id]').forEach(function (tr) {
            if (!row && normalizeItemId(tr.dataset.id) === id) row = tr;
        });
        if (!row) return false;
        row.scrollIntoView({ block: 'center', behavior: 'auto' });
        return true;
    }

    function rememberListReturnState(focusItemId) {
        try {
            sessionStorage.setItem(LIST_RETURN_PATHNAME_KEY, window.location.pathname || listPagePathname());
            sessionStorage.setItem(LIST_RETURN_URL_KEY, buildListPageUrl());
            sessionStorage.setItem(LIST_RETURN_GROUP_KEY, state.group);
            sessionStorage.setItem(LIST_RETURN_TYPE_KEY, state.type);
            sessionStorage.setItem(LIST_RETURN_SCROLL_KEY, String(window.scrollY || 0));
            sessionStorage.setItem(LIST_RETURN_PAGE_KEY, String(state.page || 1));
            sessionStorage.setItem(LIST_RETURN_EXPANDED_KEY, getExpandedItemId());
            var focusId = normalizeItemId(focusItemId);
            if (focusId) sessionStorage.setItem(LIST_RETURN_FOCUS_ITEM_KEY, focusId);
            else sessionStorage.removeItem(LIST_RETURN_FOCUS_ITEM_KEY);
            if (isArmorVariantGroupingEnabled()) {
                computeArmorVariantGrouping(sortItems(catalogBrowsableItems()));
                var variantKeys = Object.keys(state.armorVariantExpanded || {}).filter(function (key) {
                    return state.armorVariantExpanded[key];
                });
                var itemGroupKey = getVariantGroupKeyForItemId(focusId);
                if (itemGroupKey && isArmorVariantChildRow(focusId) && variantKeys.indexOf(itemGroupKey) < 0) {
                    variantKeys.push(itemGroupKey);
                }
                if (variantKeys.length) {
                    sessionStorage.setItem(LIST_RETURN_ARMOR_VARIANTS_KEY, JSON.stringify(variantKeys));
                } else {
                    sessionStorage.removeItem(LIST_RETURN_ARMOR_VARIANTS_KEY);
                }
            } else {
                sessionStorage.removeItem(LIST_RETURN_ARMOR_VARIANTS_KEY);
            }
            sessionStorage.setItem(LIST_RESTORE_FLAG_KEY, '1');
            sessionStorage.setItem(DETAIL_RETURN_SOURCE_KEY, 'list');
            sessionStorage.removeItem(BP_CRAFT_RETURN_URL_KEY);
            sessionStorage.removeItem(BP_CRAFT_RESTORE_FLAG_KEY);
        } catch (e) {
            /* ignore */
        }
    }

    function readPendingListRestoreMeta() {
        try {
            if (sessionStorage.getItem(LIST_RESTORE_FLAG_KEY) !== '1') return null;
            return {
                scrollY: Number(sessionStorage.getItem(LIST_RETURN_SCROLL_KEY) || 0),
                page: Math.max(1, Number(sessionStorage.getItem(LIST_RETURN_PAGE_KEY) || 1)),
                expandedId: String(sessionStorage.getItem(LIST_RETURN_EXPANDED_KEY) || '').trim(),
                focusItemId: String(sessionStorage.getItem(LIST_RETURN_FOCUS_ITEM_KEY) || '').trim(),
                armorVariantKeys: readPendingArmorVariantRestoreKeys(),
            };
        } catch (e) {
            return null;
        }
    }

    function consumeListRestoreState() {
        var meta = readPendingListRestoreMeta();
        if (!meta) return null;
        try {
            sessionStorage.removeItem(LIST_RESTORE_FLAG_KEY);
        } catch (e) {
            /* ignore */
        }
        return meta;
    }

    async function maybeRestoreListView() {
        var pending = consumeListRestoreState();
        if (!pending) return;
        while (state.page < pending.page && state.hasMore && !state.loading && !state.loadingMore) {
            await loadMore();
        }
        applyArmorVariantRestore(pending.armorVariantKeys);
        if (isArmorVariantGroupingEnabled()) {
            renderTable(snapshotExpandedState());
        }
        if (pending.expandedId) {
            var expandedId = normalizeItemId(pending.expandedId);
            if (expandedId) {
                state.expanded[expandedId] = true;
                ensureExpandedDetailPresent();
            }
        }
        if (pending.focusItemId && scrollToListItem(pending.focusItemId)) return;
        applyListScrollRestore(pending.scrollY);
    }

    var COLUMN_ORDER_BY_TYPE = {
        cooling: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'wiki_cool_seg',
            'wiki_pwr_use',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        power: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'wiki_pwr_seg',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        shield: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'wiki_sh_hp',
            'wiki_sh_regen',
            'wiki_sh_time',
            'wiki_pwr_use',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        quantum: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'wiki_q_speed',
            'wiki_q_10gm',
            'wiki_q_engage',
            'wiki_pwr_use',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        jump: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'speed',
            'wiki_j_align',
            'wiki_j_tune',
            'wiki_pwr_use',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        radar: [
            'name',
            'type',
            'class',
            'grade',
            'size',
            'wiki_r_cd',
            'wiki_r_ir',
            'wiki_r_em',
            'wiki_r_dist_min',
            'wiki_r_dist_max',
            'wiki_pwr_use',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        flight: [
            'name',
            'type',
            'size',
            'wiki_fc_scm',
            'wiki_fc_boost',
            'wiki_fc_boost_back',
            'wiki_fc_pitch',
            'wiki_fc_yaw',
            'wiki_fc_roll',
            'wiki_pwr_use',
            'mfg',
            'mass',
            'price',
            'loc',
            'expand',
        ],
        ship_weapon: [
            'name',
            'type',
            'size',
            'wiki_w_type',
            'wiki_w_dmg',
            'wiki_w_speed',
            'wiki_w_range',
            'wiki_w_dps',
            'wiki_w_cap',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        ship_turret: [
            'name',
            'type',
            'size',
            'wiki_t_sub',
            'wiki_t_mounts',
            'wiki_t_wsize',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        ship_emp: [
            'name',
            'type',
            'size',
            'wiki_emp_dmg',
            'wiki_emp_radius',
            'wiki_emp_min_radius',
            'wiki_emp_charge',
            'wiki_emp_unleash',
            'wiki_emp_cd',
            'wiki_comp_dur',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        ship_missile: [
            'name',
            'type',
            'size',
            'wiki_m_type',
            'wiki_m_dmg',
            'wiki_m_speed',
            'wiki_m_locktime',
            'wiki_m_lock',
            'wiki_m_blast',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        missile_rack: [
            'name',
            'type',
            'size',
            'wiki_r_count',
            'wiki_r_size',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        mining_laser: [
            'name',
            'type',
            'size',
            'wiki_ml_range',
            'wiki_m_throughput',
            'wiki_m_slots',
            'wiki_ml_power',
            'wiki_ml_power_transfer',
            'wiki_ml_instability',
            'wiki_ml_window',
            'wiki_ml_resist',
            'wiki_ml_charge',
            'wiki_ml_inert',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        ship_module: [
            'name',
            'size',
            'type',
            'wiki_sm_duration',
            'wiki_sm_laser_power',
            'wiki_sm_extract_power',
            'wiki_sm_overcharge',
            'wiki_sm_shatter',
            'wiki_sm_instability',
            'wiki_sm_window',
            'wiki_sm_resist',
            'wiki_sm_charge',
            'wiki_sm_inert',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        mining_gadget: [
            'name',
            'size',
            'type',
            'wiki_sm_instability',
            'wiki_sm_window',
            'wiki_sm_resist',
            'wiki_sm_charge',
            'wiki_sm_cluster',
            'wiki_sm_overcharge',
            'wiki_sm_shatter',
            'wiki_sm_inert',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        salvage_scraper: [
            'name',
            'type',
            'grade',
            'size',
            'wiki_ss_type',
            'wiki_ss_eff',
            'wiki_ss_radius',
            'wiki_ss_speed',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        fuel_nozzle: [
            'name',
            'type',
            'size',
            'wiki_fn_h2',
            'wiki_fn_qf',
            'wiki_comp_dur',
            'mfg',
            'mass',
            'volume',
            'price',
            'loc',
            'expand',
        ],
        weapon_pistol: [
            'name',
            'type',
            'size',
            'wiki_pw_class',
            'wiki_pw_dmg',
            'wiki_pw_rpm',
            'wiki_pw_range',
            'wiki_pw_sound',
            'wiki_pw_recoil',
            'wiki_pw_cap',
            'wiki_pw_slots',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        weapon_melee: [
            'name',
            'type',
            'size',
            'wiki_mw_subtype',
            'wiki_mw_slash',
            'wiki_mw_stab',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        weapon_throwable: [
            'name',
            'type',
            'size',
            'wiki_wt_dmg_type',
            'wiki_wt_damage',
            'wiki_wt_aoe',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        armor_helmet: [
            'name',
            'type',
            'wiki_pa_subtype',
            'wiki_pa_dr',
            'wiki_pa_gforce',
            'wiki_pa_temp',
            'wiki_pa_rad',
            'wiki_pa_rad_rate',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        armor_backpack: [
            'name',
            'type',
            'mass',
            'wiki_bp_cargo',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        magazine: [
            'name',
            'type',
            'wiki_mag_cap',
            'wiki_mag_ammo_dmg',
            'wiki_mag_speed',
            'wiki_mag_range',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        attachment_ironsight: [
            'name',
            'type',
            'wiki_att_zoom',
            'wiki_att_sight_range',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        attachment_barrel: [
            'name',
            'type',
            'wiki_att_damage',
            'wiki_att_fire_rate',
            'wiki_att_recoil',
            'wiki_att_recoil_decay',
            'wiki_att_spread',
            'wiki_att_sound',
            'wiki_att_muzzle',
            'wiki_att_proj_speed',
            'wiki_att_heat',
            'wiki_att_ammo_cost',
            'wiki_att_charge_time',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        attachment_bottom: [
            'name',
            'type',
            'wiki_att_laser_range',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        attachment_utility: [
            'name',
            'type',
            'wiki_att_damage_mult',
            'wiki_att_fire_rate',
            'wiki_att_proj_speed',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
        attachment_missile: [
            'name',
            'type',
            'size',
            'mass',
            'mfg',
            'price',
            'loc',
            'expand',
        ],
    };

    function ensureWeaponRecoilAfterSound(order) {
        if (!order) return order;
        var soundIdx = order.indexOf('wiki_pw_sound');
        if (soundIdx < 0) return order;
        var recoilIdx = order.indexOf('wiki_pw_recoil');
        if (recoilIdx < 0) {
            var inserted = order.slice();
            inserted.splice(soundIdx + 1, 0, 'wiki_pw_recoil');
            return inserted;
        }
        if (recoilIdx === soundIdx + 1) return order;
        var next = order.filter(function (key) {
            return key !== 'wiki_pw_recoil';
        });
        soundIdx = next.indexOf('wiki_pw_sound');
        next.splice(soundIdx + 1, 0, 'wiki_pw_recoil');
        return next;
    }

    function ensureWeaponSlotColumn(order) {
        if (!order || order.indexOf('wiki_pw_slots') >= 0) return order;
        var next = order.slice();
        var anchors = ['mfg', 'price', 'loc', 'expand'];
        for (var i = 0; i < anchors.length; i++) {
            var idx = next.indexOf(anchors[i]);
            if (idx >= 0) {
                next.splice(idx, 0, 'wiki_pw_slots');
                return next;
            }
        }
        next.push('wiki_pw_slots');
        return next;
    }

    function getColumnOrder() {
        var order;
        var typeOrder = COLUMN_ORDER_BY_TYPE[state.type];
        if (typeOrder) {
            order = typeOrder.slice();
        } else if (state.type && state.type.indexOf('weapon_') === 0 && COLUMN_ORDER_BY_TYPE.weapon_pistol) {
            if (state.type === 'weapon_melee' && COLUMN_ORDER_BY_TYPE.weapon_melee) {
                order = COLUMN_ORDER_BY_TYPE.weapon_melee.slice();
            } else if (state.type === 'weapon_throwable' && COLUMN_ORDER_BY_TYPE.weapon_throwable) {
                order = COLUMN_ORDER_BY_TYPE.weapon_throwable.slice();
            } else {
                order = COLUMN_ORDER_BY_TYPE.weapon_pistol.slice();
            }
        } else if (state.type && state.type.indexOf('armor_') === 0 && COLUMN_ORDER_BY_TYPE.armor_helmet) {
            if (state.type === 'armor_backpack' && COLUMN_ORDER_BY_TYPE.armor_backpack) {
                order = COLUMN_ORDER_BY_TYPE.armor_backpack.slice();
            } else {
                order = COLUMN_ORDER_BY_TYPE.armor_helmet.slice();
            }
        } else {
            order = ['name', 'type', 'class', 'grade', 'size', 'mfg', 'mass', 'volume', 'speed'];
            getWikiTableColumns().forEach(function (col) {
                order.push(col.key);
            });
            order.push('price', 'loc', 'expand');
        }
        if (state.type && state.type.indexOf('weapon_') === 0) {
            order = ensureWeaponRecoilAfterSound(order);
            order = ensureWeaponSlotColumn(order);
        }
        return ensureDurabilityColumnAfterSize(order);
    }

    function getVisibleColumnOrder() {
        return getColumnOrder().filter(isColumnVisible);
    }

    function usesDesktopColumnGaps() {
        return true;
    }

    var MOBILE_COL_GAP_MIN = 14;
    var DESKTOP_COL_GAP_MIN = 10;
    var NAME_COL_MIN_US = 112;
    var NAME_COL_MAX_US = 180;
    var NAME_COL_MIN_CN = 168;
    var NAME_COL_MIN_US_MOBILE = 96;
    var NAME_COL_MAX_US_MOBILE = 112;
    var NAME_COL_MIN_CN_MOBILE = 104;
    var NAME_COL_MAX_CN_MOBILE = 120;
    var MOBILE_NAME_COMPACT_ON_SCROLL = 24;
    var MOBILE_NAME_EXPAND_ON_SCROLL = 8;
    var mobileNameColRestWidth = 0;
    var mobileNameColCompactWidth = 0;

    function nameColumnFloorWidth() {
        return isCatalogEnglish() ? NAME_COL_MIN_US : NAME_COL_MIN_CN;
    }

    function nameColumnMaxWidth() {
        return isCatalogEnglish() ? NAME_COL_MAX_US : Infinity;
    }

    function mobileNameCompactTarget() {
        return isCatalogEnglish() ? NAME_COL_MAX_US_MOBILE : NAME_COL_MAX_CN_MOBILE;
    }

    function shouldCompactMobileNameColumn() {
        if (!isMobileTableLayout() || !els.tableShell) return false;
        if (mobileNameColRestWidth && mobileNameColRestWidth <= mobileNameColCompactWidth + 8) return false;
        var x = els.tableShell.scrollLeft || 0;
        if (els.tableShell.classList.contains('is-name-compact')) return x > MOBILE_NAME_EXPAND_ON_SCROLL;
        return x > MOBILE_NAME_COMPACT_ON_SCROLL;
    }

    function applyMobileNameCompactToWidths(widths) {
        if (!els.tableShell) return;
        if (!isMobileTableLayout() || !widths || !widths.name) {
            mobileNameColRestWidth = 0;
            mobileNameColCompactWidth = 0;
            els.tableShell.classList.remove('is-name-compact');
            return;
        }
        mobileNameColRestWidth = widths.name;
        mobileNameColCompactWidth = Math.max(
            isCatalogEnglish() ? NAME_COL_MIN_US_MOBILE : NAME_COL_MIN_CN_MOBILE,
            Math.min(widths.name, mobileNameCompactTarget())
        );
        if (shouldCompactMobileNameColumn()) {
            els.tableShell.classList.add('is-name-compact');
            widths.name = mobileNameColCompactWidth;
        } else {
            els.tableShell.classList.remove('is-name-compact');
        }
    }

    function syncMobileNameColumnCompactState() {
        if (!els.tableShell) return;
        if (!isMobileTableLayout()) {
            els.tableShell.classList.remove('is-name-compact');
            return;
        }
        var compact = shouldCompactMobileNameColumn();
        var was = els.tableShell.classList.contains('is-name-compact');
        if (compact === was) return;
        var table = document.getElementById('scTable');
        var col = table && table.querySelector('colgroup col.sc-col-name');
        var next = compact ? mobileNameColCompactWidth : mobileNameColRestWidth;
        if (!col || !next) {
            els.tableShell.classList.toggle('is-name-compact', compact);
            return;
        }
        var prev = parseFloat(col.style.width) || 0;
        col.style.width = next + 'px';
        col.style.minWidth = next + 'px';
        col.style.maxWidth = next + 'px';
        var total = parseFloat(table.style.width) || 0;
        if (total) {
            var nextTotal = Math.max(0, total + (next - prev));
            table.style.width = nextTotal + 'px';
            table.style.minWidth = nextTotal + 'px';
            table.style.maxWidth = nextTotal + 'px';
        }
        els.tableShell.classList.toggle('is-name-compact', compact);
        requestAnimationFrame(function () {
            fixExpandedDetailRowLayout();
        });
    }

    function protectNameColumnWidth(widths) {
        if (!widths || !Object.prototype.hasOwnProperty.call(widths, 'name')) return;
        var floor = nameColumnFloorWidth();
        var cap = nameColumnMaxWidth();
        widths.name = Math.min(Math.max(widths.name || 0, floor), cap);
    }

    function getTableStructureItems() {
        var visible = getVisibleColumnOrder();
        if (!usesDesktopColumnGaps()) {
            return visible.map(function (key) {
                return { type: 'data', key: key };
            });
        }
        var items = [];
        visible.forEach(function (key, index) {
            items.push({ type: 'data', key: key });
            if (index < visible.length - 1) items.push({ type: 'gap' });
        });
        return items;
    }

    function getColCount() {
        return getTableStructureItems().length;
    }

    function formatSynced(iso) {
        if (!iso) return '—';
        try {
            return new Intl.DateTimeFormat('zh-CN', {
                timeZone: 'Asia/Shanghai',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
            }).format(new Date(iso));
        } catch (e) {
            return iso;
        }
    }

    function getPageSize() {
        return PAGE_SIZE;
    }

    function shouldHydrateCatalogRemainder() {
        return state.group && state.group !== 'ship_catalog';
    }

    function apiDataVersionParam() {
        var synced = state.meta && state.meta.synced_at ? String(state.meta.synced_at).trim() : '';
        return synced ? '_sync=' + encodeURIComponent(synced) : '';
    }

    function buildQuery(page) {
        var q = els.search ? String(els.search.value || '').trim() : '';
        var params = new URLSearchParams();
        if (state.type) params.set('type', state.type);
        if (q) params.set('q', q);
        if (showSizeFacet() && state.filters.size) params.set('size', state.filters.size);
        if (showGradeFacet() && state.filters.grade) params.set('grade', state.filters.grade);
        if (state.filters.class) params.set('class', state.filters.class);
        if (showDamageTypeFacet() && state.filters.damage_type) {
            params.set('damage_type', state.filters.damage_type);
        }
        if (showSignalTypeFacet() && state.filters.signal_type) {
            params.set('signal_type', state.filters.signal_type);
        }
        params.set('limit', String(getPageSize()));
        params.set('page', String(page || 1));
        var syncParam = apiDataVersionParam();
        if (syncParam) {
            var syncParts = syncParam.split('=');
            params.set(syncParts[0], decodeURIComponent(syncParts.slice(1).join('=')));
        }
        return params.toString();
    }

    function buildSuggestQuery() {
        var q = els.search ? String(els.search.value || '').trim() : '';
        var params = new URLSearchParams();
        if (q) params.set('q', q);
        params.set('limit', '20');
        return params.toString();
    }

    function abortPendingFetches() {
        if (state.listFetchController) state.listFetchController.abort();
        if (state.loadMoreController) state.loadMoreController.abort();
        if (state.hydrateController) state.hydrateController.abort();
        state.listFetchController = null;
        state.loadMoreController = null;
        state.hydrateController = null;
    }

    function removeLoadMoreRow() {
        if (!els.body) return;
        var row = els.body.querySelector('.sc-load-more-row');
        if (row) row.remove();
    }

    function showLoadMoreRow(text) {
        if (!els.body) return;
        removeLoadMoreRow();
        var tr = document.createElement('tr');
        tr.className = 'sc-load-more-row';
        var td = document.createElement('td');
        td.colSpan = getColCount();
        td.textContent = text;
        tr.appendChild(td);
        els.body.appendChild(tr);
    }

    function applyFlightBladeNames(items) {
        var wiki = window.ShipComponentWiki;
        if (!wiki) return;
        if (typeof wiki.ingestFlightBladePeers === 'function') wiki.ingestFlightBladePeers(items);
        if (typeof wiki.applyFlightBladeLocName !== 'function') return;
        (items || []).forEach(function (item) {
            wiki.applyFlightBladeLocName(item);
        });
    }

    function mergeItems(existing, incoming) {
        var order = [];
        var map = {};
        function put(item) {
            var id = normalizeItemId(item && item.id_item);
            if (!id) return;
            if (map[id]) {
                var idx = order.indexOf(id);
                if (idx >= 0) order[idx] = id;
            } else {
                order.push(id);
            }
            map[id] = item;
        }
        (existing || []).forEach(put);
        (incoming || []).forEach(put);
        return order.map(function (id) {
            return map[id];
        });
    }

    function parseUrlState() {
        try {
            var url = new URL(window.location.href);
            var group = url.searchParams.get('group');
            var type = url.searchParams.get('type');
            if (group === 'module') {
                state.group = 'mining';
                if (!type || type === 'ship_module') state.type = 'ship_module';
            } else if (group === 'salvage' || group === 'fuel_nozzle') {
                state.group = 'component';
                if (!type) type = group === 'salvage' ? 'salvage_scraper' : 'fuel_nozzle';
            } else if (
                group === 'weapon' ||
                group === 'component' ||
                group === 'mining' ||
                group === 'equipment' ||
                group === 'fps_weapon' ||
                group === 'fps_armor' ||
                group === 'fps_magazine' ||
                group === 'ship_catalog'
            ) {
                state.group = group === 'equipment' ? 'fps_weapon' : group;
            }
            if (type && group !== 'module' && group !== 'ship_catalog') state.type = type;
            if (state.group === 'ship_catalog') {
                var shipView = url.searchParams.get('shipView');
                if (shipView === 'loaner' || shipView === 'rental' || shipView === 'price') state.shipCatalogView = shipView;
            }
            if (!type && state.group && DEFAULT_TYPE_BY_GROUP[state.group]) {
                state.type = DEFAULT_TYPE_BY_GROUP[state.group];
            }
            if (!group && type) {
                var inferred = inferGroupFromTypeKey(type);
                if (inferred) state.group = inferred;
            }
            if (!group && type === 'ship_module') {
                state.group = 'mining';
            }
            var q = url.searchParams.get('q');
            if (q != null && els.search) els.search.value = q;
            readCatalogFiltersFromParams(url.searchParams);
            normalizeGroupState();
        } catch (e) {
            /* ignore */
        }
    }

    function typesForGroup(groupKey) {
        var out = {};
        Object.keys(state.types || {}).forEach(function (key) {
            if (!isBrowsableTypeKey(key)) return;
            var t = state.types[key];
            var g = (t && t.group) || inferGroupFromTypeKey(key) || 'component';
            if (g === groupKey) out[key] = t;
        });
        return out;
    }

    function ensureTypeInGroup() {
        if (state.group === 'ship_catalog') return;
        var filtered = typesForGroup(state.group);
        var keys = typeKeysForGroup(state.group, filtered);
        if (!keys.length) {
            var fallbackOrder = TYPE_ORDER_BY_GROUP[state.group] || [];
            var fallbackType = DEFAULT_TYPE_BY_GROUP[state.group] || fallbackOrder[0];
            if (fallbackType && fallbackOrder.indexOf(state.type) < 0 && fallbackType !== state.type) {
                state.type = fallbackType;
            }
            return;
        }
        var live = keys.filter(function (key) {
            return filtered[key] && Number(filtered[key].count) > 0;
        });
        var pickFrom = live.length ? live : keys;
        if (pickFrom.indexOf(state.type) < 0) {
            state.type = DEFAULT_TYPE_BY_GROUP[state.group] && pickFrom.indexOf(DEFAULT_TYPE_BY_GROUP[state.group]) >= 0
                ? DEFAULT_TYPE_BY_GROUP[state.group]
                : pickFrom[0];
        }
        normalizeGroupState();
    }

    function updateUrlState() {
        try {
            var url = new URL(window.location.href);
            url.searchParams.set('group', state.group);
            url.searchParams.set('type', state.type);
            if (state.group === 'ship_catalog') {
                url.searchParams.set('shipView', state.shipCatalogView || 'price');
            } else {
                url.searchParams.delete('shipView');
            }
            var q = els.search ? String(els.search.value || '').trim() : '';
            if (q) url.searchParams.set('q', q);
            else url.searchParams.delete('q');
            writeCatalogFiltersToParams(url.searchParams);
            history.replaceState(null, '', url.pathname + url.search);
        } catch (e) {
            /* ignore */
        }
    }

    function leadEntriesForGroup(groupKey) {
        var filtered = typesForGroup(groupKey);
        var typesLoaded = hasTypesCatalog();
        return typeKeysForGroup(groupKey, filtered)
            .filter(function (key) {
                if (!typesLoaded) return true;
                var t = filtered[key];
                return !t || t.count !== 0;
            })
            .map(function (key) {
                var t = filtered[key];
                return {
                    typeKey: key,
                    label: resolveTypeLabel(key, t),
                };
            });
    }

    function fallbackLeadEntriesForGroup(groupKey) {
        var order = TYPE_ORDER_BY_GROUP[groupKey];
        if (!order || !order.length) return [];
        var filtered = typesForGroup(groupKey);
        return order.map(function (typeKey) {
            return {
                typeKey: typeKey,
                label: resolveTypeLabel(typeKey, filtered[typeKey]),
            };
        });
    }

    function navigateToType(typeKey) {
        if (!typeKey) return;
        ensureTypeInGroup();
        if (state.type === typeKey) return;
        var filtered = typesForGroup(state.group);
        if (!filtered[typeKey]) return;
        var typesLoaded = hasTypesCatalog();
        if (typesLoaded && filtered[typeKey].count === 0) return;
        resetCatalogFilters();
        state.type = typeKey;
        state.expanded = {};
        clearArmorVariantExpanded();
        if (els.search) els.search.value = '';
        hideSuggest();
        resetSortIfHiddenGradeClassColumns();
        updateUrlState();
        updateHero();
        syncBodyMode();
        renderTabs();
        loadList();
    }

    function bindLeadNavOnce() {
        if (!els.leadNav || els.leadNav.dataset.bound) return;
        els.leadNav.dataset.bound = '1';
        els.leadNav.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-lead-type]');
            if (!btn) return;
            navigateToType(btn.getAttribute('data-lead-type'));
        });
    }

    function updateHero() {
        if (state.group === 'ship_catalog') {
            if (els.heroKicker) els.heroKicker.textContent = 'SHIPS';
            var shipCatalogTitle = shipCatalogTabLabel();
            var shipSubTitle = shipCatalogViewLabel(state.shipCatalogView);
            if (els.heroTitle) els.heroTitle.textContent = shipCatalogTitle;
            document.title = shipCatalogTitle + ' · ' + shipSubTitle + ' · USSXC';
            if (els.leadNav) els.leadNav.innerHTML = '';
            return;
        }
        var groupCfg = (state.groups && state.groups[state.group]) || {};
        var meta = GROUP_META[state.group] || GROUP_META.component;
        if (els.heroKicker) els.heroKicker.textContent = groupCfg.kicker || meta.kicker;
        var heroLabel = resolveGroupLabel(state.group, Object.assign({}, meta, groupCfg));
        if (els.heroTitle) els.heroTitle.textContent = heroLabel;
        document.title = heroLabel + ' · USSXC';
        if (els.leadNav) {
            var entries = leadEntriesForGroup(state.group);
            if (!entries.length) entries = fallbackLeadEntriesForGroup(state.group);
            if (entries.length) {
                els.leadNav.innerHTML = entries
                    .map(function (entry, idx) {
                        var sep = idx ? '<span class="sc-lead-sep" aria-hidden="true"></span>' : '';
                        var active = entry.typeKey === state.type ? ' is-active' : '';
                        return (
                            sep +
                            '<button type="button" class="sc-lead-item' +
                            active +
                            '" data-lead-type="' +
                            escapeHtml(entry.typeKey) +
                            '">' +
                            escapeHtml(entry.label) +
                            '</button>'
                        );
                    })
                    .join('');
            } else if (meta.lead && meta.lead.length && !isCatalogEnglish()) {
                els.leadNav.innerHTML = meta.lead
                    .map(function (item, idx) {
                        var sep = idx ? '<span class="sc-lead-sep" aria-hidden="true"></span>' : '';
                        return sep + '<span class="sc-lead-item">' + escapeHtml(item) + '</span>';
                    })
                    .join('');
            } else {
                els.leadNav.innerHTML = '';
            }
        }
        if (IS_EQUIPMENT_PAGE) updateEquipmentNavHighlight(state.group);
        else updateShipNavHighlight(state.group);
    }

    function updateEquipmentNavHighlight(groupKey) {
        var panel = document.getElementById('navMegaEquipment');
        if (!panel) return;
        panel.querySelectorAll('[data-nav-equipment-group]').forEach(function (node) {
            node.classList.remove('is-current');
        });
        var link = panel.querySelector('[data-nav-equipment-group="' + String(groupKey || '') + '"]');
        if (link) link.classList.add('is-current');
    }

    function updateShipNavHighlight(groupKey) {
        if (IS_EQUIPMENT_PAGE) return;
        var panel = document.getElementById('navMegaShip');
        if (!panel) return;
        panel.querySelectorAll('[data-nav-ship-group]').forEach(function (node) {
            node.classList.remove('is-current');
        });
        var link = panel.querySelector('[data-nav-ship-group="' + String(groupKey || '') + '"]');
        if (link) link.classList.add('is-current');
    }

    function renderGroupTabs() {
        if (!els.groupTabs) return;
        normalizeGroupState();
        els.groupTabs.innerHTML = '';
        var groupKeys = groupKeysForRender();
        groupKeys.forEach(function (key) {
            var cfg = state.groups[key] || GROUP_META[key] || { label_zh: key };
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sc-tab' + (key === state.group ? ' is-active' : '');
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', key === state.group ? 'true' : 'false');
            btn.textContent = resolveGroupLabel(key, cfg);
            btn.dataset.group = key;
            btn.addEventListener('click', function () {
                if (state.group === key) return;
                resetCatalogFilters();
                state.group = key;
                ensureTypeInGroup();
                resetSortIfHiddenGradeClassColumns();
                state.expanded = {};
                clearArmorVariantExpanded();
                if (els.search) els.search.value = '';
                hideSuggest();
                updateHero();
                updateUrlState();
                syncBodyMode();
                renderGroupTabs();
                renderTabs();
                loadList();
            });
            els.groupTabs.appendChild(btn);
        });
        var catalog = document.createElement('button');
        catalog.type = 'button';
        catalog.className = 'sc-tab' + (state.group === 'ship_catalog' ? ' is-active' : '');
        catalog.setAttribute('role', 'tab');
        catalog.setAttribute('aria-selected', state.group === 'ship_catalog' ? 'true' : 'false');
        catalog.textContent = shipCatalogTabLabel();
        catalog.addEventListener('click', function () {
            if (state.group === 'ship_catalog') return;
            state.group = 'ship_catalog';
            updateHero();
            updateUrlState();
            syncBodyMode();
            renderGroupTabs();
            renderTabs();
        });
        els.groupTabs.appendChild(catalog);
    }

    function renderTabs() {
        if (!els.tabs) return;
        if (state.group === 'ship_catalog') {
            els.tabs.innerHTML = '';
            SHIP_CATALOG_VIEWS.forEach(function (row) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'sc-tab' + (row.id === state.shipCatalogView ? ' is-active' : '');
                btn.setAttribute('role', 'tab');
                btn.setAttribute('aria-selected', row.id === state.shipCatalogView ? 'true' : 'false');
                btn.textContent = shipCatalogViewLabel(row.id);
                btn.dataset.shipView = row.id;
                btn.addEventListener('click', function () {
                    navigateToShipCatalogView(row.id);
                });
                els.tabs.appendChild(btn);
            });
            return;
        }
        ensureTypeInGroup();
        els.tabs.innerHTML = '';
        var filtered = typesForGroup(state.group);
        var typesLoaded = hasTypesCatalog();
        typeKeysForGroup(state.group, filtered).forEach(function (key) {
            var t = filtered[key];
            if (typesLoaded && t && t.count === 0) return;
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sc-tab' + (key === state.type ? ' is-active' : '');
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', key === state.type ? 'true' : 'false');
            var label = resolveTypeLabel(key, t);
            btn.textContent = label + (typesLoaded && t && t.count != null ? ' (' + t.count + ')' : '');
            btn.dataset.type = key;
            btn.addEventListener('click', function () {
                navigateToType(key);
            });
            els.tabs.appendChild(btn);
        });
    }

    function typeLabel(typeKey) {
        return resolveTypeLabel(typeKey, state.types && state.types[typeKey]);
    }

    function resolveShipModuleActivationType(item) {
        var block = item && item.wiki_fields && item.wiki_fields.mining_modifier;
        if (!block || !block.type) return null;
        var wiki = window.ShipComponentWiki;
        if (wiki && typeof wiki.formatWikiScalar === 'function') {
            return wiki.formatWikiScalar(block.type);
        }
        return String(block.type).trim() || null;
    }

    function sizeBadgeClass(sizeLabel) {
        var m = String(sizeLabel || '').match(/S(\d+)/i);
        if (m) return 'sc-size-badge sc-size-badge--s' + m[1];
        return 'sc-size-badge sc-size-badge--unknown';
    }

    function syncBodyMode() {
        var cls = (isFpsGroupKey(state.group) ? 'personal-equipment-body' : 'ship-components-body') + ' sc-group-' + state.group + ' sc-type-' + state.type;
        if (isWikiMode()) cls += ' sc-source-wiki';
        document.body.className = cls;
        var shipCatalog = document.getElementById('scShipCatalog');
        if (shipCatalog) {
            shipCatalog.hidden = state.group !== 'ship_catalog';
            if (state.group === 'ship_catalog') {
                shipCatalog.setAttribute('data-ship-view', state.shipCatalogView || 'price');
                if (window.USSShipCatalog && typeof window.USSShipCatalog.setView === 'function') {
                    window.USSShipCatalog.setView(state.shipCatalogView || 'price');
                }
            }
        }
        applyCatalogView();
        rebuildTableStructure();
        syncTableColumns();
        syncCatalogSearchChrome();
    }

    var COLUMN_LABELS = {
        name: '名称',
        type: '类型',
        class: '用途',
        grade: '等级',
        size: '尺寸',
        mfg: '制造商',
        mass: '质量',
        volume: '体积',
        speed: '最高速度',
        price: '最低买入价',
        loc: '购买地点',
    };

    var COLUMN_LABELS_EN = {
        name: 'Name',
        type: 'Type',
        class: 'Class',
        grade: 'Grade',
        size: 'Size',
        mfg: 'Manufacturer',
        mass: 'Mass',
        volume: 'Volume',
        speed: 'Max speed',
        price: 'Lowest buy',
        loc: 'Location',
    };

    function resolveColumnLabel(key) {
        if (isCatalogEnglish()) return COLUMN_LABELS_EN[key] || key;
        return COLUMN_LABELS[key] || key;
    }

    function resolveWikiColumnLabel(col, key) {
        var wiki = window.ShipComponentWiki;
        if (wiki && typeof wiki.getWikiColumnDisplayLabel === 'function') {
            return wiki.getWikiColumnDisplayLabel(col, key);
        }
        if (col && col.label) return col.label;
        return key || '';
    }

    var SORTABLE_COLUMNS = {
        name: true,
        type: true,
        class: true,
        grade: true,
        size: true,
        mfg: true,
        mass: true,
        volume: true,
        speed: true,
        price: true,
        loc: true,
    };

    function rebuildTableStructure() {
        var colgroup = document.querySelector('#scTable colgroup');
        var headRow = els.tableHead ? els.tableHead.querySelector('tr') : null;
        if (!colgroup || !headRow) return;

        var items = getTableStructureItems();
        colgroup.innerHTML = '';
        headRow.innerHTML = '';

        items.forEach(function (item) {
            if (item.type === 'gap') {
                var gapCol = document.createElement('col');
                gapCol.className = 'sc-col-gap';
                colgroup.appendChild(gapCol);

                var gapTh = document.createElement('th');
                gapTh.className = 'sc-col-gap';
                gapTh.setAttribute('aria-hidden', 'true');
                headRow.appendChild(gapTh);
                return;
            }

            var key = item.key;
            var col = document.createElement('col');
            col.className = 'sc-col-' + key;
            if (key === 'speed') col.classList.add('sc-col-quantum-only');
            if (key.indexOf('wiki_') === 0) col.classList.add('sc-col-wiki-stat');
            colgroup.appendChild(col);

            var th = document.createElement('th');
            th.className = 'sc-col-' + key;
            if (key === 'speed') th.classList.add('sc-col-quantum-only');
            if (key.indexOf('wiki_') === 0) th.classList.add('sc-col-wiki-stat');
            th.scope = 'col';

            if (key === 'expand') {
                th.innerHTML = '<span class="sc-sr-only">展开</span>';
            } else if (key.indexOf('wiki_') === 0) {
                var wcol = findWikiColumn(key);
                th.classList.add('sc-sortable');
                th.setAttribute('data-sort', key);
                th.innerHTML =
                    '<button type="button" class="sc-sort-btn">' +
                    escapeHtml(resolveWikiColumnLabel(wcol, key)) +
                    '</button>';
            } else if (SORTABLE_COLUMNS[key]) {
                th.classList.add('sc-sortable');
                th.setAttribute('data-sort', key);
                th.innerHTML =
                    '<button type="button" class="sc-sort-btn">' + escapeHtml(resolveColumnLabel(key)) + '</button>';
            } else {
                th.innerHTML = '<span class="sc-sort-btn sc-sort-btn--static">' + escapeHtml(resolveColumnLabel(key)) + '</span>';
            }
            headRow.appendChild(th);
        });

        updateSortHeaders();
    }

    function parseWikiSortValue(raw) {
        if (raw == null || raw === '' || raw === '—') return null;
        if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
        var s = String(raw).replace(/,/g, '').trim();
        var m = s.match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
        if (m) return Number(m[0]);
        return s;
    }

    function getWikiSortGetter(key) {
        if (key.indexOf('wiki_') !== 0) return null;
        var wcol = findWikiColumn(key);
        if (!wcol) return null;
        if (typeof wcol.sortGet === 'function') return wcol.sortGet;
        return function (item) {
            var val = wcol.get(item);
            if (val && typeof val === 'object') val = val.text;
            return parseWikiSortValue(val);
        };
    }

    function getSortGetter(key) {
        return SORT_GETTERS[key] || getWikiSortGetter(key);
    }

    function compareSortValues(a, b, dir) {
        if (a == null && b == null) return 0;
        if (a == null) return 1;
        if (b == null) return -1;
        if (typeof a === 'number' && typeof b === 'number') return (a - b) * dir;
        return String(a).localeCompare(String(b), 'zh-CN', { numeric: true, sensitivity: 'base' }) * dir;
    }

    function weaponDamageSortKey() {
        if (state.type === 'ship_weapon') return 'wiki_w_dmg';
        if (state.type === 'ship_missile') return 'wiki_m_dmg';
        return '';
    }

    function sortItems(items) {
        if (!state.sortKey || !state.sortDir) return items;
        var getter = getSortGetter(state.sortKey);
        if (!getter) return items;
        var dir = state.sortDir === 'desc' ? -1 : 1;
        var dmgKey = weaponDamageSortKey();
        var dmgGetter = dmgKey && state.sortKey === 'size' ? getSortGetter(dmgKey) : null;
        return items.slice().sort(function (a, b) {
            var primary = compareSortValues(getter(a), getter(b), dir);
            if (primary !== 0) return primary;
            if (dmgGetter) return compareSortValues(dmgGetter(a), dmgGetter(b), -1);
            return 0;
        });
    }

    function updateSortHeaders() {
        if (!els.tableHead) return;
        els.tableHead.querySelectorAll('.sc-sortable[data-sort]').forEach(function (th) {
            var key = th.getAttribute('data-sort');
            th.classList.remove('is-sorted-asc', 'is-sorted-desc');
            if (key === state.sortKey && state.sortDir) {
                th.classList.add(state.sortDir === 'desc' ? 'is-sorted-desc' : 'is-sorted-asc');
            }
        });
    }

    function bindSortHeaders() {
        if (!els.tableHead || els.tableHead.dataset.sortBound) return;
        els.tableHead.dataset.sortBound = '1';
        els.tableHead.addEventListener('click', function (e) {
            var btn = e.target.closest('.sc-sort-btn');
            if (!btn || btn.classList.contains('sc-sort-btn--static')) return;
            var th = btn.closest('th[data-sort]');
            if (!th) return;
            var key = th.getAttribute('data-sort');
            if (!key) return;
            if (state.sortKey === key) {
                state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortKey = key;
                state.sortDir = 'asc';
            }
            updateSortHeaders();
            var scrollY = window.scrollY;
            renderCatalog();
            window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
        });
        updateSortHeaders();
    }

    function isTypeColumnVisible() {
        var t = state.type;
        return t !== 'quantum' && t !== 'jump' && t !== 'radar';
    }

    function isSpeedColumnVisible() {
        return state.type === 'quantum' || state.type === 'jump';
    }

    function isGradeColumnVisible() {
        if (state.type === 'flight') return false;
        return (
            state.group !== 'weapon' &&
            state.group !== 'mining' &&
            state.type !== 'fuel_nozzle'
        );
    }

    function isClassColumnVisible() {
        return isGradeColumnVisible();
    }

    function resetSortIfHiddenGradeClassColumns() {
        if (!isGradeColumnVisible() && (state.sortKey === 'grade' || state.sortKey === 'class')) {
            state.sortKey = 'size';
            state.sortDir = 'asc';
        }
        if (state.type === 'quantum' && state.sortKey === 'speed') {
            state.sortKey = 'wiki_q_speed';
            state.sortDir = state.sortDir || 'desc';
        }
    }

    function isMassVolumeVisible() {
        return state.type !== 'radar';
    }

    function isMobileTableLayout() {
        return window.matchMedia('(max-width: 720px)').matches;
    }

    function isColumnVisible(key) {
        if (key.indexOf('wiki_') === 0) {
            return getWikiTableColumns().some(function (c) {
                return c.key === key;
            });
        }
        if (key === 'type') return isTypeColumnVisible();
        if (key === 'grade') return isGradeColumnVisible();
        if (key === 'class') return isClassColumnVisible();
        if (key === 'speed') return isSpeedColumnVisible();
        if (key === 'mass' || key === 'volume') return isMassVolumeVisible();
        return true;
    }

    var LOC_LIST_MIN_WIDTH = 168;

    function protectLocColumnWidth(widths) {
        if (!widths || !Object.prototype.hasOwnProperty.call(widths, 'loc')) return;
        widths.loc = Math.max(widths.loc || 0, LOC_LIST_MIN_WIDTH);
    }

    var typeColumnMinWidthCache = {};

    function invalidateTypeColumnMinWidthCache() {
        typeColumnMinWidthCache = {};
    }

    function currentTypeBadgeLabel() {
        var typeKey = String(state.type || '').trim();
        if (typeKey) {
            var resolved = typeLabel(typeKey);
            if (resolved) return resolved;
            var map = isCatalogEnglish() ? TYPE_FALLBACK_LABELS_EN : TYPE_FALLBACK_LABELS;
            if (map[typeKey]) return map[typeKey];
        }
        return isCatalogEnglish() ? 'Type' : '类型';
    }

    function getTypeColumnMinWidth() {
        var lang = isCatalogEnglish() ? 'us' : 'cn';
        var typeKey = String(state.type || '');
        var cacheKey = lang + ':' + typeKey;
        if (typeColumnMinWidthCache[cacheKey] > 0) return typeColumnMinWidthCache[cacheKey];
        var table = document.getElementById('scTable');
        var probe = document.createElement('span');
        probe.className = 'sc-type-badge sc-type-badge--' + (typeKey || 'ship_weapon');
        probe.textContent = currentTypeBadgeLabel();
        probe.style.cssText =
            'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;';
        if (table) {
            var sample =
                table.querySelector('tbody td.sc-col-type-cell .sc-type-badge') ||
                table.querySelector('tbody td.sc-col-type');
            if (sample) {
                var cs = window.getComputedStyle(sample);
                probe.style.font = cs.font;
                probe.style.letterSpacing = cs.letterSpacing;
            }
        }
        document.body.appendChild(probe);
        var badgeW = Math.ceil(probe.getBoundingClientRect().width);
        document.body.removeChild(probe);
        var headProbe = document.createElement('button');
        headProbe.type = 'button';
        headProbe.className = 'sc-sort-btn';
        headProbe.textContent = resolveColumnLabel('type');
        headProbe.style.cssText =
            'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;';
        if (table) {
            var th = table.querySelector('thead th.sc-col-type .sc-sort-btn');
            if (th) {
                var csHead = window.getComputedStyle(th);
                headProbe.style.font = csHead.font;
                headProbe.style.letterSpacing = csHead.letterSpacing;
                headProbe.style.padding = csHead.padding;
            }
        }
        document.body.appendChild(headProbe);
        var headW = Math.ceil(headProbe.getBoundingClientRect().width) + 14;
        document.body.removeChild(headProbe);
        var cellPad = 24;
        typeColumnMinWidthCache[cacheKey] = Math.max(badgeW, headW) + cellPad;
        return typeColumnMinWidthCache[cacheKey];
    }

    function typeColumnFitWidth() {
        return Math.max(columnFitMinWidth('type'), getTypeColumnMinWidth());
    }

    function protectTypeColumnWidth(widths) {
        if (!widths || !Object.prototype.hasOwnProperty.call(widths, 'type')) return;
        if (!isTypeColumnVisible()) return;
        var cap = typeColumnFitWidth();
        var w = widths.type || 0;
        widths.type = Math.min(w > 0 ? w : cap, cap);
    }

    var wikiStatColumnMinWidthCache = {};

    function invalidateWikiStatColumnMinWidthCache() {
        wikiStatColumnMinWidthCache = {};
    }

    function measureWikiStatHeaderMinWidth(key) {
        if (!key || key.indexOf('wiki_') !== 0) return 48;
        var lang = isCatalogEnglish() ? 'us' : 'cn';
        var cacheKey = lang + ':' + key;
        if (wikiStatColumnMinWidthCache[cacheKey] > 0) return wikiStatColumnMinWidthCache[cacheKey];
        var wcol = findWikiColumn(key);
        var label = resolveWikiColumnLabel(wcol, key) || key;
        var table = document.getElementById('scTable');
        var probe = document.createElement('button');
        probe.type = 'button';
        probe.className = 'sc-sort-btn';
        probe.textContent = label;
        probe.style.cssText =
            'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;white-space:nowrap;';
        if (table) {
            var th = table.querySelector('thead th.sc-col-' + key + ' .sc-sort-btn');
            if (th) {
                var cs = window.getComputedStyle(th);
                probe.style.font = cs.font;
                probe.style.letterSpacing = cs.letterSpacing;
                probe.style.padding = cs.padding;
            }
        }
        document.body.appendChild(probe);
        var headW = Math.ceil(probe.getBoundingClientRect().width) + 22;
        document.body.removeChild(probe);
        wikiStatColumnMinWidthCache[cacheKey] = Math.max(48, headW);
        return wikiStatColumnMinWidthCache[cacheKey];
    }

    function wikiStatColumnFitCap() {
        return isCatalogEnglish() ? 68 : 96;
    }

    function protectWikiStatColumnWidths(widths, visible) {
        if (!widths || !visible) return;
        var cap = wikiStatColumnFitCap();
        visible.forEach(function (key) {
            if (key.indexOf('wiki_') !== 0) return;
            if (!Object.prototype.hasOwnProperty.call(widths, key)) widths[key] = 0;
            var headerW = Math.min(measureWikiStatHeaderMinWidth(key), cap);
            var w = Math.max(widths[key] || 0, columnFitMinWidth(key));
            widths[key] = Math.min(w, headerW);
        });
    }

    function columnFitMinWidth(key) {
        if (key === 'name') return nameColumnFloorWidth();
        if (key === 'type') return 88;
        if (key === 'size') return 44;
        if (key === 'mfg') return 72;
        if (key === 'price') return 72;
        if (key === 'mass') return 52;
        if (key === 'volume') return 56;
        if (key.indexOf('wiki_') === 0) return isCatalogEnglish() ? 36 : 44;
        return 32;
    }

    function sumVisibleColumnWidths(widths, visible) {
        var sum = 0;
        visible.forEach(function (key) {
            sum += widths[key] || 0;
        });
        return sum;
    }

    function fitDesktopTableColumnsToShell(widths, visible, containerWidth, gap) {
        var gapCount = visible.length > 1 ? visible.length - 1 : 0;
        var available = Math.max(0, containerWidth - gapCount * gap);

        protectLocColumnWidth(widths);
        protectMfgColumnWidth(widths);
        protectTypeColumnWidth(widths);
        protectWikiStatColumnWidths(widths, visible);
        protectNameColumnWidth(widths);

        var sum = sumVisibleColumnWidths(widths, visible);
        if (sum <= available || !available) {
            return;
        }

        var expandWidth = visible.indexOf('expand') >= 0 ? widths.expand || getExpandColumnWidth() : 0;
        var locWidth = visible.indexOf('loc') >= 0 ? Math.max(widths.loc || 0, LOC_LIST_MIN_WIDTH) : 0;
        if (visible.indexOf('expand') >= 0) widths.expand = expandWidth;
        if (visible.indexOf('loc') >= 0) widths.loc = locWidth;

        var shrinkKeys = visible.filter(function (k) {
            return k !== 'expand' && k !== 'loc';
        });
        var budget = Math.max(0, available - expandWidth - locWidth);
        var shrinkSum = 0;
        shrinkKeys.forEach(function (k) {
            shrinkSum += widths[k] || 0;
        });
        if (shrinkSum > 0 && budget > 0) {
            var scale = budget / shrinkSum;
            shrinkKeys.forEach(function (k) {
                var next = Math.floor((widths[k] || 0) * scale);
                if (k === 'name') {
                    next = Math.min(nameColumnMaxWidth(), Math.max(columnFitMinWidth(k), next));
                } else {
                    next = Math.max(columnFitMinWidth(k), next);
                }
                widths[k] = next;
            });
        }

        sum = sumVisibleColumnWidths(widths, visible);
        if (sum > available) {
            var scale = available / sum;
            visible.forEach(function (k) {
                var next = Math.max(columnFitMinWidth(k), Math.floor((widths[k] || 0) * scale));
                if (k === 'name') next = Math.min(nameColumnMaxWidth(), next);
                if (k === 'type') next = Math.min(typeColumnFitWidth(), next);
                widths[k] = next;
            });
        }
    }

    function isProtectedColumnKey(key) {
        return key === 'expand' || key === 'loc';
    }

    function getExpandColumnWidth() {
        if (expandColumnWidthCache > 0) return expandColumnWidthCache;
        var probeWrap = document.createElement('div');
        probeWrap.className = 'sc-row-actions';
        probeWrap.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;';
        document.body.appendChild(probeWrap);
        if (isFpsGroupKey(state.group)) {
            var loadoutProbe = document.createElement('button');
            loadoutProbe.type = 'button';
            loadoutProbe.className = 'sc-loadout-btn';
            loadoutProbe.textContent = '配件';
            probeWrap.appendChild(loadoutProbe);
        }
        var probe = document.createElement('button');
        probe.type = 'button';
        probe.className = 'sc-expand-btn';
        probeWrap.appendChild(probe);
        probe.textContent = ACQUIRE_BTN_LABEL;
        var acquireW = probeWrap.getBoundingClientRect().width;
        probe.textContent = '收起';
        probe.classList.add('is-open');
        var collapseW = probeWrap.getBoundingClientRect().width;
        document.body.removeChild(probeWrap);
        expandColumnWidthCache = Math.ceil(Math.max(acquireW, collapseW)) + 24;
        return expandColumnWidthCache;
    }

    function fillWikiStatCell(td, shown) {
        if (!td) return;
        td.classList.remove('sc-mod-good', 'sc-mod-bad');
        var text = shown;
        var delta = '';
        var tone = '';
        if (shown && typeof shown === 'object') {
            text = shown.text;
            delta = shown.delta || '';
            tone = shown.tone || '';
        }
        if (text == null || text === '') {
            td.textContent = '—';
            return;
        }
        if (!delta) {
            td.textContent = String(text);
            return;
        }
        var deltaCls = tone === 'good' ? ' sc-mod-good' : tone === 'bad' ? ' sc-mod-bad' : '';
        td.innerHTML =
            '<span class="sc-stat-stack"><span class="sc-stat-main">' +
            escapeHtml(String(text)) +
            '</span><span class="sc-stat-delta' +
            deltaCls +
            '">' +
            escapeHtml(String(delta)) +
            '</span></span>';
    }

    function fillPersonalWeaponDamageCell(td, item) {
        if (!td) return;
        var wiki = window.ShipComponentWiki;
        var pw = item && item.wiki_fields && item.wiki_fields.personal_weapon;
        var chips =
            wiki && typeof wiki.listPersonalWeaponShotDamageChips === 'function'
                ? wiki.listPersonalWeaponShotDamageChips(pw)
                : [];
        td.classList.toggle('sc-col-wiki_pw_dmg--stack', chips.length > 1);
        if (chips.length > 1) {
            td.innerHTML =
                '<div class="sc-pw-dmg-stack">' +
                chips
                    .map(function (chip) {
                        var short = String(chip.label || '').replace(/伤害$/, '');
                        return (
                            '<span class="sc-pw-dmg-stack__row">' +
                            '<span class="sc-pw-dmg-stack__n">' +
                            escapeHtml(chip.value) +
                            '</span>' +
                            '<span class="sc-pw-dmg-stack__t">' +
                            escapeHtml(short) +
                            '</span>' +
                            '</span>'
                        );
                    })
                    .join('') +
                '</div>';
            return;
        }
        if (chips.length === 1) {
            td.textContent = chips[0].value || '—';
            return;
        }
        var wcol = findWikiColumn('wiki_pw_dmg');
        td.textContent = wcol ? wcol.get(item) || '—' : '—';
    }

    function resetWeaponLoadoutStatCells(tr, item) {
        if (!tr || !item) return;
        ['wiki_pw_dmg', 'wiki_pw_rpm', 'wiki_pw_range', 'wiki_pw_sound', 'wiki_pw_recoil'].forEach(function (key) {
            var td = tr.querySelector('td.sc-col-' + key);
            if (!td) return;
            if (key === 'wiki_pw_dmg') {
                fillPersonalWeaponDamageCell(td, item);
                td.classList.remove('sc-stat-loadout-mod');
                td.removeAttribute('title');
                return;
            }
            var wcol = getWikiTableColumns().find(function (c) {
                return c.key === key;
            });
            td.textContent = wcol ? wcol.get(item) || '—' : '—';
            td.classList.remove('sc-stat-loadout-mod');
            td.removeAttribute('title');
        });
    }

    function refreshWeaponLoadoutRow(weaponId) {
        if (!els.body || !weaponId) return;
        var tr = els.body.querySelector('tr[data-id="' + weaponId + '"]');
        if (!tr || !window.ShipComponentWeaponLoadout) return;
        var item = null;
        for (var i = 0; i < state.items.length; i++) {
            if (normalizeItemId(state.items[i].id_item) === normalizeItemId(weaponId)) {
                item = state.items[i];
                break;
            }
        }
        if (!item) return;
        var td = tr.querySelector('td.sc-col-name');
        if (!td) return;
        var mount = td.querySelector('.sc-weapon-loadout-tags-mount');
        var loadout = window.ShipComponentWeaponLoadout.getLoadout(item);
        if (!loadout || !Object.keys(loadout).length) {
            if (mount) mount.remove();
            resetWeaponLoadoutStatCells(tr, item);
            return;
        }
        if (!mount) {
            mount = document.createElement('div');
            mount.className = 'sc-weapon-loadout-tags-mount';
            td.appendChild(mount);
        }
        window.ShipComponentWeaponLoadout.hydrateWeaponLoadoutRow(item, tr);
    }

    function getColKeyFromElement(el) {
        if (el.classList && el.classList.contains('sc-col-gap')) return '';
        var parts = (el.className || '').split(/\s+/);
        for (var i = 0; i < parts.length; i++) {
            if (parts[i] === 'sc-col-gap') return '';
            if (parts[i].indexOf('sc-col-') === 0) {
                return parts[i].replace('sc-col-', '');
            }
        }
        return '';
    }

    function measureDesktopColumnWidths(table, visible) {
        var widths = {};
        visible.forEach(function (key) {
            widths[key] = 0;
        });

        var detailRows = Array.prototype.slice.call(table.querySelectorAll('tbody tr.sc-detail-row'));
        var detailPlaceholders = detailRows.map(function (row) {
            var ph = document.createComment('sc-detail-measure');
            row.parentNode.insertBefore(ph, row);
            return { row: row, ph: ph };
        });
        detailRows.forEach(function (row) {
            row.remove();
        });

        var prevTableLayout = table.style.tableLayout;
        var prevWidth = table.style.width;
        var prevMinWidth = table.style.minWidth;
        var prevMaxWidth = table.style.maxWidth;
        var cols = Array.prototype.slice.call(table.querySelectorAll('colgroup col'));
        var prevCols = cols.map(function (col) {
            return {
                width: col.style.width,
                minWidth: col.style.minWidth,
                maxWidth: col.style.maxWidth,
            };
        });

        cols.forEach(function (col) {
            col.style.width = '';
            col.style.minWidth = '';
            col.style.maxWidth = '';
            col.classList.remove('sc-col-zero');
        });
        table.querySelectorAll('.sc-col-zero').forEach(function (el) {
            el.classList.remove('sc-col-zero');
        });
        table.style.tableLayout = 'auto';
        table.style.width = 'max-content';
        table.style.minWidth = 'max-content';
        table.style.maxWidth = 'none';
        void table.offsetWidth;

        function scan(selector) {
            table.querySelectorAll(selector).forEach(function (cell) {
                var key = getColKeyFromElement(cell);
                if (!key || !Object.prototype.hasOwnProperty.call(widths, key)) return;
                var w = cell.getBoundingClientRect().width;
                if (w > widths[key]) widths[key] = Math.ceil(w);
            });
        }

        scan('thead th');
        scan('tbody tr:not(.sc-detail-row) td');
        if (Object.prototype.hasOwnProperty.call(widths, 'expand')) {
            widths.expand = getExpandColumnWidth();
        }
        protectLocColumnWidth(widths);
        protectMfgColumnWidth(widths);
        protectTypeColumnWidth(widths);
        protectWikiStatColumnWidths(widths, visible);
        protectNameColumnWidth(widths);

        table.style.tableLayout = prevTableLayout;
        table.style.width = prevWidth;
        table.style.minWidth = prevMinWidth;
        table.style.maxWidth = prevMaxWidth;
        cols.forEach(function (col, idx) {
            col.style.width = prevCols[idx].width;
            col.style.minWidth = prevCols[idx].minWidth;
            col.style.maxWidth = prevCols[idx].maxWidth;
        });

        detailPlaceholders.forEach(function (item) {
            item.ph.parentNode.insertBefore(item.row, item.ph);
            item.ph.remove();
        });

        return widths;
    }

    function scheduleSyncTableColumns() {
        if (tableColumnSyncRaf) cancelAnimationFrame(tableColumnSyncRaf);
        tableColumnSyncRaf = requestAnimationFrame(function () {
            tableColumnSyncRaf = 0;
            syncTableColumns();
            ensureExpandedDetailPresent();
            fixExpandedDetailRowLayout();
            if (refreshMobileTableScrollState) refreshMobileTableScrollState();
            requestAnimationFrame(function () {
                fixExpandedDetailRowLayout();
            });
        });
    }

    function columnFloorWidth(key) {
        if (key === 'name') return nameColumnFloorWidth();
        if (key === 'loc') return LOC_LIST_MIN_WIDTH;
        if (key === 'expand') return getExpandColumnWidth();
        if (key === 'type' && isTypeColumnVisible()) {
            return typeColumnFitWidth();
        }
        if (key === 'class') return 92;
        if (key === 'mfg') return 120;
        if (key === 'mass') return 72;
        if (key === 'volume') return 84;
        if (key === 'price') return 96;
        if (key === 'size') return 56;
        if (key.indexOf('wiki_') === 0) {
            return Math.min(measureWikiStatHeaderMinWidth(key), wikiStatColumnFitCap());
        }
        return 48;
    }

    function applyMeasuredColumnWidths(table, visible, widths, gap) {
        applyMobileNameCompactToWidths(widths);
        document.querySelectorAll('#scTable col').forEach(function (col) {
            if (col.classList.contains('sc-col-gap')) {
                col.style.width = gap + 'px';
                col.style.minWidth = gap + 'px';
                col.style.maxWidth = gap + 'px';
                return;
            }
            var key = getColKeyFromElement(col);
            if (!key || visible.indexOf(key) < 0) {
                col.style.width = '0';
                col.style.minWidth = '0';
                col.style.maxWidth = '0';
                return;
            }
            var px = widths[key] || 0;
            if (key === 'loc') px = Math.max(px, LOC_LIST_MIN_WIDTH);
            if (!px) {
                col.style.width = '0';
                col.style.minWidth = '0';
                col.style.maxWidth = '0';
                return;
            }
            col.style.width = px + 'px';
            col.style.minWidth = px + 'px';
            col.style.maxWidth = px + 'px';
        });
        if (!table) return;
        if (isMobileTableLayout()) {
            var gapCount = visible.length > 1 ? visible.length - 1 : 0;
            var sumWidths = 0;
            visible.forEach(function (key) {
                sumWidths += widths[key] || 0;
            });
            var totalPx = sumWidths + gapCount * gap;
            table.style.width = totalPx + 'px';
            table.style.minWidth = totalPx + 'px';
            table.style.maxWidth = totalPx + 'px';
            return;
        }
        table.style.width = '100%';
        table.style.minWidth = '';
        table.style.maxWidth = '';
    }

    function syncTableColumns() {
        var visible = getVisibleColumnOrder();
        var table = document.getElementById('scTable');
        if (!table || !visible.length) return;

        var mobile = isMobileTableLayout();
        var widths = measureDesktopColumnWidths(table, visible);
        var sumWidths = 0;
        visible.forEach(function (key) {
            sumWidths += widths[key] || 0;
        });

        var shell = els.tableShell;
        var containerWidth = shell ? shell.clientWidth : table.clientWidth;
        if (!containerWidth) containerWidth = sumWidths;
        if (!mobile) desktopTableShellWidth = containerWidth;

        var gapCount = visible.length > 1 ? visible.length - 1 : 0;
        var gap = 0;
        if (gapCount > 0) {
            if (mobile) {
                var naturalWidth = sumWidths + gapCount * MOBILE_COL_GAP_MIN;
                if (naturalWidth <= containerWidth) {
                    gap = Math.max(MOBILE_COL_GAP_MIN, (containerWidth - sumWidths) / gapCount);
                } else {
                    gap = MOBILE_COL_GAP_MIN;
                }
                gap = Math.round(gap * 100) / 100;
            } else {
                var gapFloor = DESKTOP_COL_GAP_MIN;
                fitDesktopTableColumnsToShell(widths, visible, containerWidth, gapFloor);
                var finalSum = sumVisibleColumnWidths(widths, visible);
                gap = (containerWidth - finalSum) / gapCount;
                if (gap < gapFloor) gap = gapFloor;
                gap = Math.round(gap * 100) / 100;
            }
        }

        applyMeasuredColumnWidths(table, visible, widths, gap);
    }

    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    var MFG_LINE_MAX_CHARS = 7;
    var mfgColumnMinWidthCache = 0;

    function getMfgColumnMinWidth() {
        if (mfgColumnMinWidthCache > 0) return mfgColumnMinWidthCache;
        var table = document.getElementById('scTable');
        var probe = document.createElement('span');
        probe.className = 'sc-mfg-width-probe';
        probe.textContent = '字'.repeat(MFG_LINE_MAX_CHARS);
        probe.style.cssText =
            'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;';
        if (table) {
            var sample = table.querySelector('tbody td.sc-col-mfg') || table.querySelector('thead th.sc-col-mfg');
            if (sample) {
                var cs = window.getComputedStyle(sample);
                probe.style.font = cs.font;
                probe.style.letterSpacing = cs.letterSpacing;
            }
        }
        document.body.appendChild(probe);
        mfgColumnMinWidthCache = Math.ceil(probe.getBoundingClientRect().width) + 12;
        document.body.removeChild(probe);
        return mfgColumnMinWidthCache;
    }

    function protectMfgColumnWidth(widths) {
        if (!widths || !Object.prototype.hasOwnProperty.call(widths, 'mfg')) return;
        widths.mfg = Math.max(widths.mfg || 0, getMfgColumnMinWidth());
    }

    function isPlaceholderManufacturerText(text) {
        var s = String(text || '').trim();
        if (!s) return true;
        if (/^<=\s*PLACEHOLDER\s*=>$/i.test(s)) return true;
        if (/placeholder/i.test(s)) return true;
        return false;
    }

    function stripBilingualManufacturerLabel(text) {
        var s = String(text || '').trim();
        if (!s) return s;
        var m = s.match(/^(.+?)\s*[（(][^)）]*[A-Za-z][^)）]*[)）]\s*$/);
        return m ? m[1].trim() : s;
    }

    function itemManufacturerLabel(item) {
        if (isCatalogEnglish()) {
            var enMfg = String((item && item.manufacturer) || '').trim();
            if (isPlaceholderManufacturerText(enMfg)) return '—';
            return enMfg || '—';
        }
        if (typeof window.ussFormatManufacturerLabel === 'function') {
            return window.ussFormatManufacturerLabel(item);
        }
        var m = (item && (item.manufacturer_zh || item.manufacturer)) || '';
        if (isPlaceholderManufacturerText(m)) return '—';
        m = stripBilingualManufacturerLabel(m);
        if (item && item.manufacturer === 'Virgil') return '维吉尔';
        return m || '—';
    }

    function splitMfgDisplayLines(text) {
        var s = String(text || '').trim();
        if (isPlaceholderManufacturerText(s)) return ['—'];
        if (!s || s === '—') return [s || '—'];
        var chars = Array.from(s);
        if (chars.length <= MFG_LINE_MAX_CHARS) return [s];
        var lines = [];
        for (var i = 0; i < chars.length; i += MFG_LINE_MAX_CHARS) {
            lines.push(chars.slice(i, i + MFG_LINE_MAX_CHARS).join(''));
        }
        return lines;
    }

    function renderMfgCellHtml(text) {
        var lines = splitMfgDisplayLines(text);
        if (lines.length <= 1) return escapeHtml(lines[0]);
        return (
            '<span class="sc-mfg-multiline">' +
            lines
                .map(function (line) {
                    return '<span class="sc-mfg-line">' + escapeHtml(line) + '</span>';
                })
                .join('') +
            '</span>'
        );
    }

    function isInternalItemKey(s) {
        var v = String(s || '').trim();
        if (!v || /\s/.test(v) || /[\u4e00-\u9fff]/.test(v)) return false;
        return /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(v);
    }

    function isPlaceholderItemName(s) {
        var v = String(s || '').trim();
        if (!v) return false;
        if (/^@[A-Za-z_][A-Za-z0-9_.]*$/i.test(v)) return true;
        if (/\[(?:PH|WIP|TMP|TBD|TODO)\]/i.test(v)) return true;
        if (/WCPR-Made|XIAN Nox Cooler Name/i.test(v)) return true;
        return false;
    }

    function isGenericHardpointCatalogName(nameEn, slug) {
        var en = String(nameEn || '').trim();
        var sl = String(slug || '').trim().toLowerCase();
        if (
            /^(main[\s-]+)?(power\s*plant|powerplant|cooler|shield(\s+generator)?|quantum(\s+drive)?|jump(\s+drive)?|radar|computer)$/i.test(
                en
            )
        ) {
            return true;
        }
        if (/^(remote\s+)?turret$/i.test(en)) return true;
        if (/^missile\s+rack$/i.test(en)) return true;
        if (/^gimbal(\s+mount)?$/i.test(en)) return true;
        if (/^(weapon|item)(\s+mount)?$/i.test(en)) return true;
        if (/^(default|placeholder|unnamed|unknown)(\s|$)/i.test(en)) return true;
        if (/^(main|remote)-(powerplant|power-plant|cooler|shield|quantum|turret|radar)(-\d+)?$/i.test(sl)) {
            return true;
        }
        if (/^(missile-rack|turret|radar)(-\d+)?$/i.test(sl) && /^(missile rack|turret|radar)$/i.test(en)) {
            return true;
        }
        return false;
    }

    var DISPLAY_NAME_OVERRIDES_BY_SLUG = {
        'pink-quikflare': '粉色 快燃荧光棒',
        'red-quikflarepro': '红色 快燃荧光棒 Pro',
        'cyan-quikflarepro': '青色 快燃荧光棒 Pro',
        'green-quikflarepro': '绿色 快燃荧光棒 Pro',
        'orange-quikflarepro': '橙色 快燃荧光棒 Pro',
        'yellow-quikflarepro': '黄色 快燃荧光棒 Pro',
        'tromag-burst-generator': '盾博尔 旋风 EMP设备',
        'tromag-burst-generator-2': '疾磁 脉冲发生器',
        'tromag-burst-generator-4': '盾博尔 旋风 EMP设备',
        'magstrand-emp-generator': '磁链 EMP发生器',
    };

    var ITEM_EN_NAME_ZH = {
        'TrueDef-Pro Arms': '真防专业 臂甲',
        'Aril Arms Red Alert': '阿瑞尔 臂甲 红色警报',
        'FBL-8a Arms (Modified)': 'FBL-8a 臂甲（改装）',
        'Aril Backpack Red Alert': '阿瑞尔 背包 红色警报',
        'Morozov-CH-I Backpack Gideon': '莫罗佐夫-CH-I 背包 吉迪恩',
        'Warden Backpack Hemlock Camo': '典狱 背包 铁杉迷彩',
        'Warden Backpack HighSec': '典狱 背包 高安保',
        'Warden Backpack Keystone': '典狱 背包 基石',
        'Warden Backpack Monde': '典狱 背包 蒙德',
        'Argus Helmet': '阿尔戈斯 头盔',
        'Venture Helmet White': '冒险 头盔 白色',
        'Venture Helmet Olive': '冒险 头盔 橄榄',
        'ORC-mkX Helmet Woodland': 'ORC-mkX 头盔 林地',
        'The Butcher Helmet': '屠夫 头盔',
        'ADP-mk4 Helmet Woodland': 'ADP-mk4 头盔 林地',
        'Aril Helmet Red Alert': '阿瑞尔 头盔 红色警报',
        'Exo-8 Helmet (Used)': 'Exo-8 头盔（旧）',
        'FBL-8a Helmet (Modified)': 'FBL-8a 头盔（改装）',
        'TrueDef-Pro Legs': '真防专业 腿甲',
        'Aril Legs Red Alert': '阿瑞尔 腿甲 红色警报',
        'Carnifex Armor Legs': '卡尔尼法克斯 腿甲',
        'FBL-8a Legs (Modified)': 'FBL-8a 腿甲（改装）',
        'MacFlex Core': '麦克弗莱克斯 胸甲',
        'Venture Core Olive': '冒险 胸甲 橄榄',
        'TrueDef-Pro Core Base': '真防专业 胸甲',
        'Aril Core Red Alert': '阿瑞尔 胸甲 红色警报',
        'Carnifex Armor Core': '卡尔尼法克斯 胸甲',
        'FBL-8a Core (Modified)': 'FBL-8a 胸甲（改装）',
        'ForceFlex Undersuit Black/Red': '力柔 内衬 黑/红',
        'Venture Undersuit Olive/Black': '冒险 内衬 橄榄/黑',
        'Pyro RYT Multi-Tool': '派罗 RYT 多用工具',
        'APX Fire Extinguisher': 'APX 灭火器',
        'P4-AR Rifle': 'P4-AR 步枪',
        'Gallant Rifle': '英勇 步枪',
        'Karna Rifle': '卡纳 步枪',
        'Karna "Valor" Rifle': '卡纳 步枪「勇毅」',
        'BR-2 Shotgun': 'BR-2 霰弹枪',
        'BR-2 Shotgun Magazine (12 cap)': 'BR-2 霰弹枪弹匣（12 发）',
        'Custodian SMG': '监护 冲锋枪',
        'C54 SMG': 'C54 冲锋枪',
        'Quartz "Black Op" Energy SMG': '石英 能量冲锋枪「黑行动」',
        'Quartz "Deadfall" Energy SMG': '石英 能量冲锋枪「枯落」',
        'Quartz "Lumen" Energy SMG': '石英 能量冲锋枪「流明」',
        'Scalpel "Permafrost" Sniper Rifle': '手术刀 狙击步枪「永冻」',
        'Cambio-Lite SRT Canister': '转化宝-Lite 打捞罐',
        'Cambio SRT Canister': '转化宝 打捞罐',
        'ReadyGrip Tractor Module': '迅握 牵引模块',
        'Abrade Scraper Module': '研磨 刮削模块',
        'Cinch Scraper Module': '紧固刮削 模块',
        'Trawler Scraper Module': '拖网 刮削模块',
        'Hart Scraper Module': '拯救 刮削模块（小号）',
        'Comer Scraper Module': '拯救 刮削模块（中号）',
        'PC2 Dual S4 Mount': 'PC2 双联 S4 挂点',
        'Drake Caterpillar Weapon Mount': '德雷克 毛虫号 武器挂点',
        'Vanduul Cleaver': '梵杜尔 劈砍导弹',
        'Sion "Tweaker" Compensator1': '锡安「微调」补偿器',
        "6SA 'Arbiter'": '6SA「仲裁者」',
        "7SA 'Concord'": '7SA「和谐」',
        Marlin: '枪鱼',
        Lindstrom: '林斯特龙',
        Ezra: '以斯拉',
        Bendix: '奔德士',
        Harkin: '哈金',
        Norfield: '诺菲尔德',
        Torrez: '托雷斯',
        'RN-7s': 'RN-7s 燃料喷嘴',
        'TroMag Burst Generator': '盾博尔 旋风 EMP设备',
        'Magstrand EMP Generator': '磁链 EMP发生器',
        'REP-8 EMP Generator': 'REP-8 EMP生成器',
        'REP-VS EMP Generator': 'REP-VS EMP发生器',
    };

    function fallbackLocalizeItemEn(en) {
        var raw = String(en || '').trim();
        if (!raw || /[\u4e00-\u9fff]/.test(raw)) return raw;
        if (ITEM_EN_NAME_ZH[raw]) return ITEM_EN_NAME_ZH[raw];
        var s = raw
            .replace(/\bHelmet\b/gi, '头盔')
            .replace(/\bBackpack\b/gi, '背包')
            .replace(/\bUndersuit\b/gi, '内衬')
            .replace(/\bArms\b/gi, '臂甲')
            .replace(/\bLegs\b/gi, '腿甲')
            .replace(/\bCore\b/gi, '胸甲')
            .replace(/\bRifle\b/gi, '步枪')
            .replace(/\bShotgun\b/gi, '霰弹枪')
            .replace(/\bMagazine\b/gi, '弹匣')
            .replace(/\bMulti-Tool\b/gi, '多用工具')
            .replace(/\bFire Extinguisher\b/gi, '灭火器')
            .replace(/\bWeapon Mount\b/gi, '武器挂点')
            .replace(/\bGimbal Mount\b/gi, '可动挂点')
            .replace(/\bTractor Module\b/gi, '牵引模块')
            .replace(/\bScraper Module\b/gi, '刮削模块')
            .replace(/\bFuel Nozzle\b/gi, '燃料喷嘴')
            .replace(/\s*\(Modified\)/gi, '（改装）')
            .replace(/\s*\(Used\)/gi, '（旧）')
            .replace(/\bRed Alert\b/gi, '红色警报')
            .replace(/\bWoodland\b/gi, '林地')
            .replace(/\bTelescopic\b/gi, '光学瞄准')
            .replace(/\bHolographic\b/gi, '全息瞄准');
        return /[\u4e00-\u9fff]/.test(s) ? s : raw;
    }

    function resolveItemDisplayNames(item) {
        var zh = String((item && item.name_zh) || '').trim();
        var en = String((item && item.name_en) || '').trim();
        if (isCatalogEnglish()) {
            if (isPlaceholderItemName(en)) {
                return { primary: '—', subtitle: '' };
            }
            return { primary: en || '—', subtitle: '' };
        }
        var slugOverride = DISPLAY_NAME_OVERRIDES_BY_SLUG[String((item && item.slug) || '').toLowerCase()];
        if (slugOverride) zh = slugOverride;
        var wiki = window.ShipComponentWiki;
        if (item && item.type === 'flight' && wiki && typeof wiki.lookupFlightBladeZh === 'function') {
            var locZh = wiki.lookupFlightBladeZh(item);
            if (locZh) zh = locZh;
        }
        if (isPlaceholderItemName(zh)) {
            zh = '';
        }
        var primary = zh || en || '—';
        if (!/[\u4e00-\u9fff]/.test(primary) && en) {
            var fb = fallbackLocalizeItemEn(en);
            if (fb && /[\u4e00-\u9fff]/.test(fb)) primary = fb;
        }

        if (!item || !item.loc_matched || isPlaceholderItemName(item.name_zh)) {
            if (isInternalItemKey(primary)) primary = '—';
            if (isInternalItemKey(en)) en = '';
        }

        var subtitle = '';
        if (en && en !== primary && !isInternalItemKey(en) && !isPlaceholderItemName(en)) {
            subtitle = en;
        }
        return { primary: primary, subtitle: subtitle };
    }

    function isBrowsableItem(item) {
        if (!item || item.id_item == null) return false;
        if (isGenericHardpointCatalogName(item && item.name_en, item && item.slug)) return false;
        if (isCatalogEnglish()) {
            var en = String(item.name_en || '').trim();
            if (isPlaceholderItemName(en)) return false;
            return true;
        }
        return resolveItemDisplayNames(item).primary !== '—';
    }

    function isArmorVariantGroupingEnabled() {
        return state.group === 'fps_armor' || state.group === 'fps_weapon';
    }

    var ARMOR_SLUG_BASE_ANCHORS = [
        'helmet',
        'armor',
        'vest',
        'torso',
        'legs',
        'arms',
        'undersuit',
        'backpack',
        'gloves',
        'boots',
        'pants',
        'jacket',
        'suit',
        'core',
        'snare',
        'mkv',
    ];

    var WEAPON_SLUG_BASE_ANCHORS = [
        'hmg',
        'lmg',
        'smg',
        'mg',
        'pistol',
        'rifle',
        'shotgun',
        'sniper',
        'launcher',
        'railgun',
        'crossbow',
        'scattergun',
        'minigun',
        'gatling',
        'cannon',
        'repeater',
        'carbine',
        'pdw',
        'dmr',
        'knife',
        'sword',
        'grenade',
        'bow',
        'tool',
        'multitool',
        'tractor',
        'hammer',
        'axe',
        'spear',
        'blade',
        'baton',
    ];

    var WEAPON_TYPE_EN_FOR_NAME =
        'HMG|LMG|SMG|MG|Pistol|Rifle|Shotgun|Sniper|Launcher|Railgun|Crossbow|Scattergun|Minigun|Gatling|Cannon|Repeater|Carbine|PDW|Knife|Sword|Grenade';
    var WEAPON_TYPE_ZH_FOR_NAME =
        '重机枪|轻机枪|机枪|冲锋枪|突击步枪|狙击步枪|霰弹枪|手枪|发射器|电磁炮|十字弩|投掷物|近战武器|工具';

    function getVariantSlugBaseAnchors() {
        return state.group === 'fps_weapon' ? WEAPON_SLUG_BASE_ANCHORS : ARMOR_SLUG_BASE_ANCHORS;
    }

    function getArmorSlugBaseKey(slug) {
        var anchors = getVariantSlugBaseAnchors();
        var parts = String(slug || '')
            .trim()
            .toLowerCase()
            .split('-')
            .filter(Boolean);
        if (parts.length < 2) return '';
        var anchorIdx = -1;
        for (var i = 0; i < anchors.length; i++) {
            var idx = parts.lastIndexOf(anchors[i]);
            if (idx > anchorIdx) anchorIdx = idx;
        }
        if (anchorIdx >= 0) return parts.slice(0, anchorIdx + 1).join('-');
        if (parts.length >= 3) return parts.slice(0, -1).join('-');
        return '';
    }

    function buildArmorSlugCatalog(items) {
        var catalog = Object.create(null);
        (items || []).forEach(function (item) {
            var slug = String(item.slug || '').trim().toLowerCase();
            if (slug) catalog[slug] = true;
        });
        return catalog;
    }

    function isArmorSlugCatalogMatch(slugCatalog, slugKey) {
        return !!(slugCatalog && slugKey && slugCatalog[slugKey]);
    }

    function getArmorSlugFamilyKey(slug, slugCatalog) {
        var slugText = String(slug || '').trim().toLowerCase();
        if (!slugText || /^placeholder(?:-\d+)?$/.test(slugText)) return '';
        var anchors = getVariantSlugBaseAnchors();
        var parts = slugText.split('-').filter(Boolean);
        if (parts.length < 2) return '';
        var anchorIdx = -1;
        for (var i = 0; i < anchors.length; i++) {
            var idx = parts.lastIndexOf(anchors[i]);
            if (idx > anchorIdx) anchorIdx = idx;
        }
        if (anchorIdx < 0) {
            if (parts.length >= 3) return parts.slice(0, -1).join('-');
            return '';
        }
        var anchor = parts[anchorIdx];
        var before = parts.slice(0, anchorIdx);
        var fullBase = parts.slice(0, anchorIdx + 1).join('-');
        if (anchorIdx < parts.length - 1) return fullBase;
        if (before.length <= 1) return fullBase;
        if (before.length === 2) {
            if (/^[0-9]+$/.test(before[1])) return before[0] + '-' + before[1] + '-' + anchor;
            if (/^(ii|iii|iv|v|vi|vii|viii|ix|x|mk[0-9]+|mkv)$/i.test(before[1])) return before[0] + '-' + before[1] + '-' + anchor;
            var shortBrandKey = before[0] + '-' + anchor;
            if (isArmorSlugCatalogMatch(slugCatalog, shortBrandKey)) return shortBrandKey;
            return fullBase;
        }
        if (parts.length >= 4 && /^[0-9]+$/.test(parts[1])) {
            var modelKey = parts[0] + '-' + parts[1] + '-' + anchor;
            if (isArmorSlugCatalogMatch(slugCatalog, modelKey) || slugCatalog) return modelKey;
        }
        var compoundBrandKey = before[0] + '-' + before[1] + '-' + anchor;
        if (isArmorSlugCatalogMatch(slugCatalog, compoundBrandKey)) return compoundBrandKey;
        var rootBrandKey = before[0] + '-' + anchor;
        if (isArmorSlugCatalogMatch(slugCatalog, rootBrandKey)) return rootBrandKey;
        return fullBase;
    }

    function canonicalizeArmorSlugFamilyKey(familyKey, slugCatalog) {
        if (!familyKey || !slugCatalog || state.group !== 'fps_armor') return familyKey;
        var candidates = [familyKey];
        var push = function (k) {
            if (k && candidates.indexOf(k) < 0) candidates.push(k);
        };
        push(familyKey.replace(/-exploration-helmet$/, '-exploration-suit-helmet'));
        push(familyKey.replace(/-exploration-backpack$/, '-exploration-suit-backpack'));
        push(familyKey.replace(/-exploration-torso$/, '-exploration-suit-torso'));
        push(familyKey.replace(/-exploration-legs$/, '-exploration-suit-legs'));
        push(familyKey.replace(/-exploration-arms$/, '-exploration-suit-arms'));
        push(familyKey.replace(/-exploration-undersuit$/, '-exploration-suit-undersuit'));
        if (/-armor-/.test(familyKey)) push(familyKey.replace(/-armor-/g, '-'));
        var i;
        for (i = 0; i < candidates.length; i++) {
            if (slugCatalog[candidates[i]]) return candidates[i];
        }
        return familyKey;
    }

    var ARMOR_INFER_SKIP_BRANDS = { the: true, a: true };

    function slugBelongsToBrandAnchor(slug, brand, anchor) {
        var s = String(slug || '').trim().toLowerCase();
        if (!s || !brand || !anchor) return false;
        var prefix = brand + '-';
        if (s.indexOf(prefix) !== 0) return false;
        if (s === brand + '-' + anchor) return true;
        if (s.indexOf('-' + anchor + '-') >= 0) return true;
        return s.slice(-(anchor.length + 1)) === '-' + anchor;
    }

    function buildArmorBrandAnchorCounts(items) {
        var anchors = getVariantSlugBaseAnchors();
        var counts = Object.create(null);
        (items || []).forEach(function (item) {
            var slug = String(item.slug || '').trim().toLowerCase();
            if (!slug) return;
            var parts = slug.split('-').filter(Boolean);
            if (parts.length < 2) return;
            var anchorIdx = -1;
            for (var i = 0; i < anchors.length; i++) {
                var idx = parts.lastIndexOf(anchors[i]);
                if (idx > anchorIdx) anchorIdx = idx;
            }
            if (anchorIdx < 0) return;
            var brand = parts[0];
            var anchor = parts[anchorIdx];
            if (!brand || !anchor || ARMOR_INFER_SKIP_BRANDS[brand]) return;
            var key = brand + '-' + anchor;
            if (slugBelongsToBrandAnchor(slug, brand, anchor)) {
                counts[key] = (counts[key] || 0) + 1;
            }
        });
        return counts;
    }

    function isArmorProductLineFamilyKey(familyKey) {
        var parts = String(familyKey || '').split('-').filter(Boolean);
        if (parts.length < 3) return false;
        var mid = parts[1];
        return /^(ii|iii|iv|v|vi|vii|viii|ix|x|mk[0-9]+|mkv|[0-9]+)$/i.test(mid);
    }

    function maybeInferBrandAnchorFamilyKey(slug, familyKey, slugCatalog, brandAnchorCounts) {
        if (!familyKey || !brandAnchorCounts) return familyKey;
        var anchors = getVariantSlugBaseAnchors();
        var parts = String(slug || '')
            .trim()
            .toLowerCase()
            .split('-')
            .filter(Boolean);
        if (parts.length < 2) return familyKey;
        var anchorIdx = -1;
        for (var i = 0; i < anchors.length; i++) {
            var idx = parts.lastIndexOf(anchors[i]);
            if (idx > anchorIdx) anchorIdx = idx;
        }
        if (anchorIdx < 0) return familyKey;
        var brand = parts[0];
        var anchor = parts[anchorIdx];
        if (!brand || !anchor || ARMOR_INFER_SKIP_BRANDS[brand]) return familyKey;
        if (isArmorProductLineFamilyKey(familyKey)) return familyKey;
        var inferred = brand + '-' + anchor;
        if ((brandAnchorCounts[inferred] || 0) < 2) return familyKey;
        if (familyKey === inferred) return familyKey;
        if (slugCatalog && slugCatalog[inferred] && familyKey !== inferred) return inferred;
        if (!slugBelongsToBrandAnchor(slug, brand, anchor)) return familyKey;
        return inferred;
    }

    function longestExistingSlugPrefix(slug, slugCatalog) {
        var parts = String(slug || '')
            .trim()
            .toLowerCase()
            .split('-')
            .filter(Boolean);
        if (parts.length < 3 || !slugCatalog) return '';
        for (var i = parts.length - 1; i >= 2; i--) {
            var key = parts.slice(0, i).join('-');
            if (slugCatalog[key]) return key;
        }
        return '';
    }

    function resolveArmorSlugFamilyKey(slug, slugCatalog, brandAnchorCounts) {
        var prefixKey = longestExistingSlugPrefix(slug, slugCatalog);
        var familyKey = canonicalizeArmorSlugFamilyKey(getArmorSlugFamilyKey(slug, slugCatalog), slugCatalog);
        if (prefixKey) familyKey = prefixKey;
        return maybeInferBrandAnchorFamilyKey(slug, familyKey, slugCatalog, brandAnchorCounts);
    }

    function clearArmorVariantExpanded() {
        state.armorVariantExpanded = {};
        state.armorVariantGrouping = null;
    }

    function getVariantNameParts(name) {
        var s = String(name || '').trim();
        if (!s) return { base: '', suffix: '', explicit: false, speculative: '' };
        var paren = s.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
        if (paren) return { base: paren[1].trim(), suffix: paren[2].trim(), explicit: true, speculative: '' };
        var edition = s.match(/^(.+?)\s+(.+)\s+Edition$/i);
        if (edition) return { base: edition[1].trim(), suffix: edition[2].trim() + ' Edition', explicit: true, speculative: '' };
        var camo = s.match(/^(.+?)\s+(.+)\s+Camo$/i);
        if (camo) return { base: camo[1].trim(), suffix: camo[2].trim() + ' Camo', explicit: true, speculative: '' };
        var zhQuoted = s.match(/^(.+?)\s+[“"](.+?)[”"]\s*$/);
        if (zhQuoted) return { base: zhQuoted[1].trim(), suffix: zhQuoted[2].trim(), explicit: true, speculative: '' };
        var zhQuotedBeforeType = s.match(
            new RegExp('^(.+?)\\s*[“"](.+?)[”"]\\s*(' + WEAPON_TYPE_ZH_FOR_NAME + '|步枪)\\s*$')
        );
        if (zhQuotedBeforeType) {
            return {
                base: zhQuotedBeforeType[1].trim() + ' ' + zhQuotedBeforeType[3].trim(),
                suffix: zhQuotedBeforeType[2].trim(),
                explicit: true,
                speculative: '',
            };
        }
        var enQuoted = s.match(/^(.+?)\s+"(.+?)"\s+(\S+)$/i);
        if (enQuoted) return { base: enQuoted[1].trim() + ' ' + enQuoted[3].trim(), suffix: enQuoted[2].trim(), explicit: true, speculative: '' };
        var zhTypeTail = s.match(new RegExp('^(.+?)\\s+(.+)\\s+(' + WEAPON_TYPE_ZH_FOR_NAME + ')\\s*$'));
        var enTypeTail = s.match(new RegExp('^(.+?)\\s+(.+)\\s+(' + WEAPON_TYPE_EN_FOR_NAME + ')\\s*$', 'i'));
        var speculative = '';
        if (zhTypeTail) speculative = zhTypeTail[1].trim() + ' ' + zhTypeTail[3].trim();
        else if (enTypeTail) speculative = enTypeTail[1].trim() + ' ' + enTypeTail[3].trim();
        var zhArmor = s.match(/^(.+?\s+(?:头盔|胸甲|腿甲|臂甲|护甲|背包))\s+(.+)$/);
        if (zhArmor) return { base: zhArmor[1].trim(), suffix: zhArmor[2].trim(), explicit: true, speculative: speculative };
        var zhFlightSuit = s.match(/^(.+?\s+飞行服)\s+(.+)$/);
        if (zhFlightSuit) return { base: zhFlightSuit[1].trim(), suffix: zhFlightSuit[2].trim(), explicit: true, speculative: speculative };
        var zhWeapon = s.match(
            new RegExp('^(.+?\\s+(?:' + WEAPON_TYPE_ZH_FOR_NAME + '))\\s+(.+)$')
        );
        if (zhWeapon) return { base: zhWeapon[1].trim(), suffix: zhWeapon[2].trim(), explicit: true, speculative: speculative };
        var zhArmorVariant = s.match(/^(.+?\s+(?:头盔|胸甲|腿甲|臂甲|护甲|背包))(?:\s+(.+))?$/);
        if (zhArmorVariant && zhArmorVariant[2]) return { base: zhArmorVariant[1].trim(), suffix: zhArmorVariant[2].trim(), explicit: true, speculative: speculative };
        var zhShotgun = s.match(/^(.+?霰弹枪)\s+(.+)$/);
        if (zhShotgun) return { base: zhShotgun[1].trim(), suffix: zhShotgun[2].trim(), explicit: true, speculative: speculative };
        var enArmor = s.match(/^(.+\s+(?:Helmet|Backpack|Torso|Legs|Arms|Core|Vest|Undersuit))(?:\s+(.+))?$/i);
        if (enArmor && enArmor[2]) return { base: enArmor[1].trim(), suffix: enArmor[2].trim(), explicit: true, speculative: speculative };
        var enFlightSuit = s.match(/^(.+\s+Flight\s+Suit)\s+(.+)$/i);
        if (enFlightSuit) return { base: enFlightSuit[1].trim(), suffix: enFlightSuit[2].trim(), explicit: true, speculative: speculative };
        var enWeapon = s.match(
            new RegExp(
                '^(.+\\s+(?:' + WEAPON_TYPE_EN_FOR_NAME + '))\\s+(.+)$',
                'i'
            )
        );
        if (enWeapon) return { base: enWeapon[1].trim(), suffix: enWeapon[2].trim(), explicit: true, speculative: speculative };
        var parts = s.split(/\s+/);
        if (parts.length < 3) return { base: s, suffix: '', explicit: false, speculative: speculative };
        return {
            base: parts.slice(0, -1).join(' '),
            suffix: parts[parts.length - 1],
            explicit: false,
            speculative: speculative,
        };
    }

    function isBareWeaponLineName(name, lang) {
        var s = String(name || '').trim();
        if (!s || s.indexOf(' ') < 0) return false;
        var alts = lang === 'zh' ? WEAPON_TYPE_ZH_FOR_NAME : WEAPON_TYPE_EN_FOR_NAME;
        var flags = lang === 'zh' ? '' : 'i';
        return new RegExp('(?:' + alts + ')\\s*$', flags).test(s);
    }

    function armorLineBase(name) {
        var s = String(name || '').trim();
        if (!s) return '';
        var re = /(?:头盔|胸甲|腿甲|臂甲|护甲|背包|基底服|飞行服)/g;
        var last = null;
        var match;
        while ((match = re.exec(s))) last = match;
        if (!last) return '';
        return s.slice(0, last.index + last[0].length).trim();
    }

    function variantTypeWords() {
        return (WEAPON_TYPE_ZH_FOR_NAME + '|步枪|匕首|工具|测距仪|医疗设备|牵引光束|发射器')
            .split('|')
            .filter(Boolean)
            .sort(function (a, b) {
                return b.length - a.length;
            });
    }

    function normalizeVariantLabel(name) {
        var s = String(name || '')
            .trim()
            .replace(/[“”"「」]/g, ' ')
            .replace(/[()（）]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        variantTypeWords().forEach(function (word) {
            s = s.replace(new RegExp('([^\\s])(' + word + ')', 'g'), '$1 $2');
        });
        return s.replace(/\s+/g, ' ').trim();
    }

    function stripVariantQuotes(name) {
        return String(name || '')
            .replace(/\s*[“"「『][^”"」』]+[”"」』]\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function variantEnGroup(nameEn, skins) {
        var exact = String(nameEn || '').trim();
        if (!exact || !skins) return '';
        var stripped = stripVariantQuotes(exact);
        if (stripped && skins[stripped] && stripped !== exact) return stripped;
        if (skins[exact]) return exact;
        return '';
    }

    function variantLabelGroup(name, labels) {
        var normalized = normalizeVariantLabel(name);
        if (!normalized || !labels) return '';
        var best = '';
        Object.keys(labels).forEach(function (label) {
            if (!label || label.length >= normalized.length || label.length <= best.length) return;
            if (normalized.indexOf(label + ' ') === 0) best = label;
        });
        if (best) return best;
        var quotedType = normalized.match(
            new RegExp('^(.+?)\\s+\\S+\\s+(' + WEAPON_TYPE_ZH_FOR_NAME + '|步枪)$')
        );
        if (quotedType) {
            var line = quotedType[1].trim() + ' ' + quotedType[2].trim();
            if (labels[line]) return line;
        }
        var prefix = normalized + ' ';
        var extended = Object.keys(labels).some(function (label) {
            return label.indexOf(prefix) === 0;
        });
        return extended ? normalized : '';
    }

    function collectVariantNameBases(items) {
        var bases = { zh: Object.create(null), en: Object.create(null), labels: Object.create(null), enSkins: Object.create(null) };
        var fullZh = Object.create(null);
        var fullEn = Object.create(null);
        (items || []).forEach(function (item) {
            var zhName = String((item && item.name_zh) || '').trim();
            var enName = String((item && item.name_en) || '').trim();
            if (zhName) fullZh[zhName] = true;
            if (enName) fullEn[enName] = true;
            var label = normalizeVariantLabel(zhName);
            if (label) bases.labels[label] = true;
        });
        (items || []).forEach(function (item) {
            var zh = getVariantNameParts(item && item.name_zh);
            var en = getVariantNameParts(item && item.name_en);
            var line = armorLineBase(item && item.name_zh);
            if (line) bases.zh[line] = true;
            if (zh.explicit && zh.suffix && zh.base) bases.zh[zh.base] = true;
            if (en.explicit && en.suffix && en.base) bases.en[en.base] = true;
            if (zh.speculative && fullZh[zh.speculative]) bases.zh[zh.speculative] = true;
            if (en.speculative && fullEn[en.speculative]) bases.en[en.speculative] = true;
            var enName = String((item && item.name_en) || '').trim();
            var strippedEn = stripVariantQuotes(enName);
            if (strippedEn && enName && strippedEn !== enName && fullEn[strippedEn]) bases.enSkins[strippedEn] = true;
        });
        return bases;
    }

    function armorVariantGroupKey(item, slugCatalog, brandAnchorCounts, nameBases) {
        if (!item) return '';
        var line = armorLineBase(item && item.name_zh);
        if (line) return String(item.type || '') + '\0zh\0' + line;
        var labelGroup = variantLabelGroup(item && item.name_zh, nameBases && nameBases.labels);
        if (labelGroup) return String(item.type || '') + '\0label\0' + labelGroup;
        var enGroup = variantEnGroup(item && item.name_en, nameBases && nameBases.enSkins);
        if (enGroup) return String(item.type || '') + '\0enlabel\0' + enGroup;
        var zhParts = getVariantNameParts(item && item.name_zh);
        var enParts = getVariantNameParts(item && item.name_en);
        var zhName = String((item && item.name_zh) || '').trim();
        var enName = String((item && item.name_en) || '').trim();
        if (zhParts.explicit && zhParts.suffix && zhParts.base) {
            return String(item.type || '') + '\0zh\0' + zhParts.base;
        }
        if (nameBases && zhName && nameBases.zh[zhName]) {
            return String(item.type || '') + '\0zh\0' + zhName;
        }
        if (nameBases && zhParts.speculative && nameBases.zh[zhParts.speculative]) {
            return String(item.type || '') + '\0zh\0' + zhParts.speculative;
        }
        if (enParts.explicit && enParts.suffix && enParts.base) {
            return String(item.type || '') + '\0en\0' + enParts.base;
        }
        if (nameBases && enName && nameBases.en[enName]) {
            return String(item.type || '') + '\0en\0' + enName;
        }
        if (nameBases && enParts.speculative && nameBases.en[enParts.speculative]) {
            return String(item.type || '') + '\0en\0' + enParts.speculative;
        }
        var familyKey = resolveArmorSlugFamilyKey(item.slug, slugCatalog, brandAnchorCounts);
        if (familyKey) {
            return String(item.type || '') + '\0slug\0' + familyKey;
        }
        var zhBase = zhParts.suffix ? zhParts.base : isBareWeaponLineName(item.name_zh, 'zh') ? String(item.name_zh || '').trim() : '';
        var enBase = enParts.suffix ? enParts.base : isBareWeaponLineName(item.name_en, 'en') ? String(item.name_en || '').trim() : '';
        if (!zhParts.suffix && !enParts.suffix && !zhBase && !enBase) return '';
        if (!zhBase && !enBase) return '';
        return String((item && item.type) || '') + '\0name\0' + zhBase + '\0' + enBase;
    }

    function pickArmorVariantLeader(members, slugCatalog, brandAnchorCounts, groupKey) {
        if (!members || !members.length) return null;
        var keyParts = String(groupKey || '').split('\0');
        var baseName = keyParts.length >= 3 ? keyParts[2] : '';
        if (baseName && (keyParts[1] === 'zh' || keyParts[1] === 'en' || keyParts[1] === 'label' || keyParts[1] === 'enlabel')) {
            for (var n = 0; n < members.length; n++) {
                var shown = String(keyParts[1] === 'en' || keyParts[1] === 'enlabel' ? members[n].name_en : members[n].name_zh || '').trim();
                var shownKey = keyParts[1] === 'label' ? normalizeVariantLabel(shown) : shown;
                if (shownKey === baseName) return members[n];
            }
        }
        var familyKey = resolveArmorSlugFamilyKey(members[0] && members[0].slug, slugCatalog, brandAnchorCounts);
        var prefixLeader = null;
        var prefixSlugLen = Infinity;
        for (var i = 0; i < members.length; i++) {
            var slug = String(members[i].slug || '').toLowerCase();
            if (familyKey && slug === familyKey) return members[i];
            if (familyKey && slug.indexOf(familyKey + '-') === 0 && slug.length < prefixSlugLen) {
                prefixLeader = members[i];
                prefixSlugLen = slug.length;
            }
            if (slug && slug.endsWith('-base')) return members[i];
        }
        if (prefixLeader) return prefixLeader;
        for (var j = 0; j < members.length; j++) {
            if (/\bbase\b/i.test(String(members[j].name_en || ''))) return members[j];
        }
        var sorted = members.slice().sort(function (a, b) {
            return String(a.name_zh || a.name_en || '').localeCompare(String(b.name_zh || b.name_en || ''), 'zh-CN');
        });
        return sorted[0];
    }

    function computeArmorVariantGrouping(items) {
        state.armorVariantGrouping = null;
        if (!isArmorVariantGroupingEnabled()) return;
        var slugCatalog = buildArmorSlugCatalog(items);
        var brandAnchorCounts = buildArmorBrandAnchorCounts(items);
        var nameBases = collectVariantNameBases(items);
        var groups = Object.create(null);
        (items || []).forEach(function (item) {
            var key = armorVariantGroupKey(item, slugCatalog, brandAnchorCounts, nameBases);
            if (!key) return;
            if (!groups[key]) groups[key] = [];
            groups[key].push(item);
        });
        var variantOf = Object.create(null);
        var leaderOf = Object.create(null);
        Object.keys(groups).forEach(function (key) {
            var members = groups[key];
            if (members.length < 2) return;
            var leader = pickArmorVariantLeader(members, slugCatalog, brandAnchorCounts, key);
            if (!leader) return;
            var leaderId = normalizeItemId(leader.id_item);
            var childCount = 0;
            members.forEach(function (member) {
                var memberId = normalizeItemId(member.id_item);
                if (memberId === leaderId) return;
                variantOf[memberId] = key;
                childCount += 1;
            });
            if (childCount < 1) return;
            leaderOf[leaderId] = {
                groupKey: key,
                variantCount: childCount,
            };
        });
        state.armorVariantGrouping = { variantOf: variantOf, leaderOf: leaderOf };
    }

    function filterItemsForArmorVariantDisplay(items) {
        return orderItemsForArmorVariantDisplay(items);
    }

    function orderItemsForArmorVariantDisplay(items) {
        var grouping = state.armorVariantGrouping;
        if (!grouping || !isArmorVariantGroupingEnabled()) return items;
        var leaders = [];
        var standalones = [];
        var childrenByGroup = Object.create(null);
        (items || []).forEach(function (item) {
            var id = normalizeItemId(item.id_item);
            if (grouping.leaderOf[id]) {
                leaders.push(item);
                return;
            }
            var groupKey = grouping.variantOf[id];
            if (groupKey) {
                if (!childrenByGroup[groupKey]) childrenByGroup[groupKey] = [];
                childrenByGroup[groupKey].push(item);
                return;
            }
            standalones.push(item);
        });
        var out = [];
        leaders.forEach(function (leader) {
            out.push(leader);
            var info = grouping.leaderOf[normalizeItemId(leader.id_item)];
            if (info && state.armorVariantExpanded[info.groupKey] && childrenByGroup[info.groupKey]) {
                childrenByGroup[info.groupKey].forEach(function (child) {
                    out.push(child);
                });
            }
        });
        standalones.forEach(function (item) {
            out.push(item);
        });
        return out;
    }

    function getArmorVariantLeaderInfo(itemId) {
        var grouping = state.armorVariantGrouping;
        if (!grouping) return null;
        return grouping.leaderOf[normalizeItemId(itemId)] || null;
    }

    function isArmorVariantChildRow(itemId) {
        var grouping = state.armorVariantGrouping;
        return !!(grouping && grouping.variantOf[normalizeItemId(itemId)]);
    }

    function toggleArmorVariantGroup(groupKey) {
        if (!groupKey) return;
        state.armorVariantExpanded[groupKey] = !state.armorVariantExpanded[groupKey];
        var snap = snapshotExpandedState();
        renderTable(snap);
    }

    var LOCATION_LABEL_OMIT = {
        '舰船配件': 1,
        'ship parts': 1,
        'shipparts': 1,
        'ship components': 1,
        '商店终端': 1,
        'shop terminal': 1,
        shopterminal: 1,
    };

    function shouldOmitLocSegment(val) {
        var raw = String(val || '').trim();
        if (!raw) return true;
        var key = raw.toLowerCase();
        if (LOCATION_LABEL_OMIT[key]) return true;
        return !!LOCATION_LABEL_OMIT[key.replace(/\s+/g, '')];
    }

    function getLocationHierarchyParts(loc) {
        if (!loc) return [];
        var parts = [];
        var seen = {};
        function push(val) {
            val = String(val || '').trim();
            if (!val || seen[val] || shouldOmitLocSegment(val)) return;
            seen[val] = true;
            parts.push(val);
        }
        if (isCatalogEnglish()) {
            if (
                loc.star_system_en ||
                loc.planet_en ||
                loc.city_en ||
                loc.moon_en ||
                loc.outpost_en ||
                loc.space_station_en
            ) {
                push(loc.star_system_en);
                push(loc.planet_en);
                push(loc.city_en || loc.moon_en || loc.outpost_en || loc.space_station_en);
            }
            var termEn = loc.terminal_name || '';
            if (termEn) {
                termEn.split(/\s*[·•]\s*/).forEach(function (seg) {
                    push(seg);
                });
            }
            if (!parts.length) {
                var labelEn = loc.location_label_en || loc.terminal_name || '';
                labelEn.split(/\s*[·•]\s*/).forEach(function (seg) {
                    push(seg);
                });
            }
            return parts;
        }
        if (loc.star_system_zh || loc.planet_zh || loc.city_zh || loc.moon_zh || loc.outpost_zh || loc.space_station_zh) {
            push(loc.star_system_zh);
            push(loc.planet_zh);
            push(loc.city_zh || loc.moon_zh || loc.outpost_zh || loc.space_station_zh);
            var term = loc.terminal_name_zh || loc.terminal_name || '';
            if (term) {
                term.split(/\s*[·•]\s*/).forEach(function (seg) {
                    push(seg);
                });
            }
        } else {
            var label = loc.location_label_zh || loc.terminal_name_zh || loc.terminal_name || '';
            label.split(/\s*[·•]\s*/).forEach(function (seg) {
                push(seg);
            });
        }
        return parts;
    }

    function splitLocSegments(val) {
        return String(val || '')
            .split(/\s*[·•]\s*/)
            .map(function (seg) {
                return seg.trim();
            })
            .filter(Boolean);
    }

    function getPlaceHierarchyParts(loc) {
        if (!loc) return [];
        var parts = [];
        var seen = {};
        function push(val) {
            val = String(val || '').trim();
            if (!val || seen[val] || shouldOmitLocSegment(val)) return;
            seen[val] = true;
            parts.push(val);
        }
        if (isCatalogEnglish()) {
            if (
                loc.star_system_en ||
                loc.planet_en ||
                loc.city_en ||
                loc.moon_en ||
                loc.outpost_en ||
                loc.space_station_en
            ) {
                push(loc.star_system_en);
                push(loc.planet_en);
                push(loc.city_en || loc.moon_en || loc.outpost_en || loc.space_station_en);
                return parts;
            }
            if (loc.location_label_en) {
                splitLocSegments(loc.location_label_en).forEach(push);
                return parts;
            }
            splitLocSegments(loc.terminal_name || '').forEach(push);
            return parts;
        }
        if (loc.star_system_zh || loc.planet_zh || loc.city_zh || loc.moon_zh || loc.outpost_zh || loc.space_station_zh) {
            push(loc.star_system_zh);
            push(loc.planet_zh);
            push(loc.city_zh || loc.moon_zh || loc.outpost_zh || loc.space_station_zh);
            return parts;
        }
        splitLocSegments(loc.location_label_zh || '').forEach(push);
        return parts;
    }

    function terminalBrandLabel(loc, places) {
        if (isCatalogEnglish()) {
            var name = String(loc.terminal_name || '').trim();
            if (!name) return '';
            var segs = splitLocSegments(name);
            if (segs.length <= 1) {
                segs = name
                    .split(/\s+-\s+/)
                    .map(function (s) {
                        return s.trim();
                    })
                    .filter(Boolean);
            }
            var i;
            for (i = segs.length - 1; i >= 0; i--) {
                if (places.indexOf(segs[i]) < 0 && !shouldOmitLocSegment(segs[i])) return segs[i];
            }
            for (i = segs.length - 1; i >= 0; i--) {
                if (places.indexOf(segs[i]) < 0) return segs[i];
            }
            return segs[segs.length - 1] || name;
        }
        var brands = (typeof window !== 'undefined' && window.USS_TERMINAL_BRANDS) || {};
        var fromCode = loc.terminal_code ? String(brands[loc.terminal_code] || '').trim() : '';
        if (fromCode) return fromCode;
        var fromApi = String(loc.terminal_brand_zh || '').trim();
        if (fromApi && places.indexOf(fromApi) < 0) return fromApi;
        var segs = splitLocSegments(loc.terminal_name_zh || loc.terminal_name || '');
        var i;
        for (i = 0; i < segs.length; i++) {
            if (places.indexOf(segs[i]) < 0 && !shouldOmitLocSegment(segs[i])) return segs[i];
        }
        for (i = 0; i < segs.length; i++) {
            if (places.indexOf(segs[i]) < 0) return segs[i];
        }
        var en = String(loc.terminal_name || '')
            .split(/\s+-\s+/)[0]
            .trim();
        if (en && places.indexOf(en) < 0) return en;
        return fromApi;
    }

    function renderLocationLevelsHtml(loc) {
        if (!loc) return escapeHtml('—');
        var places = getPlaceHierarchyParts(loc);
        var brand = terminalBrandLabel(loc, places);
        var seen = {};
        var parts = [];
        function push(val) {
            val = String(val || '').trim();
            if (!val || seen[val] || val === brand) return;
            seen[val] = true;
            parts.push(val);
        }
        places.forEach(push);
        var terminalSegSrc = isCatalogEnglish() ? loc.terminal_name : loc.terminal_name_zh;
        splitLocSegments(terminalSegSrc || '').forEach(function (seg) {
            if (shouldOmitLocSegment(seg)) return;
            push(seg);
        });
        if (!parts.length && !brand) return escapeHtml('—');
        var html = '<span class="sc-loc-path">';
        parts.forEach(function (part, i) {
            html +=
                '<span class="sc-loc-level sc-loc-level--' +
                Math.min(i, 4) +
                '">' +
                escapeHtml(part) +
                '</span>';
        });
        if (brand) {
            var level = Math.min(parts.length, 4);
            if (loc.terminal_code) {
                html +=
                    '<a class="sc-loc-level sc-loc-level--' +
                    level +
                    ' sc-loc-level--terminal sc-loc-shop-link" href="/sales-terminals?shop=' +
                    encodeURIComponent(loc.terminal_code) +
                    '">' +
                    escapeHtml(brand) +
                    '</a>';
            } else {
                html +=
                    '<span class="sc-loc-level sc-loc-level--' +
                    level +
                    ' sc-loc-level--terminal">' +
                    escapeHtml(brand) +
                    '</span>';
            }
        }
        html += '</span>';
        return html;
    }

    var LOC_SUMMARY_TAGS_PER_ROW = 3;

    function renderLocationCountHtml(count) {
        if (count == null || count === '') return '';
        return (
            '<span class="sc-loc-count sc-loc-total-tag">共 ' + escapeHtml(String(count)) + ' 处</span>'
        );
    }

    function renderLocationSummaryLevelsHtml(parts, purchaseCount) {
        if (!parts.length) return escapeHtml('—');
        var rows = [];
        for (var i = 0; i < parts.length; i += LOC_SUMMARY_TAGS_PER_ROW) {
            rows.push(parts.slice(i, i + LOC_SUMMARY_TAGS_PER_ROW));
        }
        var lastRowIndex = rows.length - 1;
        return (
            '<span class="sc-loc-path sc-loc-path--summary">' +
            rows
                .map(function (row, rowIndex) {
                    var tags = row
                        .map(function (part, i) {
                            var level = Math.min(rowIndex * LOC_SUMMARY_TAGS_PER_ROW + i, 4);
                            return (
                                '<span class="sc-loc-level sc-loc-level--' +
                                level +
                                '">' +
                                escapeHtml(part) +
                                '</span>'
                            );
                        })
                        .join('');
                    var countHtml =
                        rowIndex === lastRowIndex ? renderLocationCountHtml(purchaseCount) : '';
                    return '<span class="sc-loc-path-row">' + tags + countHtml + '</span>';
                })
                .join('') +
            '</span>'
        );
    }

    function renderLocationSummaryHtml(loc, purchaseCount) {
        var parts = getLocationHierarchyParts(loc);
        if (!parts.length) return { html: escapeHtml('—'), title: '' };
        return {
            html: renderLocationSummaryLevelsHtml(parts, purchaseCount),
            title: parts.join(' · '),
        };
    }

    var nameImagePreviewCache = Object.create(null);
    var nameHoverPreviewEl = null;
    var activeNameHoverWrap = null;
    var nameHoverPositionWired = false;

    function absoluteAssetUrl(url) {
        var raw = String(url || '').trim();
        if (!raw) return '';
        if (/^https?:\/\//i.test(raw)) return raw;
        if (raw.indexOf('//') === 0) return window.location.protocol + raw;
        var base = API_BASE || (window.location && window.location.origin) || '';
        if (!base) return raw;
        return base.replace(/\/$/, '') + (raw.charAt(0) === '/' ? raw : '/' + raw);
    }

    function componentImageProxyUrl(item) {
        var id = resolveComponentId(item);
        if (!id) return '';
        return absoluteAssetUrl(
            '/api/sc/components/image/' + encodeURIComponent(id) + '?layer=wiki&size=thumb'
        );
    }

    function componentImageDirectUrl(item) {
        if (!item || !item.image) return '';
        var raw = item.image.remote_url || item.image.original_url || item.image.url || '';
        raw = String(raw).trim();
        if (/^https?:\/\//i.test(raw)) return raw;
        if (raw.charAt(0) === '/') return absoluteAssetUrl(raw);
        return '';
    }

    function toThumbImageUrl(url) {
        var u = String(url || '').trim();
        if (!u) return '';
        if (u.indexOf('/api/sc/components/image/') < 0) return u;
        if (/[?&]size=/.test(u)) return u;
        return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'size=thumb';
    }

    function collectNameImageCandidates(item) {
        var out = [];
        var seen = new Set();
        function add(url) {
            var val = String(url || '').trim();
            if (!val || seen.has(val)) return;
            seen.add(val);
            out.push(val);
        }
        var layers = orderedImageLayers(item);
        for (var i = 0; i < layers.length; i += 1) add(layers[i].url);
        return out;
    }

    function orderedImageLayers(item) {
        var user = [];
        var wiki = [];
        var seen = {};
        function add(row) {
            var raw = row && row.url ? toThumbImageUrl(absoluteAssetUrl(row.url)) : '';
            if (!raw || seen[raw]) return;
            seen[raw] = true;
            var pack = { url: raw, by: String((row && row.by) || '').trim(), source: (row && row.source) || '' };
            if (pack.source === 'user') user.push(pack);
            else wiki.push(pack);
        }
        var list = item && Array.isArray(item.images) ? item.images : [];
        for (var i = 0; i < list.length; i += 1) add(list[i]);
        if (item && item.image && item.image.url) {
            add({ url: item.image.url, by: item.image.by || '', source: item.image.source || 'official' });
        }
        add({ url: componentImageProxyUrl(item), source: 'official' });
        return user.concat(wiki);
    }

    function ensureNameLinkWrap(link) {
        if (!link || !link.parentNode) return null;
        var parent = link.parentElement;
        if (parent.classList && parent.classList.contains('sc-name-link-wrap')) return parent;
        var wrap = document.createElement('div');
        wrap.className = 'sc-name-link-wrap';
        link.parentNode.insertBefore(wrap, link);
        wrap.appendChild(link);
        return wrap;
    }

    function syncNameHoverImageFrameSize(frame, img) {
        if (!frame || !img) return;
        var nw = img.naturalWidth;
        var nh = img.naturalHeight;
        if (!nw || !nh) {
            frame.style.width = '';
            return;
        }
        var frameH = parseFloat(getComputedStyle(frame).height);
        if (!Number.isFinite(frameH) || frameH <= 0) {
            frameH = frame.getBoundingClientRect().height;
        }
        if (!frameH) return;
        var width = Math.round((frameH * nw) / nh);
        var maxW = parseFloat(getComputedStyle(frame).maxWidth);
        if (Number.isFinite(maxW) && maxW > 0 && width > maxW) {
            width = maxW;
        }
        frame.style.height = frameH + 'px';
        frame.style.width = Math.max(1, width) + 'px';
    }

    function isNameLinkHovered(linkWrap) {
        if (!linkWrap) return false;
        var link = linkWrap.querySelector('.sc-name-link');
        return !!(link && (link.matches(':hover') || link === document.activeElement));
    }

    function ensureGlobalNameHoverPreview() {
        if (nameHoverPreviewEl) return nameHoverPreviewEl;
        var figure = document.createElement('figure');
        figure.className = 'sc-name-hover-media';
        figure.hidden = true;
        figure.setAttribute('aria-hidden', 'true');
        var frame = document.createElement('span');
        frame.className = 'sc-detail-media-btn';
        var img = document.createElement('img');
        img.className = 'sc-detail-image';
        img.decoding = 'async';
        img.loading = 'eager';
        img.referrerPolicy = 'no-referrer';
        frame.appendChild(img);
        figure.appendChild(frame);
        document.body.appendChild(figure);
        nameHoverPreviewEl = figure;
        return figure;
    }

    function hideAllNameHoverPreviews() {
        activeNameHoverWrap = null;
        if (nameHoverPreviewEl) {
            nameHoverPreviewEl.hidden = true;
            nameHoverPreviewEl.style.transform = '';
        }
        var frame = nameHoverPreviewEl && nameHoverPreviewEl.querySelector('.sc-detail-media-btn');
        if (frame) frame.style.width = '';
        document.querySelectorAll('.sc-name-link-wrap .sc-name-hover-media').forEach(function (el) {
            el.hidden = true;
        });
    }

    function getNameHoverAnchorRect(linkWrap) {
        if (!linkWrap) return null;
        var link = linkWrap.querySelector('.sc-name-link');
        var wrapRect = linkWrap.getBoundingClientRect();
        if (!link) return wrapRect;
        var zh = link.querySelector('.sc-name-zh');
        if (!zh) return link.getBoundingClientRect();
        var top = zh.getBoundingClientRect().top;
        var bottom = zh.getBoundingClientRect().bottom;
        var en = link.querySelector('.sc-name-en');
        if (en && String(en.textContent || '').trim()) {
            bottom = en.getBoundingClientRect().bottom;
        }
        return {
            top: top,
            bottom: bottom,
            left: wrapRect.left,
            right: wrapRect.right,
            height: Math.max(0, bottom - top),
            width: wrapRect.width,
        };
    }

    function positionNameHoverPreview(linkWrap) {
        if (!nameHoverPreviewEl || nameHoverPreviewEl.hidden || !linkWrap) return;
        var anchor = getNameHoverAnchorRect(linkWrap);
        if (!anchor) return;
        var figure = nameHoverPreviewEl;
        var frame = figure.querySelector('.sc-detail-media-btn');
        var frameRect = frame ? frame.getBoundingClientRect() : figure.getBoundingClientRect();
        var width = frameRect.width || 100;
        var height = frameRect.height || 160;
        var centerY = anchor.top + anchor.height / 2;
        var gapX = 0;
        if (figure) {
            var cs = getComputedStyle(figure);
            var off = String(cs.getPropertyValue('--sc-name-hover-offset-x') || '').trim();
            var rootPx = parseFloat(cs.fontSize) || 16;
            if (off.indexOf('rem') !== -1) gapX = (parseFloat(off) || 0) * rootPx;
            else if (off.indexOf('px') !== -1) gapX = parseFloat(off) || 0;
            else if (off) gapX = parseFloat(off) || 0;
        }
        var left = anchor.right + gapX;
        var margin = 6;
        if (left + width > window.innerWidth - margin) {
            left = anchor.left - width - gapX;
        }
        if (centerY - height / 2 < margin) {
            centerY = margin + height / 2;
        } else if (centerY + height / 2 > window.innerHeight - margin) {
            centerY = window.innerHeight - margin - height / 2;
        }
        figure.style.left = Math.round(left) + 'px';
        figure.style.top = Math.round(centerY) + 'px';
        figure.style.transform = 'translateY(-50%)';
    }

    function schedulePositionNameHoverPreview() {
        window.requestAnimationFrame(function () {
            positionNameHoverPreview(activeNameHoverWrap);
            window.requestAnimationFrame(function () {
                positionNameHoverPreview(activeNameHoverWrap);
            });
        });
    }

    function wireNameHoverPositionSync() {
        if (nameHoverPositionWired) return;
        nameHoverPositionWired = true;
        window.addEventListener('resize', function () {
            positionNameHoverPreview(activeNameHoverWrap);
        });
        window.addEventListener(
            'scroll',
            function () {
                if (!activeNameHoverWrap || !isNameLinkHovered(activeNameHoverWrap)) {
                    hideAllNameHoverPreviews();
                    return;
                }
                positionNameHoverPreview(activeNameHoverWrap);
            },
            true
        );
    }

    function showNameHoverPreview(linkWrap, item, src) {
        if (!linkWrap || !isNameLinkHovered(linkWrap)) return;
        wireNameHoverPositionSync();
        hideAllNameHoverPreviews();
        activeNameHoverWrap = linkWrap;
        var figure = ensureGlobalNameHoverPreview();
        var frame = figure.querySelector('.sc-detail-media-btn');
        var img = figure.querySelector('.sc-detail-image');
        if (!img || !frame) return;
        var names = resolveItemDisplayNames(item);
        img.alt = names.primary || '配件图片';
        img.onload = function () {
            syncNameHoverImageFrameSize(frame, img);
            if (activeNameHoverWrap === linkWrap && isNameLinkHovered(linkWrap)) {
                schedulePositionNameHoverPreview();
            } else {
                hideAllNameHoverPreviews();
            }
        };
        if (img.src !== src) {
            frame.style.width = '';
            img.src = src;
        }
        figure.hidden = false;
        if (img.complete && img.naturalWidth > 0) {
            syncNameHoverImageFrameSize(frame, img);
        }
        schedulePositionNameHoverPreview();
    }

    function hideNameHoverPreview(linkWrap) {
        if (activeNameHoverWrap && linkWrap && activeNameHoverWrap !== linkWrap) return;
        hideAllNameHoverPreviews();
    }

    function resolveAndShowNamePreview(linkWrap, item) {
        var id = resolveComponentId(item);
        if (!id) return;
        var cached = nameImagePreviewCache[id];
        if (cached && cached.status === 'fail') return;
        if (cached && cached.status === 'ok' && cached.src) {
            showNameHoverPreview(linkWrap, item, cached.src);
            return;
        }
        if (cached && cached.status === 'loading') return;

        var candidates = collectNameImageCandidates(item);
        if (!candidates.length) {
            nameImagePreviewCache[id] = { status: 'fail' };
            return;
        }

        nameImagePreviewCache[id] = { status: 'loading' };

        (function tryCandidate(index) {
            if (index >= candidates.length) {
                nameImagePreviewCache[id] = { status: 'fail' };
                return;
            }
            var src = candidates[index];
            var probe = new Image();
            probe.referrerPolicy = 'no-referrer';
            probe.onload = function () {
                nameImagePreviewCache[id] = { status: 'ok', src: src };
                if (activeNameHoverWrap === linkWrap && isNameLinkHovered(linkWrap)) {
                    showNameHoverPreview(linkWrap, item, src);
                }
            };
            probe.onerror = function () {
                tryCandidate(index + 1);
            };
            probe.src = src;
        })(0);
    }

    function wireNameCellImagePreview(td, item) {
        if (!td || !item || !resolveComponentId(item)) return;
        var link = td.querySelector('.sc-name-link');
        if (!link || link.dataset.namePreviewWired === '1') return;
        var linkWrap = ensureNameLinkWrap(link);
        if (!linkWrap) return;
        link.dataset.namePreviewWired = '1';

        function onEnter() {
            hideAllNameHoverPreviews();
            activeNameHoverWrap = linkWrap;
            resolveAndShowNamePreview(linkWrap, item);
        }

        function onLeave() {
            hideNameHoverPreview(linkWrap);
        }

        link.addEventListener('mouseenter', onEnter);
        link.addEventListener('mouseleave', onLeave);
        link.addEventListener('focus', onEnter);
        link.addEventListener('blur', onLeave);
    }

    function renderItemModifierTagsHtml(item) {
        var wiki = window.ShipComponentWiki;
        if (!wiki) return '';
        var tags = [];
        if (item.type === 'attachment_barrel') {
            tags = [];
        }
        if (!tags.length) return '';
        if (typeof wiki.renderMiningModifierTagsMarkup === 'function') {
            return wiki.renderMiningModifierTagsMarkup(tags, escapeHtml);
        }
        return '';
    }

    function renderRowCell(key, item, tr, expanded) {
        var td = document.createElement('td');
        td.className = 'sc-col-' + key;
        if (key === 'speed') td.classList.add('sc-col-quantum-only');
        if (key.indexOf('wiki_') === 0) td.classList.add('sc-col-wiki-stat');

        if (key === 'name') {
            var names = resolveItemDisplayNames(item);
            var catalogUs = isCatalogEnglish();
            var zhClass = catalogUs
                ? 'sc-name-primary sc-name-primary--en'
                : item.loc_matched
                  ? 'sc-name-zh sc-name-zh--matched'
                  : names.primary === '—'
                    ? 'sc-name-zh sc-name-zh--unknown'
                    : 'sc-name-zh';
            var componentId = resolveComponentId(item);
            var link = document.createElement('a');
            link.className = 'sc-name-link' + (catalogUs ? ' sc-name-link--us' : ' sc-name-link--cn');
            if (componentId) {
                bindComponentDetailAnchor(link, item, componentId);
            } else {
                link.removeAttribute('href');
            }
            link.innerHTML =
                '<span class="' +
                zhClass +
                '">' +
                escapeHtml(names.primary) +
                '</span>' +
                (names.subtitle ? '<span class="sc-name-en">' + escapeHtml(names.subtitle) + '</span>' : '') +
                renderItemModifierTagsHtml(item);

            var leaderInfo = getArmorVariantLeaderInfo(item.id_item);
            var isVariantChild = isArmorVariantChildRow(item.id_item);
            var nameHost = document.createElement('div');
            nameHost.className = 'sc-name-with-note';
            if (leaderInfo || isVariantChild) {
                var wrap = document.createElement('div');
                wrap.className =
                    'sc-name-wrap' + (leaderInfo ? ' sc-name-wrap--has-variants' : '') + (isVariantChild ? ' sc-name-wrap--variant' : '');
                if (leaderInfo) {
                    var variantOpen = !!state.armorVariantExpanded[leaderInfo.groupKey];
                    var toggle = document.createElement('button');
                    toggle.type = 'button';
                    toggle.className = 'sc-variant-toggle' + (variantOpen ? ' is-open' : '');
                    toggle.setAttribute('aria-expanded', variantOpen ? 'true' : 'false');
                    toggle.setAttribute(
                        'aria-label',
                        variantOpen ? '收起 ' + leaderInfo.variantCount + ' 个变种' : '展开 ' + leaderInfo.variantCount + ' 个变种'
                    );
                    toggle.title = variantOpen ? '收起变种' : '展开 ' + leaderInfo.variantCount + ' 个变种';
                    toggle.innerHTML = '<span class="sc-variant-chevron" aria-hidden="true"></span>';
                    toggle.addEventListener('click', function (e) {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleArmorVariantGroup(leaderInfo.groupKey);
                        toggle.blur();
                    });
                    wrap.appendChild(toggle);
                } else if (isVariantChild) {
                    var branch = document.createElement('span');
                    branch.className = 'sc-variant-branch';
                    branch.setAttribute('aria-hidden', 'true');
                    wrap.appendChild(branch);
                }
                wrap.appendChild(link);
                nameHost.appendChild(wrap);
            } else {
                nameHost.appendChild(link);
            }
            var noteBtn = createComponentNoteButton(componentId, names.primary);
            if (noteBtn) nameHost.appendChild(noteBtn);
            td.appendChild(nameHost);
            wireNameCellImagePreview(td, item);
            if (
                isFpsGroupKey(state.group) &&
                window.ShipComponentWeaponLoadout &&
                window.ShipComponentWeaponLoadout.isWeaponLoadoutEligible(item)
            ) {
                var loadoutMount = document.createElement('div');
                loadoutMount.className = 'sc-weapon-loadout-tags-mount';
                var loadout = window.ShipComponentWeaponLoadout.getLoadout(item);
                if (loadout && Object.keys(loadout).length) {
                    loadoutMount.innerHTML = window.ShipComponentWeaponLoadout.renderListTagsHtml(item) || '';
                }
                if (loadoutMount.innerHTML || (loadout && Object.keys(loadout).length)) {
                    td.appendChild(loadoutMount);
                }
            }
        } else if (key === 'type') {
            td.classList.add('sc-col-type-cell');
            if (isTypeColumnVisible()) {
                if (item.type === 'ship_module') {
                    var moduleActType = resolveShipModuleActivationType(item);
                    td.textContent = moduleActType || '—';
                } else {
                    var typeBadge = document.createElement('span');
                    typeBadge.className = 'sc-type-badge sc-type-badge--' + (item.type || 'unknown');
                    typeBadge.textContent = typeLabel(item.type);
                    td.appendChild(typeBadge);
                }
            }
        } else if (key === 'class') {
            td.classList.add('sc-class');
            var classText = catalogClassDisplay(item);
            td.textContent = classText;
            var classTone = classText.indexOf('隐身') >= 0 || /stealth/i.test(classText) ? 'stealth'
                : classText.indexOf('竞赛') >= 0 || /racing/i.test(classText) ? 'race'
                : classText.indexOf('工业') >= 0 || /industrial/i.test(classText) ? 'ind'
                : classText.indexOf('军') >= 0 || /military/i.test(classText) ? 'mil'
                : classText.indexOf('民') >= 0 || /civilian/i.test(classText) ? 'civ'
                : '';
            if (classTone) td.classList.add('sc-class--' + classTone);
            if (!isCatalogEnglish() && item.class_en && item.class_en !== td.textContent) td.title = item.class_en;
        } else if (key === 'grade') {
            td.classList.add('sc-grade');
            var gradeText = item.grade || item.grade_letter || '—';
            td.textContent = gradeText;
            var gradeLetter = String(gradeText).trim().charAt(0).toLowerCase();
            if (gradeLetter >= 'a' && gradeLetter <= 'd') td.classList.add('sc-grade--' + gradeLetter);
        } else if (key === 'size') {
            var sizeLabel = item.size_label || '—';
            var sizeBadge = document.createElement('span');
            sizeBadge.className = sizeBadgeClass(sizeLabel);
            sizeBadge.textContent = sizeLabel;
            td.appendChild(sizeBadge);
        } else if (key === 'mfg') {
            var mfgZh = itemManufacturerLabel(item);
            var mfgLines = splitMfgDisplayLines(mfgZh);
            td.innerHTML = renderMfgCellHtml(mfgZh);
            td.classList.toggle('sc-col-mfg--multiline', mfgLines.length > 1);
            if (
                !isCatalogEnglish() &&
                item.manufacturer &&
                item.manufacturer !== mfgZh &&
                !isPlaceholderManufacturerText(item.manufacturer)
            ) {
                td.title = item.manufacturer;
            }
        } else if (key === 'mass') {
            if (isMassVolumeVisible()) td.textContent = formatMass(item.mass);
        } else if (key === 'volume') {
            td.classList.add('sc-col-volume-cell');
            if (isMassVolumeVisible()) td.textContent = formatVolume(item.volume);
        } else if (key === 'speed') {
            if (isSpeedColumnVisible()) td.textContent = formatSpeed(item.max_speed);
        } else if (key.indexOf('wiki_') === 0) {
            if (key === 'wiki_pw_dmg') {
                fillPersonalWeaponDamageCell(td, item);
            } else {
                var wcol = findWikiColumn(key);
                fillWikiStatCell(td, wcol ? wcol.get(item) : null);
            }
        } else if (key === 'price') {
            td.classList.add('sc-price');
            td.textContent = formatPrice(item.price_buy_min);
        } else if (key === 'loc') {
            td.classList.add('sc-loc-summary');
            if (item.cheapest_location) {
                var locSummary = renderLocationSummaryHtml(item.cheapest_location, item.purchase_count);
                td.innerHTML = '<span class="sc-loc-summary-inner">' + locSummary.html + '</span>';
                if (locSummary.title) td.title = locSummary.title;
            } else {
                td.textContent = '—';
            }
        } else if (key === 'expand') {
            var actions = document.createElement('div');
            actions.className = 'sc-row-actions';
            if (
                isFpsGroupKey(state.group) &&
                window.ShipComponentWeaponLoadout &&
                window.ShipComponentWeaponLoadout.isWeaponLoadoutEligible(item)
            ) {
                var loadoutBtn = document.createElement('button');
                loadoutBtn.type = 'button';
                loadoutBtn.className = 'sc-loadout-btn';
                loadoutBtn.textContent = '配件';
                loadoutBtn.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    window.ShipComponentWeaponLoadout.openModal(item, loadoutBtn);
                    loadoutBtn.blur();
                });
                actions.appendChild(loadoutBtn);
            }
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sc-expand-btn' + (expanded ? ' is-open' : '');
            btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            btn.textContent = expanded ? '收起' : ACQUIRE_BTN_LABEL;
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                toggleExpand(item.id_item, tr);
                btn.blur();
            });
            actions.appendChild(btn);
            td.appendChild(actions);
        }

        return td;
    }

    function renderRow(item) {
        var tr = document.createElement('tr');
        tr.dataset.id = normalizeItemId(item.id_item);
        if (isItemPinned(item.id_item)) tr.classList.add('is-pinned');
        if (getArmorVariantLeaderInfo(item.id_item)) tr.classList.add('sc-row-armor-variant-leader');
        if (isArmorVariantChildRow(item.id_item)) tr.classList.add('sc-row-armor-variant');
        var expanded = isItemExpanded(item.id_item);
        getTableStructureItems().forEach(function (structItem) {
            if (structItem.type === 'gap') {
                var gapTd = document.createElement('td');
                gapTd.className = 'sc-col-gap';
                gapTd.setAttribute('aria-hidden', 'true');
                tr.appendChild(gapTd);
                return;
            }
            tr.appendChild(renderRowCell(structItem.key, item, tr, expanded));
        });
        if (
            isFpsGroupKey(state.group) &&
            window.ShipComponentWeaponLoadout &&
            window.ShipComponentWeaponLoadout.isWeaponLoadoutEligible(item)
        ) {
            var rowLoadout = window.ShipComponentWeaponLoadout.getLoadout(item);
            if (rowLoadout && Object.keys(rowLoadout).length) {
                window.ShipComponentWeaponLoadout.hydrateWeaponLoadoutRow(item, tr);
            }
        }
        return tr;
    }

    function purchaseLocationSortKey(loc) {
        if (!loc) return '';
        if (isCatalogEnglish()) {
            if (loc.star_system_en) return String(loc.star_system_en).trim();
            var labelEn = String(loc.location_label_en || '').split(/\s*[·•]\s*/)[0];
            return String(labelEn || '').trim();
        }
        if (loc.star_system_zh) return String(loc.star_system_zh).trim();
        var label = String(loc.location_label_zh || '').split(/\s*[·•]\s*/)[0];
        return String(label || '').trim();
    }

    function sortPurchaseLocations(locs) {
        return (locs || []).slice().sort(function (a, b) {
            var locale = isCatalogEnglish() ? 'en' : 'zh-CN';
            var system = purchaseLocationSortKey(a).localeCompare(purchaseLocationSortKey(b), locale);
            if (system) return system;
            var fields = isCatalogEnglish()
                ? ['planet_en', 'city_en', 'moon_en', 'outpost_en', 'space_station_en', 'terminal_name']
                : ['planet_zh', 'city_zh', 'moon_zh', 'outpost_zh', 'space_station_zh', 'terminal_name_zh'];
            for (var i = 0; i < fields.length; i++) {
                var diff = String((a && a[fields[i]]) || '').localeCompare(String((b && b[fields[i]]) || ''), locale);
                if (diff) return diff;
            }
            return 0;
        });
    }

    function renderAcquireLocationsHtml(locs) {
        locs = sortPurchaseLocations(locs);
        if (!locs.length) {
            return (
                '<p class="sc-acquire-empty">' +
                escapeHtml(isCatalogEnglish() ? 'No purchase locations' : '暂无购买地点数据') +
                '</p>'
            );
        }
        var html =
            '<table class="sc-loc-table sc-acquire-loc-table"><thead><tr><th class="sc-loc-th-location">' +
            escapeHtml(resolveColumnLabel('loc')) +
            '</th><th class="sc-loc-th-price">' +
            escapeHtml(resolveColumnLabel('price')) +
            '</th></tr></thead><tbody>';
        locs.forEach(function (loc) {
            html +=
                '<tr><td class="sc-loc-cell">' +
                renderLocationLevelsHtml(loc) +
                '</td><td class="sc-price sc-loc-price-cell">' +
                formatPrice(loc.price_buy) +
                '</td></tr>';
        });
        html += '</tbody></table>';
        return html;
    }

    function renderBlueprintMissionsHtml(missions) {
        if (window.ShipComponentBlueprints && window.ShipComponentBlueprints.renderMissionListHtml) {
            return window.ShipComponentBlueprints.renderMissionListHtml(missions, '');
        }
        if (!missions || !missions.length) {
            return '<p class="sc-acquire-empty">暂无蓝图解锁任务</p>';
        }
        return '<p class="sc-acquire-empty">蓝图模块未加载</p>';
    }

    function captureBlueprintExpandedState() {
        if (!els.body) return;
        els.body.querySelectorAll('[data-blueprint-panel]').forEach(function (panel) {
            var tr = panel.closest('tr.sc-detail-row');
            if (!tr || !tr.dataset.detailFor) return;
            var itemId = normalizeItemId(tr.dataset.detailFor);
            var exp = panel.dataset.expandedMission || '';
            if (exp) state.blueprintExpandedByItem[itemId] = exp;
            else delete state.blueprintExpandedByItem[itemId];
        });
    }

    function loadBlueprintMissionsIntoRow(tr, item) {
        if (!tr) return;
        var container = tr.querySelector('[data-acquire-blueprint]');
        if (!container) return;
        if (window.ShipComponentBlueprints && window.ShipComponentBlueprints.mount) {
            var itemId = normalizeItemId(item.id_item);
            window.ShipComponentBlueprints.mount(container, item, {
                expandedId: state.blueprintExpandedByItem[itemId] || '',
                onExpandedChange: function (ref) {
                    if (ref) state.blueprintExpandedByItem[itemId] = ref;
                    else delete state.blueprintExpandedByItem[itemId];
                },
            });
            return;
        }
        container.innerHTML = '<p class="sc-acquire-empty">蓝图模块未加载</p>';
    }

    function loadPurchaseLocationsIntoRow(row, item) {
        var body = row.querySelector('[data-acquire-shops]');
        if (!body || !item) return;
        if (Array.isArray(item.purchase_locations) && item.purchase_locations.length) return;
        var id = resolveComponentId(item);
        if (!id) {
            body.innerHTML = renderAcquireLocationsHtml([]);
            return;
        }
        body.innerHTML = '<p class="sc-acquire-loading">正在读取购买地点…</p>';
        fetchJsonWithRetry(apiUrl('/api/sc/components/' + encodeURIComponent(id)))
            .then(function (result) {
                var data = result && result.data ? result.data : result;
                var full = data && data.item;
                item.purchase_locations = (full && full.purchase_locations) || [];
                if (full && full.cheapest_location) item.cheapest_location = full.cheapest_location;
                if (full && full.purchase_count != null) item.purchase_count = full.purchase_count;
                if (!row.isConnected) return;
                body.innerHTML = renderAcquireLocationsHtml(item.purchase_locations);
                fixExpandedDetailRowLayout();
            })
            .catch(function () {
                if (!row.isConnected) return;
                body.innerHTML = '<p class="sc-acquire-empty">购买地点没有读到。</p>';
            });
    }

    function renderDetailRow(item) {
        var tr = document.createElement('tr');
        tr.className = 'sc-detail-row';
        tr.dataset.detailFor = normalizeItemId(item.id_item);
        var td = document.createElement('td');
        td.colSpan = getColCount();
        var inner = document.createElement('div');
        inner.className = 'sc-detail-inner sc-acquire-panel';
        inner.innerHTML = buildAcquirePanelHtml(item);
        td.appendChild(inner);
        tr.appendChild(td);
        loadPurchaseLocationsIntoRow(tr, item);
        loadBlueprintMissionsIntoRow(tr, item);
        return tr;
    }

    function renderTable(preservedExpanded) {
        if (!els.body) return;
        var expandedSnapshot = preservedExpanded || snapshotExpandedState();
        captureBlueprintExpandedState();
        applyExpandedSnapshot(expandedSnapshot);
        els.body.innerHTML = '';
        var browsable = sortItems(catalogBrowsableItems());
        computeArmorVariantGrouping(browsable);
        var items = applyPinnedOrder(orderItemsForArmorVariantDisplay(browsable));
        if (!items.length) {
            els.body.innerHTML = '<tr><td colspan="' + getColCount() + '">无匹配配件</td></tr>';
            syncExpandedShellClass();
            return;
        }
        items.forEach(function (item) {
            els.body.appendChild(renderRow(item));
        });
        if (els.tableShell) els.tableShell.scrollLeft = 0;
        syncExpandedShellClass();
        syncTableRowStripes();
        scheduleSyncTableColumns();
        paintComponentNoteButtons();
    }

    function collapseAllExpanded() {
        if (!els.body) return;
        els.body.querySelectorAll('.sc-detail-row').forEach(function (row) {
            row.remove();
        });
        els.body.querySelectorAll('.sc-expand-btn.is-open').forEach(function (btn) {
            btn.textContent = ACQUIRE_BTN_LABEL;
            btn.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
        });
        state.expanded = {};
        syncExpandedShellClass();
        syncTableRowStripes();
    }

    function toggleExpand(idItem, rowEl) {
        var scrollY = window.scrollY;
        var id = normalizeItemId(idItem);
        var wasOpen = isItemExpanded(id);
        if (wasOpen) {
            delete state.expanded[id];
            var next = rowEl.nextElementSibling;
            if (next && next.classList.contains('sc-detail-row')) next.remove();
            var btn = rowEl.querySelector('.sc-expand-btn');
            if (btn) {
                btn.textContent = ACQUIRE_BTN_LABEL;
                btn.classList.remove('is-open');
                btn.setAttribute('aria-expanded', 'false');
            }
        } else {
            collapseAllExpanded();
            state.expanded[id] = true;
            var item = state.items.find(function (x) {
                return normalizeItemId(x.id_item) === id;
            });
            if (item) {
                var detailRow = renderDetailRow(item);
                rowEl.insertAdjacentElement('afterend', detailRow);
                syncDetailRowStripe(rowEl, detailRow);
            }
            var btnOpen = rowEl.querySelector('.sc-expand-btn');
            if (btnOpen) {
                btnOpen.textContent = '收起';
                btnOpen.classList.add('is-open');
                btnOpen.setAttribute('aria-expanded', 'true');
            }
        }
        syncExpandedShellClass();
        fixExpandedDetailRowLayout();
        window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
    }

    function parseQueryGameVersion(meta) {
        if (!meta) return { short: '', full: '' };
        var full = String(meta.game_version || '').trim();
        if (meta.game_version_short) {
            return { short: String(meta.game_version_short).trim(), full: full || meta.game_version_short };
        }
        var m = full.match(/^(\d+\.\d+\.\d+)/);
        var short = m ? m[1] : full.split('-')[0] || full;
        return { short: short, full: full };
    }

    function shortSourceLabel(meta) {
        if (!meta) return '—';
        if (meta.data_source === 'wiki') return 'Star Citizen Wiki';
        if (meta.data_source === 'uex') return 'UEX';
        if (meta.data_source_label_zh) return meta.data_source_label_zh;
        return '—';
    }

    function resolveApiVersion(meta) {
        if (!meta) return '';
        var isWiki = meta.data_source === 'wiki';
        if (meta.sources) {
            var src = isWiki ? meta.sources.wiki : meta.sources.uex;
            if (src && src.api_version) return String(src.api_version);
        }
        if (isWiki && meta.wiki_api_version) return String(meta.wiki_api_version);
        if (meta.uex_api_version) return String(meta.uex_api_version);
        return isWiki ? '3.0' : '2.0';
    }

    function formatSourceFootnote() {
        var m = state.meta;
        if (!m) return '';
        var parts = [shortSourceLabel(m)];
        var ver = parseQueryGameVersion(m);
        var versionText = ver.full || ver.short;
        if (versionText) parts.push('游戏版本 ' + versionText);
        var apiVer = resolveApiVersion(m);
        if (apiVer) parts.push('API v' + apiVer);
        return parts.join(' · ');
    }

    function updateVersionBadge() {
        if (!els.versionBadge) return;
        var ver = parseQueryGameVersion(state.meta);
        if (!ver.short) {
            els.versionBadge.hidden = true;
            els.versionBadge.textContent = '';
            els.versionBadge.removeAttribute('title');
            return;
        }
        els.versionBadge.hidden = false;
        els.versionBadge.textContent = ver.short;
        if (ver.full && ver.full !== ver.short) {
            els.versionBadge.title = '游戏版本 ' + ver.full;
        } else {
            els.versionBadge.removeAttribute('title');
        }
    }

    function updateMetaBar() {
        updateVersionBadge();
        if (els.metaBar) {
            var q = els.search ? String(els.search.value || '').trim() : '';
            var parts = [typeLabel(state.type)];
            if (q) parts.push('搜索「' + q + '」');
            var shown = state.items ? state.items.length : 0;
            var total = state.total || 0;
            if (total > 0) {
                if (shown < total || state.hasMore) {
                    parts.push(shown + '/' + total + ' 条');
                } else {
                    parts.push(total + ' 条');
                }
            }
            if (state.loadingMore && state.hasMore) parts.push('加载中…');
            if (state.meta && state.meta.synced_at) {
                parts.push('更新 ' + formatSynced(state.meta.synced_at));
            }
            var source = formatSourceFootnote();
            if (source) parts.push(source);
            els.metaBar.textContent = parts.join(' · ');
        }
        if (els.footnote) {
            els.footnote.textContent = '';
            els.footnote.hidden = true;
        }
    }

    function showGate(msg) {
        if (!els.gate) return;
        els.gate.textContent = msg;
        els.gate.classList.remove('is-hidden');
    }

    function hideGate() {
        if (els.gate) els.gate.classList.add('is-hidden');
    }

    function setSuggestOpen(open) {
        if (!els.search) return;
        els.search.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!els.suggest) return;
        if (open && state.suggestItems.length) {
            els.suggest.hidden = false;
        } else {
            els.suggest.hidden = true;
            els.suggest.innerHTML = '';
        }
    }

    function hideSuggest() {
        state.suggestItems = [];
        setSuggestOpen(false);
    }

    function displayItemName(item) {
        if (!item) return '—';
        var names = resolveItemDisplayNames(item);
        if (names.subtitle) return names.primary + ' (' + names.subtitle + ')';
        return names.primary;
    }

    function renderSuggest() {
        if (!els.suggest) return;
        els.suggest.innerHTML = '';
        if (!state.suggestItems.length) {
            setSuggestOpen(false);
            return;
        }
        var label = document.createElement('p');
        label.className = 'sc-search-suggest-label';
        label.textContent = catalogSearchChromeStrings().suggestLabel;
        els.suggest.appendChild(label);
        state.suggestItems.forEach(function (item) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sc-search-suggest-item';
            btn.setAttribute('role', 'option');
            btn.dataset.type = item.type;
            btn.dataset.idItem = String(item.id_item);
            var name = document.createElement('span');
            name.className = 'sc-search-suggest-name';
            name.textContent = displayItemName(item);
            var type = document.createElement('span');
            type.className = 'sc-search-suggest-type';
            type.textContent =
                (isCatalogEnglish() ? item.type_label_en || typeLabel(item.type) : item.type_label_zh || typeLabel(item.type));
            btn.appendChild(name);
            btn.appendChild(type);
            btn.addEventListener('mousedown', function (e) {
                e.preventDefault();
            });
            btn.addEventListener('click', function () {
                applySuggestPick(item);
            });
            els.suggest.appendChild(btn);
        });
        setSuggestOpen(true);
    }

    function applySuggestPick(item) {
        if (!item || !item.type) return;
        var query = item.name_en || item.name_zh || '';
        if (navigateToOtherCatalogIfNeeded(item.type, query)) return;
        var t = state.types[item.type];
        if (t && t.group) state.group = t.group;
        else {
            var inferred = inferGroupFromTypeKey(item.type);
            if (inferred) state.group = inferred;
        }
        normalizeGroupState();
        state.type = item.type;
        ensureTypeInGroup();
        if (state.type !== item.type) state.type = item.type;
        state.expanded = {};
        clearArmorVariantExpanded();
        if (els.search) els.search.value = query;
        hideSuggest();
        updateHero();
        updateUrlState();
        syncBodyMode();
        renderGroupTabs();
        renderTabs();
        loadList();
    }

    async function loadSuggest() {
        var q = els.search ? String(els.search.value || '').trim() : '';
        if (!q) {
            hideSuggest();
            return;
        }
        if (state.suggestController) state.suggestController.abort();
        state.suggestController = new AbortController();
        var signal = state.suggestController.signal;
        try {
            var res = await fetch(apiUrl('/api/sc/components/suggest?' + buildSuggestQuery()), { signal: signal });
            var data = await res.json();
            if (!res.ok || !data.ok) return;
            state.suggestItems = data.items || [];
            renderSuggest();
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            hideSuggest();
        } finally {
            state.suggestController = null;
        }
    }

    async function loadList() {
        if (state.group === 'ship_catalog') {
            updateUrlState();
            syncBodyMode();
            updateHero();
            return;
        }
        if (!els.body && !els.cardGrid) return;
        abortPendingFetches();
        updateUrlState();
        var pendingRestore = isListRestorePending();
        if (!pendingRestore) clearArmorVariantExpanded();
        state.page = 1;
        state.hasMore = false;
        state.loading = true;
        state.loadingMore = false;
        state.listFetchController = new AbortController();
        var signal = state.listFetchController.signal;
        setCatalogLoading('加载中…');
        updateMetaBar();
        try {
            var locWarm =
                state.type === 'flight' && window.ShipComponentWiki && window.ShipComponentWiki.ensureFlightBladeLocIndex
                    ? window.ShipComponentWiki.ensureFlightBladeLocIndex()
                    : Promise.resolve();
            var peerWarm =
                state.type === 'flight' && window.ShipComponentWiki && window.ShipComponentWiki.ensureFlightBladePeerIndex
                    ? window.ShipComponentWiki.ensureFlightBladePeerIndex()
                    : Promise.resolve();
            var fetched = await fetchJsonWithRetry(apiUrl('/api/sc/components?' + buildQuery(1)), { signal: signal }, {
                loadingMessage: '配件索引加载中，请稍候',
            });
            await locWarm.catch(function () {});
            await peerWarm.catch(function () {});
            var data = fetched.data;
            hideGate();
            state.meta = data.meta;
            if (data.facets) state.facets = data.facets;
            applyMetaTypeCounts(data.meta);
            state.items = mergeItems([], data.items || []);
            applyFlightBladeNames(state.items);
            state.total = data.total || 0;
            state.hasMore = state.items.length < state.total;
            if (pendingRestore && shouldHydrateCatalogRemainder() && state.hasMore) {
                await hydrateCatalogRemainder(signal);
            }
            syncBodyMode();
            updateSortHeaders();
            if (pendingRestore) applyArmorVariantRestore(readPendingArmorVariantRestoreKeys());
            renderCatalog();
            updateMetaBar();
            renderTabs();
            updateHero();
            var skipScrollTop = pendingRestore;
            try {
                if (!skipScrollTop) skipScrollTop = sessionStorage.getItem(LIST_RESTORE_FLAG_KEY) === '1';
            } catch (e) {
                skipScrollTop = pendingRestore;
            }
            if (!skipScrollTop) {
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
            }
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            if (e.message && e.message.indexOf('未同步') >= 0) {
                showGate('配件数据尚未同步，请超级管理员在管理系统中执行「同步舰船配件」。');
            } else {
                showGate((e && e.message) || '加载失败，请稍后刷新重试');
            }
            if (els.body) els.body.innerHTML = '';
            if (els.cardGrid) els.cardGrid.innerHTML = '';
            state.hasMore = false;
        } finally {
            state.loading = false;
            state.listFetchController = null;
            if (!pendingRestore && shouldHydrateCatalogRemainder() && state.hasMore) {
                startCatalogRemainderHydrate();
            } else {
                scheduleCheckLoadMore();
            }
        }
    }

    async function hydrateCatalogRemainder(signal) {
        var extraPages = 0;
        while (state.hasMore && extraPages < 40) {
            if (signal && signal.aborted) return;
            extraPages += 1;
            var nextPage = state.page + 1;
            var res = await fetch(apiUrl('/api/sc/components?' + buildQuery(nextPage)), { signal: signal });
            var data = await res.json();
            if (!res.ok || !data.ok) throw new Error((data && data.message) || '加载失败');
            var incoming = data.items || [];
            if (!incoming.length) {
                state.hasMore = false;
                break;
            }
            state.page = nextPage;
            if (data.total != null) state.total = data.total;
            var snap = snapshotExpandedState();
            state.items = mergeItems(state.items, incoming);
            applyFlightBladeNames(incoming);
            state.hasMore = state.items.length < state.total;
            if (isArmorVariantGroupingEnabled() || (state.pinnedIds || []).length) {
                renderCatalog(snap);
            } else {
                appendTableRows(incoming);
            }
            updateMetaBar();
        }
    }

    function startCatalogRemainderHydrate() {
        if (state.hydrateController) state.hydrateController.abort();
        state.hydrateController = new AbortController();
        var signal = state.hydrateController.signal;
        hydrateCatalogRemainder(signal)
            .catch(function (e) {
                if (e && e.name === 'AbortError') return;
            })
            .finally(function () {
                if (state.hydrateController && state.hydrateController.signal === signal) {
                    state.hydrateController = null;
                }
                scheduleCheckLoadMore();
            });
    }

    async function loadMore() {
        if (state.hydrateController) return;
        if ((!els.body && !els.cardGrid) || state.loading || state.loadingMore || !state.hasMore) return;
        var expandedSnapshot = snapshotExpandedState();
        state.loadingMore = true;
        updateMetaBar();
        showLoadMoreRow('加载更多…');
        state.loadMoreController = new AbortController();
        var signal = state.loadMoreController.signal;
        var nextPage = state.page + 1;
        try {
            var res = await fetch(apiUrl('/api/sc/components?' + buildQuery(nextPage)), { signal: signal });
            var data = await res.json();
            if (!res.ok || !data.ok) throw new Error((data && data.message) || '加载失败');
            var incoming = data.items || [];
            if (!incoming.length) {
                state.hasMore = false;
                removeLoadMoreRow();
                return;
            }
            state.page = nextPage;
            if (data.meta) state.meta = data.meta;
            if (data.total != null) state.total = data.total;
            captureExpandedStateFromDom();
            captureBlueprintExpandedState();
            applyExpandedSnapshot(expandedSnapshot);
            var scrollY = window.scrollY;
            state.items = mergeItems(state.items, incoming);
            applyFlightBladeNames(incoming);
            state.hasMore = state.items.length < state.total;
            var renderedIds = getRenderedItemIds();
            var toAppend = incoming.filter(function (item) {
                return !renderedIds[normalizeItemId(item.id_item)];
            });
            if (toAppend.length) appendTableRows(toAppend, scrollY);
            else {
                ensureExpandedDetailPresent();
                window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });
            }
            updateMetaBar();
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            removeLoadMoreRow();
            showLoadMoreRow('加载失败，继续向下滚动重试');
        } finally {
            state.loadingMore = false;
            state.loadMoreController = null;
            removeLoadMoreRow();
            ensureExpandedDetailPresent();
            fixExpandedDetailRowLayout();
            updateMetaBar();
            scheduleCheckLoadMore();
        }
    }

    function isLoadSentinelNearViewport() {
        if (!els.loadSentinel) {
            var doc = document.documentElement;
            return window.innerHeight + window.scrollY >= doc.scrollHeight - (LOAD_MORE_ROOT_MARGIN + 80);
        }
        var rect = els.loadSentinel.getBoundingClientRect();
        var viewH = window.innerHeight || document.documentElement.clientHeight || 0;
        return rect.top <= viewH + LOAD_MORE_ROOT_MARGIN;
    }

    function scheduleCheckLoadMore() {
        if (state.loading || state.loadingMore || !state.hasMore) return;
        window.requestAnimationFrame(function () {
            if (state.loading || state.loadingMore || !state.hasMore) return;
            if (isLoadSentinelNearViewport()) loadMore();
        });
    }

    function initInfiniteScroll() {
        window.addEventListener(
            'scroll',
            function () {
                if (state.loading || state.loadingMore || !state.hasMore) return;
                if (isLoadSentinelNearViewport()) loadMore();
            },
            { passive: true }
        );
        if (!els.loadSentinel || typeof IntersectionObserver === 'undefined') return;
        if (loadMoreObserver) loadMoreObserver.disconnect();
        loadMoreObserver = new IntersectionObserver(
            function (entries) {
                if (!entries[0] || !entries[0].isIntersecting) return;
                loadMore();
            },
            { root: null, rootMargin: LOAD_MORE_ROOT_MARGIN + 'px 0px', threshold: 0 }
        );
        loadMoreObserver.observe(els.loadSentinel);
    }

    function initMobileTableDragScroll() {
        var shell = els.tableShell;
        if (!shell) return;
        var mq = window.matchMedia('(max-width: 720px)');
        var drag = null;
        var suppressClickUntil = 0;

        function isMobileLayout() {
            return mq.matches;
        }

        function canHorizontalScroll() {
            return isMobileLayout() && shell.scrollWidth > shell.clientWidth + 2;
        }

        function updateScrollableState() {
            var scrollable = canHorizontalScroll();
            shell.classList.toggle('is-h-scrollable', scrollable);
            var hint = document.getElementById('scMobileScrollHint');
            if (hint) {
                var showHint = scrollable && isMobileLayout();
                hint.hidden = !showHint;
                hint.setAttribute('aria-hidden', showHint ? 'false' : 'true');
            }
            if (!scrollable) shell.classList.remove('is-name-compact');
            else syncMobileNameColumnCompactState();
        }

        function endDrag(e) {
            if (!drag || (e && e.pointerId != null && drag.pointerId !== e.pointerId)) return;
            if (drag.moved) suppressClickUntil = Date.now() + 280;
            shell.classList.remove('is-dragging');
            try {
                if (e && shell.hasPointerCapture(e.pointerId)) shell.releasePointerCapture(e.pointerId);
            } catch (err) {
                /* ignore */
            }
            drag = null;
        }

        shell.addEventListener(
            'pointerdown',
            function (e) {
                if (!canHorizontalScroll()) return;
                if (e.pointerType === 'touch') return;
                if (e.button !== 0) return;
                if (e.target.closest('button, a, input, select, textarea, label')) return;
                drag = {
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startScroll: shell.scrollLeft,
                    moved: false,
                };
                shell.classList.add('is-dragging');
                shell.setPointerCapture(e.pointerId);
            },
            { passive: true }
        );

        shell.addEventListener(
            'pointermove',
            function (e) {
                if (!drag || drag.pointerId !== e.pointerId) return;
                var dx = e.clientX - drag.startX;
                if (Math.abs(dx) > 4) drag.moved = true;
                if (!drag.moved) return;
                shell.scrollLeft = drag.startScroll - dx;
                e.preventDefault();
            },
            { passive: false }
        );

        var nameCompactRaf = 0;
        shell.addEventListener(
            'scroll',
            function () {
                if (!isMobileLayout()) return;
                if (nameCompactRaf) return;
                nameCompactRaf = requestAnimationFrame(function () {
                    nameCompactRaf = 0;
                    syncMobileNameColumnCompactState();
                });
            },
            { passive: true }
        );

        shell.addEventListener('pointerup', endDrag);
        shell.addEventListener('pointercancel', endDrag);
        shell.addEventListener('lostpointercapture', function () {
            shell.classList.remove('is-dragging');
            drag = null;
        });

        shell.addEventListener(
            'click',
            function (e) {
                if (Date.now() < suppressClickUntil && e.target.closest('button, a')) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            },
            true
        );

        var touchStartX = 0;
        var touchStartY = 0;
        var touchActive = false;

        shell.addEventListener(
            'touchstart',
            function (e) {
                if (!canHorizontalScroll() || !e.touches || !e.touches.length) return;
                touchActive = true;
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            },
            { passive: true }
        );

        shell.addEventListener(
            'touchmove',
            function (e) {
                if (!touchActive || !canHorizontalScroll() || !e.touches || !e.touches.length) return;
                var dx = e.touches[0].clientX - touchStartX;
                var dy = e.touches[0].clientY - touchStartY;
                if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
                var maxScroll = shell.scrollWidth - shell.clientWidth - 1;
                if (shell.scrollLeft <= 0 && dx > 0) {
                    e.preventDefault();
                    return;
                }
                if (shell.scrollLeft >= maxScroll && dx < 0) {
                    e.preventDefault();
                }
            },
            { passive: false }
        );

        shell.addEventListener(
            'touchend',
            function () {
                touchActive = false;
            },
            { passive: true }
        );
        shell.addEventListener(
            'touchcancel',
            function () {
                touchActive = false;
            },
            { passive: true }
        );

        function onMobileLayoutChange() {
            captureBlueprintExpandedState();
            updateScrollableState();
            rebuildTableStructure();
            scheduleSyncTableColumns();
        }

        if (typeof mq.addEventListener === 'function') {
            mq.addEventListener('change', onMobileLayoutChange);
        } else if (typeof mq.addListener === 'function') {
            mq.addListener(onMobileLayoutChange);
        }
        window.addEventListener('resize', onMobileLayoutChange);
        window.addEventListener('orientationchange', function () {
            setTimeout(updateScrollableState, 120);
        });

        updateScrollableState();
        return updateScrollableState;
    }

    var refreshMobileTableScrollState = null;

    function initDesktopTableColumnSync() {
        var shell = els.tableShell;
        if (!shell) return;

        desktopTableShellWidth = shell.clientWidth || 0;

        function onShellWidthChange() {
            if (isMobileTableLayout()) return;
            var nextWidth = shell.clientWidth || 0;
            if (Math.abs(nextWidth - desktopTableShellWidth) < 1) return;
            desktopTableShellWidth = nextWidth;
            scheduleSyncTableColumns();
            fixExpandedDetailRowLayout();
        }

        shell.addEventListener(
            'scroll',
            function () {
                if (!getExpandedItemId()) return;
                syncAcquirePanelAlignment();
            },
            { passive: true }
        );

         if (typeof ResizeObserver === 'function') {
            var ro = new ResizeObserver(function () {
                onShellWidthChange();
            });
            ro.observe(shell);
        }
        window.addEventListener('resize', onShellWidthChange);
    }

    async function loadTypesCatalog() {
        try {
            var typesUrl = '/api/sc/components/types';
            var syncParam = apiDataVersionParam();
            if (syncParam) typesUrl += '?' + syncParam;
            var typesRes = await fetch(apiUrl(typesUrl));
            var typesData = await typesRes.json();
            if (typesData.ok && typesData.types) {
                var prevType = state.type;
                var prevGroup = state.group;
                var normalized = normalizeCategoriesPayload(typesData.types, typesData.groups);
                state.types = normalized.types;
                state.groups = normalized.groups;
                normalizeGroupState();
                ensureTypeInGroup();
                updateHero();
                renderGroupTabs();
                renderTabs();
                updateUrlState();
                if (state.type !== prevType || state.group !== prevGroup) {
                    loadList();
                }
            }
        } catch (e) {
            /* ignore */
        }
    }

    function applyUrlStateFromHistory() {
        parseUrlState();
        ensureTypeInGroup();
        resetSortIfHiddenGradeClassColumns();
        if (!isListRestorePending()) clearArmorVariantExpanded();
        updateHero();
        syncBodyMode();
        renderGroupTabs();
        renderTabs();
        loadList();
    }

    function wireCategoryPointer() {
        if (window.matchMedia('(max-width: 720px)').matches) return;
        var deck = document.querySelector('.sc-filter-deck');
        var follow = deck && deck.querySelector('.sc-nav-follow');
        if (!deck || !follow) return;
        deck.addEventListener('pointermove', function (event) {
            var target = event.target.closest && event.target.closest('.sc-tab, .sc-facet-tag');
            if (!target || !deck.contains(target)) {
                deck.classList.remove('is-tracking');
                return;
            }
            var deckRect = deck.getBoundingClientRect();
            var rect = target.getBoundingClientRect();
            follow.style.width = rect.width + 'px';
            follow.style.height = rect.height + 'px';
            follow.style.transform = 'translate(' + (rect.left - deckRect.left) + 'px,' + (rect.top - deckRect.top) + 'px)';
            deck.classList.add('is-tracking');
        });
        deck.addEventListener('pointerleave', function () {
            deck.classList.remove('is-tracking');
        });
    }

    async function init() {
        parseUrlState();
        window.USSShipCatalogBridge = {
            onViewChange: function (viewId) {
                if (viewId !== 'price' && viewId !== 'loaner' && viewId !== 'rental') return;
                if (state.shipCatalogView === viewId) return;
                state.shipCatalogView = viewId;
                updateUrlState();
                renderTabs();
                updateHero();
            },
        };
        function syncShipCatalogViewFromState() {
            if (state.group !== 'ship_catalog') return;
            if (!window.USSShipCatalog || typeof window.USSShipCatalog.setView !== 'function') return;
            window.USSShipCatalog.setView(state.shipCatalogView || 'price');
        }
        window.addEventListener('uss-ship-catalog-ready', syncShipCatalogViewFromState);
        if (window.USSShipCatalog) syncShipCatalogViewFromState();
        wireCategoryPointer();
        bindLeadNavOnce();
        bindSortHeaders();
        bindCatalogViewToggle();
        state.view = readStoredCatalogView();
        state.uiLang = readStoredCatalogUiLang();
        applyCatalogUiLang();
        state.pinnedIds = readStoredPinnedIds();
        applyCatalogView();
        syncBodyMode();
        ensureTypeInGroup();
        updateHero();
        renderGroupTabs();
        renderTabs();
        updateUrlState();
        refreshMobileTableScrollState = initMobileTableDragScroll();
        initDesktopTableColumnSync();
        var typesPromise = loadTypesCatalog();
        if (els.search) {
            els.search.addEventListener('input', function () {
                syncBodyMode();
                clearTimeout(state.searchTimer);
                clearTimeout(state.suggestTimer);
                state.searchTimer = setTimeout(loadList, 300);
                state.suggestTimer = setTimeout(loadSuggest, 180);
            });
            els.search.addEventListener('focus', function () {
                if (state.suggestItems.length) setSuggestOpen(true);
                else if (String(els.search.value || '').trim()) loadSuggest();
            });
            els.search.addEventListener('blur', function () {
                setTimeout(hideSuggest, 160);
            });
            els.search.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') hideSuggest();
                if (e.key === 'Enter' && state.suggestItems.length) {
                    e.preventDefault();
                    applySuggestPick(state.suggestItems[0]);
                }
            });
        }
        document.addEventListener('click', function (e) {
            if (!els.search || !els.suggest) return;
            if (els.search.contains(e.target) || els.suggest.contains(e.target)) return;
            hideSuggest();
        });
        initInfiniteScroll();
        if (window.ShipComponentWeaponLoadout && typeof window.ShipComponentWeaponLoadout.setOnChange === 'function') {
            window.ShipComponentWeaponLoadout.setOnChange(refreshWeaponLoadoutRow);
        }
        window.addEventListener('uss-weapon-loadout-change', function (e) {
            if (e && e.detail && e.detail.weaponId) refreshWeaponLoadoutRow(e.detail.weaponId);
        });
        window.addEventListener('popstate', applyUrlStateFromHistory);
        var pendingRestore = readPendingListRestoreMeta();
        if (pendingRestore) {
            if (pendingRestore.expandedId) {
                var restoreExpandedId = normalizeItemId(pendingRestore.expandedId);
                if (restoreExpandedId) state.expanded[restoreExpandedId] = true;
            }
            applyArmorVariantRestore(pendingRestore.armorVariantKeys);
        }
        var listPromise = loadList().then(function () {
            return maybeRestoreListView();
        });
        typesPromise.catch(function () {});
        await listPromise;
    }

    window.UssScComponentsListNav = {
        rememberListReturnState: rememberListReturnState,
    };

    window.addEventListener('pageshow', function (event) {
        if (!event.persisted) return;
        try {
            sessionStorage.removeItem(LIST_RESTORE_FLAG_KEY);
        } catch (e) {
            /* ignore */
        }
        applyUrlStateFromHistory();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
