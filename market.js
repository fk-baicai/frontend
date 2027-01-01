
(function () {
    'use strict';

    var AUTH_KEY = 'ussHangzhouAuthSession';
    var API_BASE = (typeof window !== 'undefined' && window.USS_AUTH_API_BASE) || 'http://127.0.0.1:3789';

    var catalogTypeGroup = {};

    /** 主分类 = UEX section，子分类 = UEX category name（api.uexcorp.uk/2.0/categories?type=item） */
    var SUBTYPES_BY_GROUP = {
        systems: ['coolers', 'power_plants', 'quantum_drives', 'shield_generators', 'batteries', 'gravity_generator', 'life_support'],
        avionics: ['flight_blade', 'radar'],
        propulsion: ['jump_modules'],
        vehicle_weapons: ['guns', 'missile_racks', 'missiles', 'turrets', 'bombs', 'point_defense', 'torpedo_tubes', 'bomb_racks'],
        utility: ['docking_collars', 'external_fuel_tanks', 'fuel_nozzle', 'gadgets', 'mining_laser_heads', 'mining_modules', 'scraper_beams', 'utility_container', 'tractor_beams', 'fabricator', 'salvage_beams'],
        armor: ['armor_arms', 'armor_backpacks', 'armor_helmets', 'armor_legs', 'armor_torso', 'armor_full_set'],
        undersuits: ['undersuits'],
        clothing: ['footwear', 'gloves', 'hats', 'jackets', 'jumpsuits', 'legwear', 'shirts', 'clothing_full_set', 'eyeware', 'dresses'],
        personal_weapons: ['attachments', 'personal_weapons'],
        liveries: ['liveries'],
        commodities: ['commodities', 'harvestables'],
        minerals: ['raw_ore', 'refined_ore'],
        data: ['points_of_interest', 'cards', 'storage'],
        miscellaneous: ['misc_consumables', 'miscellaneous', 'drinks', 'foods', 'misc_container'],
        consumable: ['consumable'],
        technology: ['mobiglas'],
        module: ['module'],
        decorations: ['decorations'],
        vehicles: ['vehicles'],
        flair: ['flair_surface'],
        other: ['other'],
    };

    var TYPE_LABELS = {
        coolers: '散热',
        power_plants: '电源',
        quantum_drives: '量子驱动器',
        shield_generators: '护盾',
        batteries: '电池',
        gravity_generator: '重力发生器',
        life_support: '维生系统',
        flight_blade: '飞行刀片',
        radar: '雷达',
        jump_modules: '跳跃模块',
        guns: '舰炮',
        missile_racks: '导弹架',
        missiles: '导弹',
        turrets: '炮台',
        bombs: '炸弹',
        point_defense: '点防御炮',
        torpedo_tubes: '鱼雷发射管',
        bomb_racks: '炸弹架',
        docking_collars: '对接环',
        external_fuel_tanks: '外置燃料箱',
        fuel_nozzle: '燃料喷嘴',
        gadgets: '器具',
        mining_laser_heads: '采矿激光头',
        mining_modules: '采矿模组',
        scraper_beams: '刮削束',
        utility_container: '集装箱',
        tractor_beams: '牵引光束',
        fabricator: '制造机',
        salvage_beams: '打捞光束',
        armor_arms: '臂甲',
        armor_backpacks: '背包',
        armor_helmets: '头盔',
        armor_legs: '腿甲',
        armor_torso: '胸甲',
        armor_full_set: '整套护甲',
        undersuits: '基底服',
        footwear: '鞋',
        gloves: '手套',
        hats: '帽子',
        jackets: '夹克',
        jumpsuits: '连体衣',
        legwear: '裤装',
        shirts: '上衣',
        clothing_full_set: '整套服饰',
        eyeware: '眼镜',
        dresses: '裙装',
        attachments: '配件',
        personal_weapons: '个人武器',
        liveries: '涂装',
        commodities: '大宗货物',
        harvestables: '采集物',
        raw_ore: '原矿',
        refined_ore: '精炼矿石',
        points_of_interest: '兴趣点',
        cards: '卡牌',
        storage: '数据存储',
        misc_consumables: '消耗品',
        miscellaneous: '杂项',
        drinks: '饮料',
        foods: '食物',
        misc_container: '容器',
        consumable: '消耗品',
        mobiglas: 'Mobiglas',
        module: '模组',
        decorations: '装饰',
        vehicles: '载具',
        flair_surface: '表面挂饰',
        other: '其他',
    };

    var TYPE_TO_NAV_GROUP = (function () {
        var map = {};
        Object.keys(SUBTYPES_BY_GROUP).forEach(function (gk) {
            SUBTYPES_BY_GROUP[gk].forEach(function (t) { map[t] = gk; });
        });
        return map;
    })();

    var CATEGORY_LABELS = {
        systems: '舰船系统',
        avionics: '航电',
        propulsion: '推进',
        vehicle_weapons: '舰船武器',
        utility: '实用设备',
        armor: '护甲',
        undersuits: '基底服',
        clothing: '服饰',
        personal_weapons: '个人武器',
        liveries: '涂装',
        commodities: '货物',
        minerals: '矿物',
        data: '数据',
        miscellaneous: '杂项',
        consumable: '消耗品',
        technology: '科技',
        module: '模组',
        decorations: '装饰',
        vehicles: '载具',
        flair: '挂饰',
        other: '其他',
        component: '舰船组件',
        weapon: '舰船武器',
        fps_weapon: '个人武器',
        fps_magazine: '武器配件',
        fps_armor: '个人护甲',
        hq_points: '签到积分',
        gift: '礼物',
        lottery: '抽奖',
    };

    var MAIN_CATEGORY_GROUPS = (function () {
        var map = {};
        Object.keys(SUBTYPES_BY_GROUP).forEach(function (id) { map[id] = 1; });
        return map;
    })();

    /** 与 sc-database/config/market-qty-units.json 对齐 */
    var QTY_UNIT_OPTIONS = ['个', '件', '套', 'SCU', '枚', '发', '组', '箱'];
    var QTY_UNIT_BY_TYPE = {
        utility_container: 'SCU',
        commodities: 'SCU',
        harvestables: 'SCU',
        raw_ore: 'SCU',
        refined_ore: 'SCU',
        armor_full_set: '套',
        clothing_full_set: '套',
        missiles: '枚',
        personal_weapons: '件',
        attachments: '件',
    };
    var QTY_UNIT_BY_GROUP = {
        commodities: 'SCU',
        minerals: 'SCU',
    };
    var TERMINAL_SCU_CAT_IDS = { 9101: 1, 9102: 1, 9103: 1, 9104: 1, 9105: 1 };
    var mineralSuggestCache = null;

    function normalizeQtyUnit(raw, fallback) {
        var fb = fallback || '个';
        var s = raw != null ? String(raw).trim() : '';
        if (!s) return fb;
        return QTY_UNIT_OPTIONS.indexOf(s) >= 0 ? s : fb;
    }

    function inferQtyUnitForItem(it) {
        if (!it) return '个';
        if (it.qtyUnit != null && String(it.qtyUnit).trim()) {
            return normalizeQtyUnit(it.qtyUnit, '个');
        }
        if (it._mineral || (it.componentId && String(it.componentId).indexOf('mineral:') === 0)) {
            return 'SCU';
        }
        if (it._terminalScu || (it._terminalCatId && TERMINAL_SCU_CAT_IDS[it._terminalCatId])) {
            return 'SCU';
        }
        var typeKey = String(it.typeKey || it.type || '').trim();
        if (typeKey && QTY_UNIT_BY_TYPE[typeKey]) return QTY_UNIT_BY_TYPE[typeKey];
        var group = String(it.categoryGroup || '').trim();
        if (group && QTY_UNIT_BY_GROUP[group]) return QTY_UNIT_BY_GROUP[group];
        return '个';
    }

    function applyQtyUnitToItem(it, unit, lockManual) {
        if (!it) return;
        var next = normalizeQtyUnit(unit, inferQtyUnitForItem(it));
        it.qtyUnit = next;
        if (lockManual) it._qtyUnitManual = false;
    }

    function qtyUnitWithLabel(baseLabel, unit) {
        var u = normalizeQtyUnit(unit, '');
        if (!u) return baseLabel;
        return baseLabel + '（' + u + '）';
    }

    function mineralTypeLabel(typeKey) {
        return typeKey === 'refined_ore' ? '精炼矿石' : '原矿';
    }

    function mineralOreFormKeyFromNames(slug, nameEn, nameZh) {
        var en = String(nameEn || '').trim();
        var zh = String(nameZh || '').trim();
        var sl = String(slug || '').trim().toLowerCase();
        if (/refined|\(refined\)|精炼/.test(en + zh)) return 'refined_ore';
        if (/-ore$|-raw$/.test(sl) || sl === 'hephaestanite-r') return 'raw_ore';
        if (/\(ore\)|\(raw\)|\(r\)/i.test(en)) return 'raw_ore';
        if (/（粗制）|粗制|原矿/.test(zh)) return 'raw_ore';
        if (/矿石/.test(zh) && !/精炼/.test(zh)) return 'raw_ore';
        if (/^raw\s/i.test(en)) return 'raw_ore';
        return 'raw_ore';
    }

    function mineralOreFormKeyFromRow(row) {
        if (!row) return 'raw_ore';
        if (row.ore_form === 'refined') return 'refined_ore';
        if (row.ore_form === 'raw') return 'raw_ore';
        return mineralOreFormKeyFromNames(row.slug, row.name || row.name_en, row.name_zh);
    }

    function commodityOreFormKeyFromName(nameEn, nameZh) {
        var en = String(nameEn || '').trim();
        var zh = String(nameZh || '').trim();
        if (/refined|\(refined\)|精炼/.test(en + zh)) return 'refined_ore';
        if (/\(ore\)|\(raw\)|\(r\)/i.test(en)) return 'raw_ore';
        if (/（粗制）|粗制|原矿|矿石/.test(zh) && !/精炼/.test(zh)) return 'raw_ore';
        if (/^raw\s/i.test(en)) return 'raw_ore';
        if (/(ore|raw)\s*$/i.test(en)) return 'raw_ore';
        if (en && !/\(ore\)|\(raw\)|\(r\)/i.test(en) && !/矿石|粗制|原矿/.test(zh)) return 'refined_ore';
        return 'raw_ore';
    }

    function isMineralCatalogItem(it) {
        return !!(it && (it._mineral || mineralComponentSlug(it.componentId)));
    }

    function marketCatalogHostAllowed(host) {
        var h = String(host || '').trim().toLowerCase();
        if (!h) return false;
        if (h === 'media.starcitizen.tools' || h === 'starcitizen.tools' || h === 'uexcorp.space') return true;
        return h.slice(-19) === '.starcitizen.tools' || h.slice(-13) === '.uexcorp.space';
    }

    function marketImageAcceptedByServer(url) {
        var s = String(url || '').trim();
        if (!s) return '';
        if (/^data:/i.test(s)) return s;
        if (/\/api\/sc\/components\/image\//i.test(s)) {
            return joinUrl(s.indexOf('/') === 0 ? s : '/' + s.replace(/^https?:\/\/[^/]+/i, ''));
        }
        if (/\/(?:api\/market\/uploads|market-uploads)\//i.test(s)) {
            return absMediaUrl(s);
        }
        if (/\/api\/market\/other-images\//i.test(s)) {
            return joinUrl(s.indexOf('/') === 0 ? s : '/' + s.replace(/^https?:\/\/[^/]+/i, ''));
        }
        if (/^https?:\/\//i.test(s)) {
            try {
                var abs = new URL(s);
                if (abs.protocol === 'http:') abs.protocol = 'https:';
                if (abs.protocol === 'https:' && marketCatalogHostAllowed(abs.hostname)) return abs.href;
            } catch (e) { /* ignore */ }
        }
        return '';
    }

    function syncMineralFormTypeSelect(typeKey, side) {
        var wantSide = side === 'want';
        var select = wantSide ? el.wantTypeSelect : el.typeSelect;
        var seg = wantSide ? el.wantTypeSeg : el.typeSeg;
        if (!select) return;
        var key = String(typeKey || '').trim();
        if (!key) return;
        if (select.value !== key) select.value = key;
        paintCategoryChips(select, seg);
    }

    function rememberPickedCatalogImage(isOffer, componentId, imageUrl) {
        if (isOffer) {
            state.create.autoImageComponentId = componentId || null;
            state.create.autoImage = imageUrl || null;
            return;
        }
        state.create.barterWantAutoComponentId = componentId || null;
        state.create.barterWantAutoImage = imageUrl || null;
    }

    function ensureMineralFormLock(it) {
        if (!it) return;
        var slug = mineralComponentSlug(it.componentId);
        if (!slug) return;
        it._mineral = true;
        var stored = listingTypeKeyOf(it);
        if (stored === 'raw_ore' || stored === 'refined_ore') {
            it._mineralFormLock = stored;
            if (it.typeKey !== stored) applyTypeToItem(it, stored);
            return;
        }
        var inferred = commodityOreFormKeyFromName(it.nameEn || it.name, it.nameZh);
        if (inferred !== 'raw_ore' && inferred !== 'refined_ore') {
            inferred = mineralOreFormKeyFromNames(slug, it.nameEn || it.name, it.nameZh);
        }
        it._mineralFormLock = inferred;
        applyTypeToItem(it, inferred);
    }

    function releaseMineralCatalogPick(it, keepName) {
        if (!it || !mineralComponentSlug(it.componentId)) return false;
        it.componentId = null;
        it._mineral = false;
        it._mineralFormLock = null;
        state.create.autoImage = null;
        state.create.autoImageComponentId = null;
        if (!keepName) it.name = '';
        renderProductImage(it);
        return true;
    }

    function mineralSubtypeForSuggest() {
        if (state.create.categoryGroup !== 'minerals') return '';
        var it = currentItem();
        var fromItem = String(it && it.typeKey || '').trim();
        if (fromItem === 'raw_ore' || fromItem === 'refined_ore') return fromItem;
        var fromSelect = el.typeSelect ? String(el.typeSelect.value || '').trim() : '';
        if (fromSelect === 'raw_ore' || fromSelect === 'refined_ore') return fromSelect;
        return '';
    }

    function mineralSubtypeForWantSuggest() {
        if (state.create.barterWantCategoryGroup !== 'minerals') return '';
        var want = currentWantItem();
        var fromItem = String(want && want.typeKey || '').trim();
        if (fromItem === 'raw_ore' || fromItem === 'refined_ore') return fromItem;
        var fromSelect = el.wantTypeSelect ? String(el.wantTypeSelect.value || '').trim() : '';
        if (fromSelect === 'raw_ore' || fromSelect === 'refined_ore') return fromSelect;
        return '';
    }

    function suggestOreFormForItem(it) {
        if (!it) return '';
        if (it._mineral || String(it.id_item || it.componentId || '').indexOf('mineral:') === 0) {
            return it.type === 'refined_ore' ? 'refined_ore' : 'raw_ore';
        }
        var form = commodityOreFormKeyFromName(it.name_en || it.name, it.name_zh || it.nameZh);
        if (TERMINAL_SCU_CAT_IDS[it._terminalCatId] || it._terminalScu) return form;
        if (form === 'refined_ore' || form === 'raw_ore') return form;
        return '';
    }

    function filterItemsByMineralSubtype(items, subtype) {
        if (subtype !== 'raw_ore' && subtype !== 'refined_ore') return items;
        return (items || []).filter(function (it) {
            if (it && it._hqPoints) return true;
            var form = suggestOreFormForItem(it);
            if (!form) return subtype === 'refined_ore';
            return form === subtype;
        });
    }

    var mineralImageBySlug = null;
    var mineralNameEnBySlug = null;
    var otherCatalogItems = null;
    var otherCatalogLoad = null;

    function loadOtherCatalog() {
        if (otherCatalogLoad) return otherCatalogLoad;
        otherCatalogLoad = fetch(joinUrl('/api/market/other-items'), { headers: { Accept: 'application/json' } })
            .then(function (r) { return r.json().catch(function () { return {}; }); })
            .then(function (data) {
                otherCatalogItems = Array.isArray(data.items) ? data.items : [];
                return otherCatalogItems;
            })
            .catch(function () {
                otherCatalogItems = [];
                return otherCatalogItems;
            });
        return otherCatalogLoad;
    }

    function otherSuggestItem(row) {
        if (!row || !row.id) return null;
        return {
            id_item: 'other:' + row.id,
            name: row.name_en,
            name_en: row.name_en,
            name_zh: row.name_zh,
            type: 'other',
            type_label_zh: CATEGORY_LABELS.other || '其他',
            _otherItem: true,
            image: joinUrl('/api/market/other-images/' + encodeURIComponent(row.id)),
        };
    }

    function matchOtherCatalogSuggest(q) {
        var rows = otherCatalogItems || [];
        var needle = String(q || '').trim().toLowerCase();
        var out = [];
        var i;
        for (i = 0; i < rows.length; i += 1) {
            var row = rows[i];
            if (!row) continue;
            if (needle) {
                var blob = [row.name_zh, row.name_en, row.locKey, row.id].join(' ').toLowerCase();
                if (blob.indexOf(needle) < 0) continue;
            }
            var item = otherSuggestItem(row);
            if (item) out.push(item);
        }
        return out;
    }

    function loadMineralCatalogSuggest() {
        if (mineralSuggestCache) return mineralSuggestCache;
        mineralSuggestCache = fetch(joinUrl('/api/minerals/catalog'), { headers: { Accept: 'application/json' } })
            .then(function (r) { return r.json().catch(function () { return {}; }); })
            .then(function (data) {
                var rows = Array.isArray(data.minerals) ? data.minerals : [];
                var bySlug = {};
                var enBySlug = {};
                rows.forEach(function (row) {
                    if (!row || !row.slug) return;
                    if (row.image && String(row.image).indexOf('http') === 0) {
                        bySlug[row.slug] = row.image;
                    }
                    var en = String(row.name || row.name_en || '').trim();
                    if (en && !looksLikeCjk(en)) enBySlug[row.slug] = en;
                });
                mineralImageBySlug = bySlug;
                mineralNameEnBySlug = enBySlug;
                refreshListingsForMineralImages();
                refreshFormItemNamesFromCatalog();
                return rows;
            })
            .catch(function () { return []; });
        return mineralSuggestCache;
    }

    function mineralComponentSlug(componentId) {
        var id = String(componentId || '');
        if (id.indexOf('mineral:') !== 0) return '';
        return id.slice('mineral:'.length).trim();
    }

    function mineralCatalogImageUrl(componentId) {
        var slug = mineralComponentSlug(componentId);
        if (!slug) return '';
        if (mineralImageBySlug && mineralImageBySlug[slug]) return mineralImageBySlug[slug];
        loadMineralCatalogSuggest();
        return (mineralImageBySlug && mineralImageBySlug[slug]) || '';
    }

    function orderNeedsMineralCatalogImage(order) {
        var items = (order && order.items) || [];
        var i;
        for (i = 0; i < items.length && i < 2; i += 1) {
            var it = items[i] || {};
            if (!mineralComponentSlug(it.componentId)) continue;
            var stored = order.images && order.images[i];
            if (!stored) return true;
        }
        return false;
    }

    function refreshListingsForMineralImages() {
        if (state.loading || !el.grid || !state.orders || !state.orders.length) return;
        var i;
        for (i = 0; i < state.orders.length; i += 1) {
            var order = state.orders[i];
            if (orderNeedsMineralCatalogImage(order)) {
                renderGrid();
                return;
            }
            var items = (order && order.items) || [];
            var j;
            for (j = 0; j < items.length && j < 2; j += 1) {
                if (mineralComponentSlug(items[j] && items[j].componentId)) {
                    renderGrid();
                    return;
                }
            }
        }
    }

    function matchMineralsForSuggest(q, limit) {
        var query = String(q || '').trim().toLowerCase();
        if (!query) return Promise.resolve([]);
        return loadMineralCatalogSuggest().then(function (rows) {
            var hits = [];
            rows.forEach(function (row) {
                if (!row || !row.slug) return;
                var zh = String(row.name_zh || '').trim();
                var en = String(row.name || '').trim();
                var blob = (zh + ' ' + en + ' ' + row.slug).toLowerCase();
                if (blob.indexOf(query) < 0 && !zh.toLowerCase().startsWith(query) && !en.toLowerCase().startsWith(query)) {
                    return;
                }
                var typeKey = mineralOreFormKeyFromRow(row);
                hits.push({
                    id_item: 'mineral:' + row.slug,
                    componentId: 'mineral:' + row.slug,
                    slug: row.slug,
                    type: typeKey,
                    name_en: en,
                    name_zh: zh,
                    image: row.image || null,
                    type_label_zh: mineralTypeLabel(typeKey),
                    _mineral: true,
                    _qtyUnit: 'SCU',
                });
            });
            hits.sort(function (a, b) {
                return String(a.name_zh || a.name_en).localeCompare(String(b.name_zh || b.name_en), 'zh-CN');
            });
            return hits.slice(0, Math.min(limit || 8, 12));
        });
    }

    function mineralSuggestQueryVariants(q) {
        var raw = String(q || '').trim();
        if (!raw) return [];
        var out = [raw];
        var stripped = raw
            .replace(/金属矿石/g, '金属')
            .replace(/（粗制）/g, '')
            .replace(/粗制/g, '')
            .replace(/矿石/g, '')
            .replace(/原矿/g, '')
            .trim();
        if (stripped && stripped !== raw) out.push(stripped);
        return out;
    }

    function mineralRowMatchesQuery(row, query) {
        var q = String(query || '').trim().toLowerCase();
        if (!q || !row) return false;
        var zh = String(row.name_zh || '').trim();
        var en = String(row.name || '').trim();
        var blob = (zh + ' ' + en + ' ' + row.slug).toLowerCase();
        return blob.indexOf(q) >= 0 || zh.toLowerCase().indexOf(q) >= 0 || en.toLowerCase().indexOf(q) >= 0;
    }

    function refinedNamesFromMineralRow(row) {
        var en = String(row.name || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
        var zh = String(row.name_zh || '').trim();
        zh = zh.replace(/金属矿石$/, '金属').replace(/矿石$/, '').replace(/（粗制）$/, '').trim();
        return { name_en: en, name_zh: zh || en };
    }

    function matchRefinedFromMineralCatalog(q, limit) {
        var variants = mineralSuggestQueryVariants(q);
        return loadMineralCatalogSuggest().then(function (rows) {
            var hits = [];
            var seen = Object.create(null);
            rows.forEach(function (row) {
                if (!row || !row.slug) return;
                var ok = variants.some(function (vq) { return mineralRowMatchesQuery(row, vq); });
                if (!ok) return;
                var bare = refinedNamesFromMineralRow(row);
                var key = String(bare.name_en || '').toLowerCase();
                if (!key || seen[key]) return;
                seen[key] = 1;
                hits.push({
                    id_item: 'commodity-refined:' + key.replace(/[^a-z0-9]+/g, '-'),
                    name_en: bare.name_en,
                    name_zh: bare.name_zh,
                    type: 'refined_ore',
                    type_label_zh: mineralTypeLabel('refined_ore'),
                    _terminalScu: true,
                    _terminalCatId: 9102,
                    _refinedCommodity: true,
                    _oreSlug: row.slug,
                    _qtyUnit: 'SCU',
                    image: row.image || null,
                });
            });
            return hits.slice(0, limit || 12);
        });
    }

    var terminalMineralCommodityCache = null;

    function loadTerminalMineralCommodities() {
        if (terminalMineralCommodityCache) return terminalMineralCommodityCache;
        terminalMineralCommodityCache = fetch(joinUrl('/api/sc/sales-terminals'), { headers: { Accept: 'application/json' } })
            .then(function (r) { return r.json().catch(function () { return null; }); })
            .then(function (data) {
                if (!data || !data.shops) {
                    return fetch(joinUrl('/sales-terminals-data.json?v=31'), { headers: { Accept: 'application/json' } })
                        .then(function (r2) { return r2.json(); });
                }
                return data;
            })
            .then(function (data) {
                var byKey = new Map();
                (data.shops || []).forEach(function (shop) {
                    ['items', 'sells'].forEach(function (field) {
                        (shop[field] || []).forEach(function (it) {
                            var cat = it[2];
                            if (!TERMINAL_SCU_CAT_IDS[cat]) return;
                            var en = String(it[0] || '').replace(/（租赁）$/, '').trim();
                            var zh = String(it[3] || '').trim();
                            if (!en) return;
                            var key = en.toLowerCase();
                            if (!byKey.has(key)) {
                                byKey.set(key, {
                                    name_en: en,
                                    name_zh: zh || en,
                                    _terminalCatId: cat,
                                    image: it[6] && String(it[6]).indexOf('http') === 0 ? it[6] : null,
                                });
                            }
                        });
                    });
                });
                return Array.from(byKey.values());
            })
            .catch(function () { return []; });
        return terminalMineralCommodityCache;
    }

    function matchTerminalMineralCommodities(q, limit, subtype) {
        var variants = mineralSuggestQueryVariants(q);
        return loadTerminalMineralCommodities().then(function (rows) {
            var hits = [];
            var seen = Object.create(null);
            rows.forEach(function (row) {
                if (!row) return;
                var form = commodityOreFormKeyFromName(row.name_en, row.name_zh);
                if (subtype === 'raw_ore' && form !== 'raw_ore') return;
                if (subtype === 'refined_ore' && form !== 'refined_ore') return;
                var ok = variants.some(function (vq) {
                    var query = String(vq || '').trim().toLowerCase();
                    if (!query) return false;
                    var blob = (String(row.name_zh || '') + ' ' + String(row.name_en || '')).toLowerCase();
                    return blob.indexOf(query) >= 0;
                });
                if (!ok) return;
                var key = String(row.name_en || '').toLowerCase();
                if (!key || seen[key]) return;
                seen[key] = 1;
                hits.push({
                    id_item: 'commodity-terminal:' + key.replace(/[^a-z0-9]+/g, '-'),
                    name_en: row.name_en,
                    name_zh: row.name_zh,
                    type: form,
                    type_label_zh: mineralTypeLabel(form),
                    _terminalScu: true,
                    _terminalCatId: row._terminalCatId,
                    _refinedCommodity: form === 'refined_ore',
                    _qtyUnit: 'SCU',
                    image: row.image || null,
                });
            });
            hits.sort(function (a, b) {
                return String(a.name_zh || a.name_en).localeCompare(String(b.name_zh || b.name_en), 'zh-CN');
            });
            return hits.slice(0, limit || 12);
        });
    }

    async function mergeMarketItemSuggest(q, subtype, signal, side) {
        await loadOtherCatalog();
        var group = side === 'want' ? state.create.barterWantCategoryGroup : state.create.categoryGroup;
        if (group === 'other') {
            return matchOtherCatalogSuggest(q);
        }
        var queries = mineralSuggestQueryVariants(q);
        var components = [];
        for (var qi = 0; qi < queries.length; qi += 1) {
            try {
                var params = new URLSearchParams();
                params.set('q', queries[qi]);
                params.set('limit', '24');
                var r = await fetch(joinUrl('/api/sc/components/suggest?' + params.toString()), { signal: signal });
                var data = await r.json().catch(function () { return {}; });
                if (r.ok && data.ok !== false && Array.isArray(data.items)) {
                    components = components.concat(data.items);
                }
            } catch (err) {
                if (err && err.name === 'AbortError') throw err;
            }
        }
        components = uniqueSuggestItems(components);
        var minerals = [];
        var refined = [];
        var terminal = [];
        if (subtype === 'refined_ore') {
            refined = await matchRefinedFromMineralCatalog(q, 10);
            terminal = await matchTerminalMineralCommodities(q, 12, 'refined_ore');
        } else if (subtype === 'raw_ore') {
            minerals = await matchMineralsForSuggest(q, 10);
            terminal = await matchTerminalMineralCommodities(q, 8, 'raw_ore');
        } else {
            minerals = await matchMineralsForSuggest(q, 8);
            refined = await matchRefinedFromMineralCatalog(q, 6);
            terminal = await matchTerminalMineralCommodities(q, 8, '');
        }
        var merged = uniqueSuggestItems(components.concat(minerals, refined, terminal));
        if (subtype === 'raw_ore' || subtype === 'refined_ore') {
            merged = filterItemsByMineralSubtype(merged, subtype);
        }
        merged = uniqueSuggestItems(matchOtherCatalogSuggest(q).concat(merged));
        return withHqPointsSuggest(q, merged);
    }

    function applyRefinedCommodityPick(it, picked, isOffer) {
        var oreSlug = String(picked._oreSlug || '').trim();
        it.componentId = oreSlug ? 'mineral:' + oreSlug : null;
        assignCatalogItemNames(it, picked);
        it._mineral = false;
        it._mineralFormLock = null;
        it._terminalScu = true;
        it._terminalCatId = picked._terminalCatId || 9102;
        it.categoryGroup = 'minerals';
        applyTypeToItem(it, 'refined_ore');
        applyQtyUnitToItem(it, picked._qtyUnit || 'SCU', true);
        if (isOffer) {
            state.create.categoryGroup = 'minerals';
            if (el.categorySelect) el.categorySelect.value = 'minerals';
            if (el.qualityInput) el.qualityInput.value = DEFAULT_QUALITY;
        } else {
            state.create.barterWantCategoryGroup = 'minerals';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'minerals';
            if (el.wantQualityInput) el.wantQualityInput.value = DEFAULT_QUALITY;
        }
        it.quality = DEFAULT_QUALITY;
        var refinedImg = picked.image && String(picked.image).indexOf('http') === 0 ? picked.image : '';
        if (!refinedImg && oreSlug) refinedImg = mineralCatalogImageUrl('mineral:' + oreSlug);
        rememberPickedCatalogImage(isOffer, oreSlug ? 'mineral:' + oreSlug : null, refinedImg || null);
        if (isOffer) renderProductImage(it);
        else renderWantProductImage(it);
        syncTypeFieldsVisibility();
        syncMineralFormTypeSelect('refined_ore', isOffer ? 'offer' : 'want');
        if (isOffer) syncQtyUnitUi();
    }

    function applyMineralItemPick(it, picked, isOffer) {
        var slug = String(picked.slug || (picked.id_item || '').replace(/^mineral:/, '') || '').trim();
        if (!slug) return;
        var typeKey = picked.type || mineralOreFormKeyFromNames(
            slug,
            picked.name_en || picked.name,
            picked.name_zh
        );
        it.componentId = 'mineral:' + slug;
        assignCatalogItemNames(it, picked);
        if (!it.name) it.name = slug;
        it.categoryGroup = 'minerals';
        it._mineral = true;
        it._mineralFormLock = typeKey;
        applyTypeToItem(it, typeKey);
        applyQtyUnitToItem(it, picked._qtyUnit || 'SCU', true);
        if (isOffer) {
            state.create.categoryGroup = 'minerals';
            if (el.categorySelect) el.categorySelect.value = 'minerals';
            if (el.qualityInput) el.qualityInput.value = DEFAULT_QUALITY;
        } else {
            state.create.barterWantCategoryGroup = 'minerals';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'minerals';
            if (el.wantQualityInput) el.wantQualityInput.value = DEFAULT_QUALITY;
        }
        it.quality = DEFAULT_QUALITY;
        var mineralImg = picked.image && String(picked.image).indexOf('http') === 0
            ? picked.image
            : mineralCatalogImageUrl(it.componentId);
        rememberPickedCatalogImage(isOffer, it.componentId, mineralImg || null);
        if (isOffer) renderProductImage(it);
        else renderWantProductImage(it);
        syncTypeFieldsVisibility();
        syncMineralFormTypeSelect(typeKey, isOffer ? 'offer' : 'want');
        if (isOffer) syncQtyUnitUi();
    }

    var CATEGORY_GROUPS = [{ id: '', label: '全部' }].concat(
        Object.keys(SUBTYPES_BY_GROUP).map(function (id) {
            return { id: id, label: CATEGORY_LABELS[id] || id };
        }),
        [
            { id: 'gift', label: '礼物' },
            { id: 'lottery', label: '抽奖' },
        ]
    );

    var STATION_ZH = {
        'Port Olisar': '奥丽莎空间站',
        'Port Tressler': '特雷斯勒空间站',
        'Everus Harbor': '埃弗勒斯空间站',
        'Baijini Point': '拜基尼空间站',
        'Checkmate Station': '死局空间站',
        'Checkmate': '死局空间站',
        'Ruin Station': '废墟空间站',
        'Ruin': '废墟空间站',
        'Seraphim Station': '炽天使空间站',
        'Seraphim': '炽天使空间站',
        'Gaslight': '煤气灯空间站',
        "Rat's Nest": '鼠巢空间站',
        'Endgame': '终局空间站',
        'Starlight Service Station': '星光服务站',
        'Grim HEX': '六角湾',
        'GrimHEX': '六角湾',
        'Orison': '奥里森',
        'Lorville': '罗威尔',
        'Area18': '18区',
        'Area 18': '18区',
        'New Babbage': '新巴贝奇',
        'Levski': '列夫斯基',
        'Orbituary': '轨道讣闻站',
        'Dudley & Daughters': '达德利父女空间站',
        'Patch City': '补丁城',
        "Jackson's Swap": '杰克森交易站',
        'Pyro Gateway': '派罗星门',
        'Stanton Gateway': '斯坦顿星门',
        'HUR-L1 Green Glade Station': '赫-L1 绿色林地站',
        'HUR-L2 Faithful Dream Station': '赫-L2 坚贞梦想站',
        'HUR-L3 Thundering Express Station': '赫-L3 雷霆快车站',
        'HUR-L4 Melodic Fields Station': '赫-L4 旋律领域站',
        'HUR-L5 High Course Station': '赫-L5 高速路线站',
        'CRU-L1 Ambitious Dream Station': '十-L1 雄心伟梦站',
        'CRU-L4 Shallow Fields Station': '十-L4 轻浅田野站',
        'CRU-L5 Beautiful Glen Station': '十-L5 美丽峡谷站',
        'ARC-L1 Wide Forest Station': '弧-L1 广袤森林站',
        'ARC-L2 Lively Pathway Station': '弧-L2 活力小径站',
        'ARC-L3 Modern Express Station': '弧-L3 摩登快车站',
        'ARC-L4 Faint Glen Station': '弧-L4 黯淡幽谷站',
        'ARC-L5 Yellow Core Station': '弧-L5 黄色核心站',
        'MIC-L1 Shallow Frontier Station': '微-L1 浅边站',
        'MIC-L2 Long Forest Station': '微-L2 长林站',
        'MIC-L3 Endless Odyssey Station': '微-L3 无尽漫游站',
        'MIC-L4 Red Crossroads Station': '微-L4 红色十字路口站',
        'MIC-L5 Modern Icarus Station': '微-L5 现代伊卡洛斯站',
    };

    var SYSTEM_ZH = {
        Stanton: '斯坦顿',
        Pyro: '派罗',
        Nyx: '尼克斯',
    };

    var PLANET_ZH = {
        Hurston: '赫斯顿',
        Crusader: '十字军',
        ArcCorp: '弧陆',
        microTech: '微技',
        MicroTech: '微技',
        Yela: '耶拉',
        'Pyro I': '派罗 I',
        'Pyro IV': '派罗 IV',
        'Pyro V': '派罗 V',
        Bloom: '盛放星',
        Delamar: '德拉玛',
    };

    var MAJOR_STATIONS = [
        { name: '埃弗勒斯空间站', nameEn: 'Everus Harbor', system: 'Stanton', planet: 'Hurston' },
        { name: '罗威尔', nameEn: 'Lorville', system: 'Stanton', planet: 'Hurston' },
        { name: '赫-L1 绿色林地站', nameEn: 'HUR-L1 Green Glade Station', system: 'Stanton', planet: 'Hurston' },
        { name: '赫-L2 坚贞梦想站', nameEn: 'HUR-L2 Faithful Dream Station', system: 'Stanton', planet: 'Hurston' },
        { name: '赫-L3 雷霆快车站', nameEn: 'HUR-L3 Thundering Express Station', system: 'Stanton', planet: 'Hurston' },
        { name: '赫-L4 旋律领域站', nameEn: 'HUR-L4 Melodic Fields Station', system: 'Stanton', planet: 'Hurston' },
        { name: '赫-L5 高速路线站', nameEn: 'HUR-L5 High Course Station', system: 'Stanton', planet: 'Hurston' },
        { name: '炽天使空间站', nameEn: 'Seraphim Station', system: 'Stanton', planet: 'Crusader' },
        { name: '奥丽莎空间站', nameEn: 'Port Olisar', system: 'Stanton', planet: 'Crusader' },
        { name: '奥里森', nameEn: 'Orison', system: 'Stanton', planet: 'Crusader' },
        { name: '十-L1 雄心伟梦站', nameEn: 'CRU-L1 Ambitious Dream Station', system: 'Stanton', planet: 'Crusader' },
        { name: '十-L4 轻浅田野站', nameEn: 'CRU-L4 Shallow Fields Station', system: 'Stanton', planet: 'Crusader' },
        { name: '十-L5 美丽峡谷站', nameEn: 'CRU-L5 Beautiful Glen Station', system: 'Stanton', planet: 'Crusader' },
        { name: '六角湾', nameEn: 'Grim HEX', system: 'Stanton', planet: 'Yela' },
        { name: '拜基尼空间站', nameEn: 'Baijini Point', system: 'Stanton', planet: 'ArcCorp' },
        { name: '18区', nameEn: 'Area18', system: 'Stanton', planet: 'ArcCorp' },
        { name: '弧-L1 广袤森林站', nameEn: 'ARC-L1 Wide Forest Station', system: 'Stanton', planet: 'ArcCorp' },
        { name: '弧-L2 活力小径站', nameEn: 'ARC-L2 Lively Pathway Station', system: 'Stanton', planet: 'ArcCorp' },
        { name: '弧-L3 摩登快车站', nameEn: 'ARC-L3 Modern Express Station', system: 'Stanton', planet: 'ArcCorp' },
        { name: '弧-L4 黯淡幽谷站', nameEn: 'ARC-L4 Faint Glen Station', system: 'Stanton', planet: 'ArcCorp' },
        { name: '弧-L5 黄色核心站', nameEn: 'ARC-L5 Yellow Core Station', system: 'Stanton', planet: 'ArcCorp' },
        { name: '特雷斯勒空间站', nameEn: 'Port Tressler', system: 'Stanton', planet: 'microTech' },
        { name: '新巴贝奇', nameEn: 'New Babbage', system: 'Stanton', planet: 'microTech' },
        { name: '微-L1 浅边站', nameEn: 'MIC-L1 Shallow Frontier Station', system: 'Stanton', planet: 'microTech' },
        { name: '微-L2 长林站', nameEn: 'MIC-L2 Long Forest Station', system: 'Stanton', planet: 'microTech' },
        { name: '微-L3 无尽漫游站', nameEn: 'MIC-L3 Endless Odyssey Station', system: 'Stanton', planet: 'microTech' },
        { name: '微-L4 红色十字路口站', nameEn: 'MIC-L4 Red Crossroads Station', system: 'Stanton', planet: 'microTech' },
        { name: '微-L5 现代伊卡洛斯站', nameEn: 'MIC-L5 Modern Icarus Station', system: 'Stanton', planet: 'microTech' },
        { name: '派罗星门', nameEn: 'Pyro Gateway', system: 'Stanton', planet: '' },
        { name: '死局空间站', nameEn: 'Checkmate Station', system: 'Pyro', planet: 'Pyro I' },
        { name: '废墟空间站', nameEn: 'Ruin Station', system: 'Pyro', planet: 'Pyro IV' },
        { name: '煤气灯空间站', nameEn: 'Gaslight', system: 'Pyro', planet: 'Pyro V' },
        { name: '轨道讣闻站', nameEn: 'Orbituary', system: 'Pyro', planet: 'Pyro V' },
        { name: '鼠巢空间站', nameEn: "Rat's Nest", system: 'Pyro', planet: 'Pyro V' },
        { name: '终局空间站', nameEn: 'Endgame', system: 'Pyro', planet: 'Pyro I' },
        { name: '星光服务站', nameEn: 'Starlight Service Station', system: 'Pyro', planet: '' },
        { name: '补丁城', nameEn: 'Patch City', system: 'Pyro', planet: '' },
        { name: '达德利父女空间站', nameEn: 'Dudley & Daughters', system: 'Pyro', planet: '' },
        { name: '杰克森交易站', nameEn: "Jackson's Swap", system: 'Pyro', planet: '' },
        { name: '斯坦顿星门', nameEn: 'Stanton Gateway', system: 'Pyro', planet: '' },
        { name: '列夫斯基', nameEn: 'Levski', system: 'Nyx', planet: 'Delamar' },
        { name: '派罗星门', nameEn: 'Pyro Gateway', system: 'Nyx', planet: '' },
        { name: '斯坦顿星门', nameEn: 'Stanton Gateway', system: 'Nyx', planet: '' },
    ];

    var CART_SVG =
        '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M6 6h15l-1.5 9H7.5L6 6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<circle cx="9" cy="19" r="1.5" fill="currentColor"/>' +
        '<circle cx="17" cy="19" r="1.5" fill="currentColor"/>' +
        '<path d="M6 6L5 3H2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
        '</svg>';

    var DEFAULT_QUALITY = 500;

    function refreshNavLoginState() {
        try {
            var root = document.documentElement;
            if (isLoggedIn()) root.classList.add('auth-session-cached');
            else root.classList.remove('auth-session-cached');
        } catch (e) { /* ignore */ }
        var btn = document.getElementById('navLoginBtn');
        var guestWrap = document.getElementById('navLoginGuestWrap');
        var avatarWrap = document.getElementById('navLoginAvatarWrap');
        var img = document.getElementById('navUserAvatarImg');
        if (!btn || !guestWrap || !avatarWrap || !img) return;
        if (isLoggedIn()) {
            guestWrap.classList.add('is-hidden');
            avatarWrap.classList.remove('is-hidden');
            btn.classList.add('is-logged-in');
            btn.setAttribute('aria-label', '账户');
            img.src = absMediaUrl(loadSession() && loadSession().avatarUrl) || defaultAvatar();
            img.alt = '用户头像';
        } else {
            guestWrap.classList.remove('is-hidden');
            avatarWrap.classList.add('is-hidden');
            btn.classList.remove('is-logged-in');
            btn.setAttribute('aria-label', '登录或注册');
            img.removeAttribute('src');
            img.alt = '';
        }
    }

    var PAGE_SIZE_KEY = 'ussMarketPageSize';
    var PAGE_SIZES = [20, 40, 60];

    var state = {
        tab: 'all',
        categoryGroup: '',
        categoryType: '',
        searchQ: '',
        orders: [],
        loading: false,
        editingOrderId: null,
        page: 1,
        pageSize: 20,
        create: {
            tradeType: 'currency',
            orderType: 'sell',
            expireDays: 7,
            tradeTimeStart: '00:00',
            tradeTimeEnd: '23:59',
            categoryGroup: '',
            itemInfo: '',
            contact: '',
            contactPublic: false,
            location: null,
            items: [{ componentId: null, name: '', categoryGroup: null, typeKey: null, typeLabel: '', quantity: '', swapGiveQty: '', pricePerUnit: '', qtyUnit: '个', quality: DEFAULT_QUALITY, giftRedeemUrls: [''] }],
            autoImage: null,
            autoImageComponentId: null,
            userImage: null,
            existingImage: null,
            barterWant: { componentId: null, name: '', nameZh: null, nameEn: null, categoryGroup: null, typeKey: null, typeLabel: '', quantity: '', quality: DEFAULT_QUALITY },
            barterWantCategoryGroup: '',
            barterWantAutoImage: null,
            barterWantAutoComponentId: null,
            barterWantUserImage: null,
            barterWantExistingImage: null,
        },
    };

    var el = {};
    var searchTimer = null;
    var itemSuggestTimer = null;
    var itemSuggestController = null;
    var wantItemSuggestTimer = null;
    var wantItemSuggestController = null;
    var locSuggestTimer = null;

    function $(id) { return document.getElementById(id); }

    function joinUrl(path) {
        return String(API_BASE).replace(/\/$/, '') + path;
    }

    function loadSession() {
        if (window.UssAuthSessionSync && typeof window.UssAuthSessionSync.loadAuthSession === 'function') {
            return window.UssAuthSessionSync.loadAuthSession();
        }
        try {
            var raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
            if (raw) return JSON.parse(raw);
        } catch (e) { return null; }
        return null;
    }

    function isLoggedIn() {
        var s = loadSession();
        return !!(s && s.token);
    }

    function hasVerifiedRsiBind() {
        var s = loadSession();
        return !!(s && s.rsiBindLocked);
    }

    function openRsiBindPanel() {
        if (typeof window.openRsiBindSettings === 'function') {
            window.openRsiBindSettings();
            return;
        }
        if (typeof window.openAccountSettings === 'function') {
            window.openAccountSettings();
            if (typeof window.showAccountSettingsPanel === 'function') {
                window.showAccountSettingsPanel('rsi');
            }
        }
    }

    function ensureRsiBindThen(next) {
        if (typeof next !== 'function') return;
        if (hasVerifiedRsiBind()) {
            next();
            return;
        }
        askConfirm({
            title: '需要 RSI 绑定',
            message: '发布挂单前须先完成 RSI 绑定（验证公民 Handle）。绑定完成后即可挂单。',
            confirmText: '去绑定',
            cancelText: '取消',
        }).then(function (ok) {
            if (ok) openRsiBindPanel();
        });
    }

    function apiErrorText(data, fallback) {
        if (data && data.code && window.UssApiError && typeof window.UssApiError.formatUserError === 'function') {
            var hinted = window.UssApiError.formatUserError(data.code);
            if (hinted) return hinted;
        }
        return (data && data.message) || fallback;
    }

    function accountEmail() {
        var s = loadSession();
        return s && s.email ? String(s.email).trim() : '';
    }

    function authHeaders() {
        var s = loadSession();
        if (!s || !s.token) return {};
        return { Authorization: 'Bearer ' + s.token };
    }

    function absMediaUrl(rel) {
        if (!rel) return '';
        var s = String(rel);
        if (/^data:/i.test(s) || /^blob:/i.test(s)) return s;
        if (/^https?:\/\//i.test(s)) {
            try {
                var abs = new URL(s);
                if (/\/(?:api\/market\/uploads|market-uploads)\//i.test(abs.pathname)) {
                    return joinUrl('/api/market/uploads/' + abs.pathname.split('/').pop());
                }
            } catch (e) { /* keep original */ }
            return s;
        }
        if (/\/(?:api\/market\/uploads|market-uploads)\//i.test(s)) {
            return joinUrl('/api/market/uploads/' + s.split('/').pop().split('?')[0]);
        }
        return joinUrl(s.charAt(0) === '/' ? s : '/' + s);
    }

    function hqPointsImageUrl() {
        return joinUrl('/api/market/other-images/uss-hq-points');
    }

    function otherItemSlug(componentId) {
        var id = String(componentId || '');
        if (id.indexOf('other:') !== 0) return '';
        return id.slice('other:'.length).trim();
    }

    function otherItemImageUrl(componentId) {
        var slug = otherItemSlug(componentId);
        if (!slug) return '';
        return joinUrl('/api/market/other-images/' + encodeURIComponent(slug));
    }

    function componentImageUrl(componentId, size) {
        if (!componentId) return '';
        if (String(componentId) === 'uss-hq-points') return hqPointsImageUrl();
        if (otherItemSlug(componentId)) return otherItemImageUrl(componentId);
        if (mineralComponentSlug(componentId)) {
            return mineralCatalogImageUrl(componentId);
        }
        var path = '/api/sc/components/image/' + encodeURIComponent(componentId);
        if (size === 'thumb') path += '?size=thumb';
        return joinUrl(path);
    }

    function marketThumbUrl(url) {
        var u = String(url || '').trim();
        if (!u) return '';
        if (/\/api\/sc\/components\/image\//.test(u) || /\/api\/market\/other-images\//i.test(u)) {
            if (/[?&]size=/.test(u)) return u;
            return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'size=thumb';
        }
        if (/\/(?:api\/market\/uploads|market-uploads)\//i.test(u) && !/-thumb\./i.test(u)) {
            return u.replace(/\.(webp|jpe?g|png|gif)(\?|$)/i, '-thumb.webp$2');
        }
        return u;
    }

    function marketOriginalUrl(url) {
        var u = String(url || '').trim();
        if (!u) return '';
        u = u.replace(/([?&])size=thumb(&|$)/, function (_, sep, tail) {
            if (tail === '&') return sep;
            return '';
        }).replace(/[?&]$/, '');
        return u.replace(/-thumb\.(webp|jpe?g|png|gif)(\?|$)/i, '.$1$2');
    }

    function defaultAvatar() {
        return window.USS_DEFAULT_AVATAR || 'default-avatar.webp';
    }

    function escapeHtml(s) {
        if (s == null) return '';
        return String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatTradeCount(seller) {
        var n = seller && seller.completedTradeCount != null ? Number(seller.completedTradeCount) : 0;
        if (!Number.isFinite(n) || n < 0) n = 0;
        return n;
    }

    function maskAuthorName(raw) {
        var s = String(raw || '').trim();
        if (!s || s === '—') return { display: '—', full: '' };
        if (s.length === 1) return { display: '*', full: s };
        if (s.length === 2) return { display: s.charAt(0) + '*', full: s };
        if (s.length <= 4) return { display: s.charAt(0) + '**' + s.charAt(s.length - 1), full: s };
        return { display: s.slice(0, 2) + '***' + s.slice(-1), full: s };
    }

    function listingWatermarkText(order) {
        if (!order) return '';
        var seller = getSeller(order) || {};
        var raw = String(seller.bindingId || order.bindingId || order.authorHandle || '').trim();
        if (!raw || raw === '—') return '';
        var revealed = isOwnOrder(order) || (!!seller.contactRevealed && !isPrivilegedSession());
        return revealed ? raw : maskAuthorName(raw).display;
    }

    function openListingLightbox(src, order) {
        if (!src) return;
        if (!window.UssCommunityImageLightbox || typeof window.UssCommunityImageLightbox.open !== 'function') return;
        window.UssCommunityImageLightbox.open(marketOriginalUrl(src), {
            watermark: listingWatermarkText(order),
        });
    }

    function maskSidDisplay(sid) {
        var s = String(sid || '').trim();
        if (!s) return '';
        if (s.length === 1) return '*';
        if (s.length === 2) return s.charAt(0) + '*';
        if (s.indexOf('*') !== -1) return s;
        return s.charAt(0) + '***';
    }

    function maskEmailDisplay(email) {
        var s = String(email || '').trim();
        if (!s) return '';
        var at = s.indexOf('@');
        if (at < 1) {
            if (s.length <= 2) return s.charAt(0) + '***';
            return s.slice(0, 2) + '****';
        }
        var local = s.slice(0, at);
        var domain = s.slice(at);
        if (local.length <= 2) return local.charAt(0) + '***' + domain;
        return local.slice(0, 2) + '****' + domain;
    }

    function renderCardFooterHtml(order, seller, avatarUrl, opts) {
        opts = opts || {};
        var masked = maskAuthorName(order.authorHandle || (order.seller && order.seller.bindingId) || '—');
        var it0 = (order.items && order.items[0]) || {};
        var loc = (order.location && order.location.name) || '未指定地点';
        var qty = it0.quantity || 1;
        var leftChips = '';
        if (order.isFleetMember) {
            leftChips += '<span class="market-footer-chip market-footer-chip--fleet" title="舰队成员">舰队</span>';
        }
        leftChips +=
            '<span class="market-footer-chip market-footer-chip--trade" title="已完成交易数">交易：' +
            escapeHtml(formatTradeCount(seller)) +
            '</span>';
        var rightChips =
            '<span class="market-footer-chip market-footer-chip--loc" title="' + escapeHtml(loc) + '">' +
            '<span class="market-footer-chip__k">位置</span>' +
            '<span class="market-footer-chip__marquee"><span>' + escapeHtml(loc) + '</span></span>' +
            '</span>';
        if (order.tradeType !== 'barter') {
            rightChips +=
                '<span class="market-footer-chip" title="库存"><span class="market-footer-chip__k">库存</span>' +
                escapeHtml(String(qty)) +
                '</span>';
        }
        var manageCls = opts.manage ? ' market-card__footer--manage' : '';
        var avatarHandle = String(
            (order && order.bindingId) ||
                (order && order.authorHandle) ||
                (seller && seller.bindingId) ||
                ''
        )
            .trim()
            .toLowerCase();
        return (
            '<div class="market-card__footer' +
            manageCls +
            '">' +
            '<div class="market-card__footer-head">' +
            '<img class="market-card__avatar" src="' +
            escapeHtml(avatarUrl) +
            '" alt=""' +
            (avatarHandle ? ' data-avatar-handle="' + escapeHtml(avatarHandle) + '"' : '') +
            '>' +
            '<span class="market-card__author-name">' +
            escapeHtml(masked.display) +
            '</span>' +
            '</div>' +
            '<div class="market-card__footer-tags">' +
            '<div class="market-card__footer-tags-left">' +
            leftChips +
            '</div>' +
            '<div class="market-card__footer-tags-right">' +
            rightChips +
            '</div>' +
            '</div></div>'
        );
    }

    var LEGACY_NAV_GROUP = {
        fps_armor: 'armor',
        fps_weapon: 'personal_weapons',
        fps_magazine: 'personal_weapons',
        component: 'systems',
        weapon: 'vehicle_weapons',
    };

    var LEGACY_TYPE_KEY = {
        armor_helmet: 'armor_helmets',
    };

    var CATALOG_TYPE_TO_LISTING = {
        cooling: 'coolers',
        power: 'power_plants',
        shield: 'shield_generators',
        quantum: 'quantum_drives',
        jump: 'jump_modules',
        radar: 'radar',
        ship_weapon: 'guns',
        ship_missile: 'missiles',
        missile_rack: 'missile_racks',
        ship_turret: 'turrets',
        ship_emp: 'guns',
        mining_laser: 'mining_laser_heads',
        ship_module: 'mining_modules',
        salvage_scraper: 'scraper_beams',
        fuel_nozzle: 'fuel_nozzle',
        armor_helmet: 'armor_helmets',
        armor_torso: 'armor_torso',
        armor_legs: 'armor_legs',
        armor_arms: 'armor_arms',
        armor_backpack: 'armor_backpacks',
        armor_undersuit: 'undersuits',
        personal_weapon: 'personal_weapons',
        weapon_pistol: 'personal_weapons',
        weapon_smg: 'personal_weapons',
        weapon_rifle: 'personal_weapons',
        weapon_sniper: 'personal_weapons',
        weapon_shotgun: 'personal_weapons',
        weapon_lmg: 'personal_weapons',
        weapon_launcher: 'personal_weapons',
        weapon_crossbow: 'personal_weapons',
        weapon_throwable: 'personal_weapons',
        weapon_melee: 'personal_weapons',
        weapon_misc: 'personal_weapons',
        magazine: 'attachments',
        attachment_ironsight: 'attachments',
        attachment_barrel: 'attachments',
        attachment_bottom: 'attachments',
        attachment_utility: 'attachments',
        attachment_missile: 'attachments',
        attachment_other: 'attachments',
    };

    function listingTypeKey(typeKey) {
        var t = canonicalTypeKey(typeKey);
        if (!t) return '';
        if (CATALOG_TYPE_TO_LISTING[t]) return CATALOG_TYPE_TO_LISTING[t];
        if (TYPE_TO_NAV_GROUP[t]) return t;
        return '';
    }

    function navGroupOf(group) {
        var g = String(group || '').trim();
        return LEGACY_NAV_GROUP[g] || g;
    }

    function canonicalTypeKey(typeKey) {
        var t = String(typeKey || '').trim();
        return LEGACY_TYPE_KEY[t] || t;
    }

    function marketGroupFromRaw(raw) {
        if (raw === 'mining' || raw === 'salvage' || raw === 'fuel_nozzle' || raw === 'module') {
            return 'other';
        }
        return navGroupOf(raw) || null;
    }

    function inferNavGroupFromType(typeKey) {
        var t = String(typeKey || '').trim();
        if (!t) return null;
        return marketGroupFromRaw(catalogTypeGroup[t] || TYPE_TO_NAV_GROUP[t] || null);
    }

    function subtypesForGroup(group) {
        var g = String(group || '').trim();
        if (!g || g === 'gift' || g === 'lottery' || g === 'hq_points' || g === 'other') return [];
        return (SUBTYPES_BY_GROUP[g] || []).slice();
    }

    function typeLabelOf(typeKey) {
        var t = String(typeKey || '').trim();
        if (!t) return '';
        return TYPE_LABELS[t] || t;
    }

    function typeKeyFromLabel(label) {
        var lab = String(label || '').trim();
        if (!lab) return '';
        if (TYPE_LABELS[lab]) return lab;
        var keys = Object.keys(TYPE_LABELS);
        var i;
        for (i = 0; i < keys.length; i += 1) {
            if (TYPE_LABELS[keys[i]] === lab) return keys[i];
        }
        return '';
    }

    function listingTypeKeyOf(it) {
        if (!it) return '';
        var key = canonicalTypeKey(it.typeKey);
        if (key && (TYPE_LABELS[key] || TYPE_TO_NAV_GROUP[key])) return key;
        return typeKeyFromLabel(it.typeLabel || it.typeKey);
    }

    function fillTypeSelect(selectEl, group, selected) {
        if (!selectEl) return;
        var types = subtypesForGroup(group);
        var cur = listingTypeKeyOf({ typeKey: selected, typeLabel: selected });
        var html = '<option value="">请选择子分类</option>';
        if (!String(group || '').trim()) {
            Object.keys(SUBTYPES_BY_GROUP).forEach(function (id) {
                var list = SUBTYPES_BY_GROUP[id] || [];
                if (!list.length) return;
                html += '<optgroup label="' + escapeHtml(CATEGORY_LABELS[id] || id) + '">';
                list.forEach(function (key) {
                    html += '<option value="' + escapeHtml(key) + '"' + (key === cur ? ' selected' : '') + '>' +
                        escapeHtml(typeLabelOf(key)) + '</option>';
                });
                html += '</optgroup>';
            });
        } else {
            types.forEach(function (key) {
                html += '<option value="' + escapeHtml(key) + '"' + (key === cur ? ' selected' : '') + '>' +
                    escapeHtml(typeLabelOf(key)) + '</option>';
            });
        }
        selectEl.innerHTML = html;
        if (cur) selectEl.value = cur;
        else selectEl.value = '';
        paintCategoryChips(selectEl, chipSegForSelect(selectEl));
    }

    function chipSegForSelect(selectEl) {
        if (!selectEl || !el) return null;
        if (selectEl === el.categorySelect) return el.categorySeg;
        if (selectEl === el.typeSelect) return el.typeSeg;
        if (selectEl === el.wantCategorySelect) return el.wantCategorySeg;
        if (selectEl === el.wantTypeSelect) return el.wantTypeSeg;
        return null;
    }

    function paintCategoryChips(selectEl, segEl) {
        if (!selectEl || !segEl) return;
        var html = '';
        Array.prototype.forEach.call(selectEl.options, function (opt) {
            if (!opt.value || opt.hidden) return;
            var active = selectEl.value === opt.value ? ' is-active' : '';
            html += '<button type="button" data-value="' + escapeHtml(opt.value) + '" class="' + active.trim() + '">' +
                escapeHtml(opt.textContent || '') + '</button>';
        });
        segEl.innerHTML = html;
    }

    function fillMainCategorySelect(selectEl, withSpecial) {
        if (!selectEl) return;
        var cur = selectEl.value;
        var html = '<option value="">请选择分类</option>';
        Object.keys(SUBTYPES_BY_GROUP).forEach(function (id) {
            if (id === 'other') return;
            html += '<option value="' + id + '">' + escapeHtml(CATEGORY_LABELS[id] || id) + '</option>';
        });
        if (withSpecial) {
            html += '<option value="gift" id="marketGiftCategoryOption" hidden>礼物</option>';
            html += '<option value="lottery" id="marketLotteryCategoryOption" hidden>抽奖</option>';
        }
        html += '<option value="other">其他</option>';
        html += '<option value="hq_points">签到积分</option>';
        selectEl.innerHTML = html;
        if (cur) selectEl.value = cur;
    }

    function fillMainCategorySelects() {
        fillMainCategorySelect(el.categorySelect, true);
        fillMainCategorySelect(el.wantCategorySelect, false);
        el.giftCategoryOption = document.getElementById('marketGiftCategoryOption');
        el.lotteryCategoryOption = document.getElementById('marketLotteryCategoryOption');
    }

    function paintAllCategoryChips() {
        paintCategoryChips(el.categorySelect, el.categorySeg);
        paintCategoryChips(el.typeSelect, el.typeSeg);
        paintCategoryChips(el.wantCategorySelect, el.wantCategorySeg);
        paintCategoryChips(el.wantTypeSelect, el.wantTypeSeg);
    }

    function bindCategoryChips(selectEl, segEl) {
        if (!selectEl || !segEl || segEl._chipBound) return;
        segEl._chipBound = true;
        segEl.addEventListener('click', function (ev) {
            var btn = ev.target && ev.target.closest ? ev.target.closest('button[data-value]') : null;
            if (!btn || !segEl.contains(btn)) return;
            selectEl.value = btn.getAttribute('data-value') || '';
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            paintCategoryChips(selectEl, segEl);
        });
    }

    function syncTypeFieldsVisibility() {
        var offerGroup = state.create.categoryGroup || '';
        var wantGroup = state.create.barterWantCategoryGroup || '';
        var offerSpecial = offerGroup === 'gift' || offerGroup === 'lottery' || offerGroup === 'hq_points' || offerGroup === 'other';
        var wantSpecial = wantGroup === 'hq_points' || wantGroup === 'other';
        if (el.typeField) el.typeField.hidden = offerSpecial;
        if (el.wantTypeField) el.wantTypeField.hidden = state.create.tradeType !== 'barter' || wantSpecial;
        fillTypeSelect(el.typeSelect, offerGroup, currentItem().typeKey);
        fillTypeSelect(el.wantTypeSelect, wantGroup, currentWantItem().typeKey);
    }

    function applyTypeToItem(it, typeKey) {
        if (!it) return;
        var key = String(typeKey || '').trim();
        it.typeKey = key || null;
        it.typeLabel = key ? typeLabelOf(key) : '';
    }

    function uniqueSuggestItems(items) {
        var seen = Object.create(null);
        var out = [];
        (items || []).forEach(function (it) {
            var id = String((it && (it.id_item || it.uuid || it.componentId)) || '');
            if (!id || seen[id]) return;
            seen[id] = 1;
            out.push(it);
        });
        return out;
    }

    function loadComponentCatalogTypes() {
        fetch(joinUrl('/api/sc/components/types'))
            .then(function (r) { return r.json(); })
            .then(function (data) {
                var types = (data && data.types) || {};
                var next = {};
                Object.keys(types).forEach(function (k) {
                    var t = types[k];
                    if (t && t.group) next[k] = t.group;
                });
                catalogTypeGroup = next;
            })
            .catch(function () {});
    }

    function looksLikeCjk(s) {
        return /[\u4e00-\u9fff]/.test(String(s || ''));
    }

    function catalogOriginalEnglish(src) {
        if (!src) return '';
        var en = String(src.name_en || src.nameEn || '').trim();
        if (en && !looksLikeCjk(en)) return en;
        var name = String(src.name || '').trim();
        var zh = String(src.name_zh || src.nameZh || '').trim();
        if (name && !looksLikeCjk(name) && name !== zh) return name;
        return '';
    }

    function catalogOriginalChinese(src) {
        if (!src) return '';
        var zh = String(src.name_zh || src.nameZh || '').trim();
        if (zh) return zh;
        var name = String(src.name || '').trim();
        if (looksLikeCjk(name)) return name;
        return '';
    }

    function assignCatalogItemNames(it, picked) {
        if (!it) return;
        var en = catalogOriginalEnglish(picked);
        var zh = catalogOriginalChinese(picked);
        var fallback = String((picked && (picked.name || picked.id_item)) || '').trim();
        it.nameEn = en || null;
        it.nameZh = zh || null;
        it.name = en || zh || fallback;
    }

    function itemChineseName(it) {
        if (!it) return '';
        var zh = String(it.nameZh || it.name_zh || '').trim();
        if (zh) return zh;
        var name = String(it.name || '').trim();
        var mashed = name.match(/^(.*)\s+\(([^()]+)\)\s*$/);
        if (mashed && looksLikeCjk(mashed[1])) return mashed[1].trim();
        if (looksLikeCjk(name)) return name;
        return '';
    }

    function extractStoredEnglish(it) {
        if (!it) return '';
        var en = String(it.nameEn || it.name_en || '').trim();
        if (en && !looksLikeCjk(en)) return en;
        var name = String(it.name || '').trim();
        var zh = String(it.nameZh || it.name_zh || '').trim();
        var mashed = name.match(/^(.*)\s+\(([^()]+)\)\s*$/);
        if (mashed) {
            var inner = mashed[2].trim();
            var outer = mashed[1].trim();
            if (inner && !looksLikeCjk(inner) && (!zh || outer === zh)) return inner;
        }
        if (name && !looksLikeCjk(name) && name !== zh) return name;
        var slug = mineralComponentSlug(it.componentId);
        if (slug && mineralNameEnBySlug && mineralNameEnBySlug[slug]) {
            return mineralNameEnBySlug[slug];
        }
        return '';
    }

    function itemDisplayName(it) {
        if (!it) return '';
        if (it._hqPoints || isHqPointsItem(it)) return '签到积分';
        var zh = catalogOriginalChinese(it);
        var en = catalogOriginalEnglish(it);
        if (zh && en && zh !== en) return zh + ' (' + en + ')';
        return zh || en || String(it.name || '').trim();
    }

    function itemTypeLabel(it) {
        return (it && (it.type_label_zh || it.type_label || it.type)) || '';
    }

    function itemComponentId(it) {
        if (!it) return null;
        return it.id_item || it.componentId || it.id || null;
    }

    function isOtherCategory(group) {
        var g = String(group || '').trim();
        if (!g) return true;
        if (g === 'other') return true;
        if (g === 'hq_points' || g === 'gift' || g === 'lottery') return false;
        return !MAIN_CATEGORY_GROUPS[g];
    }

    function categoryLabel(group) {
        var g = String(group || '').trim();
        if (g === 'hq_points') return '签到积分';
        if (g === 'minerals') return '矿物';
        if (isOtherCategory(group)) return '其他';
        return CATEGORY_LABELS[group] || '其他';
    }

    function normalizeQuality(value) {
        if (value === '' || value == null) return DEFAULT_QUALITY;
        var n = Number(value);
        if (!Number.isFinite(n)) return DEFAULT_QUALITY;
        return Math.max(0, Math.min(1000, Math.round(n)));
    }

    function itemQuality(it) {
        return normalizeQuality(it && it.quality != null ? it.quality : DEFAULT_QUALITY);
    }

    function isSuperAdminSession() {
        var s = loadSession();
        return !!(s && s.isSuperAdmin);
    }

    function isPrivilegedSession() {
        var s = loadSession();
        return !!(s && (s.isSuperAdmin || s.isAdmin));
    }

    function isGiftItem(it) {
        if (!it) return false;
        if (String(it.componentId || '').trim() === 'uss-gift') return true;
        return String(it.categoryGroup || '').trim() === 'gift';
    }

    function isGiftListing(order) {
        if (!order || order.tradeType !== 'barter') return false;
        if (order.giftListing) return true;
        if (!order.items) return false;
        return isGiftItem(order.items[0]);
    }

    function sessionEmailVerified() {
        var s = loadSession();
        return !!(s && s.emailVerified);
    }

    function isHqPointsItem(it) {
        if (!it) return false;
        if (String(it.componentId || '').trim() === 'uss-hq-points') return true;
        var n = String(it.name || it.nameZh || '').replace(/\s+/g, '');
        return n === '积分' || n === '签到积分' || n === 'USS总部积分' || n === 'USS总部签到积分';
    }

    function isHqPointsListing(order) {
        if (!order || order.tradeType !== 'barter' || !order.items) return false;
        return isHqPointsItem(order.items[0]) || isHqPointsItem(order.items[1]);
    }

    function isFleetExclusiveListing(order) {
        if (!order) return false;
        if (String(order.tradeType || '') === 'lottery') {
            var audience = order.lottery && order.lottery.audience;
            return audience !== 'public';
        }
        return isHqPointsListing(order);
    }

    function hqPointsSuggestItem() {
        return {
            id_item: 'uss-hq-points',
            name: '积分',
            name_zh: '签到积分',
            type: 'hq_points',
            type_label_zh: '签到积分',
            _hqPoints: true,
        };
    }

    function withHqPointsSuggest(q, items) {
        var list = Array.isArray(items) ? items.slice() : [];
        if (!isSuperAdminSession() || state.create.tradeType !== 'barter') return list;
        var t = String(q || '').trim();
        if (!t || t.indexOf('积分') < 0) return list;
        list.unshift(hqPointsSuggestItem());
        return list;
    }

    function coerceTypedHqPoints(it) {
        if (!it || !isSuperAdminSession() || state.create.tradeType !== 'barter') return it;
        if (!isHqPointsItem(it) && String(it.name || '').trim() !== '积分') return it;
        it.componentId = 'uss-hq-points';
        it.name = '积分';
        it.nameZh = '签到积分';
        it.categoryGroup = 'hq_points';
        it.typeLabel = '签到积分';
        return it;
    }

    function itemPublicName(it) {
        if (!it) return '';
        if (isHqPointsItem(it)) return '签到积分';
        var zh = itemChineseName(it);
        var en = extractStoredEnglish(it);
        if (zh && en && zh !== en) return zh + ' (' + en + ')';
        return zh || en || String(it.name || '').trim();
    }

    function itemPublicNameHtml(it) {
        if (!it) return '';
        if (isHqPointsItem(it)) return escapeHtml('签到积分');
        var zh = itemChineseName(it);
        var en = extractStoredEnglish(it);
        if (zh && en && zh !== en) {
            return escapeHtml(zh) + ' <span class="market-name-en">(' + escapeHtml(en) + ')</span>';
        }
        return escapeHtml(zh || en || String(it.name || '').trim());
    }

    function itemInputDisplayName(it) {
        if (!it) return '';
        if (isHqPointsItem(it)) return '积分';
        return itemPublicName(it);
    }

    function applyMineralCatalogEnglish(it) {
        if (!it) return false;
        var slug = mineralComponentSlug(it.componentId);
        if (!slug || !mineralNameEnBySlug) return false;
        var en = String(mineralNameEnBySlug[slug] || '').trim();
        if (!en) return false;
        it.nameEn = en;
        if (!it.name || looksLikeCjk(it.name)) it.name = en;
        return true;
    }

    function refreshFormItemNamesFromCatalog() {
        if (applyMineralCatalogEnglish(currentItem()) && el.itemInput) {
            el.itemInput.value = itemInputDisplayName(currentItem());
        }
        if (applyMineralCatalogEnglish(currentWantItem()) && el.wantItemInput) {
            el.wantItemInput.value = itemInputDisplayName(currentWantItem());
        }
    }

    function itemSwapQty(it) {
        if (!it) return 1;
        if (isHqPointsItem(it)) {
            var givePts = parseInt(it.swapGiveQty, 10);
            if (Number.isFinite(givePts) && givePts >= 1) return givePts;
            return Math.max(1, parseInt(it.hqPointsAmount, 10) || 1);
        }
        var give = parseInt(it.swapGiveQty, 10);
        if (Number.isFinite(give) && give >= 1) return give;
        return 1;
    }

    function itemStockQty(it) {
        return Math.max(0, Math.floor(Number(it && it.quantity) || 0));
    }

    function maxPurchaseLotsOf(order) {
        var it = (order && order.items && order.items[0]) || {};
        var stock = itemStockQty(it);
        if (stock < 1) return 0;
        if (order && order.tradeType === 'lottery') return stock;
        var give = itemSwapQty(it);
        if (order && (order.tradeType === 'barter' || order.tradeType === 'currency')) {
            if (isGiftItem(it)) return stock >= 1 ? 1 : 0;
            if (isHqPointsItem(it)) {
                if (stock === 1 && !(Number(it.swapGiveQty) >= 1) && (Number(it.hqPointsAmount) || 0) > 1) {
                    return 1;
                }
                return Math.floor(stock / Math.max(1, give));
            }
            return Math.floor(stock / Math.max(1, give));
        }
        return stock;
    }

    function listingHeadline(order) {
        if (order && order.tradeType === 'barter') {
            var offerName = itemPublicName((order.items && order.items[0]) || {});
            var wantName = itemPublicName((order.items && order.items[1]) || {});
            if (offerName && wantName) return offerName + ' 互换 ' + wantName;
            return offerName || wantName || '物品互换';
        }
        return primaryItemName(order);
    }

    function listingHeadlineHtml(order) {
        if (order && order.tradeType === 'barter') {
            var offerName = itemPublicNameHtml((order.items && order.items[0]) || {});
            var wantName = itemPublicNameHtml((order.items && order.items[1]) || {});
            if (offerName && wantName) return offerName + ' 互换 ' + wantName;
            return offerName || wantName || '物品互换';
        }
        var it = (order && order.items && order.items[0]) || {};
        return itemPublicNameHtml(it) || '未填物品';
    }

    function formatQualityBrief(order) {
        var it = (order.items && order.items[0]) || {};
        if (order && order.tradeType === 'lottery') {
            var lot = order.lottery || {};
            var left = lot.remaining != null ? lot.remaining : (lot.prizeCount || it.quantity || 1);
            return '剩余 ' + left + '/' + (lot.prizeCount || it.quantity || 1);
        }
        if (order && order.tradeType === 'barter') {
            var want = (order.items && order.items[1]) || {};
            return '×' + String(itemSwapQty(it)) + ' → ×' + String(itemSwapQty(want));
        }
        return '品质 ' + itemQuality(it);
    }

    function formatLotteryClock(iso) {
        var t = Date.parse(iso || '');
        if (!Number.isFinite(t)) return '时间未定';
        var d = new Date(t);
        function pad(n) { return String(n).padStart(2, '0'); }
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    }

    function lotteryActionState(order) {
        var lot = (order && order.lottery) || {};
        if (lot.viewerWon) return { text: '已中奖', disabled: true };
        if (lot.mode === 'scheduled' && lot.drawnAt) return { text: '已开奖', disabled: true };
        if (lot.mode === 'scheduled' && lot.viewerEntered) return { text: '已参与，等待开奖', disabled: true };
        if (lot.mode === 'instant' && (Number(lot.remaining) || 0) < 1) return { text: '已抽完', disabled: true };
        if (lot.mode === 'scheduled') return { text: '参与抽奖', disabled: false };
        return { text: '立即抽奖', disabled: false };
    }

    function formatCompactAuec(amount) {
        var v = Number(amount);
        if (!Number.isFinite(v)) return '—';
        var sign = v < 0 ? '-' : '';
        var abs = Math.abs(v);
        function trim(x) {
            var r = Math.round(x * 10) / 10;
            if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
            return r.toFixed(1);
        }
        if (abs >= 1e6) return sign + trim(abs / 1e6) + 'M aUEC';
        if (abs >= 1e3) return sign + trim(abs / 1e3) + 'K aUEC';
        return sign + String(Math.round(abs)) + ' aUEC';
    }

    function priceLineHtml(text) {
        return escapeHtml(String(text || '')).replace(/aUEC/g, '<span class="market-detail__auec">aUEC</span>');
    }

    function formatPrice(order) {
        if (order.tradeType === 'lottery') {
            var lot = order.lottery || {};
            if (lot.mode === 'scheduled') return '定时开奖 · ' + formatLotteryClock(lot.drawAt);
            var prob = lot.probability != null ? lot.probability : '';
            return '即抽即开 · 概率 ' + prob + '%';
        }
        if (order.tradeType === 'barter') {
            var want = (order.items && order.items[1]) || {};
            var offer = (order.items && order.items[0]) || {};
            return '给出 ×' + String(itemSwapQty(offer)) + ' · 换取 ×' + String(itemSwapQty(want));
        }
        var item = (order.items && order.items[0]) || {};
        if (item.pricePerUnit == null) return '面议';
        return Number(item.pricePerUnit).toLocaleString('zh-CN') + ' aUEC';
    }

    /** 列表卡片用简写金额；详情仍用 formatPrice 完整数字 */
    function formatPriceCard(order) {
        if (order.tradeType === 'lottery' || order.tradeType === 'barter') return formatPrice(order);
        var item = (order.items && order.items[0]) || {};
        if (item.pricePerUnit == null) return '面议';
        return formatCompactAuec(item.pricePerUnit);
    }

    function formatPriceTotal(order, lots) {
        if (order.tradeType === 'barter') return formatPrice(order);
        var item = (order.items && order.items[0]) || {};
        if (item.pricePerUnit == null) return '面议';
        var lotN = Math.max(1, Math.floor(Number(lots) || 1));
        var give = itemSwapQty(item);
        var pieces = lotN * Math.max(1, give);
        var unit = Number(item.pricePerUnit);
        var total = unit * pieces;
        if (pieces <= 1) return unit.toLocaleString('zh-CN') + ' aUEC';
        return (
            unit.toLocaleString('zh-CN') +
            ' aUEC × ' +
            pieces +
            ' = ' +
            total.toLocaleString('zh-CN') +
            ' aUEC'
        );
    }

    function wantItemName(order) {
        return itemPublicName((order.items && order.items[1]) || {});
    }

    function wantImageSrc(order) {
        var it1 = (order.items && order.items[1]) || {};
        if (order.images && order.images[1]) return absMediaUrl(order.images[1]);
        if (isHqPointsItem(it1)) return hqPointsImageUrl();
        if (it1.componentId) return componentImageUrl(it1.componentId);
        return '';
    }

    function emptyBarterWant() {
        return {
            componentId: null,
            name: '',
            nameZh: null,
            nameEn: null,
            categoryGroup: null,
            typeKey: null,
            typeLabel: '',
            quantity: '',
            quality: DEFAULT_QUALITY,
        };
    }

    function currentWantItem() {
        if (!state.create.barterWant) state.create.barterWant = emptyBarterWant();
        return state.create.barterWant;
    }

    function formatExpires(iso) {
        if (!iso) return '无限';
        var t = Date.parse(iso);
        if (!Number.isFinite(t)) return '无限';
        var d = Math.max(0, Math.ceil((t - Date.now()) / 86400000));
        return d + ' 天';
    }

    function formatDateMinute(iso) {
        if (!iso) return '';
        var t = Date.parse(String(iso));
        if (!Number.isFinite(t)) return '';
        var d = new Date(t);
        function pad(n) { return n < 10 ? '0' + n : String(n); }
        return (
            d.getFullYear() +
            '-' + pad(d.getMonth() + 1) +
            '-' + pad(d.getDate()) +
            ' ' + pad(d.getHours()) +
            ':' + pad(d.getMinutes())
        );
    }

    function formatDateShort(iso) {
        if (!iso) return '';
        var t = Date.parse(String(iso));
        if (!Number.isFinite(t)) return '';
        var d = new Date(t);
        var day = d.getDate();
        return (d.getMonth() + 1) + '-' + (day < 10 ? '0' + day : String(day));
    }

    function formatDateYmd(iso) {
        if (!iso) return '';
        var t = Date.parse(String(iso));
        if (!Number.isFinite(t)) return '';
        var d = new Date(t);
        return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    }

    function dateTimeHtml(iso, extraClass) {
        var day = formatDateYmd(iso);
        if (!day) return '';
        var cls = 'market-datetime' + (extraClass ? ' ' + extraClass : '');
        return (
            '<time class="' + cls + '" datetime="' + escapeHtml(String(iso)) + '">' +
            escapeHtml(day) +
            '</time>'
        );
    }

    function timeLineHtml(label, iso) {
        var stamp = dateTimeHtml(iso);
        if (!stamp) return '';
        return (
            '<p class="market-time-line">' +
            '<span class="market-time-line__label">' + escapeHtml(label) + '</span>' +
            stamp +
            '</p>'
        );
    }

    function isSameMinute(a, b) {
        var left = formatDateMinute(a);
        var right = formatDateMinute(b);
        return !!(left && right && left === right);
    }

    function listingUpdatedAt(order) {
        if (!order) return '';
        if (isSameMinute(order.updatedAt, order.createdAt)) return '';
        return order.updatedAt || '';
    }

    function primaryItemName(order) {
        var it = (order.items && order.items[0]) || {};
        return itemPublicName(it) || '未填物品';
    }

    function primaryCategory(order) {
        var it = (order.items && order.items[0]) || {};
        var main = categoryLabel(it.categoryGroup);
        var sub = String(it.typeLabel || typeLabelOf(it.typeKey) || '').trim();
        if (sub && sub !== main) return main + ' · ' + sub;
        return main;
    }

    function formatListingCatLine(order) {
        var main = primaryCategory(order);
        if (order && (order.tradeType === 'lottery' || order.tradeType === 'barter')) {
            var extra = formatQualityBrief(order);
            if (extra) return main + ' · ' + extra;
        }
        return main;
    }

    function currentItem() {
        if (!state.create.items.length) {
            state.create.items.push({
                componentId: null,
                name: '',
                categoryGroup: null,
                typeKey: null,
                typeLabel: '',
                quantity: '',
                swapGiveQty: '',
                pricePerUnit: '',
                quality: DEFAULT_QUALITY,
            });
        }
        return state.create.items[0];
    }

    function showGate(msg) {
        if (!el.gate) return;
        el.gate.textContent = msg || '请先登录后访问星巢贸易';
        el.gate.classList.remove('is-hidden');
        if (el.content) el.content.hidden = true;
    }

    function hideGate() {
        if (el.gate) el.gate.classList.add('is-hidden');
        if (el.content) el.content.hidden = false;
    }

    function initHeroParallax() {
        var hero = document.querySelector('.market-hero');
        if (!hero) return;

        var reduceMotion =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var mobileHero =
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(max-width: 600px)').matches;
        if (reduceMotion || mobileHero) return;

        var MAX_PAN_X = 10;
        var MAX_PAN_Y = 8;
        var targetX = 0;
        var targetY = 0;
        var curX = 0;
        var curY = 0;
        var active = false;
        var tickId = 0;

        function applyTransform() {
            var px = (curX * MAX_PAN_X).toFixed(2);
            var py = (curY * MAX_PAN_Y).toFixed(2);
            hero.style.setProperty('--market-hero-pan-x', px + 'px');
            hero.style.setProperty('--market-hero-pan-y', py + 'px');
        }

        function tick() {
            tickId = window.requestAnimationFrame(function () {
                var ease = active ? 0.11 : 0.07;
                curX += (targetX - curX) * ease;
                curY += (targetY - curY) * ease;
                applyTransform();
                if (Math.abs(curX - targetX) > 0.0005 || Math.abs(curY - targetY) > 0.0005) {
                    tick();
                } else {
                    curX = targetX;
                    curY = targetY;
                    applyTransform();
                    tickId = 0;
                }
            });
        }

        function queueTick() {
            if (!tickId) tick();
        }

        function onMove(ev) {
            var rect = hero.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            targetX = (ev.clientX - rect.left) / rect.width - 0.5;
            targetY = (ev.clientY - rect.top) / rect.height - 0.5;
            active = true;
            queueTick();
        }

        function onLeave() {
            targetX = 0;
            targetY = 0;
            active = false;
            queueTick();
        }

        hero.addEventListener('mousemove', onMove);
        hero.addEventListener('mouseleave', onLeave);
        window.addEventListener('resize', applyTransform);
        applyTransform();
    }

    async function fetchOrders() {
        state.loading = true;
        renderGrid();
        var params = new URLSearchParams();
        if (state.tab === 'sell' || state.tab === 'buy') params.set('orderType', state.tab);
        if (state.searchQ) params.set('q', state.searchQ);
        var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var abortTimer = null;
        if (ctrl) {
            abortTimer = setTimeout(function () {
                try { ctrl.abort(); } catch (e) { /* ignore */ }
            }, 20000);
        }
        try {
            var r = await fetch(joinUrl('/api/market/orders?' + params.toString()), {
                headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
                signal: ctrl ? ctrl.signal : undefined,
            });
            var data = await r.json().catch(function () { return {}; });
            if (!r.ok) throw new Error((data && data.message) || '加载失败');
            state.orders = Array.isArray(data.orders) ? data.orders : [];
            if (state.categoryGroup) {
                var wantGroup = state.categoryGroup;
                state.orders = state.orders.filter(function (o) {
                    return (o.items || []).some(function (it) {
                        var g = navGroupOf(it.categoryGroup);
                        if (wantGroup === 'other') return isOtherCategory(g);
                        return g === wantGroup;
                    });
                });
            }
            if (state.categoryType) {
                var typeKey = state.categoryType;
                var typeLabel = typeLabelOf(typeKey);
                state.orders = state.orders.filter(function (o) {
                    return (o.items || []).some(function (it) {
                        var raw = String(it.typeKey || '').trim();
                        if (canonicalTypeKey(raw) === typeKey) return true;
                        if (!raw && typeLabel) {
                            var blob = String(it.name || '') + String(it.nameZh || '') + String(it.nameEn || '') + String(it.typeLabel || '');
                            return blob.indexOf(typeLabel) >= 0;
                        }
                        return false;
                    });
                });
            }
        } catch (e) {
            state.orders = [];
            if (el.gridEmpty) {
                el.gridEmpty.hidden = false;
                var aborted = e && (e.name === 'AbortError' || /abort/i.test(String(e.message || '')));
                el.gridEmpty.textContent = aborted ? '加载超时，请刷新重试' : ((e && e.message) || '加载订单失败');
            }
        } finally {
            if (abortTimer) clearTimeout(abortTimer);
            state.loading = false;
            state.page = 1;
            renderGrid();
            openOrderFromQuery();
        }
    }

    var openedOrderQuery = false;
    var openedEditQuery = false;

    async function openEditFromQuery() {
        if (openedEditQuery) return;
        if (document.body.classList.contains('market-seller-body')) {
            return;
        }
        var id = '';
        try { id = new URLSearchParams(location.search).get('edit') || ''; } catch (e) { id = ''; }
        id = String(id).trim();
        if (!id) return;
        openedEditQuery = true;
        if (!isLoggedIn()) {
            if (typeof window.openLoginDrawer === 'function') window.openLoginDrawer();
            return;
        }
        try {
            var r = await fetch(joinUrl('/api/market/orders/' + encodeURIComponent(id)), {
                headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
            });
            var data = await r.json().catch(function () { return {}; });
            if (!r.ok || !data.order) {
                showCornerNotice((data && data.message) || '无法打开该挂单编辑');
                return;
            }
            if (!isOwnOrder(data.order)) {
                showCornerNotice('只能编辑自己的挂单');
                return;
            }
            try {
                var u = new URL(location.href);
                u.searchParams.delete('edit');
                history.replaceState(null, '', u.pathname + u.search + u.hash);
            } catch (eUrl) { /* ignore */ }
            await openEditModal(data.order);
        } catch (err) {
            showCornerNotice((err && err.message) || '加载挂单失败');
        }
    }

    function openOrderFromQuery() {
        if (openedOrderQuery) return;
        var id = '';
        try { id = new URLSearchParams(location.search).get('order') || ''; } catch (e) { id = ''; }
        if (!id) return;
        var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
        if (nav && nav.type === 'reload') return;
        var order = state.orders.find(function (o) { return o && String(o.id) === id; });
        if (!order) return;
        openedOrderQuery = true;
        openListingDetail(order);
    }

    function readPageSize() {
        try {
            var n = Number(localStorage.getItem(PAGE_SIZE_KEY));
            if (PAGE_SIZES.indexOf(n) >= 0) return n;
        } catch (e) { /* ignore */ }
        return 20;
    }

    function pagedOrders() {
        var size = PAGE_SIZES.indexOf(state.pageSize) >= 0 ? state.pageSize : 20;
        var total = state.orders.length;
        var pages = Math.max(1, Math.ceil(total / size) || 1);
        if (state.page > pages) state.page = pages;
        if (state.page < 1) state.page = 1;
        var start = (state.page - 1) * size;
        return state.orders.slice(start, start + size);
    }

    function renderPager() {
        if (!el.pager) return;
        var total = state.orders.length;
        if (!total || state.loading) {
            el.pager.hidden = true;
            el.pager.innerHTML = '';
            return;
        }
        el.pager.hidden = false;
        var size = PAGE_SIZES.indexOf(state.pageSize) >= 0 ? state.pageSize : 20;
        var pages = Math.max(1, Math.ceil(total / size));
        var sizeOpts = PAGE_SIZES.map(function (n) {
            return '<option value="' + n + '"' + (n === size ? ' selected' : '') + '>' + n + '</option>';
        }).join('');
        var btns = '';
        var i;
        for (i = 1; i <= pages; i++) {
            btns += '<button type="button" class="market-pager__btn' + (i === state.page ? ' is-active' : '') + '" data-page="' + i + '">' + i + '</button>';
        }
        el.pager.innerHTML =
            '<label class="market-pager__size">每页 <select id="marketPageSize" aria-label="每页条数">' + sizeOpts + '</select></label>' +
            '<div class="market-pager__pages">' +
            '<button type="button" class="market-pager__btn" data-page="prev"' + (state.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
            btns +
            '<button type="button" class="market-pager__btn" data-page="next"' + (state.page >= pages ? ' disabled' : '') + '>下一页</button>' +
            '</div>' +
            '<span class="market-pager__meta">共 ' + total + ' 条</span>';
    }

    function isFleetMemberSession() {
        var s = loadSession();
        if (!s) return false;
        if (s.isSuperAdmin || s.isAdmin) return true;
        return String(s.memberKind || '').toLowerCase() !== 'civilian';
    }

    function orderImageSrc(order) {
        var it0 = (order.items && order.items[0]) || {};
        if (order.images && order.images[0]) {
            return absMediaUrl(order.images[0]);
        }
        if (isHqPointsItem(it0)) return hqPointsImageUrl();
        if (it0.componentId) {
            return componentImageUrl(it0.componentId);
        }
        return '';
    }

    function listingImgHtml(orig, className, fallbackOrig) {
        var thumb = marketThumbUrl(orig);
        var fallback = fallbackOrig && fallbackOrig !== orig ? marketThumbUrl(fallbackOrig) : '';
        var emptyClass = className.indexOf('market-detail__') >= 0
            ? 'market-detail__media--empty'
            : 'market-card__media--empty';
        return '<img class="' + className + '" src="' + escapeHtml(thumb) + '"' +
            ' data-full="' + escapeHtml(orig) + '"' +
            (fallback ? ' data-fallback="' + escapeHtml(fallback) + '"' : '') +
            ' alt="点击查看大图" loading="lazy" decoding="async"' +
            ' onerror="if(this.dataset.fallback&&this.src!==this.dataset.fallback){this.src=this.dataset.fallback}else{this.onerror=null;this.classList.add(\'is-broken\');var p=this.parentNode;if(p&&!p.querySelector(\'.' + emptyClass + '\')){var s=document.createElement(\'span\');s.className=\'' + emptyClass + '\';s.textContent=\'?\';p.appendChild(s);}}">';
    }

    function cardMediaHtml(order) {
        var orig = orderImageSrc(order);
        if (orig) {
            var it0 = (order.items && order.items[0]) || {};
            var fallback = '';
            if (it0.componentId && !isHqPointsItem(it0)) {
                fallback = componentImageUrl(it0.componentId);
            }
            return listingImgHtml(orig, 'market-card__zoom', fallback);
        }
        var it0m = (order.items && order.items[0]) || {};
        if (isHqPointsItem(it0m)) {
            return '<span class="market-card__media--empty market-card__media--points">分</span>';
        }
        var initial = escapeHtml(primaryItemName(order).charAt(0) || '?');
        return '<span class="market-card__media--empty">' + initial + '</span>';
    }

    var FLOW_ACK_KEY = 'ussMarketFlowAck.v2';
    var TERMS_ACK_KEY = 'ussMarketTermsAck.v1';
    var FLOW_FORCE_SECONDS = 5;
    var flowForceTimer = null;
    var flowForceDeadline = 0;
    var flowForceOnAck = null;
    var flowForceKind = '';

    function flowAckStorageKey() {
        var sess = loadSession();
        var bid = sess && sess.bindingId ? String(sess.bindingId).trim().toLowerCase() : '';
        return FLOW_ACK_KEY + ':' + (bid || 'anon');
    }

    function readFlowAck() {
        try {
            var raw = localStorage.getItem(flowAckStorageKey());
            var data = raw ? JSON.parse(raw) : {};
            return { mute: !!data.mute };
        } catch (e) {
            return { mute: false };
        }
    }

    function writeFlowMute() {
        try {
            localStorage.setItem(flowAckStorageKey(), JSON.stringify({ mute: true, at: new Date().toISOString() }));
        } catch (e) { /* ignore */ }
    }

    function hasFlowAck() {
        return readFlowAck().mute;
    }

    function clearFlowForceTimer() {
        if (flowForceTimer) {
            clearInterval(flowForceTimer);
            flowForceTimer = null;
        }
        flowForceDeadline = 0;
    }

    function flowForceRemain() {
        if (!flowForceDeadline) return 0;
        return Math.max(0, Math.ceil((flowForceDeadline - Date.now()) / 1000));
    }

    function syncBodyScrollLock() {
        var locked =
            (el.termsBackdrop && !el.termsBackdrop.hidden) ||
            (el.flowBackdrop && !el.flowBackdrop.hidden) ||
            (el.detailBackdrop && !el.detailBackdrop.hidden) ||
            (el.confirmBackdrop && !el.confirmBackdrop.hidden);
        document.body.style.overflow = locked ? 'hidden' : '';
    }

    var confirmResolver = null;
    var confirmPromptMode = false;
    var confirmPromptRequired = false;
    var confirmPromptValue = '';

    function resetConfirmPromptUi() {
        confirmPromptMode = false;
        confirmPromptRequired = false;
        confirmPromptValue = '';
        if (el.confirmModal) el.confirmModal.classList.remove('market-confirm--prompt');
        if (el.confirmPromptWrap) el.confirmPromptWrap.hidden = true;
        if (el.confirmPromptInput) {
            el.confirmPromptInput.value = '';
            el.confirmPromptInput.removeAttribute('aria-invalid');
        }
        if (el.confirmPromptError) {
            el.confirmPromptError.hidden = true;
            el.confirmPromptError.textContent = '';
        }
    }

    function closeConfirmModal(result) {
        if (el.confirmBackdrop) el.confirmBackdrop.hidden = true;
        syncBodyScrollLock();
        var resolve = confirmResolver;
        var promptMode = confirmPromptMode;
        var promptValue = confirmPromptValue;
        confirmResolver = null;
        resetConfirmPromptUi();
        if (!resolve) return;
        if (promptMode) resolve(result ? promptValue : null);
        else resolve(!!result);
    }

    function submitConfirmModal() {
        if (confirmPromptMode) {
            var val = el.confirmPromptInput ? String(el.confirmPromptInput.value || '').trim() : '';
            if (confirmPromptRequired && !val) {
                showCornerNotice('请填写下架理由');
                if (el.confirmPromptError) el.confirmPromptError.hidden = true;
                if (el.confirmPromptInput) {
                    el.confirmPromptInput.setAttribute('aria-invalid', 'true');
                    el.confirmPromptInput.focus();
                }
                return;
            }
            if (el.confirmPromptError) {
                el.confirmPromptError.hidden = true;
                el.confirmPromptError.textContent = '';
            }
            if (el.confirmPromptInput) el.confirmPromptInput.removeAttribute('aria-invalid');
            confirmPromptValue = val;
        }
        closeConfirmModal(true);
    }

    function askConfirm(opts) {
        opts = opts || {};
        return new Promise(function (resolve) {
            var promptOpts = opts.prompt && typeof opts.prompt === 'object' ? opts.prompt : (opts.prompt ? {} : null);
            if (!el.confirmBackdrop || !el.confirmMessage || !el.confirmOk) {
                if (promptOpts) {
                    var fallback = window.prompt(promptOpts.label || opts.message || '请填写');
                    resolve(fallback == null ? null : String(fallback).trim());
                    return;
                }
                if (opts.notice) {
                    showCornerNotice(opts.message || '');
                    resolve(true);
                    return;
                }
                resolve(window.confirm(opts.message || '确定？'));
                return;
            }
            var notice = !!opts.notice;
            confirmResolver = resolve;
            confirmPromptMode = !!promptOpts;
            confirmPromptRequired = !!(promptOpts && promptOpts.required !== false);
            confirmPromptValue = '';
            if (el.confirmTitle) el.confirmTitle.textContent = opts.title || (notice ? '提示' : '请确认');
            el.confirmMessage.textContent = opts.message || '确定？';
            el.confirmOk.textContent = opts.confirmText || (notice ? '知道了' : '确认');
            if (el.confirmCancel) {
                el.confirmCancel.hidden = notice;
                el.confirmCancel.textContent = opts.cancelText || '再想想';
            }
            if (el.confirmModal) el.confirmModal.classList.toggle('market-confirm--prompt', confirmPromptMode);
            if (el.confirmPromptWrap) el.confirmPromptWrap.hidden = !confirmPromptMode;
            if (el.confirmPromptLabel) {
                el.confirmPromptLabel.textContent = (promptOpts && promptOpts.label) || '下架理由';
            }
            if (el.confirmPromptHint) {
                var hint = promptOpts && promptOpts.hint;
                el.confirmPromptHint.textContent = hint || '最多 200 字，买家可见。';
                el.confirmPromptHint.hidden = !confirmPromptMode;
            }
            if (el.confirmPromptError) {
                el.confirmPromptError.hidden = true;
                el.confirmPromptError.textContent = '';
            }
            if (el.confirmPromptInput) {
                el.confirmPromptInput.value = (promptOpts && promptOpts.value) || '';
                el.confirmPromptInput.placeholder = (promptOpts && promptOpts.placeholder) || '请填写下架理由';
                el.confirmPromptInput.maxLength = (promptOpts && promptOpts.maxLength) || 200;
                el.confirmPromptInput.removeAttribute('aria-invalid');
            }
            el.confirmBackdrop.hidden = false;
            syncBodyScrollLock();
            if (confirmPromptMode && el.confirmPromptInput) el.confirmPromptInput.focus();
            else if (notice) el.confirmOk.focus();
            else if (el.confirmCancel) el.confirmCancel.focus();
        });
    }

    function termsAckStorageKey() {
        var sess = loadSession();
        var bid = sess && sess.bindingId ? String(sess.bindingId).trim().toLowerCase() : '';
        return TERMS_ACK_KEY + ':' + (bid || 'anon');
    }

    function hasTermsAck() {
        try {
            var raw = localStorage.getItem(termsAckStorageKey());
            var data = raw ? JSON.parse(raw) : {};
            return !!data.ack;
        } catch (e) {
            return false;
        }
    }

    function writeTermsAck() {
        try {
            localStorage.setItem(termsAckStorageKey(), JSON.stringify({ ack: true, at: new Date().toISOString() }));
        } catch (e) { /* ignore */ }
    }

    var termsForceOnAck = null;
    var termsForceKind = '';

    function isTermsForced() {
        return !!(el.termsBackdrop && el.termsBackdrop.classList.contains('is-forced'));
    }

    function syncTermsAckBtn() {
        if (!el.termsAckBtn) return;
        var checked = !!(el.termsChk && el.termsChk.checked);
        el.termsAckBtn.disabled = !checked;
        if (!isTermsForced()) {
            el.termsAckBtn.textContent = '关闭';
            el.termsAckBtn.disabled = false;
            return;
        }
        el.termsAckBtn.textContent = checked
            ? (termsForceKind === 'purchase' ? '同意并继续购买' : '同意并继续发布')
            : '请先勾选同意';
    }

    function showTermsGuide(options) {
        options = options || {};
        if (!el.termsBackdrop) return;
        var forced = !!options.forced;
        termsForceKind = forced ? String(options.kind || 'publish') : '';
        termsForceOnAck = forced && typeof options.onAck === 'function' ? options.onAck : null;
        if (el.termsChk) el.termsChk.checked = false;
        el.termsBackdrop.hidden = false;
        el.termsBackdrop.classList.toggle('is-forced', forced);
        if (el.termsBody) el.termsBody.scrollTop = 0;
        if (el.termsForceFoot) el.termsForceFoot.hidden = false;
        if (el.termsChk) {
            var wrap = el.termsChk.closest('.market-terms-check');
            if (wrap) wrap.hidden = !forced && hasTermsAck();
        }
        syncTermsAckBtn();
        syncBodyScrollLock();
        if (el.termsChk && el.termsChk.closest('.market-terms-check') && !el.termsChk.closest('.market-terms-check').hidden) {
            el.termsChk.focus();
        } else if (el.termsAckBtn) {
            el.termsAckBtn.focus();
        }
    }

    function closeTermsGuide(fromAck) {
        if (!el.termsBackdrop) return;
        var pendingAck = fromAck ? termsForceOnAck : null;
        termsForceOnAck = null;
        termsForceKind = '';
        el.termsBackdrop.hidden = true;
        el.termsBackdrop.classList.remove('is-forced');
        if (el.termsChk) el.termsChk.checked = false;
        syncBodyScrollLock();
        if (typeof pendingAck === 'function') pendingAck();
    }

    function ackForcedTerms() {
        if (!isTermsForced()) {
            if (el.termsChk && el.termsChk.checked) writeTermsAck();
            closeTermsGuide(false);
            return;
        }
        if (!el.termsChk || !el.termsChk.checked) return;
        writeTermsAck();
        closeTermsGuide(true);
    }

    function requireTermsAck(kind, thenFn, opts) {
        opts = opts || {};
        if (typeof thenFn !== 'function') return;
        if (!el.termsBackdrop) {
            thenFn();
            return;
        }
        if (!opts.always && hasTermsAck()) {
            thenFn();
            return;
        }
        if (isTermsForced() && termsForceKind === kind) {
            termsForceOnAck = thenFn;
            return;
        }
        showTermsGuide({
            forced: true,
            kind: kind,
            onAck: thenFn,
        });
    }

    function requireMarketAck(kind, thenFn) {
        requireTermsAck(kind, function () {
            requireFlowAck(kind, thenFn);
        });
    }

    function openTermsGuide() {
        if (isTermsForced()) return;
        showTermsGuide({ forced: false });
    }

    function isFlowForced() {
        return !!(el.flowBackdrop && el.flowBackdrop.classList.contains('is-forced'));
    }

    function syncFlowForceUi() {
        if (!el.flowBackdrop) return;
        var forced = isFlowForced();
        var remain = flowForceRemain();
        var wasReady = el.flowBackdrop.classList.contains('is-ack-ready');
        el.flowBackdrop.classList.toggle('is-ack-ready', forced && remain <= 0);
        if (el.flowForceFoot) el.flowForceFoot.hidden = !forced;
        if (el.flowClose) {
            el.flowClose.disabled = forced && remain > 0;
            el.flowClose.setAttribute('aria-hidden', forced && remain > 0 ? 'true' : 'false');
        }
        if (!el.flowAckBtn) return;
        if (!forced) return;
        if (remain > 0) {
            el.flowAckBtn.disabled = true;
            el.flowAckBtn.textContent = '请阅读（' + remain + '）';
        } else {
            el.flowAckBtn.disabled = false;
            el.flowAckBtn.textContent = flowForceKind === 'purchase' ? '我已阅读，继续购买' : '我已阅读，继续发布';
            if (!wasReady) el.flowAckBtn.focus();
        }
    }

    function setFlowPanelFocus(kind) {
        if (!el.flowBackdrop) return;
        var buyer = el.flowBackdrop.querySelector('.market-flow-panel--buyer');
        var seller = el.flowBackdrop.querySelector('.market-flow-panel--seller');
        if (buyer) buyer.classList.toggle('is-focus', kind === 'purchase');
        if (seller) seller.classList.toggle('is-focus', kind === 'publish');
    }

    function showFlowGuide(options) {
        options = options || {};
        if (!el.flowBackdrop) return;
        clearFlowForceTimer();
        var forced = !!options.forced;
        flowForceKind = forced ? String(options.kind || 'publish') : '';
        flowForceOnAck = forced && typeof options.onAck === 'function' ? options.onAck : null;
        el.flowBackdrop.hidden = false;
        el.flowBackdrop.classList.toggle('is-forced', forced);
        el.flowBackdrop.classList.remove('is-ack-ready');
        el.flowBackdrop.scrollTop = 0;
        setFlowPanelFocus(flowForceKind);
        if (el.flowForceHint) {
            el.flowForceHint.textContent = flowForceKind === 'purchase'
                ? '首次购买前请完整阅读交易流程，倒计时结束后才可继续。'
                : '首次发布挂单前请完整阅读交易流程，倒计时结束后才可继续。';
        }
        if (forced) {
            if (el.flowMuteChk) el.flowMuteChk.checked = false;
            flowForceDeadline = Date.now() + FLOW_FORCE_SECONDS * 1000;
            syncFlowForceUi();
            flowForceTimer = setInterval(function () {
                var remain = flowForceRemain();
                syncFlowForceUi();
                if (remain <= 0) clearFlowForceTimer();
            }, 1000);
        } else {
            if (el.flowForceFoot) el.flowForceFoot.hidden = true;
            if (el.flowClose) {
                el.flowClose.disabled = false;
                el.flowClose.setAttribute('aria-hidden', 'false');
            }
        }
        syncBodyScrollLock();
    }

    function closeFlowGuide(fromAck) {
        if (!el.flowBackdrop) return;
        if (isFlowForced() && flowForceRemain() > 0 && !fromAck) return;
        var pendingAck = fromAck ? flowForceOnAck : null;
        clearFlowForceTimer();
        flowForceOnAck = null;
        flowForceKind = '';
        el.flowBackdrop.hidden = true;
        el.flowBackdrop.classList.remove('is-forced', 'is-ack-ready');
        setFlowPanelFocus('');
        if (el.flowForceFoot) el.flowForceFoot.hidden = true;
        if (el.flowClose) {
            el.flowClose.disabled = false;
            el.flowClose.setAttribute('aria-hidden', 'false');
        }
        syncBodyScrollLock();
        if (typeof pendingAck === 'function') pendingAck();
    }

    function ackForcedFlow() {
        if (!isFlowForced() || flowForceRemain() > 0) return;
        if (el.flowMuteChk && el.flowMuteChk.checked) writeFlowMute();
        closeFlowGuide(true);
    }

    function requireFlowAck(kind, thenFn) {
        if (typeof thenFn !== 'function') return;
        if (hasFlowAck() || !el.flowBackdrop) {
            thenFn();
            return;
        }
        if (isFlowForced() && flowForceKind === kind) {
            flowForceOnAck = thenFn;
            return;
        }
        showFlowGuide({
            forced: true,
            kind: kind,
            onAck: thenFn,
        });
    }

    function openFlowGuide() {
        if (isFlowForced()) return;
        showFlowGuide({ forced: false });
    }

    function renderGrid() {
        if (!el.grid) return;
        if (state.loading) {
            el.grid.innerHTML = '';
            if (el.gridEmpty) {
                el.gridEmpty.hidden = false;
                el.gridEmpty.textContent = '加载中…';
            }
            renderPager();
            return;
        }
        if (!state.orders.length) {
            el.grid.innerHTML = '';
            if (el.gridEmpty) {
                el.gridEmpty.hidden = false;
                el.gridEmpty.textContent = state.tab === 'buy' ? '暂无收购单据' : (state.tab === 'sell' ? '暂无售卖单据' : '暂无单据');
            }
            renderPager();
            return;
        }
        if (el.gridEmpty) el.gridEmpty.hidden = true;
        var visible = pagedOrders();
        el.grid.innerHTML = visible.map(renderListingCardHtml).join('');
        renderPager();
    }

    function renderListingCardHtml(o) {
        var priceClass = o.tradeType === 'barter' ? ' market-card__price--barter' : '';
        var avatar = absMediaUrl(o.avatarUrl) || defaultAvatar();
        var seller = getSeller(o);
        var catLine = escapeHtml(formatListingCatLine(o));
        var typeMeta = listingTypeMeta(o);
        return (
            '<article class="market-card" data-order-id="' + escapeHtml(o.id) + '" role="listitem" data-listing-type="' + typeMeta.text + '">' +
            '<div class="market-card__media">' +
            cardMediaHtml(o) +
            listingTypeBadgeHtml(o) +
            '</div>' +
            '<div class="market-card__info">' +
            '<div class="market-card__text">' +
            '<span class="market-card__cat">' + catLine + '</span>' +
            '<h2 class="market-card__title">' + listingHeadlineHtml(o) +
            (o.tradeType !== 'barter' && Array.isArray(o.items) && o.items.length > 1 ? ' 等' + o.items.length + '件' : '') + '</h2>' +
            '<p class="market-card__price' + priceClass + '" title="' + escapeHtml(formatPrice(o)) + '">' + escapeHtml(formatPriceCard(o)) + '</p>' +
            '</div>' +
            '<button type="button" class="market-card__cta" aria-label="购买">' + CART_SVG + '</button>' +
            '</div>' +
            '<div class="market-card__times">' + timeLineHtml('上架时间', o.createdAt) + '</div>' +
            renderCardFooterHtml(o, seller, avatar) +
            '</article>'
        );
    }

    function renderManageOrderCardHtml(o) {
        var priceClass = o.tradeType === 'barter' ? ' market-card__price--barter' : '';
        var catLine = escapeHtml(formatListingCatLine(o));
        var expired = false;
        if (o.status !== 'closed' && o.expiresAt) {
            var expMs = Date.parse(o.expiresAt);
            expired = Number.isFinite(expMs) && expMs <= Date.now();
        }
        var status = o.status === 'closed' ? '已下架' : expired ? '已过期' : '进行中';
        var statusCls = o.status === 'closed' || expired ? ' market-card__manage-status--closed' : '';
        var typeMeta = listingTypeMeta(o);
        return (
            '<article class="market-card market-card--manage' + (o.status === 'closed' || expired ? ' market-card--closed' : '') + '" data-order-id="' + escapeHtml(o.id) + '" role="listitem" data-listing-type="' + typeMeta.text + '">' +
            '<div class="market-card__media">' +
            cardMediaHtml(o) +
            listingTypeBadgeHtml(o) +
            '</div>' +
            '<div class="market-card__info">' +
            '<div class="market-card__text">' +
            '<span class="market-card__cat">' + catLine + '</span>' +
            '<h2 class="market-card__title">' + listingHeadlineHtml(o) +
            (o.tradeType !== 'barter' && o.items.length > 1 ? ' 等' + o.items.length + '件' : '') + '</h2>' +
            '<p class="market-card__price' + priceClass + '">' + escapeHtml(formatPrice(o)) + '</p>' +
            '</div>' +
            '<span class="market-card__manage-status' + statusCls + '">' + escapeHtml(status) + '</span>' +
            '</div>' +
            '<div class="market-card__times">' +
            timeLineHtml('上架时间', o.createdAt) +
            timeLineHtml('最近更新', listingUpdatedAt(o)) +
            (o.status === 'closed' ? timeLineHtml('下架时间', o.takenDownAt || o.updatedAt) : '') +
            (formatDateMinute(o.expiresAt) ? timeLineHtml('到期时间', o.expiresAt) : '') +
            '</div>' +
            renderCardFooterHtml(o, getSeller(o), absMediaUrl(o.avatarUrl) || defaultAvatar(), { remaining: true, manage: true }) +
            (o.status === 'closed' && o.takedownReason
                ? '<p class="market-card__takedown-reason">下架理由：' + escapeHtml(o.takedownReason) + '</p>'
                : '') +
            '<div class="market-card__manage-actions">' +
            '<button type="button" class="market-btn market-trades-btn-edit" data-order-id="' + escapeHtml(o.id) + '">编辑</button>' +
            (o.status === 'closed'
                ? '<button type="button" class="market-btn market-btn--accent market-trades-btn-relist" data-order-id="' + escapeHtml(o.id) + '">再次上架</button>'
                : '<button type="button" class="market-btn market-trades-btn-close" data-order-id="' + escapeHtml(o.id) + '">下架</button>') +
            '<button type="button" class="market-btn market-trades-btn-delete" data-order-id="' + escapeHtml(o.id) + '">删除</button>' +
            '</div>' +
            '</article>'
        );
    }

    function resolveAssetUrl(rel) {
        if (!rel) return '';
        var s = String(rel);
        if (/^https?:\/\//i.test(s)) return s;
        if (window.UssAuthApi && typeof window.UssAuthApi.resolveAssetUrl === 'function') {
            var u = window.UssAuthApi.resolveAssetUrl(s);
            if (u) return u;
        }
        return absMediaUrl(s);
    }

    function renderStars(rating) {
        var n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
        var html = '';
        for (var i = 1; i <= 5; i++) {
            html += '<span class="market-seller-card__star' + (i <= n ? ' is-on' : '') + '" aria-hidden="true">★</span>';
        }
        return html;
    }

    function formatSellerPresenceAgo(iso) {
        var t = Date.parse(String(iso || ''));
        if (!Number.isFinite(t)) return '';
        var sec = Math.max(0, Math.floor((Date.now() - t) / 1000));
        if (sec < 60) return '刚刚';
        if (sec < 3600) return Math.floor(sec / 60) + ' 分钟前';
        if (sec < 86400) return Math.floor(sec / 3600) + ' 小时前';
        if (sec < 86400 * 7) return Math.floor(sec / 86400) + ' 天前';
        var d = new Date(t);
        var m = d.getMonth() + 1;
        var day = d.getDate();
        return m + '月' + day + '日';
    }

    function sellerPresenceHtml(seller) {
        if (!seller) return '';
        if (seller.isOnline) {
            return (
                '<div class="market-seller-card__presence is-online" title="语音频道在线">' +
                '<span class="market-seller-card__presence-dot" aria-hidden="true"></span>' +
                '<span class="market-seller-card__presence-label">在线</span>' +
                '</div>'
            );
        }
        var ago = formatSellerPresenceAgo(seller.lastSeenAt);
        if (ago) {
            return (
                '<div class="market-seller-card__presence is-offline" title="上次语音在线">' +
                '<span class="market-seller-card__presence-dot" aria-hidden="true"></span>' +
                '<span class="market-seller-card__presence-label">上次在线</span>' +
                '<span class="market-seller-card__presence-ago">' + escapeHtml(ago) + '</span>' +
                '</div>'
            );
        }
        return (
            '<div class="market-seller-card__presence is-unknown" title="暂无语音在线记录">' +
            '<span class="market-seller-card__presence-dot" aria-hidden="true"></span>' +
            '<span class="market-seller-card__presence-label">暂无在线记录</span>' +
            '</div>'
        );
    }

    function renderSellerProfileHtml(seller, partyLabel, opts) {
        opts = opts || {};
        var revealed = !!seller.contactRevealed || !!opts.revealed;
        var rawHandle = seller.rsiProfileHandle || seller.bindingId || '—';
        var rawName = seller.bindingId || rawHandle;
        var handle = revealed ? String(rawHandle || '—') : maskAuthorName(rawHandle).display;
        var displayName = revealed ? String(rawName || '—') : maskAuthorName(rawName).display;
        var avatar = resolveAssetUrl(seller.avatarUrl) || defaultAvatar();
        var rankIcon = resolveAssetUrl(seller.rsiRankIconUrl);
        var orgLogo = resolveAssetUrl(seller.rsiOrgLogoUrl);
        var tradeHtml = '<span class="market-seller-card__trade">交易：' + escapeHtml(formatTradeCount(seller)) + '</span>';
        var fleetBadge = seller.isFleetMember ? '<span class="market-seller-card__fleet">舰队</span>' : '';
        var online = !!seller.isOnline;
        var ratingHtml = '';
        if (seller.averageRating != null && seller.reviewCount > 0) {
            ratingHtml =
                '<div class="market-seller-card__rating">' +
                renderStars(seller.averageRating) +
                '<span class="market-seller-card__rating-num">' + escapeHtml(seller.averageRating) + '</span>' +
                '<span class="market-seller-card__rating-count">(' + escapeHtml(seller.reviewCount) + ')</span>' +
                '</div>';
        }
        var rankLine = '';
        if (rankIcon || seller.rsiRankLabel) {
            rankLine =
                '<span class="market-seller-card__rank-inline">' +
                (rankIcon ? '<img class="market-seller-card__rank-icon" src="' + escapeHtml(rankIcon) + '" alt="" referrerpolicy="no-referrer">' : '') +
                '<span>' + escapeHtml(seller.rsiRankLabel || '') + '</span>' +
                '</span>';
        }
        var subLine = '<div class="market-seller-card__subline">@' + escapeHtml(handle) + (rankLine ? '<span class="market-seller-card__subsep">·</span>' + rankLine : '') + '</div>';
        var orgHtml = '';
        if (seller.rsiOrgName || seller.rsiOrgSid || orgLogo) {
            var orgMeta = [];
            if (seller.rsiOrgSid) orgMeta.push('SID ' + escapeHtml(revealed ? seller.rsiOrgSid : maskSidDisplay(seller.rsiOrgSid)));
            if (seller.rsiOrgRoleLabel) orgMeta.push(escapeHtml(seller.rsiOrgRoleLabel));
            orgHtml =
                '<div class="market-seller-card__org">' +
                (orgLogo ? '<img class="market-seller-card__org-logo" src="' + escapeHtml(orgLogo) + '" alt="" referrerpolicy="no-referrer">' : '') +
                '<div class="market-seller-card__org-text">' +
                '<div class="market-seller-card__org-name">' + escapeHtml(seller.rsiOrgName || '—') + '</div>' +
                (orgMeta.length ? '<div class="market-seller-card__org-meta">' + orgMeta.join(' · ') + '</div>' : '') +
                '</div></div>';
        }
        var facts = [];
        if (seller.rsiEnlisted) {
            facts.push('<div class="market-seller-card__fact"><span class="market-seller-card__fact-label">入伍</span><strong>' + escapeHtml(seller.rsiEnlisted) + '</strong></div>');
        }
        if (seller.rsiLocation) {
            facts.push('<div class="market-seller-card__fact"><span class="market-seller-card__fact-label">地址</span><strong>' + escapeHtml(seller.rsiLocation) + '</strong></div>');
        }
        facts.push('<div class="market-seller-card__fact"><span class="market-seller-card__fact-label">站内身份</span><strong>' + escapeHtml(memberKindLabel(seller.memberKind)) + '</strong></div>');
        var factsHtml = facts.length
            ? '<div class="market-seller-card__facts">' + facts.join('') + '</div>'
            : '';
        var email = seller.email ? String(seller.email).trim() : '';
        var emailMasked = seller.emailMasked ? String(seller.emailMasked).trim() : '';
        var hasContact = seller.hasContact === true || !!email || !!emailMasked;
        var contactHtml;
        if (revealed && email) {
            var copyLabel = email.indexOf('@') >= 0 ? '复制邮箱' : '复制';
            contactHtml =
                '<div class="market-seller-card__contact">' +
                '<span class="market-detail__email">' + escapeHtml(email) + '</span>' +
                '<button type="button" class="market-detail__copy-btn market-seller-card__copy" data-email="' + escapeHtml(email) + '" data-copy-label="' + escapeHtml(copyLabel) + '">' + escapeHtml(copyLabel) + '</button>' +
                '</div>';
        } else if (hasContact) {
            contactHtml =
                '<div class="market-seller-card__contact">' +
                '<span class="market-detail__email market-seller-card__email--masked">' +
                escapeHtml(emailMasked || maskEmailDisplay(email) || '****@****') +
                '</span>' +
                '</div>';
        } else {
            contactHtml = '<p class="market-detail__note">发布者未公开联系方式</p>';
        }

        return (
            '<div class="market-detail__section market-seller-card">' +
            '<h4 class="market-seller-card__title">' + escapeHtml(partyLabel) + '</h4>' +
            '<div class="market-seller-card__body">' +
            '<div class="market-seller-card__profile">' +
            '<div class="market-seller-card__avatar-wrap' + (online ? ' is-online' : '') + '">' +
            '<img class="market-seller-card__avatar" src="' + escapeHtml(avatar) + '" alt=""' +
            (seller.bindingId
                ? ' data-avatar-handle="' + escapeHtml(String(seller.bindingId).trim().toLowerCase()) + '"'
                : '') +
            '>' +
            (online ? '<span class="market-seller-card__avatar-live" aria-hidden="true"></span>' : '') +
            '</div>' +
            '<div class="market-seller-card__identity">' +
            '<div class="market-seller-card__name-row">' +
            '<div class="market-seller-card__name-main">' +
            (seller.shopKey
                ? '<a class="market-seller-card__name" href="market-seller.html?seller=' + encodeURIComponent(seller.shopKey) + '">' + escapeHtml(displayName) + '</a>'
                : '<span class="market-seller-card__name">' + escapeHtml(displayName) + '</span>') +
            sellerPresenceHtml(seller) +
            '</div>' +
            '<div class="market-seller-card__badges">' + tradeHtml + fleetBadge + '</div>' +
            '</div>' +
            subLine +
            ratingHtml +
            '</div></div>' +
            (opts.compact ? '' : orgHtml) +
            (opts.compact ? '' : factsHtml) +
            (opts.compact ? '' : (
            '<div class="market-seller-card__contact-wrap">' +
            '<div class="market-seller-card__contact-label">联系方式</div>' +
            contactHtml +
            '</div>' +
            sellerReviewsHtml(seller)
            )) +
            '</div></div>'
        );
    }

    function reviewHasSellerReply(r) {
        if (!r) return false;
        return !!String(r.sellerReplyText || r.sellerReviewText || '').trim();
    }

    function sellerReviewReplyHtml(r) {
        if (!reviewHasSellerReply(r)) return '';
        var text = String(r.sellerReplyText || r.sellerReviewText || '').trim();
        var at = r.sellerReplyAt || r.sellerReviewAt;
        var timeHtml = formatDateMinute(at)
            ? dateTimeHtml(at, 'market-seller-card__review-time')
            : '';
        return (
            '<div class="market-seller-card__review-reply is-collapsed">' +
            '<div class="market-seller-card__review-reply-body" hidden>' +
            '<p class="market-seller-card__review-reply-text">' + escapeHtml(text) + '</p>' +
            timeHtml +
            '</div>' +
            '</div>'
        );
    }

    function sellerReviewReplyToggleHtml(r) {
        if (!reviewHasSellerReply(r)) return '';
        return (
            '<button type="button" class="market-seller-card__review-reply-toggle" aria-expanded="false" aria-label="展开卖家回复">' +
            '<span>回复</span>' +
            '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>'
        );
    }

    function sellerReviewAuthorHtml(r) {
        var rawName = r.fromDisplayName || r.fromBindingId || '';
        var name = r.fromDisplayName
            ? String(r.fromDisplayName)
            : maskAuthorName(rawName).display;
        if (!name) name = '买家';
        return '<span class="market-seller-card__review-name">' + escapeHtml(name) + '</span>';
    }

    function sellerReviewsHtml(seller) {
        var list = Array.isArray(seller && seller.recentReviews) ? seller.recentReviews.slice(0, 10) : [];
        if (!list.length) {
            return (
                '<div class="market-seller-card__reviews">' +
                '<div class="market-seller-card__reviews-label">历史评价</div>' +
                '<p class="market-seller-card__reviews-empty">暂无评价</p>' +
                '</div>'
            );
        }
        var extra = list.length > 2;
        var items = list.map(function (r, i) {
            var hidden = i >= 2 ? ' hidden' : '';
            var timeHtml = formatDateMinute(r.createdAt)
                ? dateTimeHtml(r.createdAt, 'market-seller-card__review-time')
                : '';
            return (
                '<li class="market-seller-card__review"' + hidden + '>' +
                '<div class="market-seller-card__review-meta">' +
                sellerReviewAuthorHtml(r) +
                '<div class="market-seller-card__review-aside">' +
                '<span class="market-seller-card__review-stars">' + renderStars(r.rating) + '</span>' +
                timeHtml +
                sellerReviewReplyToggleHtml(r) +
                '</div>' +
                '</div>' +
                (r.text ? '<p class="market-seller-card__review-text">' + escapeHtml(r.text) + '</p>' : '') +
                sellerReviewReplyHtml(r) +
                '</li>'
            );
        }).join('');
        return (
            '<div class="market-seller-card__reviews' + (extra ? ' is-collapsed' : '') + '">' +
            '<div class="market-seller-card__reviews-head">' +
            '<div class="market-seller-card__reviews-label">历史评价</div>' +
            (extra
                ? '<button type="button" class="market-seller-card__reviews-toggle" aria-expanded="false" aria-label="展开更多评价">' +
                  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                  '</button>'
                : '') +
            '</div>' +
            '<ul class="market-seller-card__review-list">' + items + '</ul>' +
            '</div>'
        );
    }

    function getSeller(order) {
        if (order && order.seller) return order.seller;
        return {
            bindingId: order.bindingId || order.authorHandle || null,
            email: null,
            avatarUrl: order.avatarUrl || null,
            isFleetMember: !!order.isFleetMember,
            rsiProfileHandle: null,
            rsiRankLabel: null,
            rsiEnlisted: null,
            rsiLocation: null,
            rsiOrgName: null,
            rsiOrgSid: null,
            rsiOrgRoleLabel: null,
            memberKind: null,
            hasContact: false,
            contactRevealed: false,
            emailMasked: null,
            completedTradeCount: order.completedTradeCount || 0,
            averageRating: null,
            reviewCount: 0,
            rsiRankIconUrl: null,
            rsiOrgLogoUrl: null,
        };
    }

    function detailMediaHtml(order) {
        var img = orderImageSrc(order);
        if (img) {
            var it0 = (order.items && order.items[0]) || {};
            var fallback = it0.componentId && !isHqPointsItem(it0) ? componentImageUrl(it0.componentId) : '';
            return listingImgHtml(img, 'market-detail__media-img market-detail__media-img--zoom', fallback);
        }
        var initial = escapeHtml(primaryItemName(order).charAt(0) || '?');
        var it0e = (order.items && order.items[0]) || {};
        if (isHqPointsItem(it0e)) initial = '分';
        return '<span class="market-detail__media--empty">' + initial + '</span>';
    }

    function formatTradeWindow(order) {
        var s = String(order.tradeTimeStart || '00:00').slice(0, 5);
        var e = String(order.tradeTimeEnd || '23:59').slice(0, 5);
        return s + ' – ' + e;
    }

    function listingTypeMeta(order) {
        if (order.tradeType === 'lottery') {
            return { cls: 'market-card__badge--lottery', text: '抽奖' };
        }
        if (order.tradeType === 'barter') {
            if (isHqPointsListing(order)) {
                return { cls: 'market-card__badge--points-barter', text: '积分互换' };
            }
            return { cls: 'market-card__badge--barter', text: '互换' };
        }
        if (order.orderType === 'buy') {
            return { cls: 'market-card__badge--buy', text: '求购' };
        }
        return { cls: 'market-card__badge--sell', text: '售卖' };
    }

    function listingQualityBadgeHtml(order) {
        if (!order || order.tradeType === 'lottery' || order.tradeType === 'barter') return '';
        var it = (order.items && order.items[0]) || {};
        var q = itemQuality(it);
        return '<span class="market-card__badge market-card__badge--quality">Q' + escapeHtml(String(q)) + '</span>';
    }

    function listingTypeBadgeHtml(order) {
        var t = listingTypeMeta(order);
        return (
            '<div class="market-card__badges">' +
            '<span class="market-card__badge ' + t.cls + '">' + t.text + '</span>' +
            listingQualityBadgeHtml(order) +
            '</div>'
        );
    }

    function orderTypeBadge(order) {
        if (order.tradeType === 'lottery') {
            return { cls: ' market-detail__badge--lottery', text: '抽奖' };
        }
        if (order.tradeType === 'barter') {
            if (isHqPointsListing(order)) {
                return { cls: ' market-detail__badge--points-barter', text: '积分互换' };
            }
            return { cls: ' market-detail__badge--barter', text: '互换' };
        }
        if (order.orderType === 'buy') {
            return { cls: ' market-detail__badge--buy', text: '求购' };
        }
        return { cls: '', text: '售卖' };
    }

    function memberKindLabel(kind) {
        if (String(kind || '').toLowerCase() === 'civilian') return '普通注册';
        return '舰队注册';
    }

    function copyTextToClipboard(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            try {
                var ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.left = '-9999px';
                document.body.appendChild(ta);
                ta.select();
                var ok = document.execCommand('copy');
                document.body.removeChild(ta);
                if (ok) resolve();
                else reject(new Error('copy failed'));
            } catch (e) {
                reject(e);
            }
        });
    }

    function isOwnOrder(order) {
        var sess = loadSession();
        var bid = sess && sess.bindingId ? String(sess.bindingId).trim().toLowerCase() : '';
        var owner = String((order && order.bindingId) || (order && order.authorHandle) || '').trim().toLowerCase();
        return !!(bid && owner && bid === owner);
    }

    function listingEditUrl(orderId) {
        var id = String(orderId || '').trim();
        if (!id) return 'market-trades.html';
        return 'market-trades.html?edit=' + encodeURIComponent(id);
    }

    async function submitPurchase(orderId, quantity) {
        var body = { orderId: orderId };
        if (quantity != null) body.quantity = quantity;
        var r = await fetch(joinUrl('/api/market/purchases'), {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, authHeaders()),
            body: JSON.stringify(body),
        });
        var data = await r.json().catch(function () { return {}; });
        if (!r.ok) throw new Error((data && data.message) || '确认购买失败');
        return data;
    }

    async function fetchMyBuyerPurchaseForOrder(orderId) {
        var sess = loadSession();
        if (!sess || !sess.token) return null;
        var r = await fetch(joinUrl('/api/market/my/purchases?role=buyer'), {
            headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
        });
        if (!r.ok) return null;
        var data = await r.json().catch(function () { return {}; });
        var list = Array.isArray(data.purchases) ? data.purchases : [];
        return list.find(function (p) {
            if (!p || String(p.orderId) !== String(orderId)) return false;
            return p.status === 'pending' || p.status === 'approved';
        }) || null;
    }

    function mergeOrderIntoState(nextOrder) {
        if (!nextOrder || !nextOrder.id) return null;
        var idx = state.orders.findIndex(function (o) { return o && o.id === nextOrder.id; });
        var prev = idx >= 0 ? state.orders[idx] : null;
        var merged = prev ? Object.assign({}, prev, nextOrder) : nextOrder;
        if (prev && prev.seller && nextOrder.seller) {
            merged.seller = Object.assign({}, prev.seller, nextOrder.seller);
            var prevReviews = prev.seller.recentReviews;
            var nextReviews = nextOrder.seller.recentReviews;
            if (Array.isArray(prevReviews) && prevReviews.length) {
                if (!Array.isArray(nextReviews) || !nextReviews.length) {
                    merged.seller.recentReviews = prevReviews;
                }
            }
        }
        if (idx >= 0) state.orders[idx] = merged;
        else state.orders.unshift(merged);
        return merged;
    }

    function setPurchaseSubmittedUi(order, submitted) {
        var hint = document.getElementById('marketDetailPurchaseHint');
        var contactBtn = document.getElementById('marketDetailContactBtn');
        var purchaseBtn = document.getElementById('marketDetailPurchaseBtn');
        var qtyPicker = document.getElementById('marketDetailQtyPicker');
        if (hint) hint.hidden = !submitted;
        if (contactBtn) contactBtn.hidden = !submitted;
        if (qtyPicker) qtyPicker.hidden = !!submitted;
        if (!purchaseBtn || !submitted) return;
        purchaseBtn.disabled = true;
        purchaseBtn.classList.remove('market-btn--accent');
        purchaseBtn.classList.add('is-done');
        purchaseBtn.setAttribute('aria-disabled', 'true');
        purchaseBtn.textContent = isHqPointsListing(order)
            ? '已提交，等待卖家同意'
            : (order.tradeType === 'barter' ? '已确认互换' : '已确认购买');
    }

    function joinLottery(order, btn) {
        if (!order || !order.id) return;
        if (!isLoggedIn()) {
            if (typeof window.openLoginDrawer === 'function') window.openLoginDrawer();
            return;
        }
        var lot = order.lottery || {};
        var cost = Number(lot.pointCost) || 0;
        var message = lot.mode === 'scheduled'
            ? (cost > 0
                ? ('参与将扣除 ' + cost + ' 签到积分。到点在参与者中随机开奖，未中奖不退还。')
                : '确认参与？到点在参与者中随机开奖。')
            : (cost > 0
                ? ('这次将扣除 ' + cost + ' 签到积分。未中奖也会扣除，抽中后不能再抽。')
                : '确认立即抽奖？抽中后不能再抽。');
        askConfirm({
            title: lot.mode === 'scheduled' ? '参与抽奖' : '立即抽奖',
            message: message,
            confirmText: '确认',
        }).then(function (ok) {
            if (!ok) return;
            if (btn) btn.disabled = true;
            fetch(joinUrl('/api/market/orders/' + encodeURIComponent(order.id) + '/lottery'), {
                method: 'POST',
                headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
            }).then(function (r) {
                return r.json().catch(function () { return {}; }).then(function (data) {
                    if (!r.ok) throw new Error(apiErrorText(data, '抽奖失败'));
                    var shown = data.order ? (mergeOrderIntoState(data.order) || data.order) : order;
                    if (el.detailBackdrop && !el.detailBackdrop.hidden) renderOrderDetail(shown, {});
                    var title = data.won ? '抽中了' : (data.entered ? '已参与' : '未中奖');
                    var body = data.won
                        ? '请用挂单里的联系方式和发布者对接奖品。'
                        : (data.entered ? '请等待开奖时间。开奖结果会显示在这条挂单里。' : '这次没有抽中。奖品还有剩余时可以再抽。');
                    return askConfirm({ title: title, message: body, confirmText: '知道了', notice: true });
                });
            }).catch(function (e) {
                if (btn) btn.disabled = false;
                return askConfirm({
                    title: '无法参与',
                    message: (e && e.message) || '抽奖失败',
                    confirmText: '知道了',
                    notice: true,
                });
            });
        });
    }

    function renderOrderDetail(order, options) {
        options = options || {};
        var showPurchaseHint = !!options.showPurchaseHint;
        if (!el.detailBody) return;
        var it0 = (order.items && order.items[0]) || {};
        var stockPieces = Math.max(0, itemStockQty(it0));
        var givePerLot = itemSwapQty(it0);
        var stockQty = Math.max(1, maxPurchaseLotsOf(order) || 1);
        var seller = getSeller(order);
        var sellerRevealed = isOwnOrder(order) || !!options.unlockSellerContact
            || (!!seller.contactRevealed && !isPrivilegedSession());
        var badge = orderTypeBadge(order);
        var priceClass = order.tradeType === 'barter' ? ' market-detail__price--barter' : '';
        var loc = (order.location && order.location.name) || '未指定地点';
        var sys = order.location && order.location.system ? SYSTEM_ZH[order.location.system] || order.location.system : '';
        var planet = order.location && order.location.planet
            ? (PLANET_ZH[order.location.planet] || order.location.planet)
            : '';
        var locLine = [sys, planet, loc].filter(Boolean).join(' · ') || loc;
        var note = order.note ? String(order.note).trim() : '';
        var partyLabel = order.tradeType === 'barter' ? '发布者信息' : (order.orderType === 'buy' ? '收购方信息' : '出售者信息');
        var it1 = (order.items && order.items[1]) || {};
        var barterWantHtml = '';
        var canPickQty = !options.readOnly && !isOwnOrder(order) && order.orderType === 'sell' && order.tradeType !== 'barter';
        var qtyPickerHtml = canPickQty
            ? (
                '<div class="market-detail__qty" id="marketDetailQtyPicker"' + (showPurchaseHint ? ' hidden' : '') + '>' +
                '<span class="market-detail__qty-label">' + (order.tradeType === 'currency' ? '购买份数' : '购买数量') + '</span>' +
                '<div class="market-detail__qty-stepper">' +
                '<button type="button" class="market-detail__qty-btn" id="marketDetailQtyMinus" aria-label="减少数量">−</button>' +
                '<input type="number" class="market-detail__qty-input" id="marketDetailQtyInput" min="1" max="' + escapeHtml(String(stockQty)) + '" value="1" inputmode="numeric">' +
                '<button type="button" class="market-detail__qty-btn" id="marketDetailQtyPlus" aria-label="增加数量">+</button>' +
                '</div></div>'
            )
            : '';
        if (order.tradeType === 'barter') {
            var wantImg = wantImageSrc(order);
            var wantName = wantItemName(order) || '未指定';
            var wantMediaInner = wantImg
                ? listingImgHtml(wantImg, 'market-detail__media-img market-detail__media-img--zoom')
                : '<span class="market-detail__media--empty">' + escapeHtml(isHqPointsItem(it1) ? '分' : (wantName.charAt(0) || '?')) + '</span>';
            barterWantHtml =
                '<div class="market-detail__section market-detail__barter-want">' +
                '<h4 class="market-detail__section-title">期望换取</h4>' +
                '<div class="market-detail__grid">' +
                '<div class="market-detail__media">' + wantMediaInner + '</div>' +
                '<div class="market-detail__main">' +
                '<p class="market-detail__cat">' + escapeHtml(categoryLabel(it1.categoryGroup)) + '</p>' +
                '<h3 class="market-detail__title">' + (itemPublicNameHtml(it1) || escapeHtml(wantName)) + '</h3>' +
                '<dl class="market-detail__dl">' +
                (isHqPointsItem(it1)
                    ? '<dt>积分数</dt><dd>×' + escapeHtml(String(it1.hqPointsAmount || it1.quantity || 1)) + '</dd>'
                    : '<dt>数量</dt><dd>×' + escapeHtml(it1.quantity || 1) + '</dd><dt>品质</dt><dd>' + escapeHtml(itemQuality(it1)) + '</dd>') +
                '</dl></div></div></div>';
        }

        if (el.detailModal) {
            el.detailModal.classList.toggle('market-detail--barter', order.tradeType === 'barter');
        }

        var isLottery = order.tradeType === 'lottery';
        var lot = order.lottery || {};
        var lotteryFacts = '';
        if (isLottery) {
            var audienceText = lot.audience === 'public' ? '所有人' : '仅舰队成员';
            var costText = lot.pointCost > 0 ? (String(lot.pointCost) + ' 签到积分') : '免费';
            var modeText = lot.mode === 'scheduled'
                ? ('定时开奖，' + formatLotteryClock(lot.drawAt) + ' 随机抽取')
                : ('即抽即开，中奖概率 ' + (lot.probability != null ? lot.probability : '—') + '%');
            lotteryFacts =
                '<dt>奖品份数</dt><dd>' + escapeHtml(String(lot.prizeCount || stockQty)) + '</dd>' +
                '<dt>剩余</dt><dd>' + escapeHtml(String(lot.remaining != null ? lot.remaining : stockQty)) + '</dd>' +
                '<dt>开奖方式</dt><dd>' + escapeHtml(modeText) + '</dd>' +
                '<dt>参与范围</dt><dd>' + escapeHtml(audienceText) + '</dd>' +
                '<dt>参与消耗</dt><dd>' + escapeHtml(costText) + '</dd>' +
                '<dt>参与人数</dt><dd>' + escapeHtml(String(lot.entrantCount || 0)) + '</dd>';
            if (lot.viewerWon) lotteryFacts += '<dt>我的结果</dt><dd>已中奖</dd>';
            else if (lot.mode === 'scheduled' && lot.viewerEntered && !lot.drawnAt) lotteryFacts += '<dt>我的结果</dt><dd>已参与，等待开奖</dd>';
            else if (lot.mode === 'instant' && lot.viewerAttempts) lotteryFacts += '<dt>我的结果</dt><dd>已抽 ' + escapeHtml(String(lot.viewerAttempts)) + ' 次，尚未中奖</dd>';
            if (lot.drawnAt && Array.isArray(lot.winners) && lot.winners.length) {
                var showFullWinner = isSuperAdminSession();
                lotteryFacts += '<dt>中奖公示</dt><dd>' + lot.winners.map(function (row) {
                    var who = row.handle || '用户';
                    if (!showFullWinner) return escapeHtml(who);
                    var mail = row.email ? row.email : '未填写邮箱';
                    return escapeHtml(who + ' · ' + mail + ' · ' + formatLotteryClock(row.at));
                }).join('<br>') + '</dd>';
            }
        }

        var canTakedown = !options.readOnly && isSuperAdminSession() && !isOwnOrder(order) && order.status !== 'closed';
        var canPurchase = !options.readOnly && !isOwnOrder(order) && order.orderType === 'sell' && !isLottery;
        var lotteryBtn = isLottery ? lotteryActionState(order) : null;
        var canLottery = !options.readOnly && !isOwnOrder(order) && isLottery && lotteryBtn;
        var canEdit = !options.readOnly && isOwnOrder(order) && order.status !== 'closed' && !order.listingGone;
        var editBtnHtml = canEdit
            ? '<a class="market-btn" href="' + escapeHtml(listingEditUrl(order.id)) + '" target="_blank" rel="noopener noreferrer">编辑</a>'
            : '';
        var detailActionsHtml = '';
        var shareBtnHtml = '<button type="button" class="market-btn" id="marketDetailShareBtn" data-order-id="' + escapeHtml(order.id) + '">分享</button>';
        if (canTakedown || canPurchase || canLottery) {
            detailActionsHtml =
                '<div class="market-detail__actions' + (canTakedown && !canPurchase && !canLottery ? ' market-detail__actions--end' : '') + '">' +
                (canPurchase ? '<a class="market-detail__dash-link" href="market-trades.html">查看我的贸易订单</a>' : '') +
                '<div class="market-detail__actions-end">' +
                (canLottery
                    ? (
                        '<button type="button" class="market-btn' + (lotteryBtn.disabled ? '' : ' market-btn--accent') + '" id="marketDetailLotteryBtn" data-order-id="' + escapeHtml(order.id) + '"' +
                        (lotteryBtn.disabled ? ' disabled' : '') + '>' + escapeHtml(lotteryBtn.text) + '</button>'
                    )
                    : '') +
                (canPurchase
                    ? (
                        '<p class="market-detail__hint" id="marketDetailPurchaseHint"' + (showPurchaseHint ? '' : ' hidden') + '>' +
                        (isHqPointsListing(order) ? '已提交申请。卖家同意后才会结算签到积分。' : '确认购买后可直接联系卖家。') +
                        '</p>' +
                        '<button type="button" class="market-btn market-detail__nudge" id="marketDetailContactBtn" data-order-id="' + escapeHtml(order.id) + '"' +
                        (options.purchaseId ? ' data-purchase-id="' + escapeHtml(options.purchaseId) + '"' : '') +
                        (showPurchaseHint ? '' : ' hidden') + '>联系卖家</button>' +
                        shareBtnHtml +
                        '<button type="button" class="market-btn market-btn--accent" id="marketDetailPurchaseBtn" data-order-id="' + escapeHtml(order.id) + '">' +
                        (isHqPointsListing(order) ? '申请互换' : (order.tradeType === 'barter' ? '确认互换' : '确认购买')) +
                        '</button>'
                    )
                    : '') +
                (canPurchase ? '' : (editBtnHtml + shareBtnHtml)) +
                (canTakedown
                    ? '<button type="button" class="market-btn market-detail__takedown-btn" id="marketDetailTakedownBtn" data-order-id="' + escapeHtml(order.id) + '">下架该商品</button>'
                    : '') +
                '</div></div>';
        } else if (!options.readOnly && !order.listingGone) {
            detailActionsHtml =
                '<div class="market-detail__actions market-detail__actions--end"><div class="market-detail__actions-end">' +
                editBtnHtml +
                shareBtnHtml +
                '</div></div>';
        }

        el.detailBody.innerHTML =
            (order.listingGone
                ? '<p class="market-detail__snapshot-note">挂单已删除，以下为成交时保存的商品快照</p>'
                : '') +
            '<div class="market-detail__grid">' +
            '<div class="market-detail__media">' +
            '<span class="market-detail__badge' + badge.cls + '">' + badge.text + '</span>' +
            detailMediaHtml(order) +
            '</div>' +
            '<div class="market-detail__main">' +
            '<p class="market-detail__cat">' + escapeHtml(categoryLabel(it0.categoryGroup)) + '</p>' +
            '<h3 class="market-detail__title">' + listingHeadlineHtml(order) + '</h3>' +
            '<p class="market-detail__price' + priceClass + '" id="marketDetailPriceLine">' + priceLineHtml(formatPrice(order)) + '</p>' +
            '<dl class="market-detail__dl">' +
            (isLottery
                ? lotteryFacts
                : (
                        (order.tradeType === 'currency' || isHqPointsItem(it0)
                            ? '<dt>库存</dt><dd>×' + escapeHtml(String(stockPieces)) + '</dd>' +
                              '<dt>' + (order.tradeType === 'barter' && isHqPointsItem(it0) ? '单次给出' : '单次数量') + '</dt><dd>×' + escapeHtml(String(givePerLot)) + '</dd>' +
                              '<dt>可购份数</dt><dd>×' + escapeHtml(String(stockQty)) + '</dd>'
                            : '<dt>可购数量</dt><dd>×' + escapeHtml(String(stockPieces || stockQty)) + '</dd>') +
                        '<dt>品质</dt><dd>' + escapeHtml(itemQuality(it0)) + '</dd>'
                    ) +
                '<dt>交易位置</dt><dd>' + escapeHtml(locLine) + '</dd>' +
                '<dt>交易时段</dt><dd>每日 ' + escapeHtml(formatTradeWindow(order)) + '</dd>') +
            (formatDateMinute(order.createdAt)
                ? '<dt>上架时间</dt><dd>' + dateTimeHtml(order.createdAt) + '</dd>'
                : '') +
            (formatDateMinute(order.expiresAt)
                ? '<dt>到期时间</dt><dd>' + dateTimeHtml(order.expiresAt) + '</dd>'
                : '') +
            (order.status === 'closed' && formatDateMinute(order.takenDownAt || order.updatedAt)
                ? '<dt>下架时间</dt><dd>' + dateTimeHtml(order.takenDownAt || order.updatedAt) + '</dd>'
                : '') +
            (it0.typeLabel ? '<dt>物品类型</dt><dd>' + escapeHtml(it0.typeLabel) + '</dd>' : '') +
            '</dl>' +
            (note ? (
                '<div class="market-detail__section">' +
                '<h4 class="market-detail__section-title">商品说明</h4>' +
                '<p class="market-detail__note">' + escapeHtml(note) + '</p>' +
                '</div>'
            ) : '') +
            qtyPickerHtml +
            '</div>' +
            '</div>' +
            barterWantHtml +
            renderSellerProfileHtml(seller, partyLabel, { revealed: sellerRevealed }) +
            (order.status === 'closed' && order.takedownReason
                ? '<p class="market-detail__takedown">下架理由：' + escapeHtml(order.takedownReason) + '</p>'
                : '') +
            detailActionsHtml;

        var copyBtns = el.detailBody.querySelectorAll('.market-seller-card__copy, #marketDetailCopyEmail');
        copyBtns.forEach(function (copyBtn) {
            copyBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var em = copyBtn.getAttribute('data-email') || '';
                if (!em) return;
                copyTextToClipboard(em).then(function () {
                    var label = copyBtn.getAttribute('data-copy-label') || '复制';
                    copyBtn.textContent = '已复制';
                    copyBtn.classList.add('is-copied');
                    setTimeout(function () {
                        copyBtn.textContent = label;
                        copyBtn.classList.remove('is-copied');
                    }, 1800);
                }).catch(function () {
                    var label = copyBtn.getAttribute('data-copy-label') || '复制';
                    copyBtn.textContent = '复制失败';
                    setTimeout(function () { copyBtn.textContent = label; }, 1800);
                });
            });
        });
        var reviewsToggle = el.detailBody.querySelector('.market-seller-card__reviews-toggle');
        if (reviewsToggle) {
            reviewsToggle.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var box = reviewsToggle.closest('.market-seller-card__reviews');
                if (!box) return;
                var collapsed = box.classList.toggle('is-collapsed');
                reviewsToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
                box.querySelectorAll('.market-seller-card__review').forEach(function (li, idx) {
                    if (idx >= 2) li.hidden = collapsed;
                });
            });
        }
        el.detailBody.querySelectorAll('.market-seller-card__review-reply-toggle').forEach(function (btn) {
            btn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var li = btn.closest('.market-seller-card__review');
                var wrap = li && li.querySelector('.market-seller-card__review-reply');
                if (!wrap) return;
                var body = wrap.querySelector('.market-seller-card__review-reply-body');
                var collapsed = wrap.classList.toggle('is-collapsed');
                btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
                btn.setAttribute('aria-label', collapsed ? '展开卖家回复' : '收起卖家回复');
                btn.classList.toggle('is-open', !collapsed);
                if (body) body.hidden = collapsed;
            });
        });
        el.detailBody.querySelectorAll('.market-detail__media-img--zoom').forEach(function (img) {
            img.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var src = img.getAttribute('data-full') || img.currentSrc || img.src;
                if (!src) return;
                openListingLightbox(src, order);
            });
        });
        var contactBtn = document.getElementById('marketDetailContactBtn');
        if (contactBtn) {
            contactBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var oid = contactBtn.getAttribute('data-order-id') || '';
                var pid = contactBtn.getAttribute('data-purchase-id') || '';
                function openChat(purchase) {
                    if (!purchase || !window.UssMarketChat) return;
                    window.UssMarketChat.open({
                        purchaseId: purchase.id,
                        itemName: primaryItemName(purchase.order || order),
                        peerName: (purchase.sellerDisplayName || getSeller(purchase.order || order).bindingId || ''),
                        myRole: 'buyer',
                    });
                }
                if (pid && window.UssMarketChat) {
                    openChat({ id: pid, order: order, sellerDisplayName: getSeller(order).bindingId });
                    return;
                }
                if (!oid) return;
                contactBtn.disabled = true;
                fetchMyBuyerPurchaseForOrder(oid).then(function (purchase) {
                    if (!purchase) throw new Error('暂无进行中的交易');
                    contactBtn.setAttribute('data-purchase-id', purchase.id);
                    openChat(purchase);
                }).catch(function (e) {
                    return askConfirm({
                        title: '联系卖家',
                        message: (e && e.message) || '无法打开聊天',
                        confirmText: '确定',
                        notice: true,
                    });
                }).finally(function () {
                    contactBtn.disabled = false;
                });
            });
        }
        var shareBtn = document.getElementById('marketDetailShareBtn');
        if (shareBtn) {
            shareBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var host = document.getElementById('marketDetailBody');
                if (!host || !window.UssPageShare) return;
                var url = location.origin + location.pathname + '?order=' + encodeURIComponent(order.id);
                host.setAttribute('data-share-url', url);
                window.UssPageShare.share(host, shareBtn);
            });
        }
        var purchaseBtn = document.getElementById('marketDetailPurchaseBtn');
        var lotteryJoinBtn = document.getElementById('marketDetailLotteryBtn');
        if (lotteryJoinBtn && !lotteryJoinBtn.disabled) {
            lotteryJoinBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                joinLottery(order, lotteryJoinBtn);
            });
        }
        var qtyInput = document.getElementById('marketDetailQtyInput');
        var qtyMinus = document.getElementById('marketDetailQtyMinus');
        var qtyPlus = document.getElementById('marketDetailQtyPlus');
        var priceLine = document.getElementById('marketDetailPriceLine');

        function clampDetailQty(raw) {
            var n = Math.floor(Number(raw));
            if (!Number.isFinite(n) || n < 1) n = 1;
            if (n > stockQty) n = stockQty;
            return n;
        }

        function syncDetailQtyUi() {
            if (!qtyInput) return;
            var qty = clampDetailQty(qtyInput.value);
            qtyInput.value = String(qty);
            if (qtyMinus) qtyMinus.disabled = qty <= 1;
            if (qtyPlus) qtyPlus.disabled = qty >= stockQty;
            if (priceLine && order.tradeType !== 'barter') {
                priceLine.innerHTML = priceLineHtml(formatPriceTotal(order, qty));
            }
        }

        if (qtyInput) {
            qtyInput.addEventListener('input', syncDetailQtyUi);
            qtyInput.addEventListener('change', syncDetailQtyUi);
        }
        if (qtyMinus) {
            qtyMinus.addEventListener('click', function (ev) {
                ev.stopPropagation();
                if (!qtyInput) return;
                qtyInput.value = String(clampDetailQty(Number(qtyInput.value) - 1));
                syncDetailQtyUi();
            });
        }
        if (qtyPlus) {
            qtyPlus.addEventListener('click', function (ev) {
                ev.stopPropagation();
                if (!qtyInput) return;
                qtyInput.value = String(clampDetailQty(Number(qtyInput.value) + 1));
                syncDetailQtyUi();
            });
        }
        syncDetailQtyUi();

        if (purchaseBtn) {
            purchaseBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var oid = purchaseBtn.getAttribute('data-order-id') || '';
                if (!oid) return;
                if (!isLoggedIn()) {
                    if (typeof window.openLoginDrawer === 'function') window.openLoginDrawer();
                    return;
                }
                if (isHqPointsListing(order) && !isFleetMemberSession()) {
                    showCornerNotice('无权限');
                    return;
                }
                if (isGiftListing(order) && !sessionEmailVerified()) {
                    askConfirm({
                        title: '需要验证邮箱',
                        message: '换取礼物前须先在账户设置中验证邮箱，兑换链接只会发到已验证邮箱。',
                        confirmText: '去验证',
                    }).then(function (ok) {
                        if (!ok) return;
                        if (typeof window.openAccountSettings === 'function') window.openAccountSettings();
                        if (typeof window.showAccountSettingsPanel === 'function') {
                            window.showAccountSettingsPanel('verifyEmail');
                        }
                    });
                    return;
                }
                var buyQty = qtyInput ? clampDetailQty(qtyInput.value) : 1;
                requireMarketAck('purchase', function () {
                    purchaseBtn.disabled = true;
                    submitPurchase(oid, buyQty).then(function (data) {
                        var purchase = data && data.purchase;
                        var next = purchase && purchase.order;
                        var shown = next ? mergeOrderIntoState(next) || order : order;
                        renderOrderDetail(shown, {
                            showPurchaseHint: true,
                            unlockSellerContact: true,
                            purchaseId: purchase && purchase.id,
                        });
                        setPurchaseSubmittedUi(shown, true);
                        if (purchase && purchase.id && window.UssMarketChat && typeof window.UssMarketChat.open === 'function') {
                            window.UssMarketChat.open({
                                purchaseId: purchase.id,
                                itemName: primaryItemName(purchase.order || shown),
                                peerName: (purchase.sellerDisplayName || getSeller(purchase.order || shown).bindingId || ''),
                                myRole: 'buyer',
                            });
                        }
                        if (window.UssMarketNotify && typeof window.UssMarketNotify.push === 'function') {
                            window.UssMarketNotify.push({
                                kind: 'buyer',
                                title: isHqPointsListing(shown) ? '互换申请已提交' : '购买已提交',
                                body: isHqPointsListing(shown)
                                    ? '卖家同意后才能完成，签到积分到那时才结算。'
                                    : '可在商城管理里联系卖家，结束后由你选择完成并评价。',
                                url: 'market-trades.html?tab=purchases',
                            });
                        }
                        if (window.UssMarketNotify && typeof window.UssMarketNotify.pollOnce === 'function') {
                            window.UssMarketNotify.pollOnce();
                        }
                    }).catch(function (e) {
                        purchaseBtn.disabled = false;
                        purchaseBtn.classList.add('market-btn--accent');
                        purchaseBtn.classList.remove('is-done');
                        purchaseBtn.removeAttribute('aria-disabled');
                        showCornerNotice((e && e.message) || '提交失败');
                    });
                });
            });
        }
        var takedownBtn = document.getElementById('marketDetailTakedownBtn');
        if (takedownBtn) {
            takedownBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                var oid = takedownBtn.getAttribute('data-order-id') || order.id || '';
                askConfirm({
                    title: '下架商品',
                    message: '下架后该商品将对买家不可见。请填写理由。',
                    confirmText: '确认下架',
                    cancelText: '再想想',
                    prompt: {
                        label: '下架理由',
                        placeholder: '例如：违规定价、虚假商品、重复挂单',
                        hint: '最多 200 字，买家可见。',
                        required: true,
                        maxLength: 200,
                    },
                }).then(function (reason) {
                    if (reason == null) return;
                    reason = String(reason).trim();
                    if (!reason) return;
                    takedownBtn.disabled = true;
                    return fetch(joinUrl('/api/market/orders/' + encodeURIComponent(oid)), {
                        method: 'PATCH',
                        headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, authHeaders()),
                        body: JSON.stringify({ status: 'closed', takedownReason: reason }),
                    }).then(function (r) {
                        return r.json().catch(function () { return {}; }).then(function (data) {
                            if (!r.ok) throw new Error(apiErrorText(data, '下架失败'));
                            closeOrderDetail();
                            return fetchOrders();
                        });
                    }).catch(function (e) {
                        takedownBtn.disabled = false;
                        return askConfirm({
                            title: '下架失败',
                            message: (e && e.message) || '下架失败',
                            confirmText: '确定',
                            notice: true,
                        });
                    });
                });
            });
        }
    }

    function openOrderDetail(orderId) {
        var order = state.orders.find(function (o) { return o.id === orderId; });
        if (!el.detailBackdrop) return;
        if (order) {
            renderOrderDetail(order);
            el.detailBackdrop.hidden = false;
            syncBodyScrollLock();
        }
        fetch(joinUrl('/api/market/orders/' + encodeURIComponent(orderId)), {
            headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) {
                if (!r.ok || !data.order) return;
                var shown = mergeOrderIntoState(data.order) || data.order;
                if (el.detailBackdrop && !el.detailBackdrop.hidden) {
                    renderOrderDetail(shown);
                }
            });
        }).catch(function () { /* ignore */ });
        if (!order) return;
        if (!isOwnOrder(order) && order.orderType === 'sell') {
            fetchMyBuyerPurchaseForOrder(orderId).then(function (purchase) {
                if (!purchase) return;
                var shown = purchase.order ? (mergeOrderIntoState(purchase.order) || order) : order;
                renderOrderDetail(shown, {
                    showPurchaseHint: purchase.status === 'pending' || purchase.status === 'approved',
                    unlockSellerContact: true,
                    purchaseId: purchase.id,
                });
                setPurchaseSubmittedUi(shown, true);
                if (purchase.status !== 'pending' && purchase.status !== 'approved') {
                    var hint = document.getElementById('marketDetailPurchaseHint');
                    var contactBtn = document.getElementById('marketDetailContactBtn');
                    if (hint) hint.hidden = true;
                    if (contactBtn) contactBtn.hidden = true;
                }
            }).catch(function () { /* ignore */ });
        }
    }

    function openListingDetail(order, options) {
        if (!order || !el.detailBackdrop) return;
        var opts = options || {};
        renderOrderDetail(order, opts);
        el.detailBackdrop.hidden = false;
        syncBodyScrollLock();
        if (!order.id) return;
        fetch(joinUrl('/api/market/orders/' + encodeURIComponent(order.id)), {
            headers: Object.assign({ Accept: 'application/json' }, authHeaders()),
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) {
                if (!r.ok || !data.order) return;
                var shown = mergeOrderIntoState(data.order) || data.order;
                if (el.detailBackdrop && !el.detailBackdrop.hidden) {
                    renderOrderDetail(shown, opts);
                }
            });
        }).catch(function () { /* ignore */ });
    }

    function closeOrderDetail() {
        if (!el.detailBackdrop) return;
        el.detailBackdrop.hidden = true;
        syncBodyScrollLock();
        if (el.detailModal) el.detailModal.classList.remove('market-detail--barter');
    }

    function catButton(label, attrs, active) {
        return '<button type="button" class="market-cat' + (active ? ' is-active' : '') + '" ' + attrs + '>' + escapeHtml(label) + '</button>';
    }

    function renderCategoryChips() {
        var main = document.getElementById('marketCatsMain');
        var sub = document.getElementById('marketCatsSub');
        if (!main || !sub) return;
        var fleet = isFleetMemberSession();
        // 礼物仍仅舰队；抽奖分类全站可见（舰队专属单由后端过滤）
        if (!fleet && state.categoryGroup === 'gift') {
            state.categoryGroup = '';
            state.categoryType = '';
        }
        var mains = CATEGORY_GROUPS.filter(function (g) {
            if (g.id === 'gift') return fleet;
            return true;
        });
        main.innerHTML = mains.map(function (g) {
            return catButton(g.label, 'data-cat="' + escapeHtml(g.id) + '"', g.id === state.categoryGroup);
        }).join('');
        var parts = [];
        var types = subtypesForGroup(state.categoryGroup);
        if (types.length) {
            parts.push(catButton('全部', 'data-type=""', !state.categoryType));
            types.forEach(function (key) {
                parts.push(catButton(typeLabelOf(key), 'data-type="' + escapeHtml(key) + '"', state.categoryType === key));
            });
        }
        sub.innerHTML = parts.join('');
        sub.hidden = !parts.length;
    }

    function syncTabs() {
        if (!el.tabSell || !el.tabBuy) return;
        var sellOn = state.tab === 'all' || state.tab === 'sell';
        var buyOn = state.tab === 'all' || state.tab === 'buy';
        el.tabSell.classList.toggle('is-active', sellOn);
        el.tabBuy.classList.toggle('is-active', buyOn);
        el.tabSell.setAttribute('aria-selected', sellOn ? 'true' : 'false');
        el.tabBuy.setAttribute('aria-selected', buyOn ? 'true' : 'false');
    }

    function openModal() {
        if (!isLoggedIn()) {
            if (typeof window.openLoginDrawer === 'function') window.openLoginDrawer();
            return;
        }
        ensureRsiBindThen(openCreateModal);
    }

    function openCreateModal() {
        state.editingOrderId = null;
        resetCreateForm();
        if (el.modalBackdrop) {
            el.modalBackdrop.hidden = false;
            el.modalBackdrop.scrollTop = 0;
        }
        if (el.itemInput) {
            window.setTimeout(function () { el.itemInput.focus(); }, 0);
        }
    }

    function inferExpireDays(order) {
        var stored = Number(order && order.expireDays);
        if (stored === 0 || stored === 7 || stored === 30) return stored;
        if (!order || !order.expiresAt) return 0;
        var created = Date.parse(order.createdAt || '');
        var expires = Date.parse(order.expiresAt || '');
        if (!Number.isFinite(created) || !Number.isFinite(expires) || expires <= created) return 7;
        var days = Math.round((expires - created) / 86400000);
        if (days <= 10) return 7;
        if (days <= 45) return 30;
        return 30;
    }

    function setSegLocked(container, locked) {
        if (!container) return;
        container.classList.toggle('is-locked', !!locked);
        container.querySelectorAll('button').forEach(function (btn) {
            btn.disabled = !!locked;
            btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
        });
    }

    function listingTermsRequired() {
        return !state.editingOrderId && !!(el.listingTermsChk && el.listingTermsWrap && !el.listingTermsWrap.hidden);
    }

    function showListingTermsHint() {
        if (el.listingTermsWrap) {
            el.listingTermsWrap.classList.add('is-error');
            el.listingTermsWrap.classList.add('is-required-miss');
        }
        failRequired('请先勾选服务与风险告知后再生成单据', el.listingTermsChk);
        if (el.listingTermsHint) el.listingTermsHint.hidden = true;
    }

    function clearRequiredMarks() {
        var root = el.formRoot || (el.modal && el.modal.querySelector('.market-form'));
        if (!root) return;
        root.querySelectorAll('.is-required-miss').forEach(function (n) {
            n.classList.remove('is-required-miss');
        });
        if (el.listingTermsWrap) el.listingTermsWrap.classList.remove('is-required-miss');
    }

    function showCornerNotice(message) {
        var text = String(message || '').trim();
        if (!text || typeof document === 'undefined') return;
        var styleId = 'marketCornerNoticeStyle';
        if (!document.getElementById(styleId)) {
            var style = document.createElement('style');
            style.id = styleId;
            style.textContent =
                '.market-corner-notice{position:fixed;right:1.25rem;bottom:1.25rem;z-index:12040;width:min(22.5rem,calc(100vw - 1.5rem));margin:0;padding:.85rem 1rem;border-radius:8px;border:1px solid rgba(255,68,102,.45);background:rgba(14,41,67,.96);color:#ffd0d8;font-size:.8125rem;line-height:1.45;box-shadow:0 16px 40px rgba(0,0,0,.45);pointer-events:none}' +
                '@media (max-width:640px){.market-corner-notice{right:.75rem;bottom:.75rem}}';
            document.head.appendChild(style);
        }
        var node = document.getElementById('marketCornerNotice');
        if (!node) {
            node = document.createElement('p');
            node.id = 'marketCornerNotice';
            node.className = 'market-corner-notice';
            node.setAttribute('role', 'status');
            document.body.appendChild(node);
        }
        node.textContent = text;
        node.hidden = false;
        if (showCornerNotice._t) window.clearTimeout(showCornerNotice._t);
        showCornerNotice._t = window.setTimeout(function () { node.hidden = true; }, 3200);
    }

    function failRequired(message, focusEl) {
        clearRequiredMarks();
        showCornerNotice(message);
        if (el.formError) el.formError.hidden = true;
        if (!focusEl) return false;
        var wrap = focusEl.closest
            ? (focusEl.closest('.market-inline-field')
                || focusEl.closest('.market-field')
                || focusEl.closest('.market-gift-links')
                || focusEl.closest('.market-product-media')
                || focusEl.closest('.market-listing-terms'))
            : null;
        if (wrap) wrap.classList.add('is-required-miss');
        try {
            focusEl.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
        } catch (e) {
            try { focusEl.scrollIntoView(true); } catch (e2) {}
        }
        window.setTimeout(function () {
            try {
                if (typeof focusEl.focus === 'function') focusEl.focus({ preventScroll: true });
            } catch (e3) {
                try { focusEl.focus(); } catch (e4) {}
            }
            if (typeof focusEl.select === 'function' && focusEl.type !== 'checkbox') {
                try { focusEl.select(); } catch (e5) {}
            }
        }, 80);
        return false;
    }

    function clearListingTermsHint() {
        if (el.listingTermsWrap) el.listingTermsWrap.classList.remove('is-error');
        if (el.listingTermsHint) {
            el.listingTermsHint.hidden = true;
            el.listingTermsHint.textContent = '';
        }
    }

    function syncListingSubmitEnabled() {
        if (!el.btnSubmit) return;
        var needChk = listingTermsRequired();
        var ready = !needChk || !!(el.listingTermsChk && el.listingTermsChk.checked);
        el.btnSubmit.disabled = false;
        el.btnSubmit.classList.toggle('is-locked', needChk && !ready);
        el.btnSubmit.setAttribute('aria-disabled', needChk && !ready ? 'true' : 'false');
        if (ready) clearListingTermsHint();
    }

    function setEditModalUi(isEdit) {
        if (el.modalTitle) el.modalTitle.textContent = isEdit ? '编辑挂单' : '发布挂单';
        if (el.btnSubmit) el.btnSubmit.textContent = isEdit ? '保存修改' : '生成单据';
        setSegLocked(el.segTradeType, isEdit);
        setSegLocked(el.segOrderType, isEdit);
        if (el.tradeTypeField) el.tradeTypeField.classList.toggle('is-field-locked', isEdit);
        if (el.orderTypeField) el.orderTypeField.classList.toggle('is-field-locked', isEdit);
        if (el.listingTermsWrap) el.listingTermsWrap.hidden = !!isEdit;
        if (el.listingTermsChk && !isEdit) el.listingTermsChk.checked = false;
        syncListingSubmitEnabled();
    }

    async function openEditModal(order) {
        if (!order || !order.id) return;
        if (!isLoggedIn()) {
            if (typeof window.openLoginDrawer === 'function') window.openLoginDrawer();
            return;
        }
        state.editingOrderId = order.id;
        var it0 = (order.items && order.items[0]) || {};
        var it1 = (order.items && order.items[1]) || {};
        state.create = {
            tradeType: order.tradeType || 'currency',
            orderType: order.orderType || 'sell',
            expireDays: inferExpireDays(order),
            tradeTimeStart: order.tradeTimeStart || '00:00',
            tradeTimeEnd: order.tradeTimeEnd || '23:59',
            categoryGroup: it0.categoryGroup || '',
            itemInfo: order.note || '',
            contact: order.contact || (order.seller && order.seller.email) || accountEmail(),
            contactPublic: !!order.contactPublic,
            location: order.location ? {
                id: order.location.id || null,
                name: order.location.name || '',
                system: order.location.system || null,
                planet: order.location.planet || null,
            } : null,
            items: [{
                componentId: it0.componentId || null,
                name: extractStoredEnglish(it0) || itemChineseName(it0) || it0.name || '',
                nameZh: itemChineseName(it0) || it0.nameZh || null,
                nameEn: extractStoredEnglish(it0) || null,
                categoryGroup: it0.categoryGroup || null,
                typeKey: listingTypeKeyOf(it0) || it0.typeKey || null,
                typeLabel: typeLabelOf(listingTypeKeyOf(it0) || it0.typeKey) || it0.typeLabel || '',
                quantity: it0.quantity || 1,
                swapGiveQty: isHqPointsItem(it0)
                    ? (it0.swapGiveQty || it0.hqPointsAmount || 1)
                    : (it0.swapGiveQty || 1),
                hqPointsAmount: it0.hqPointsAmount,
                pricePerUnit: it0.pricePerUnit != null ? it0.pricePerUnit : '',
                qtyUnit: it0.qtyUnit || inferQtyUnitForItem(it0),
                quality: itemQuality(it0),
                giftRedeemUrls: Array.isArray(it0.giftRedeemUrls) && it0.giftRedeemUrls.length
                    ? it0.giftRedeemUrls.slice()
                    : (it0.giftRedeemUrl ? [it0.giftRedeemUrl] : ['']),
            }],
            autoImage: null,
            autoImageComponentId: null,
            userImage: null,
            existingImage: (order.images && order.images[0]) ? absMediaUrl(order.images[0]) : null,
            barterWant: {
                componentId: it1.componentId || null,
                name: extractStoredEnglish(it1) || itemChineseName(it1) || it1.name || '',
                nameZh: itemChineseName(it1) || it1.nameZh || null,
                nameEn: extractStoredEnglish(it1) || null,
                categoryGroup: it1.categoryGroup || null,
                typeKey: listingTypeKeyOf(it1) || it1.typeKey || null,
                typeLabel: typeLabelOf(listingTypeKeyOf(it1) || it1.typeKey) || it1.typeLabel || '',
                quantity: isHqPointsItem(it1) ? (it1.hqPointsAmount || it1.quantity || 1) : (it1.quantity || 1),
                hqPointsAmount: it1.hqPointsAmount,
                quality: itemQuality(it1),
            },
            barterWantCategoryGroup: it1.categoryGroup || '',
            barterWantAutoImage: null,
            barterWantAutoComponentId: null,
            barterWantUserImage: null,
            barterWantExistingImage: (order.images && order.images[1]) ? absMediaUrl(order.images[1]) : null,
        };
        if (el.imageInput) el.imageInput.value = '';
        if (el.wantImageInput) el.wantImageInput.value = '';
        setEditModalUi(true);
        ensureMineralFormLock(currentItem());
        ensureMineralFormLock(currentWantItem());
        syncCreateFormUi();
        refreshFormItemNamesFromCatalog();
        loadMineralCatalogSuggest();
        if (el.modalBackdrop) {
            el.modalBackdrop.hidden = false;
            el.modalBackdrop.scrollTop = 0;
        }
    }

    function closeModal() {
        if (el.modalBackdrop) el.modalBackdrop.hidden = true;
        hideSuggest(el.itemSuggest);
        hideSuggest(el.locSuggest);
        state.editingOrderId = null;
        setEditModalUi(false);
    }

    function resetCreateForm() {
        state.editingOrderId = null;
        state.create = {
            tradeType: 'currency',
            orderType: state.tab === 'buy' ? 'buy' : 'sell',
            expireDays: 7,
            tradeTimeStart: '00:00',
            tradeTimeEnd: '23:59',
            categoryGroup: '',
            itemInfo: '',
            contact: accountEmail(),
            contactPublic: false,
            location: null,
            items: [{ componentId: null, name: '', categoryGroup: null, typeKey: null, typeLabel: '', quantity: '', swapGiveQty: '', pricePerUnit: '', qtyUnit: '个', quality: DEFAULT_QUALITY, giftRedeemUrls: [''] }],
            autoImage: null,
            autoImageComponentId: null,
            userImage: null,
            existingImage: null,
            barterWant: emptyBarterWant(),
            barterWantCategoryGroup: '',
            barterWantAutoImage: null,
            barterWantAutoComponentId: null,
            barterWantUserImage: null,
            barterWantExistingImage: null,
        };
        if (el.imageInput) el.imageInput.value = '';
        if (el.wantImageInput) el.wantImageInput.value = '';
        if (el.itemInfoInput) el.itemInfoInput.value = '';
        if (el.contactInput) el.contactInput.value = state.create.contact || '';
        setEditModalUi(false);
        syncCreateFormUi();
    }

    function syncSeg(container, value, attr) {
        if (!container) return;
        container.querySelectorAll('button[data-' + attr + ']').forEach(function (btn) {
            btn.classList.toggle('is-active', btn.getAttribute('data-' + attr) === value);
        });
    }

    function syncContactPublicUi() {
        var on = !!state.create.contactPublic;
        if (el.contactPublicSwitch) {
            el.contactPublicSwitch.setAttribute('aria-checked', on ? 'true' : 'false');
            el.contactPublicSwitch.classList.toggle('is-on', on);
        }
        if (el.contactPublicSwitchLabel) {
            el.contactPublicSwitchLabel.textContent = on ? '公开' : '脱敏';
        }
        if (el.contactHint) {
            el.contactHint.textContent = on
                ? '详情页公开完整联系方式'
                : '脱敏展示；确认购买后可见完整信息';
        }
    }

    function fillQtyUnitSelectOptions() {
        if (!el.qtyUnitSelect) return;
        var cur = normalizeQtyUnit(currentItem().qtyUnit, '个');
        var html = '';
        QTY_UNIT_OPTIONS.forEach(function (id) {
            html += '<option value="' + escapeHtml(id) + '"' + (id === cur ? ' selected' : '') + '>' + escapeHtml(id) + '</option>';
        });
        el.qtyUnitSelect.innerHTML = html;
        el.qtyUnitSelect.value = cur;
    }

    function syncQtyUnitUi() {
        if (!el.qtyUnitField || !el.qtyUnitSelect) return;
        var isLottery = isLotteryCategorySelected() || state.create.tradeType === 'lottery';
        var hide = isLottery || isGiftCategorySelected();
        el.qtyUnitField.hidden = hide;
        if (hide) return;
        fillQtyUnitSelectOptions();
        var it = currentItem();
        var unit = normalizeQtyUnit(it.qtyUnit, inferQtyUnitForItem(it));
        it.qtyUnit = unit;
        el.qtyUnitSelect.value = unit;
        if (el.qtyPriceRow) {
            el.qtyPriceRow.classList.toggle('market-row-2--with-unit', !hide);
        }
    }

    function hideNormalListingQtyUi() {
        if (el.qtyPriceRow) el.qtyPriceRow.hidden = true;
        if (el.priceField) el.priceField.hidden = true;
        if (el.giveQtyField) el.giveQtyField.hidden = true;
        if (el.stockField) el.stockField.hidden = true;
        if (el.wantQtyField) el.wantQtyField.hidden = true;
        if (el.qtyUnitField) el.qtyUnitField.hidden = true;
        if (el.barterQtyHint) el.barterQtyHint.hidden = true;
        var qtyWrap = el.qtyInput && el.qtyInput.closest('.market-inline-field');
        if (qtyWrap) qtyWrap.hidden = true;
    }

    function syncHqPointsFormHints() {
        // 抽奖不走买卖库存逻辑；这里若再显示「单次数量」会和奖品份数冲突
        if (isLotteryCategorySelected()) {
            hideNormalListingQtyUi();
            if (el.hqPointsHint) el.hqPointsHint.hidden = true;
            return;
        }
        var offerPts = isHqPointsItem(currentItem());
        var wantPts = isHqPointsItem(currentWantItem());
        var isBarter = state.create.tradeType === 'barter';
        if (el.hqPointsHint) {
            el.hqPointsHint.hidden = !(isSuperAdminSession() && isBarter);
        }
        if (el.qtyLabel) {
            el.qtyLabel.textContent = isBarter && !offerPts ? '给出数量' : '单次数量';
        }
        if (el.stockLabel) {
            el.stockLabel.textContent = isBarter && !offerPts ? '我方总数' : '库存';
        }
        if (el.wantQtyLabel) el.wantQtyLabel.textContent = wantPts ? '积分数' : '换取数量';
        if (el.wantQtyField) el.wantQtyField.hidden = !isBarter;
        var giftOn = isBarter && isGiftCategorySelected();
        var isCurrency = state.create.tradeType === 'currency';
        var showStock = (isBarter || isCurrency) && !giftOn;
        if (el.stockField) el.stockField.hidden = !showStock;
        if (el.giveQtyField) el.giveQtyField.hidden = !!(isBarter && giftOn);
        var qtyWrap = el.qtyInput && el.qtyInput.closest('.market-inline-field');
        if (qtyWrap) qtyWrap.hidden = !!(isBarter && giftOn);
        if (el.qtyInput && isBarter && giftOn) {
            el.qtyInput.value = '1';
            currentItem().swapGiveQty = 1;
        }
        if (el.barterQtyHint) {
            if (isBarter && giftOn) {
                el.barterQtyHint.hidden = false;
                el.barterQtyHint.textContent = '我方总数等于链接条数。对方每次只能换走 1 份（消耗 1 条链接），不会一次拿走全部。';
            } else if (isBarter && !offerPts) {
                el.barterQtyHint.hidden = false;
                el.barterQtyHint.textContent = '我方总数是库存。给出数量 / 换取数量是单次比例，例如库存 10、给出 5、换取 4，则可成交 2 次。';
            } else {
                el.barterQtyHint.hidden = true;
            }
        }
        if (el.qtyPriceRow) {
            el.qtyPriceRow.hidden = false;
            el.qtyPriceRow.classList.toggle('market-row-2--barter-qty', !!showStock);
        }
        syncQtyUnitUi();
    }

    var GIFT_MAX_URLS = 30;

    function giftUrlsOf(it) {
        if (!it) return [''];
        if (Array.isArray(it.giftRedeemUrls) && it.giftRedeemUrls.length) return it.giftRedeemUrls.slice();
        if (it.giftRedeemUrl) return [String(it.giftRedeemUrl)];
        return [''];
    }

    function resizeGiftUrls(it, n) {
        n = Math.max(1, Math.min(GIFT_MAX_URLS, Math.floor(Number(n) || 1)));
        var urls = giftUrlsOf(it);
        while (urls.length < n) urls.push('');
        urls.length = n;
        it.giftRedeemUrls = urls;
        it.quantity = n;
        it.swapGiveQty = 1;
        return n;
    }

    function renderGiftLinksList() {
        if (!el.giftLinksList) return;
        var it = currentItem();
        var n = Math.max(1, parseInt(it && it.quantity, 10) || giftUrlsOf(it).length || 1);
        n = resizeGiftUrls(it, n);
        el.giftLinksList.innerHTML = it.giftRedeemUrls.map(function (url, i) {
            return '<input type="text" class="market-control" data-gift-url-idx="' + i + '" maxlength="2048" placeholder="兑换链接或兑换说明 ' + (i + 1) + '" autocomplete="off" spellcheck="false" value="' + String(url || '').replace(/"/g, '&quot;') + '">';
        }).join('');
    }

    function readGiftLinksFromDom() {
        var it = currentItem();
        if (!el.giftLinksList || !it) return;
        var inputs = el.giftLinksList.querySelectorAll('[data-gift-url-idx]');
        if (!inputs.length) return;
        it.giftRedeemUrls = Array.prototype.map.call(inputs, function (inp) {
            return String(inp.value || '').trim();
        });
    }

    function isGiftCategorySelected() {
        return String(state.create.categoryGroup || '').trim() === 'gift';
    }

    function isLotteryCategorySelected() {
        return String(state.create.categoryGroup || '').trim() === 'lottery';
    }

    function lotterySegValue(container, attr) {
        var btn = container && container.querySelector('button.is-active');
        return btn ? (btn.getAttribute(attr) || '') : '';
    }

    function syncLotteryFieldVisibility() {
        var mode = lotterySegValue(el.lotteryModeSeg, 'data-lottery-mode') || 'instant';
        var audience = lotterySegValue(el.lotteryAudienceSeg, 'data-lottery-audience') || 'fleet';
        var instant = mode === 'instant';
        var publicOn = audience === 'public';
        if (el.lotteryProbField) el.lotteryProbField.hidden = !instant;
        if (el.lotteryDrawAtField) el.lotteryDrawAtField.hidden = instant;
        if (el.lotteryDrawAtHint) el.lotteryDrawAtHint.hidden = instant;
        if (el.lotteryCostField) el.lotteryCostField.hidden = publicOn;
        if (el.lotteryCostHint) el.lotteryCostHint.hidden = publicOn;
        if (publicOn && el.lotteryPointCost) el.lotteryPointCost.value = '0';
        if (el.lotteryModeHint) {
            el.lotteryModeHint.textContent = instant
                ? '点一次开一次。中奖概率只对即抽即开生效。未中奖也会扣除参与消耗。'
                : '到点后在已参与的人里随机抽取，不看概率。人数少于奖品份数时，参与者全部中奖。';
        }
        if (el.lotteryAudienceHint) {
            el.lotteryAudienceHint.textContent = publicOn
                ? '所有人：商城全站可见可参与（需登录）。不可设置签到积分消耗。'
                : '仅舰队成员：商城里只有舰队能看见和参与，可用总部签到积分。填 0 表示免费。';
        }
        // 切换开奖方式/范围时也再藏一次买卖字段，避免「单次数量」冒出来
        if (isLotteryCategorySelected()) hideNormalListingQtyUi();
    }

    function syncLotteryFormUi() {
        var admin = isSuperAdminSession();
        var on = admin && isLotteryCategorySelected();
        if (el.lotteryCategoryOption) el.lotteryCategoryOption.hidden = !admin;
        if (el.lotteryField) el.lotteryField.hidden = !on;
        if (on) {
            // 抽奖只用「奖品份数 / 概率 / 开奖时间」，彻底关掉买卖挂单字段
            hideNormalListingQtyUi();
            if (el.locField) el.locField.hidden = true;
            if (el.qualityField) el.qualityField.hidden = true;
            if (el.tradeTimeField) el.tradeTimeField.hidden = true;
            if (el.tradeTypeField) el.tradeTypeField.hidden = true;
            if (el.orderTypeField) el.orderTypeField.hidden = true;
            if (el.barterWantSection) el.barterWantSection.hidden = true;
            if (el.giftField) el.giftField.hidden = true;
            if (el.offerLabel) el.offerLabel.textContent = '奖品名称';
            if (el.itemInput && el.itemInput.placeholder !== undefined) el.itemInput.placeholder = '填写奖品名称';
            if (state.create) {
                state.create.tradeType = 'lottery';
                state.create.orderType = 'sell';
                state.create.tradeTimeStart = '00:00';
                state.create.tradeTimeEnd = '23:59';
                if (!state.create.location || !state.create.location.name) {
                    state.create.location = { name: '线上' };
                }
            }
            syncLotteryFieldVisibility();
        } else {
            if (el.itemInput) el.itemInput.placeholder = '搜索选择物品';
            if (el.locField) el.locField.hidden = false;
            if (el.qualityField) el.qualityField.hidden = false;
            if (el.tradeTimeField) el.tradeTimeField.hidden = false;
            if (el.tradeTypeField) el.tradeTypeField.hidden = false;
            // orderType / price / qty 由 syncCreateFormUi + syncHqPointsFormHints 按买卖类型恢复
        }
    }

    function readLotteryForm() {
        var mode = lotterySegValue(el.lotteryModeSeg, 'data-lottery-mode') || 'instant';
        var audience = lotterySegValue(el.lotteryAudienceSeg, 'data-lottery-audience') || 'fleet';
        if (audience !== 'public') audience = 'fleet';
        var prize = Math.floor(Number(el.lotteryPrizeCount && el.lotteryPrizeCount.value));
        if (!Number.isFinite(prize) || prize < 1 || prize > 50) {
            return { error: '奖品份数须为 1 到 50（过大时定时开奖会变成全员中奖并群发邮件）', el: el.lotteryPrizeCount };
        }
        var probability = null;
        var drawAt = null;
        var pointCost = 0;
        if (mode === 'instant') {
            probability = Math.floor(Number(el.lotteryProbability && el.lotteryProbability.value));
            if (!Number.isFinite(probability) || probability < 1 || probability > 100) {
                return { error: '中奖概率须为 1 到 100', el: el.lotteryProbability };
            }
            if (probability >= 80 && !window.confirm('中奖概率为 ' + probability + '%，几乎人人都会中奖并收到邮件。确认发布？')) {
                return { error: '已取消发布', el: el.lotteryProbability };
            }
        } else {
            var rawAt = el.lotteryDrawAt ? el.lotteryDrawAt.value : '';
            var at = rawAt ? Date.parse(rawAt) : NaN;
            if (!Number.isFinite(at) || at <= Date.now() + 60000) {
                return { error: '开奖时间须晚于当前至少 1 分钟', el: el.lotteryDrawAt };
            }
            drawAt = new Date(at).toISOString();
            if (prize > 1 && !window.confirm('定时开奖：奖品份数为 ' + prize + '。若参与人数 ≤ ' + prize + '，所有参与者都会中奖并收到邮件。确认？')) {
                return { error: '已取消发布', el: el.lotteryPrizeCount };
            }
        }
        if (audience === 'public') {
            pointCost = 0;
        } else {
            pointCost = Math.floor(Number(el.lotteryPointCost && el.lotteryPointCost.value));
            if (!Number.isFinite(pointCost) || pointCost < 0 || pointCost > 100000) {
                return { error: '参与消耗须为 0 到 100000 的整数', el: el.lotteryPointCost };
            }
        }
        return {
            lottery: {
                mode: mode,
                audience: audience,
                prizeCount: prize,
                probability: probability,
                pointCost: pointCost,
                drawAt: drawAt,
            },
        };
    }

    function clearGiftItemIfNeeded() {
        if (isGiftCategorySelected()) return;
        var it = currentItem();
        if (!it) return;
        if (it.componentId === 'uss-gift') it.componentId = null;
        delete it.giftRedeemUrls;
        delete it.giftRedeemUrl;
        if (el.giftLinksList) el.giftLinksList.innerHTML = '';
    }

    function syncGiftFormUi() {
        var isBarter = state.create.tradeType === 'barter';
        var admin = isSuperAdminSession();
        if (!isGiftCategorySelected()) clearGiftItemIfNeeded();
        var giftOn = isBarter && admin && isGiftCategorySelected();
        if (el.giftCategoryOption) el.giftCategoryOption.hidden = !(isBarter && admin);
        if (el.giftField) el.giftField.hidden = !giftOn;
        if (el.giftHint) el.giftHint.hidden = !giftOn;
        if (giftOn) {
            var it = currentItem();
            if (el.stockInput) el.stockInput.value = it.quantity || 1;
            renderGiftLinksList();
        }
    }

    function refreshCreateFormUi() {
        readFormIntoState();
        syncCreateFormUi();
    }

    function syncCreateFormUi() {
        var c = state.create;
        var it = currentItem();
        ensureMineralFormLock(it);
        ensureMineralFormLock(currentWantItem());
        syncSeg(el.segTradeType, c.tradeType, 'trade-type');
        syncSeg(el.segOrderType, c.orderType, 'order-type');
        syncSeg(el.segExpireDays, String(c.expireDays), 'expire-days');
        if (el.locInput) el.locInput.value = c.location ? c.location.name || '' : '';
        if (el.categorySelect) el.categorySelect.value = c.categoryGroup || it.categoryGroup || '';
        if (el.itemInput) el.itemInput.value = itemInputDisplayName(it);
        if (el.priceInput) {
            el.priceInput.value = it.pricePerUnit !== '' && it.pricePerUnit != null ? it.pricePerUnit : '';
        }
        if (el.tradeTimeStart) el.tradeTimeStart.value = c.tradeTimeStart || '00:00';
        if (el.tradeTimeEnd) el.tradeTimeEnd.value = c.tradeTimeEnd || '23:59';
        if (el.itemInfoInput) el.itemInfoInput.value = c.itemInfo || '';
        if (el.contactInput) el.contactInput.value = c.contact || '';
        syncContactPublicUi();
        syncTypeFieldsVisibility();
        if (el.qualityInput) el.qualityInput.value = itemQuality(it);
        var isBarter = c.tradeType === 'barter';
        var isCurrency = c.tradeType === 'currency';
        var isLottery = c.tradeType === 'lottery' || isLotteryCategorySelected();
        if (el.priceField) el.priceField.hidden = isBarter || isLottery;
        if (el.orderTypeField) el.orderTypeField.hidden = isBarter || isLottery;
        if (el.tradeTypeField) el.tradeTypeField.hidden = !!isLottery;
        if (el.barterWantSection) el.barterWantSection.hidden = !isBarter || isLottery;
        if (el.formRoot) el.formRoot.classList.toggle('market-form--barter', isBarter && !isLottery);
        if (el.modal) el.modal.classList.toggle('market-modal--barter', isBarter && !isLottery);
        if (el.offerLabel) {
            el.offerLabel.textContent = isLottery ? '奖品名称' : (isBarter ? '我方物品' : '商品名称');
        }
        var want = currentWantItem();
        if (el.wantItemInput) el.wantItemInput.value = itemInputDisplayName(want);
        if (el.wantCategorySelect) el.wantCategorySelect.value = c.barterWantCategoryGroup || want.categoryGroup || '';
        if (el.wantQualityInput) el.wantQualityInput.value = itemQuality(want);
        if (el.qtyInput) {
            if (isBarter || isCurrency) {
                el.qtyInput.value = it.swapGiveQty != null && it.swapGiveQty !== '' ? it.swapGiveQty : '';
            } else {
                el.qtyInput.value = it.quantity != null && it.quantity !== '' ? it.quantity : '';
            }
        }
        if (el.stockInput) {
            el.stockInput.value = it.quantity != null && it.quantity !== '' ? it.quantity : '';
        }
        if (el.wantQtyInput) {
            var wq = isHqPointsItem(want) ? (want.hqPointsAmount || want.quantity) : want.quantity;
            el.wantQtyInput.value = wq != null && wq !== '' ? wq : '';
        }
        syncGiftFormUi();
        syncHqPointsFormHints();
        // 必须最后跑：避免数量/库存提示把抽奖专用 UI 又盖回来
        syncLotteryFormUi();
        syncQtyUnitUi();
        renderProductImage(it);
        renderWantProductImage(want);
        paintAllCategoryChips();
        if (el.formError) el.formError.hidden = true;
    }

    function displayImageSrc() {
        if (state.create.userImage) return state.create.userImage;
        if (state.create.existingImage) return absMediaUrl(state.create.existingImage);
        if (state.create.autoImage) return state.create.autoImage;
        var it = currentItem();
        if (it && isHqPointsItem(it)) return hqPointsImageUrl();
        if (it && otherItemSlug(it.componentId)) {
            var otherImg = otherItemImageUrl(it.componentId);
            if (otherImg) return otherImg;
        }
        if (it && mineralComponentSlug(it.componentId)) {
            var catImg = mineralCatalogImageUrl(it.componentId);
            if (catImg) return catImg;
        }
        return '';
    }

    function previewTypeLabel(it) {
        if (!it || !it.typeLabel) return '';
        if (isHqPointsItem(it) || String(it.categoryGroup || '') === 'hq_points') return '';
        return String(it.typeLabel);
    }

    function renderProductImage(it) {
        if (!el.imagePreview || !el.imagePreviewImg) return;
        var offer = currentItem();
        var src = displayImageSrc();
        var hasUser = !!state.create.userImage;
        var hasExisting = !!state.create.existingImage;
        var hasAuto = !!(state.create.autoImage || isHqPointsItem(offer));
        if (el.imageRemove) el.imageRemove.hidden = !(hasUser || hasExisting);
        if (el.imagePlaceholder) el.imagePlaceholder.hidden = !!src;
        if (el.itemPreviewType) {
            var offerBadge = previewTypeLabel(offer);
            if (offerBadge) {
                el.itemPreviewType.textContent = offerBadge;
                el.itemPreviewType.hidden = false;
            } else {
                el.itemPreviewType.textContent = '';
                el.itemPreviewType.hidden = true;
            }
        }
        if (!src) {
            state.create.autoImageBroken = !hasUser && !hasExisting;
            el.imagePreviewImg.hidden = true;
            el.imagePreviewImg.removeAttribute('src');
            return;
        }
        el.imagePreviewImg.hidden = false;
        el.imagePreviewImg.onload = function () {
            if (!state.create.userImage) state.create.autoImageBroken = false;
        };
        el.imagePreviewImg.onerror = function () {
            el.imagePreviewImg.onerror = null;
            el.imagePreviewImg.hidden = true;
            el.imagePreviewImg.removeAttribute('src');
            if (!state.create.userImage && !state.create.existingImage) {
                state.create.autoImageBroken = true;
            }
            if (el.imagePlaceholder) el.imagePlaceholder.hidden = false;
        };
        el.imagePreviewImg.src = src;
    }

    function displayWantImageSrc() {
        if (state.create.barterWantUserImage) return state.create.barterWantUserImage;
        if (state.create.barterWantExistingImage) return absMediaUrl(state.create.barterWantExistingImage);
        if (state.create.barterWantAutoImage) return state.create.barterWantAutoImage;
        var want = currentWantItem();
        if (want && isHqPointsItem(want)) return hqPointsImageUrl();
        if (want && otherItemSlug(want.componentId)) {
            var wantOtherImg = otherItemImageUrl(want.componentId);
            if (wantOtherImg) return wantOtherImg;
        }
        if (want && mineralComponentSlug(want.componentId)) {
            var wantCatImg = mineralCatalogImageUrl(want.componentId);
            if (wantCatImg) return wantCatImg;
        }
        return '';
    }

    function renderWantProductImage(want) {
        if (!el.wantImagePreview || !el.wantImagePreviewImg) return;
        var src = displayWantImageSrc();
        var hasUser = !!state.create.barterWantUserImage;
        var hasExisting = !!state.create.barterWantExistingImage;
        var hasAuto = !!(state.create.barterWantAutoImage || (want && isHqPointsItem(want)));
        if (el.wantImageRemove) el.wantImageRemove.hidden = !(hasUser || hasExisting);
        if (el.wantImagePlaceholder) el.wantImagePlaceholder.hidden = !!src;
        if (el.wantItemPreviewType) {
            var wantBadge = previewTypeLabel(want);
            if (wantBadge) {
                el.wantItemPreviewType.textContent = wantBadge;
                el.wantItemPreviewType.hidden = false;
            } else {
                el.wantItemPreviewType.textContent = '';
                el.wantItemPreviewType.hidden = true;
            }
        }
        if (!src) {
            el.wantImagePreviewImg.hidden = true;
            el.wantImagePreviewImg.removeAttribute('src');
            return;
        }
        el.wantImagePreviewImg.hidden = false;
        el.wantImagePreviewImg.onerror = function () {
            el.wantImagePreviewImg.onerror = null;
            el.wantImagePreviewImg.hidden = true;
            el.wantImagePreviewImg.removeAttribute('src');
            if (el.wantImagePlaceholder) el.wantImagePlaceholder.hidden = false;
        };
        el.wantImagePreviewImg.src = src;
    }

    function catalogImageRef(componentId) {
        if (!componentId || componentId === 'uss-lottery' || componentId === 'uss-gift') {
            return '';
        }
        if (componentId === 'uss-hq-points') return hqPointsImageUrl();
        if (otherItemSlug(componentId)) return otherItemImageUrl(componentId);
        if (mineralComponentSlug(componentId)) {
            return mineralCatalogImageUrl(componentId);
        }
        return componentImageUrl(componentId);
    }

    function submitCatalogFallback(componentId, autoImage) {
        return catalogImageRef(componentId) || autoImage ||
            (mineralComponentSlug(componentId) ? mineralCatalogImageUrl(componentId) : '') || '';
    }

    function listingOfferHasImage() {
        if (state.create.userImage || state.create.existingImage) return true;
        if (state.create.autoImageBroken) return false;
        return !!displayImageSrc();
    }

    function compressListingFile(file) {
        return new Promise(function (resolve, reject) {
            var url = URL.createObjectURL(file);
            var img = new Image();
            img.onload = function () {
                URL.revokeObjectURL(url);
                var w = img.naturalWidth || 1;
                var h = img.naturalHeight || 1;
                var scale = Math.min(1, 1280 / Math.max(w, h));
                var canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(w * scale));
                canvas.height = Math.max(1, Math.round(h * scale));
                var ctx = canvas.getContext('2d');
                ctx.fillStyle = '#0a1018';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.82));
            };
            img.onerror = function () {
                URL.revokeObjectURL(url);
                reject(new Error('decode'));
            };
            img.src = url;
        });
    }

    function persistRemoteImage(dataUrl) {
        if (!dataUrl || !/^data:/i.test(dataUrl)) return Promise.resolve(dataUrl);
        return fetch(joinUrl('/api/market/uploads'), {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, authHeaders()),
            body: JSON.stringify({ image: dataUrl }),
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (data) {
                if (!r.ok) throw new Error(apiErrorText(data, '图片上传失败，请换一张较小的图后重试'));
                if (!data || !data.url) throw new Error('图片上传失败，请稍后重试');
                return data.url;
            });
        });
    }

    function persistListingImages(images) {
        var list = Array.isArray(images) ? images.slice() : [];
        return Promise.all(
            list.map(function (u) {
                return persistRemoteImage(u);
            })
        );
    }

    function submitImages() {
        var offer = state.create.userImage || state.create.existingImage || '';
        if (!offer && !state.create.autoImageBroken) {
            var offerIt = currentItem();
            offer = submitCatalogFallback(
                state.create.autoImageComponentId || (offerIt && offerIt.componentId),
                state.create.autoImage
            );
        }
        offer = marketImageAcceptedByServer(offer);
        if (state.create.tradeType !== 'barter') {
            return offer ? [offer] : [];
        }
        var want = state.create.barterWantUserImage || state.create.barterWantExistingImage || '';
        if (!want) {
            var wantIt = currentWantItem();
            want = submitCatalogFallback(
                state.create.barterWantAutoComponentId || (wantIt && wantIt.componentId),
                state.create.barterWantAutoImage
            );
        }
        want = marketImageAcceptedByServer(want);
        var out = [];
        if (offer) out[0] = offer;
        if (want) out[1] = want;
        return out;
    }

    function snapshotOfferSide() {
        var it = currentItem();
        return {
            componentId: it.componentId,
            name: it.name,
            nameZh: it.nameZh,
            nameEn: it.nameEn,
            categoryGroup: it.categoryGroup,
            typeKey: it.typeKey,
            typeLabel: it.typeLabel,
            qtyUnit: it.qtyUnit,
            quality: it.quality,
            mineral: it._mineral,
            mineralFormLock: it._mineralFormLock,
            terminalScu: it._terminalScu,
            terminalCatId: it._terminalCatId,
            formCategory: state.create.categoryGroup,
            autoImage: state.create.autoImage,
            autoImageComponentId: state.create.autoImageComponentId,
            categoryValue: el.categorySelect ? el.categorySelect.value : '',
            qualityValue: el.qualityInput ? el.qualityInput.value : '',
            nameValue: el.itemInput ? el.itemInput.value : '',
            typeValue: el.typeSelect ? el.typeSelect.value : '',
            unitValue: el.qtyUnitSelect ? el.qtyUnitSelect.value : '',
        };
    }

    function restoreOfferSide(snap) {
        if (!snap) return;
        var it = currentItem();
        it.componentId = snap.componentId;
        it.name = snap.name;
        it.nameZh = snap.nameZh;
        it.nameEn = snap.nameEn;
        it.categoryGroup = snap.categoryGroup;
        it.typeKey = snap.typeKey;
        it.typeLabel = snap.typeLabel;
        it.qtyUnit = snap.qtyUnit;
        it.quality = snap.quality;
        it._mineral = snap.mineral;
        it._mineralFormLock = snap.mineralFormLock;
        it._terminalScu = snap.terminalScu;
        it._terminalCatId = snap.terminalCatId;
        state.create.categoryGroup = snap.formCategory;
        state.create.autoImage = snap.autoImage;
        state.create.autoImageComponentId = snap.autoImageComponentId;
        if (el.categorySelect && el.categorySelect.value !== snap.categoryValue) {
            el.categorySelect.value = snap.categoryValue;
        }
        if (el.qualityInput) el.qualityInput.value = snap.qualityValue;
        if (el.itemInput && el.itemInput.value !== snap.nameValue) el.itemInput.value = snap.nameValue;
        if (el.typeSelect && snap.typeValue && el.typeSelect.value !== snap.typeValue) {
            el.typeSelect.value = snap.typeValue;
        }
        if (el.qtyUnitSelect && snap.unitValue) el.qtyUnitSelect.value = snap.unitValue;
        renderProductImage(it);
    }

    async function applyWantItemPick(picked) {
        var offerSnap = snapshotOfferSide();
        try {
            await applyWantItemPickBody(picked);
        } finally {
            restoreOfferSide(offerSnap);
        }
    }

    async function applyWantItemPickBody(picked) {
        var want = currentWantItem();
        if (picked && (picked._refinedCommodity || (picked.type === 'refined_ore' && picked._terminalScu && !picked._mineral))) {
            applyRefinedCommodityPick(want, picked, false);
            if (el.wantItemInput) {
                el.wantItemInput.value = itemInputDisplayName(want);
                el.wantItemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.wantItemSuggest);
            state.create.barterWantCategoryGroup = 'minerals';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'minerals';
            renderWantProductImage(want);
            syncTypeFieldsVisibility();
            syncMineralFormTypeSelect('refined_ore', 'want');
            return;
        }
        var want = currentWantItem();
        if (picked && picked._mineral) {
            applyMineralItemPick(want, picked, false);
            if (el.wantItemInput) {
                el.wantItemInput.value = itemInputDisplayName(want);
                el.wantItemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.wantItemSuggest);
            state.create.barterWantCategoryGroup = 'minerals';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'minerals';
            if (el.wantQualityInput) el.wantQualityInput.value = itemQuality(want);
            renderWantProductImage(want);
            syncTypeFieldsVisibility();
            syncMineralFormTypeSelect(want._mineralFormLock, 'want');
            return;
        }
        var want = currentWantItem();
        if (picked && (picked._otherItem || otherItemSlug(picked.id_item || picked.componentId))) {
            applyOtherCatalogPick(want, picked, false);
            syncHqPointsFormHints();
            return;
        }
        var want = currentWantItem();
        if (picked && (picked._hqPoints || String(picked.id_item || picked.componentId || '') === 'uss-hq-points')) {
            want.componentId = 'uss-hq-points';
            want.name = '积分';
            want.nameZh = '签到积分';
            want.nameEn = null;
            want.typeKey = null;
            want.typeLabel = '签到积分';
            want.categoryGroup = 'hq_points';
            state.create.barterWantCategoryGroup = 'hq_points';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'hq_points';
            if (el.wantItemInput) {
                el.wantItemInput.value = '积分';
                el.wantItemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.wantItemSuggest);
            state.create.barterWantAutoComponentId = want.componentId;
            state.create.barterWantAutoImage = hqPointsImageUrl();
            renderWantProductImage(want);
            syncHqPointsFormHints();
            syncTypeFieldsVisibility();
            return;
        }
        var want = currentWantItem();
        want.componentId = itemComponentId(picked);
        assignCatalogItemNames(want, picked);
        if (!want.name) want.name = String(picked.id_item || '');
        var wantListingType = listingTypeKey(picked.type);
        want.categoryGroup = inferNavGroupFromType(wantListingType) || inferNavGroupFromType(picked.type) || 'other';
        applyTypeToItem(want, wantListingType);
        applyQtyUnitToItem(want, picked._qtyUnit || inferQtyUnitForItem({
            typeKey: want.typeKey,
            categoryGroup: want.categoryGroup,
            _terminalCatId: picked._terminalCatId,
        }), true);
        want.quality = DEFAULT_QUALITY;
        state.create.barterWantCategoryGroup = want.categoryGroup;
        if (el.wantCategorySelect) el.wantCategorySelect.value = want.categoryGroup;
        if (el.wantQualityInput) el.wantQualityInput.value = DEFAULT_QUALITY;
        if (el.wantItemInput) {
            el.wantItemInput.value = itemInputDisplayName(want);
            el.wantItemInput.setAttribute('aria-expanded', 'false');
        }
        hideSuggest(el.wantItemSuggest);
        state.create.barterWantAutoComponentId = want.componentId;
        state.create.barterWantAutoImage = componentImageUrl(want.componentId);
        renderWantProductImage(want);
        syncTypeFieldsVisibility();
    }

    function clearWantItemPick() {
        var want = currentWantItem();
        want.componentId = null;
        want.nameEn = null;
        applyTypeToItem(want, '');
        if (!state.create.barterWantCategoryGroup) want.categoryGroup = null;
        state.create.barterWantAutoImage = null;
        state.create.barterWantAutoComponentId = null;
        want.quality = DEFAULT_QUALITY;
        if (el.wantQualityInput) el.wantQualityInput.value = DEFAULT_QUALITY;
        renderWantProductImage(want);
    }

    function applyOtherCatalogPick(it, picked, isOffer) {
        if (!it || !picked) return;
        it.componentId = itemComponentId(picked) || picked.id_item;
        assignCatalogItemNames(it, picked);
        it.categoryGroup = 'other';
        applyTypeToItem(it, 'other');
        applyQtyUnitToItem(it, '个', true);
        it.quality = DEFAULT_QUALITY;
        if (isOffer) {
            state.create.categoryGroup = 'other';
            if (el.categorySelect) el.categorySelect.value = 'other';
            if (el.qualityInput) el.qualityInput.value = DEFAULT_QUALITY;
            state.create.autoImageComponentId = it.componentId;
            state.create.autoImage = componentImageUrl(it.componentId);
            if (el.itemInput) {
                el.itemInput.value = itemInputDisplayName(it);
                el.itemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.itemSuggest);
            renderProductImage(it);
        } else {
            state.create.barterWantCategoryGroup = 'other';
            if (el.wantCategorySelect) el.wantCategorySelect.value = 'other';
            if (el.wantQualityInput) el.wantQualityInput.value = DEFAULT_QUALITY;
            state.create.barterWantAutoComponentId = it.componentId;
            state.create.barterWantAutoImage = componentImageUrl(it.componentId);
            if (el.wantItemInput) {
                el.wantItemInput.value = itemInputDisplayName(it);
                el.wantItemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.wantItemSuggest);
            renderWantProductImage(it);
        }
        syncTypeFieldsVisibility();
        paintAllCategoryChips();
        if (isOffer) syncQtyUnitUi();
    }

    async function applyItemPick(picked) {
        var it = currentItem();
        if (picked && (picked._refinedCommodity || (picked.type === 'refined_ore' && picked._terminalScu && !picked._mineral))) {
            applyRefinedCommodityPick(it, picked, true);
            if (el.itemInput) {
                el.itemInput.value = itemInputDisplayName(it);
                el.itemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.itemSuggest);
            syncHqPointsFormHints();
            syncQtyUnitUi();
            return;
        }
        var it = currentItem();
        if (picked && picked._mineral) {
            applyMineralItemPick(it, picked, true);
            if (el.itemInput) {
                el.itemInput.value = itemInputDisplayName(it);
                el.itemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.itemSuggest);
            syncHqPointsFormHints();
            syncQtyUnitUi();
            return;
        }
        var it = currentItem();
        if (picked && (picked._otherItem || otherItemSlug(picked.id_item || picked.componentId))) {
            applyOtherCatalogPick(it, picked, true);
            syncHqPointsFormHints();
            return;
        }
        var it = currentItem();
        if (picked && (picked._hqPoints || String(picked.id_item || picked.componentId || '') === 'uss-hq-points')) {
            it.componentId = 'uss-hq-points';
            it.name = '积分';
            it.nameZh = '签到积分';
            it.nameEn = null;
            it.typeKey = null;
            it.typeLabel = '签到积分';
            it.categoryGroup = 'hq_points';
            state.create.categoryGroup = 'hq_points';
            if (el.categorySelect) el.categorySelect.value = 'hq_points';
            if (el.itemInput) {
                el.itemInput.value = '积分';
                el.itemInput.setAttribute('aria-expanded', 'false');
            }
            hideSuggest(el.itemSuggest);
            state.create.autoImageComponentId = it.componentId;
            state.create.autoImage = hqPointsImageUrl();
            renderProductImage(it);
            syncHqPointsFormHints();
            syncTypeFieldsVisibility();
            return;
        }
        var it = currentItem();
        it.componentId = itemComponentId(picked);
        assignCatalogItemNames(it, picked);
        if (!it.name) it.name = String(picked.id_item || '');
        it._mineral = false;
        it._mineralFormLock = null;
        var listingType = listingTypeKey(picked.type);
        it.categoryGroup = inferNavGroupFromType(listingType) || inferNavGroupFromType(picked.type) || 'other';
        if ((it.categoryGroup === 'minerals' || state.create.categoryGroup === 'minerals') &&
            (TERMINAL_SCU_CAT_IDS[picked._terminalCatId] || picked._terminalScu)) {
            listingType = commodityOreFormKeyFromName(picked.name_en || picked.name, picked.name_zh);
            it.categoryGroup = 'minerals';
            state.create.categoryGroup = 'minerals';
            if (el.categorySelect) el.categorySelect.value = 'minerals';
        }
        applyTypeToItem(it, listingType);
        applyQtyUnitToItem(it, picked._qtyUnit || inferQtyUnitForItem({
            typeKey: it.typeKey,
            categoryGroup: it.categoryGroup,
            _terminalCatId: picked._terminalCatId,
        }), true);
        it.quality = DEFAULT_QUALITY;
        state.create.categoryGroup = it.categoryGroup;
        if (el.categorySelect) el.categorySelect.value = it.categoryGroup;
        if (el.qualityInput) el.qualityInput.value = DEFAULT_QUALITY;
        if (el.itemInput) {
            el.itemInput.value = itemInputDisplayName(it);
            el.itemInput.setAttribute('aria-expanded', 'false');
        }
        hideSuggest(el.itemSuggest);
        state.create.autoImageComponentId = it.componentId;
        state.create.autoImage = componentImageUrl(it.componentId);
        renderProductImage(it);
        syncTypeFieldsVisibility();
        syncQtyUnitUi();
    }

    function clearItemPick() {
        var it = currentItem();
        it.componentId = null;
        it.nameEn = null;
        it._mineral = false;
        it._mineralFormLock = null;
        applyTypeToItem(it, '');
        if (!state.create.categoryGroup) it.categoryGroup = null;
        state.create.autoImage = null;
        state.create.autoImageComponentId = null;
        it.quality = DEFAULT_QUALITY;
        if (el.qualityInput) el.qualityInput.value = DEFAULT_QUALITY;
        renderProductImage(it);
    }

    function parseTimeMinutes(value) {
        var m = String(value || '').trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!m) return null;
        var h = parseInt(m[1], 10);
        var min = parseInt(m[2], 10);
        if (h < 0 || h > 23 || min < 0 || min > 59) return null;
        return h * 60 + min;
    }

    function formatTimeMinutes(total) {
        var h = Math.floor(total / 60);
        var m = total % 60;
        return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    }

    function parsePositiveIntInput(raw) {
        if (raw === '' || raw == null) return null;
        var n = parseInt(raw, 10);
        if (!Number.isFinite(n) || n < 1) return null;
        return n;
    }

    function readFormIntoState() {
        var c = state.create;
        var it = currentItem();
        if (el.qtyInput) {
            var qv = parsePositiveIntInput(el.qtyInput.value);
            if (isGiftCategorySelected()) {
                it.swapGiveQty = 1;
            } else if (c.tradeType === 'barter' || c.tradeType === 'currency') {
                it.swapGiveQty = qv != null ? qv : '';
                if (isHqPointsItem(it) && qv != null) it.hqPointsAmount = qv;
            } else {
                it.quantity = qv != null ? qv : '';
            }
        }
        if (el.stockInput && (c.tradeType === 'barter' || c.tradeType === 'currency')) {
            var stockV = parsePositiveIntInput(el.stockInput.value);
            it.quantity = stockV != null ? stockV : '';
            if (isGiftCategorySelected() && stockV != null) {
                resizeGiftUrls(it, stockV);
            }
        }
        if (el.priceInput) it.pricePerUnit = el.priceInput.value;
        if (el.qtyUnitSelect) {
            it.qtyUnit = normalizeQtyUnit(el.qtyUnitSelect.value, inferQtyUnitForItem(it));
            it._qtyUnitManual = true;
        }
        if (el.categorySelect) {
            c.categoryGroup = el.categorySelect.value || '';
            it.categoryGroup = c.categoryGroup || it.categoryGroup;
        }
        if (isMineralCatalogItem(it) && it._mineralFormLock) {
            applyTypeToItem(it, it._mineralFormLock);
            if (el.typeSelect && el.typeField && !el.typeField.hidden) {
                syncMineralFormTypeSelect(it._mineralFormLock);
            }
        } else if (el.typeSelect && el.typeField && !el.typeField.hidden) {
            applyTypeToItem(it, el.typeSelect.value || '');
        }
        if (el.qualityInput) it.quality = normalizeQuality(el.qualityInput.value);
        if (el.tradeTimeStart) c.tradeTimeStart = el.tradeTimeStart.value || '00:00';
        if (el.tradeTimeEnd) c.tradeTimeEnd = el.tradeTimeEnd.value || '23:59';
        if (el.itemInfoInput) c.itemInfo = el.itemInfoInput.value.trim();
        if (el.contactInput) c.contact = el.contactInput.value.trim();
        readGiftLinksFromDom();
        if (c.categoryGroup === 'gift') {
            it.categoryGroup = 'gift';
            it.componentId = 'uss-gift';
            it.typeLabel = '礼物';
        } else {
            clearGiftItemIfNeeded();
        }
        if (c.tradeType === 'barter') {
            var want = currentWantItem();
            if (el.wantItemInput && !want.componentId) want.name = el.wantItemInput.value.trim();
            if (el.wantQtyInput) {
                want.quantity = Math.max(1, parseInt(el.wantQtyInput.value, 10) || 1);
                if (isHqPointsItem(want)) want.hqPointsAmount = want.quantity;
            }
            if (el.wantCategorySelect) {
                c.barterWantCategoryGroup = el.wantCategorySelect.value || '';
                want.categoryGroup = c.barterWantCategoryGroup || want.categoryGroup;
            }
            if (isMineralCatalogItem(want) && want._mineralFormLock) {
                applyTypeToItem(want, want._mineralFormLock);
                if (el.wantTypeSelect && el.wantTypeField && !el.wantTypeField.hidden && el.wantTypeSelect.value !== want._mineralFormLock) {
                    el.wantTypeSelect.value = want._mineralFormLock;
                    paintCategoryChips(el.wantTypeSelect, el.wantTypeSeg);
                }
            } else if (el.wantTypeSelect && el.wantTypeField && !el.wantTypeField.hidden) {
                applyTypeToItem(want, el.wantTypeSelect.value || '');
            }
            if (el.wantQualityInput) want.quality = normalizeQuality(el.wantQualityInput.value);
        }
        syncLocationFromInput();
    }

    function syncLocationFromInput() {
        if (!el.locInput) return;
        var q = el.locInput.value.trim();
        if (!q) {
            state.create.location = null;
            return;
        }
        if (state.create.location && state.create.location.name === q) return;
        state.create.location = {
            id: null,
            name: q,
            system: null,
            custom: true,
        };
    }

    function hideSuggest(node) {
        if (!node) return;
        node.hidden = true;
        node.innerHTML = '';
        if (node === el.itemSuggest && el.itemInput) {
            el.itemInput.setAttribute('aria-expanded', 'false');
        }
        if (node === el.wantItemSuggest && el.wantItemInput) {
            el.wantItemInput.setAttribute('aria-expanded', 'false');
        }
    }

    async function suggestItems(q, cb) {
        if (itemSuggestController) itemSuggestController.abort();
        itemSuggestController = new AbortController();
        try {
            var merged = await mergeMarketItemSuggest(q, mineralSubtypeForSuggest(), itemSuggestController.signal, 'offer');
            cb(merged);
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            mergeMarketItemSuggest(q, mineralSubtypeForSuggest(), null, 'offer').then(cb).catch(function () { cb([]); });
        } finally {
            itemSuggestController = null;
        }
    }

    function renderWantItemSuggestList(items) {
        if (!el.wantItemSuggest) return;
        if (!items.length) {
            el.wantItemSuggest.innerHTML = '<p class="market-item-suggest__label">无匹配结果</p>';
            el.wantItemSuggest.hidden = false;
            if (el.wantItemInput) el.wantItemInput.setAttribute('aria-expanded', 'true');
            return;
        }
        el.wantItemSuggest.innerHTML =
            '<p class="market-item-suggest__label">匹配结果</p>' +
            items.map(function (it, i) {
                return (
                    '<button type="button" class="market-item-suggest__item' + (i === 0 ? ' is-active' : '') + '" data-idx="' + i + '" role="option">' +
                    '<span class="market-item-suggest__name">' + escapeHtml(itemDisplayName(it) || it.id_item || '') + '</span>' +
                    '<span class="market-item-suggest__type">' + escapeHtml(itemTypeLabel(it)) + '</span>' +
                    '</button>'
                );
            }).join('');
        el.wantItemSuggest.hidden = false;
        if (el.wantItemInput) el.wantItemInput.setAttribute('aria-expanded', 'true');
        el.wantItemSuggest.querySelectorAll('.market-item-suggest__item').forEach(function (btn) {
            btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
            btn.addEventListener('click', function () {
                applyWantItemPick(items[Number(btn.getAttribute('data-idx'))]);
            });
        });
    }

    async function suggestWantItems(q, cb) {
        if (wantItemSuggestController) wantItemSuggestController.abort();
        wantItemSuggestController = new AbortController();
        try {
            var merged = await mergeMarketItemSuggest(q, mineralSubtypeForWantSuggest(), wantItemSuggestController.signal, 'want');
            cb(merged);
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            mergeMarketItemSuggest(q, mineralSubtypeForWantSuggest(), null, 'want').then(cb).catch(function () { cb([]); });
        } finally {
            wantItemSuggestController = null;
        }
    }

    function renderItemSuggestList(items) {
        if (!el.itemSuggest) return;
        if (items.length && el.formError) el.formError.hidden = true;
        if (!items.length) {
            el.itemSuggest.innerHTML = '<p class="market-item-suggest__label">无匹配结果</p>';
            el.itemSuggest.hidden = false;
            if (el.itemInput) el.itemInput.setAttribute('aria-expanded', 'true');
            return;
        }
        el.itemSuggest.innerHTML =
            '<p class="market-item-suggest__label">匹配结果</p>' +
            items.map(function (it, i) {
                return (
                    '<button type="button" class="market-item-suggest__item' + (i === 0 ? ' is-active' : '') + '" data-idx="' + i + '" role="option">' +
                    '<span class="market-item-suggest__name">' + escapeHtml(itemDisplayName(it) || it.id_item || '') + '</span>' +
                    '<span class="market-item-suggest__type">' + escapeHtml(itemTypeLabel(it)) + '</span>' +
                    '</button>'
                );
            }).join('');
        el.itemSuggest.hidden = false;
        if (el.itemInput) el.itemInput.setAttribute('aria-expanded', 'true');
        el.itemSuggest.querySelectorAll('.market-item-suggest__item').forEach(function (btn) {
            btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
            btn.addEventListener('click', function () {
                applyItemPick(items[Number(btn.getAttribute('data-idx'))]);
            });
        });
    }

    function filterMajorStations(q) {
        var needle = String(q || '').trim().toLowerCase();
        if (!needle) return MAJOR_STATIONS.slice();
        return MAJOR_STATIONS.filter(function (s) {
            var planetZh = PLANET_ZH[s.planet] || s.planet || '';
            return (
                String(s.name || '').indexOf(q) !== -1 ||
                String(s.nameEn || '').toLowerCase().indexOf(needle) !== -1 ||
                String(SYSTEM_ZH[s.system] || s.system || '').indexOf(q) !== -1 ||
                String(planetZh).indexOf(q) !== -1 ||
                String(s.planet || '').toLowerCase().indexOf(needle) !== -1
            );
        });
    }

    async function suggestLocations(q, cb) {
        var local = filterMajorStations(q).map(function (s) {
            return {
                name: s.name,
                nameEn: s.nameEn,
                system: s.system,
                planet: s.planet || '',
                type: 'Space Station',
                source: 'local',
            };
        });
        var query = String(q || '').trim();
        if (!query) {
            cb(local);
            return;
        }
        try {
            var params = new URLSearchParams();
            params.set('q', query);
            params.set('limit', '24');
            var r = await fetch(joinUrl('/api/celestial/search?' + params.toString()));
            var data = await r.json();
            var apiItems = (Array.isArray(data.items) ? data.items : []).filter(function (it) {
                return String(it.type || '') === 'Space Station';
            });
            var merged = local.slice();
            apiItems.forEach(function (it) {
                var zh = STATION_ZH[it.name] || it.name;
                if (!merged.some(function (m) {
                    return (m.nameEn === it.name && m.system === it.system) || (m.name === zh && m.system === it.system);
                })) {
                    merged.push({
                        name: zh,
                        nameEn: it.name,
                        system: it.system,
                        planet: it.planet || it.body || '',
                        type: it.type,
                        source: 'api',
                    });
                }
            });
            cb(merged);
        } catch (e) {
            cb(local);
        }
    }

    function locationLabel(it) {
        var zh = it.name || STATION_ZH[it.nameEn || it.name] || it.nameEn || '';
        var sys = it.system ? (SYSTEM_ZH[it.system] || it.system) : '';
        var planet = it.planet ? (PLANET_ZH[it.planet] || it.planet) : '';
        return [sys, planet, zh].filter(Boolean).join(' · ');
    }

    function renderSuggestList(node, items, renderItem, onPick) {
        if (!node) return;
        if (!items.length) {
            node.innerHTML = '<div class="market-suggest__item" tabindex="-1">无匹配结果</div>';
            node.hidden = false;
            return;
        }
        node.innerHTML = items.map(function (it, i) {
            return '<button type="button" class="market-suggest__item' + (i === 0 ? ' is-active' : '') + '" data-idx="' + i + '">' + renderItem(it) + '</button>';
        }).join('');
        node.hidden = false;
        node.querySelectorAll('.market-suggest__item').forEach(function (btn) {
            btn.addEventListener('mousedown', function (e) { e.preventDefault(); });
            btn.addEventListener('click', function () {
                onPick(items[Number(btn.getAttribute('data-idx'))]);
                hideSuggest(node);
            });
        });
    }

    function buildPayloadItems() {
        var c = state.create;
        var it = coerceTypedHqPoints(currentItem());
        var offerPts = isHqPointsItem(it);
        var row = {
            componentId: it.componentId,
            name: it.name,
            nameZh: it.nameZh,
            nameEn: it.nameEn,
            categoryGroup: offerPts ? 'hq_points' : (c.categoryGroup || it.categoryGroup),
            quantity: it.quantity,
            quality: itemQuality(it),
            qtyUnit: normalizeQtyUnit(it.qtyUnit, inferQtyUnitForItem(it)),
        };
        if (!offerPts && it.typeKey) {
            row.typeKey = it.typeKey;
            row.typeLabel = it.typeLabel || typeLabelOf(it.typeKey);
        }
        if ((c.tradeType === 'barter' || c.tradeType === 'currency')) {
            var stockParsed = parseInt(it.quantity, 10);
            var giveParsed = parseInt(it.swapGiveQty, 10);
            row.quantity = Number.isFinite(stockParsed) && stockParsed >= 1 ? stockParsed : 0;
            row.swapGiveQty = isGiftCategorySelected()
                ? 1
                : (Number.isFinite(giveParsed) && giveParsed >= 1 ? giveParsed : 0);
            if (offerPts) row.hqPointsAmount = row.swapGiveQty || 0;
        }
        if (!offerPts && (c.categoryGroup === 'other' || it.categoryGroup === 'other')) {
            row.categoryGroup = 'other';
            row.typeKey = 'other';
            row.typeLabel = CATEGORY_LABELS.other || '其他';
        }
        if (isGiftCategorySelected()) {
            row.categoryGroup = 'gift';
            row.componentId = 'uss-gift';
            readGiftLinksFromDom();
            row.giftRedeemUrls = giftUrlsOf(it).map(function (u) { return String(u || '').trim(); });
            row.quantity = row.giftRedeemUrls.length;
            row.swapGiveQty = 1;
        }
        if (c.tradeType === 'currency') {
            var priceRaw = it.pricePerUnit;
            if (priceRaw === '' || priceRaw == null) {
                row.pricePerUnit = null;
            } else {
                var p = Number(priceRaw);
                row.pricePerUnit = Number.isFinite(p) && p >= 0 ? Math.round(p) : null;
            }
            return [row];
        }
        var want = coerceTypedHqPoints(currentWantItem());
        var wantPts = isHqPointsItem(want);
        var wantAmount = Math.max(1, parseInt(want.quantity, 10) || 1);
        var wantRow = {
            componentId: want.componentId,
            name: want.name,
            nameZh: want.nameZh,
            nameEn: want.nameEn,
            categoryGroup: wantPts ? 'hq_points' : (c.barterWantCategoryGroup || want.categoryGroup),
            quantity: wantPts ? wantAmount : want.quantity,
            quality: itemQuality(want),
            qtyUnit: normalizeQtyUnit(want.qtyUnit, inferQtyUnitForItem(want)),
        };
        if (!wantPts && want.typeKey) {
            wantRow.typeKey = want.typeKey;
            wantRow.typeLabel = want.typeLabel || typeLabelOf(want.typeKey);
        }
        if (wantPts) wantRow.hqPointsAmount = wantAmount;
        if (!wantPts && (c.barterWantCategoryGroup === 'other' || want.categoryGroup === 'other')) {
            wantRow.categoryGroup = 'other';
            wantRow.typeKey = 'other';
            wantRow.typeLabel = CATEGORY_LABELS.other || '其他';
        }
        return [row, wantRow];
    }

    async function submitOrder() {
        if (el.formError) el.formError.hidden = true;
        clearRequiredMarks();
        if (!state.editingOrderId && (!el.listingTermsChk || !el.listingTermsChk.checked)) {
            showListingTermsHint();
            return;
        }
        if (!el.formError) return;
        readFormIntoState();
        var c = state.create;
        var lotteryPayload = null;
        if (isLotteryCategorySelected()) {
            if (!isSuperAdminSession()) {
                return failRequired('仅超级管理员可发布抽奖', el.categorySelect);
            }
            var parsedLottery = readLotteryForm();
            if (parsedLottery.error) return failRequired(parsedLottery.error, parsedLottery.el);
            lotteryPayload = parsedLottery.lottery;
            c.tradeType = 'lottery';
            c.orderType = 'sell';
            if (!c.location || !c.location.name) c.location = { name: '线上' };
            c.tradeTimeStart = '00:00';
            c.tradeTimeEnd = '23:59';
        }
        if (!c.location || !c.location.name) {
            return failRequired('请填写交易位置', el.locInput);
        }
        if (!c.categoryGroup && !isHqPointsItem(currentItem())) {
            return failRequired('请选择物品分类', el.categorySelect);
        }
        if (!isHqPointsItem(currentItem()) && !isLotteryCategorySelected() && !isGiftCategorySelected()) {
            if (c.categoryGroup === 'other') applyTypeToItem(currentItem(), 'other');
            var offerSubs = subtypesForGroup(c.categoryGroup);
            if (offerSubs.length && (!currentItem().typeKey || offerSubs.indexOf(currentItem().typeKey) < 0)) {
                return failRequired('请选择子分类', el.typeSelect || el.categorySelect);
            }
            var offerIt = currentItem();
            if (isMineralCatalogItem(offerIt) && offerIt._mineralFormLock &&
                offerIt.typeKey && offerIt.typeKey !== offerIt._mineralFormLock) {
                return failRequired(
                    '子分类须为' + mineralTypeLabel(offerIt._mineralFormLock),
                    el.typeSelect || el.categorySelect
                );
            }
        }
        var items;
        if (c.tradeType === 'lottery' || lotteryPayload) {
            if (!lotteryPayload) {
                return failRequired('请完善抽奖设置', el.lotteryPrizeCount || el.categorySelect);
            }
            var prizeName = el.itemInput ? el.itemInput.value.trim() : '';
            if (!prizeName) return failRequired('请填写奖品名称', el.itemInput);
            c.tradeType = 'lottery';
            c.orderType = 'sell';
            c.tradeTimeStart = '00:00';
            c.tradeTimeEnd = '23:59';
            if (!c.location || !c.location.name) c.location = { name: '线上' };
            items = [{
                name: prizeName,
                nameZh: prizeName,
                categoryGroup: 'lottery',
                componentId: 'uss-lottery',
                quantity: lotteryPayload.prizeCount,
                quality: 500,
            }];
        } else {
            var startMin = parseTimeMinutes(c.tradeTimeStart);
            var endMin = parseTimeMinutes(c.tradeTimeEnd);
            if (startMin == null || endMin == null) {
                return failRequired('请填写有效的交易时段', startMin == null ? el.tradeTimeStart : el.tradeTimeEnd);
            }
            if (endMin <= startMin) {
                return failRequired('结束时间须晚于开始时间', el.tradeTimeEnd);
            }
            items = buildPayloadItems();
            if (!items.length || !items[0].name) {
                return failRequired('请搜索选择我方物品', el.itemInput);
            }
            if (!listingOfferHasImage()) {
                return failRequired('没有默认商品图，请上传一张图片', el.imageInput);
            }
            if (c.tradeType === 'barter') {
                var offerPts = isHqPointsItem(items[0]);
                var wantPts = isHqPointsItem(items[1]);
                if (offerPts && wantPts) {
                    return failRequired('积分只能填写在互换的一侧', el.wantItemInput);
                }
                if (!isSuperAdminSession() && (offerPts || wantPts)) {
                    return failRequired('仅超级管理员可发布积分互换', offerPts ? el.itemInput : el.wantItemInput);
                }
                if (!wantPts && !c.barterWantCategoryGroup && !items[1].categoryGroup) {
                    return failRequired('请选择换取物品分类', el.wantCategorySelect);
                }
                if (!wantPts) {
                    var wantGroup = c.barterWantCategoryGroup || items[1].categoryGroup;
                    if (wantGroup === 'other') applyTypeToItem(items[1], 'other');
                    var wantSubs = subtypesForGroup(wantGroup);
                    if (wantSubs.length && (!items[1].typeKey || wantSubs.indexOf(items[1].typeKey) < 0)) {
                        return failRequired('请选择换取子分类', el.wantTypeSelect || el.wantCategorySelect);
                    }
                }
                if (!items[1].name) {
                    return failRequired('请搜索选择期望换取的物品', el.wantItemInput);
                }
                var stockN = Math.max(1, parseInt(items[0].quantity, 10) || 1);
                var giveN = Math.max(1, parseInt(items[0].swapGiveQty, 10) || 1);
                if (!(isGiftCategorySelected()) && stockN < giveN) {
                    return failRequired('我方总数须不少于单次给出数量', el.stockInput);
                }
                if (isGiftCategorySelected()) {
                    if (!isSuperAdminSession()) {
                        return failRequired('仅超级管理员可发布礼物互换', el.categorySelect);
                    }
                    var urls = items[0].giftRedeemUrls || [];
                    var emptyGift = el.giftLinksList && el.giftLinksList.querySelector('[data-gift-url-idx]');
                    if (el.giftLinksList) {
                        var emptyInp = Array.prototype.find.call(
                            el.giftLinksList.querySelectorAll('[data-gift-url-idx]'),
                            function (inp) { return !String(inp.value || '').trim(); }
                        );
                        if (emptyInp) emptyGift = emptyInp;
                    }
                    if (!urls.length || urls.some(function (u) { return !String(u || '').trim(); })) {
                        return failRequired('我方总数是几，就填几条兑换链接', emptyGift || el.stockInput);
                    }
                    if (urls.length !== (items[0].quantity || urls.length)) {
                        return failRequired('礼物链接条数须与我方总数一致', el.stockInput);
                    }
                }
                if (isGiftItem(items[1])) {
                    return failRequired('礼物只能填写在给出一侧', el.wantCategorySelect);
                }
            }
            if (c.tradeType === 'currency' && isHqPointsItem(items[0]) && !isSuperAdminSession()) {
                return failRequired('仅超级管理员可发布签到积分挂单', el.categorySelect);
            }
            if (c.tradeType === 'currency') {
                for (var i = 0; i < items.length; i++) {
                    if (!Number.isFinite(items[i].pricePerUnit) || items[i].pricePerUnit < 0) {
                        return failRequired('请填写有效的单件报价（可为 0 aUEC）', el.priceInput);
                    }
                }
                var curStock = parseInt(items[0].quantity, 10);
                var curGive = parseInt(items[0].swapGiveQty, 10);
                if (!Number.isFinite(curGive) || curGive < 1) {
                    return failRequired('请填写单次数量', el.qtyInput);
                }
                if (!Number.isFinite(curStock) || curStock < 1) {
                    return failRequired('请填写库存', el.stockInput);
                }
                if (curStock < curGive) {
                    return failRequired('库存须不少于单次数量', el.stockInput);
                }
            }
        }
        var payload = {
            tradeType: c.tradeType,
            orderType: c.tradeType === 'barter' || c.tradeType === 'lottery' ? 'sell' : c.orderType,
            visibility: 'visible',
            createMode: 'single',
            expireDays: c.expireDays,
            tradeTimeStart: c.tradeTimeStart,
            tradeTimeEnd: c.tradeTimeEnd,
            location: c.location,
            items: items,
            images: submitImages(),
            note: c.itemInfo || '',
            contact: c.contact || '',
            contactPublic: !!c.contactPublic,
            lottery: lotteryPayload,
        };
        if (el.btnSubmit) {
            el.btnSubmit.disabled = true;
            el.btnSubmit.classList.add('is-locked');
        }
        try {
            if (state.editingOrderId) {
                var patchBody = {
                    expireDays: payload.expireDays,
                    tradeTimeStart: payload.tradeTimeStart,
                    tradeTimeEnd: payload.tradeTimeEnd,
                    location: payload.location,
                    items: payload.items,
                    images: payload.images,
                    note: payload.note,
                    contact: payload.contact,
                    contactPublic: !!payload.contactPublic,
                };
                var editingId = state.editingOrderId;
                closeModal();
                persistListingImages(patchBody.images)
                    .then(function (urls) {
                        patchBody.images = urls;
                        return fetch(joinUrl('/api/market/orders/' + encodeURIComponent(editingId)), {
                            method: 'PATCH',
                            headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, authHeaders()),
                            body: JSON.stringify(patchBody),
                        });
                    })
                    .then(function (patchRes) {
                        return patchRes.json().catch(function () { return {}; }).then(function (patchData) {
                            if (!patchRes.ok) throw new Error(apiErrorText(patchData, '保存失败'));
                            if (typeof window.USS_MARKET_ON_ORDER_SAVED === 'function') {
                                window.USS_MARKET_ON_ORDER_SAVED();
                            } else {
                                return fetchOrders();
                            }
                        });
                    })
                    .catch(function (err) {
                        window.alert((err && err.message) || '保存失败');
                        fetchOrders();
                    });
                return;
            }
            var sess = loadSession() || {};
            var pendingId = 'pending-' + Date.now();
            var optimistic = Object.assign({}, payload, {
                id: pendingId,
                status: 'open',
                createdAt: new Date().toISOString(),
                bindingId: sess.bindingId || '',
                avatarUrl: sess.avatarUrl || '',
            });
            closeModal();
            if (state.tab !== 'all') {
                state.tab = c.orderType === 'buy' ? 'buy' : 'sell';
                syncTabs();
            }
            state.orders.unshift(optimistic);
            renderGrid();
            persistListingImages(payload.images)
                .then(function (urls) {
                    payload.images = urls;
                    return fetch(joinUrl('/api/market/orders'), {
                        method: 'POST',
                        headers: Object.assign({ 'Content-Type': 'application/json', Accept: 'application/json' }, authHeaders()),
                        body: JSON.stringify(payload),
                    });
                })
                .then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (data) {
                        if (!r.ok) {
                            if (data && data.code === 'MKT_042') {
                                state.orders = state.orders.filter(function (o) { return o && o.id !== pendingId; });
                                renderGrid();
                                ensureRsiBindThen(function () {});
                                return;
                            }
                            throw new Error(apiErrorText(data, '生成单据失败'));
                        }
                        if (data && data.order && data.order.id) {
                            state.orders = state.orders.filter(function (o) { return o && o.id !== pendingId; });
                            mergeOrderIntoState(data.order);
                            renderGrid();
                        }
                        return fetchOrders();
                    });
                })
                .catch(function (e) {
                    state.orders = state.orders.filter(function (o) { return o && o.id !== pendingId; });
                    renderGrid();
                    window.alert((e && e.message) || '生成单据失败，稍后再试');
                });
            return;
        } catch (e) {
            var errMsg = (e && e.message) || '生成单据失败，稍后再试';
            var errFocus = null;
            if (/交易位置/.test(errMsg)) errFocus = el.locInput;
            else if (/换取物品分类/.test(errMsg)) errFocus = el.wantCategorySelect;
            else if (/物品分类|分类/.test(errMsg)) errFocus = el.categorySelect;
            else if (/报价/.test(errMsg)) errFocus = el.priceInput;
            else if (/链接/.test(errMsg)) errFocus = el.giftLinksList && el.giftLinksList.querySelector('input');
            else if (/我方物品|商品名称/.test(errMsg)) errFocus = el.itemInput;
            else if (/换取/.test(errMsg)) errFocus = el.wantItemInput;
            else if (/总数/.test(errMsg)) errFocus = el.stockInput;
            failRequired(errMsg, errFocus);
        } finally {
            syncListingSubmitEnabled();
        }
    }

    function wireEvents() {
        var pageShareBtn = document.getElementById('marketPageShareBtn');
        if (pageShareBtn) {
            pageShareBtn.addEventListener('click', function () {
                var host = document.getElementById('marketContent');
                if (!host || !window.UssPageShare) return;
                host.setAttribute('data-share-url', location.origin + location.pathname);
                host.setAttribute('data-share-clip', 'page');
                window.UssPageShare.share(host, pageShareBtn);
            });
        }
        if (el.searchInput) {
            el.searchInput.addEventListener('input', function () {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function () {
                    state.searchQ = el.searchInput.value.trim();
                    fetchOrders();
                }, 280);
            });
        }
        if (el.tabSell) {
            el.tabSell.addEventListener('click', function () {
                state.tab = state.tab === 'sell' ? 'all' : 'sell';
                syncTabs();
                fetchOrders();
            });
        }
        if (el.tabBuy) {
            el.tabBuy.addEventListener('click', function () {
                state.tab = state.tab === 'buy' ? 'all' : 'buy';
                syncTabs();
                fetchOrders();
            });
        }
        if (el.cats) {
            el.cats.addEventListener('click', function (ev) {
                var btn = ev.target.closest('.market-cat');
                if (!btn) return;
                if (btn.hasAttribute('data-type')) {
                    state.categoryType = btn.getAttribute('data-type') || '';
                    renderCategoryChips();
                    fetchOrders();
                    return;
                }
                state.categoryGroup = btn.getAttribute('data-cat') || '';
                state.categoryType = '';
                renderCategoryChips();
                fetchOrders();
            });
        }
        if (el.grid) {
            el.grid.addEventListener('click', function (ev) {
                var zoom = ev.target.closest('.market-card__zoom');
                if (zoom) {
                    ev.preventDefault();
                    ev.stopPropagation();
                    var full = zoom.getAttribute('data-full') || zoom.getAttribute('src');
                    var card = zoom.closest('.market-card');
                    var oid = card && card.getAttribute('data-order-id');
                    var listed = oid && state.orders
                        ? state.orders.find(function (o) { return o && String(o.id) === String(oid); })
                        : null;
                    if (full) openListingLightbox(full, listed);
                    return;
                }
                var card = ev.target.closest('.market-card');
                if (!card) return;
                var id = card.getAttribute('data-order-id');
                if (id) openOrderDetail(id);
            });
        }
        if (el.pager) {
            el.pager.addEventListener('click', function (ev) {
                var btn = ev.target.closest('[data-page]');
                if (!btn || btn.disabled) return;
                var raw = btn.getAttribute('data-page');
                var size = PAGE_SIZES.indexOf(state.pageSize) >= 0 ? state.pageSize : 20;
                var pages = Math.max(1, Math.ceil(state.orders.length / size) || 1);
                var next = state.page;
                if (raw === 'prev') next -= 1;
                else if (raw === 'next') next += 1;
                else next = Number(raw) || 1;
                if (next < 1) next = 1;
                if (next > pages) next = pages;
                if (next === state.page) return;
                state.page = next;
                renderGrid();
            });
            el.pager.addEventListener('change', function (ev) {
                var sel = ev.target.closest('#marketPageSize');
                if (!sel) return;
                var n = Number(sel.value);
                if (PAGE_SIZES.indexOf(n) < 0) return;
                state.pageSize = n;
                state.page = 1;
                try { localStorage.setItem(PAGE_SIZE_KEY, String(n)); } catch (e) { /* ignore */ }
                renderGrid();
            });
        }
        if (el.termsGuideBtn) {
            el.termsGuideBtn.addEventListener('click', openTermsGuide);
        }
        if (el.flowGuideBtn) {
            el.flowGuideBtn.addEventListener('click', openFlowGuide);
        }
        if (el.detailClose) el.detailClose.addEventListener('click', closeOrderDetail);
        if (el.detailBackdrop) {
            el.detailBackdrop.addEventListener('click', function (ev) {
                if (ev.target === el.detailBackdrop) closeOrderDetail();
            });
        }
        if (el.flowClose) el.flowClose.addEventListener('click', function () {
            closeFlowGuide(false);
        });
        if (el.termsClose) el.termsClose.addEventListener('click', function () {
            closeTermsGuide(false);
        });
        if (el.termsAckBtn) {
            el.termsAckBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                ackForcedTerms();
            });
        }
        if (el.termsChk) {
            el.termsChk.addEventListener('change', syncTermsAckBtn);
        }
        if (el.termsBackdrop) {
            el.termsBackdrop.addEventListener('click', function (ev) {
                if (ev.target !== el.termsBackdrop) return;
                if (isTermsForced()) return;
                closeTermsGuide(false);
            });
        }
        if (el.flowAckBtn) {
            el.flowAckBtn.addEventListener('click', function (ev) {
                ev.stopPropagation();
                ackForcedFlow();
            });
        }
        if (el.flowBackdrop) {
            el.flowBackdrop.addEventListener('click', function (ev) {
                if (ev.target !== el.flowBackdrop) return;
                if (isFlowForced()) return;
                closeFlowGuide(false);
            });
        }
        document.addEventListener('keydown', function (ev) {
            if (ev.key !== 'Escape') return;
            var lb = document.getElementById('communityImageLightbox');
            if (lb && lb.classList.contains('is-open')) return;
            if (el.confirmBackdrop && !el.confirmBackdrop.hidden) {
                ev.preventDefault();
                closeConfirmModal(false);
                return;
            }
            if (el.termsBackdrop && !el.termsBackdrop.hidden) {
                ev.preventDefault();
                closeTermsGuide(false);
                return;
            }
            if (el.flowBackdrop && !el.flowBackdrop.hidden) {
                closeFlowGuide(false);
                return;
            }
            if (el.detailBackdrop && !el.detailBackdrop.hidden) closeOrderDetail();
            else if (el.modalBackdrop && !el.modalBackdrop.hidden) closeModal();
        });
        if (!document.body.classList.contains('market-trades-body')) {
            if (el.confirmClose) el.confirmClose.addEventListener('click', function () { closeConfirmModal(false); });
            if (el.confirmCancel) el.confirmCancel.addEventListener('click', function () { closeConfirmModal(false); });
            if (el.confirmOk) el.confirmOk.addEventListener('click', submitConfirmModal);
            if (el.confirmPromptInput) {
                el.confirmPromptInput.addEventListener('input', function () {
                    el.confirmPromptInput.removeAttribute('aria-invalid');
                    if (el.confirmPromptError) {
                        el.confirmPromptError.hidden = true;
                        el.confirmPromptError.textContent = '';
                    }
                });
                el.confirmPromptInput.addEventListener('keydown', function (ev) {
                    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
                        ev.preventDefault();
                        submitConfirmModal();
                    }
                });
            }
            if (el.confirmBackdrop) {
                el.confirmBackdrop.addEventListener('click', function (ev) {
                    if (ev.target === el.confirmBackdrop) closeConfirmModal(false);
                });
            }
        }
        if (el.btnCreate) el.btnCreate.addEventListener('click', openModal);
        if (el.modalClose) el.modalClose.addEventListener('click', closeModal);
        if (el.modalCancel) el.modalCancel.addEventListener('click', closeModal);
        if (el.modalBackdrop) {
            el.modalBackdrop.addEventListener('click', function (ev) {
                if (ev.target === el.modalBackdrop) closeModal();
            });
        }
        if (el.btnSubmit) el.btnSubmit.addEventListener('click', submitOrder);
        if (el.formRoot) {
            el.formRoot.addEventListener('input', function (ev) {
                var wrap = ev.target && ev.target.closest && ev.target.closest('.is-required-miss');
                if (wrap) wrap.classList.remove('is-required-miss');
            });
            el.formRoot.addEventListener('change', function (ev) {
                var wrap = ev.target && ev.target.closest && ev.target.closest('.is-required-miss');
                if (wrap) wrap.classList.remove('is-required-miss');
            });
        }
        if (el.listingTermsChk) {
            el.listingTermsChk.addEventListener('change', syncListingSubmitEnabled);
        }
        if (el.listingTermsLink) {
            el.listingTermsLink.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                openTermsGuide();
            });
        }

        function bindSeg(container, key, attr) {
            if (!container) return;
            container.addEventListener('click', function (ev) {
                var btn = ev.target.closest('button[data-' + attr + ']');
                if (!btn || btn.disabled) return;
                if (state.editingOrderId && (key === 'tradeType' || key === 'orderType')) return;
                var val = btn.getAttribute('data-' + attr);
                state.create[key] = key === 'expireDays' ? Number(val) : val;
                if (key === 'tradeType' && val === 'barter') {
                    state.create.orderType = 'sell';
                }
                refreshCreateFormUi();
            });
        }
        bindSeg(el.segTradeType, 'tradeType', 'trade-type');
        bindSeg(el.segOrderType, 'orderType', 'order-type');
        bindSeg(el.segExpireDays, 'expireDays', 'expire-days');
        if (el.contactPublicSwitch) {
            el.contactPublicSwitch.addEventListener('click', function () {
                state.create.contactPublic = !state.create.contactPublic;
                syncContactPublicUi();
            });
        }
        [el.lotteryModeSeg, el.lotteryAudienceSeg].forEach(function (seg) {
            if (!seg) return;
            seg.addEventListener('click', function (ev) {
                var btn = ev.target.closest('button');
                if (!btn || !seg.contains(btn)) return;
                Array.prototype.forEach.call(seg.querySelectorAll('button'), function (node) {
                    node.classList.toggle('is-active', node === btn);
                });
                syncLotteryFieldVisibility();
            });
        });

        if (el.categorySelect) {
            el.categorySelect.addEventListener('change', function () {
                state.create.categoryGroup = el.categorySelect.value || '';
                var it = currentItem();
                if (state.create.categoryGroup) it.categoryGroup = state.create.categoryGroup;
                var allowed = subtypesForGroup(state.create.categoryGroup);
                if (!allowed.length || allowed.indexOf(it.typeKey) < 0) applyTypeToItem(it, '');
                if (state.create.categoryGroup === 'gift') {
                    it.componentId = 'uss-gift';
                    it.typeKey = null;
                    it.typeLabel = '礼物';
                    it.swapGiveQty = 1;
                    if (!it.name) it.name = '礼物';
                    if (el.itemInput && !el.itemInput.value.trim()) el.itemInput.value = '礼物';
                    if (el.qtyInput) el.qtyInput.value = '1';
                } else {
                    clearGiftItemIfNeeded();
                }
                if (state.create.categoryGroup === 'minerals' && !it._qtyUnitManual) {
                    applyQtyUnitToItem(it, 'SCU', true);
                }
                if (state.create.categoryGroup === 'lottery') {
                    state.create.tradeType = 'lottery';
                    it.componentId = 'uss-lottery';
                    it.typeKey = null;
                    it.typeLabel = '抽奖';
                    it.categoryGroup = 'lottery';
                } else if (state.create.tradeType === 'lottery') {
                    state.create.tradeType = 'currency';
                    if (it.componentId === 'uss-lottery') it.componentId = null;
                    if (it.typeLabel === '抽奖') it.typeLabel = '';
                }
                syncGiftFormUi();
                syncLotteryFormUi();
                refreshCreateFormUi();
                var qCat = el.itemInput ? el.itemInput.value.trim() : '';
                if (state.create.categoryGroup === 'other') {
                    applyTypeToItem(it, 'other');
                    suggestItems(qCat, renderItemSuggestList);
                } else if (qCat.length >= 1 && state.create.categoryGroup === 'minerals') {
                    suggestItems(qCat, renderItemSuggestList);
                }
            });
        }
        if (el.typeSelect) {
            el.typeSelect.addEventListener('change', function () {
                var key = el.typeSelect.value || '';
                var group = inferNavGroupFromType(key);
                var it = currentItem();
                if (isMineralCatalogItem(it) && it._mineralFormLock && key && key !== it._mineralFormLock) {
                    releaseMineralCatalogPick(it, true);
                }
                if (el.formError) el.formError.hidden = true;
                if (group && state.create.categoryGroup !== group) {
                    state.create.categoryGroup = group;
                    it.categoryGroup = group;
                    if (el.categorySelect) el.categorySelect.value = group;
                }
                applyTypeToItem(it, key);
                if (!it._qtyUnitManual) {
                    applyQtyUnitToItem(it, inferQtyUnitForItem(it), true);
                }
                syncTypeFieldsVisibility();
                syncQtyUnitUi();
                var q = el.itemInput ? el.itemInput.value.trim() : '';
                if (q.length >= 1 && state.create.categoryGroup === 'minerals') {
                    suggestItems(q, renderItemSuggestList);
                }
            });
        }
        if (el.wantTypeSelect) {
            el.wantTypeSelect.addEventListener('change', function () {
                var key = el.wantTypeSelect.value || '';
                var want = currentWantItem();
                if (isMineralCatalogItem(want) && want._mineralFormLock && key && key !== want._mineralFormLock) {
                    want.componentId = null;
                    want._mineral = false;
                    want._mineralFormLock = null;
                    state.create.barterWantAutoImage = null;
                    state.create.barterWantAutoComponentId = null;
                    renderWantProductImage(want);
                }
                applyTypeToItem(want, key);
                var qWant = el.wantItemInput ? el.wantItemInput.value.trim() : '';
                if (qWant.length >= 1 && state.create.barterWantCategoryGroup === 'minerals') {
                    suggestWantItems(qWant, renderWantItemSuggestList);
                }
            });
        }
        if (el.priceInput) {
            el.priceInput.addEventListener('input', function () {
                currentItem().pricePerUnit = el.priceInput.value;
            });
        }
        if (el.qtyUnitSelect) {
            el.qtyUnitSelect.addEventListener('change', function () {
                var it = currentItem();
                it.qtyUnit = normalizeQtyUnit(el.qtyUnitSelect.value, inferQtyUnitForItem(it));
                it._qtyUnitManual = true;
                syncHqPointsFormHints();
            });
        }
        if (el.qtyInput) {
            el.qtyInput.addEventListener('input', function () {
                var it = currentItem();
                var qv = parsePositiveIntInput(el.qtyInput.value);
                if (state.create.tradeType === 'barter' || state.create.tradeType === 'currency') {
                    it.swapGiveQty = qv != null ? qv : el.qtyInput.value;
                    if (isHqPointsItem(it) && qv != null) it.hqPointsAmount = qv;
                } else if (qv != null) {
                    it.quantity = qv;
                }
            });
        }
        if (el.stockInput) {
            el.stockInput.addEventListener('input', function () {
                var it = currentItem();
                var n = Math.max(1, parseInt(el.stockInput.value, 10) || 1);
                if (isGiftCategorySelected()) {
                    n = Math.min(GIFT_MAX_URLS, n);
                    resizeGiftUrls(it, n);
                    renderGiftLinksList();
                } else {
                    it.quantity = n;
                }
            });
        }
        if (el.giftLinksList) {
            el.giftLinksList.addEventListener('input', function () {
                readGiftLinksFromDom();
            });
        }

        if (el.tradeTimeStart) {
            el.tradeTimeStart.addEventListener('change', function () {
                state.create.tradeTimeStart = el.tradeTimeStart.value || '00:00';
                var start = parseTimeMinutes(state.create.tradeTimeStart);
                var end = parseTimeMinutes(el.tradeTimeEnd && el.tradeTimeEnd.value);
                if (start != null && (end == null || end <= start) && el.tradeTimeEnd) {
                    el.tradeTimeEnd.value = formatTimeMinutes(Math.min(start + 60, 23 * 60 + 59));
                    state.create.tradeTimeEnd = el.tradeTimeEnd.value;
                }
            });
        }
        if (el.tradeTimeEnd) {
            el.tradeTimeEnd.addEventListener('change', function () {
                state.create.tradeTimeEnd = el.tradeTimeEnd.value || '23:59';
            });
        }

        function wireImageInput(inputEl, onLoad) {
            if (!inputEl) return;
            inputEl.addEventListener('change', function () {
                var file = inputEl.files && inputEl.files[0];
                if (!file) return;
                if (!/^image\//i.test(file.type) && file.type) {
                    showCornerNotice('请上传图片文件');
                    if (el.formError) el.formError.hidden = true;
                    inputEl.value = '';
                    return;
                }
                if (file.size > 4 * 1024 * 1024) {
                    showCornerNotice('图片不能超过 4MB');
                    if (el.formError) el.formError.hidden = true;
                    inputEl.value = '';
                    return;
                }
                compressListingFile(file)
                    .then(function (dataUrl) {
                        onLoad(dataUrl);
                        if (el.formError) el.formError.hidden = true;
                    })
                    .catch(function () {
                        showCornerNotice('图片读取失败，请换一张后重试');
                        inputEl.value = '';
                    });
            });
        }

        wireImageInput(el.imageInput, function (dataUrl) {
            state.create.userImage = dataUrl;
            renderProductImage(currentItem());
        });

        if (el.imageRemove) {
            el.imageRemove.addEventListener('click', function () {
                state.create.userImage = null;
                state.create.existingImage = null;
                if (el.imageInput) el.imageInput.value = '';
                renderProductImage(currentItem());
            });
        }

        wireImageInput(el.wantImageInput, function (dataUrl) {
            state.create.barterWantUserImage = dataUrl;
            renderWantProductImage(currentWantItem());
        });

        if (el.wantImageRemove) {
            el.wantImageRemove.addEventListener('click', function () {
                state.create.barterWantUserImage = null;
                state.create.barterWantExistingImage = null;
                if (el.wantImageInput) el.wantImageInput.value = '';
                renderWantProductImage(currentWantItem());
            });
        }

        if (el.wantCategorySelect) {
            el.wantCategorySelect.addEventListener('change', function () {
                state.create.barterWantCategoryGroup = el.wantCategorySelect.value || '';
                var want = currentWantItem();
                if (state.create.barterWantCategoryGroup) want.categoryGroup = state.create.barterWantCategoryGroup;
                var allowedWant = subtypesForGroup(state.create.barterWantCategoryGroup);
                if (!allowedWant.length || allowedWant.indexOf(want.typeKey) < 0) applyTypeToItem(want, '');
                if (state.create.barterWantCategoryGroup === 'other') {
                    applyTypeToItem(want, 'other');
                    suggestWantItems(el.wantItemInput ? el.wantItemInput.value.trim() : '', renderWantItemSuggestList);
                }
                syncTypeFieldsVisibility();
            });
        }
        bindCategoryChips(el.categorySelect, el.categorySeg);
        bindCategoryChips(el.typeSelect, el.typeSeg);
        bindCategoryChips(el.wantCategorySelect, el.wantCategorySeg);
        bindCategoryChips(el.wantTypeSelect, el.wantTypeSeg);
        paintAllCategoryChips();

        function scheduleItemSuggest(inputEl, suggestNode, onRender, timerKey, controllerKey, onInputChange) {
            if (!inputEl) return;
            var composing = false;
            inputEl.addEventListener('compositionstart', function () { composing = true; });
            inputEl.addEventListener('compositionend', function () {
                composing = false;
                inputEl.dispatchEvent(new Event('input'));
            });
            inputEl.addEventListener('input', function (ev) {
                if (ev.isComposing || composing) return;
                if (typeof onInputChange === 'function') onInputChange();
                clearTimeout(timerKey === 'want' ? wantItemSuggestTimer : itemSuggestTimer);
                var q = inputEl.value.trim();
                var otherCat = timerKey === 'want'
                    ? state.create.barterWantCategoryGroup === 'other'
                    : state.create.categoryGroup === 'other';
                if (q.length < 1 && !otherCat) {
                    hideSuggest(suggestNode);
                    return;
                }
                var timer = setTimeout(function () {
                    var fn = timerKey === 'want' ? suggestWantItems : suggestItems;
                    fn(q, onRender);
                }, 180);
                if (timerKey === 'want') wantItemSuggestTimer = timer;
                else itemSuggestTimer = timer;
            });
            inputEl.addEventListener('focus', function () {
                var q = inputEl.value.trim();
                var otherCat = timerKey === 'want'
                    ? state.create.barterWantCategoryGroup === 'other'
                    : state.create.categoryGroup === 'other';
                if (q || otherCat) {
                    var fn = timerKey === 'want' ? suggestWantItems : suggestItems;
                    fn(q, onRender);
                }
            });
            inputEl.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') hideSuggest(suggestNode);
            });
        }

        scheduleItemSuggest(el.wantItemInput, el.wantItemSuggest, renderWantItemSuggestList, 'want', null, function () {
            var want = currentWantItem();
            want.name = el.wantItemInput.value.trim();
            clearWantItemPick();
        });

        scheduleItemSuggest(el.itemInput, el.itemSuggest, renderItemSuggestList, 'offer', null, function () {
            var it = currentItem();
            it.name = el.itemInput.value.trim();
            clearItemPick();
        });

        if (el.modalBackdrop) {
            el.modalBackdrop.addEventListener('mousedown', function (ev) {
                function hideIfOutside(suggestNode) {
                    if (!suggestNode || suggestNode.hidden) return;
                    var wrap = suggestNode.closest('.market-suggest-wrap');
                    if (wrap && wrap.contains(ev.target)) return;
                    hideSuggest(suggestNode);
                }
                hideIfOutside(el.itemSuggest);
                hideIfOutside(el.wantItemSuggest);
                hideIfOutside(el.locSuggest);
            });
        }

        if (el.locInput) {
            el.locInput.addEventListener('input', function () {
                state.create.location = null;
                clearTimeout(locSuggestTimer);
                var q = el.locInput.value.trim();
                if (q.length < 1) { hideSuggest(el.locSuggest); return; }
                locSuggestTimer = setTimeout(function () {
                    suggestLocations(q, function (items) {
                        var list = items.slice();
                        if (!list.some(function (it) { return it.name === q; })) {
                            list.push({
                                name: q,
                                system: null,
                                type: 'Custom',
                                custom: true,
                            });
                        }
                        renderSuggestList(el.locSuggest, list, function (it) {
                            if (it.custom) return escapeHtml('使用自定义：' + it.name);
                            return escapeHtml(locationLabel(it));
                        }, function (picked) {
                            state.create.location = {
                                id: picked.nameEn || picked.name || null,
                                name: picked.name || q,
                                system: picked.system || null,
                                planet: picked.planet || null,
                                custom: !!picked.custom,
                            };
                            el.locInput.value = state.create.location.name;
                        });
                    });
                }, 180);
            });
            el.locInput.addEventListener('blur', function () {
                syncLocationFromInput();
            });
            el.locInput.addEventListener('focus', function () {
                var q = el.locInput.value.trim();
                if (q.length >= 1) {
                    el.locInput.dispatchEvent(new Event('input'));
                } else {
                    suggestLocations('', function (items) {
                        renderSuggestList(el.locSuggest, items, function (it) {
                            return escapeHtml(locationLabel(it));
                        }, function (picked) {
                            state.create.location = {
                                id: picked.nameEn || picked.name || null,
                                name: picked.name,
                                system: picked.system || null,
                                planet: picked.planet || null,
                                custom: false,
                            };
                            el.locInput.value = state.create.location.name;
                        });
                    });
                }
            });
            el.locInput.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') hideSuggest(el.locSuggest);
            });
        }
    }

    function tickerKindClass(kind) {
        if (kind === '售出成交') return ' market-ticker__kind--sale';
        if (kind === '互换成交') return ' market-ticker__kind--barter';
        if (kind === '抽奖中奖') return ' market-ticker__kind--lottery';
        return '';
    }

    function tickerItemHtml(row) {
        var kind = row.kind || '成交';
        var kindHtml =
            '<span class="market-ticker__kind' + tickerKindClass(kind) + '">' +
            escapeHtml(kind) +
            '</span>';
        if (kind === '抽奖中奖') {
            return (
                '<span class="market-ticker__item">' +
                '<span class="market-ticker__party">' +
                escapeHtml(row.buyerMasked || '用户') +
                '</span>' +
                kindHtml +
                '<span class="market-ticker__name">' +
                escapeHtml(row.itemName || '') +
                '</span></span>'
            );
        }
        var seller = row.sellerMasked || '用户';
        var buyer = row.buyerMasked || '用户';
        var qty = Math.max(1, Math.floor(Number(row.quantity) || 1));
        var itemLabel = (row.itemName || '') + '（' + qty + '个）';
        return (
            '<span class="market-ticker__item">' +
            '<span class="market-ticker__party">' +
            escapeHtml(seller) +
            '</span>' +
            '<span class="market-ticker__arrow" aria-hidden="true">→</span>' +
            '<span class="market-ticker__party">' +
            escapeHtml(buyer) +
            '</span>' +
            kindHtml +
            '<span class="market-ticker__name">' +
            escapeHtml(itemLabel) +
            '</span></span>'
        );
    }

    function loadRecentCompletionsTicker() {
        if (!el.ticker || !el.tickerTrack) return;
        fetch(joinUrl('/api/market/recent-completions?limit=16'))
            .then(function (r) {
                return r.json();
            })
            .then(function (data) {
                var items = (data && data.items) || [];
                if (!items.length) {
                    el.ticker.hidden = true;
                    return;
                }
                var unit = items.slice();
                while (unit.length && unit.length < 8) {
                    unit = unit.concat(items);
                }
                var html = unit.map(tickerItemHtml).join('');
                el.tickerTrack.innerHTML = html + html;
                el.ticker.hidden = false;
            })
            .catch(function () {
                el.ticker.hidden = true;
            });
    }

    function cacheElements() {
        el.gate = $('marketGate');
        el.content = $('marketContent');
        el.searchInput = $('marketSearch');
        el.tabSell = $('marketTabSell');
        el.tabBuy = $('marketTabBuy');
        el.cats = $('marketCats');
        el.grid = $('marketGrid');
        el.gridEmpty = $('marketGridEmpty');
        el.pager = $('marketPager');
        el.btnCreate = $('marketBtnCreate');
        el.ticker = $('marketTicker');
        el.tickerTrack = $('marketTickerTrack');
        el.modalBackdrop = $('marketModalBackdrop');
        el.modal = el.modalBackdrop ? el.modalBackdrop.querySelector('.market-modal') : null;
        el.formRoot = document.querySelector('.market-form');
        el.modalTitle = $('marketModalTitle');
        el.detailBackdrop = $('marketDetailBackdrop');
        el.detailModal = el.detailBackdrop ? el.detailBackdrop.querySelector('.market-detail') : null;
        el.detailBody = $('marketDetailBody');
        el.detailClose = $('marketDetailClose');
        el.confirmBackdrop = $('marketConfirmBackdrop');
        el.confirmModal = el.confirmBackdrop ? el.confirmBackdrop.querySelector('.market-confirm') : null;
        el.confirmTitle = $('marketConfirmTitle');
        el.confirmMessage = $('marketConfirmMessage');
        el.confirmClose = $('marketConfirmClose');
        el.confirmCancel = $('marketConfirmCancel');
        el.confirmOk = $('marketConfirmOk');
        el.confirmPromptWrap = $('marketConfirmPromptWrap');
        el.confirmPromptLabel = $('marketConfirmPromptLabel');
        el.confirmPromptInput = $('marketConfirmPromptInput');
        el.confirmPromptHint = $('marketConfirmPromptHint');
        el.confirmPromptError = $('marketConfirmPromptError');
        el.termsBackdrop = $('marketTermsBackdrop');
        el.termsClose = $('marketTermsClose');
        el.termsBody = $('marketTermsBody');
        el.termsForceFoot = $('marketTermsForceFoot');
        el.termsAckBtn = $('marketTermsAckBtn');
        el.termsChk = $('marketTermsChk');
        el.termsGuideBtn = $('marketTermsGuideBtn');
        el.flowBackdrop = $('marketFlowBackdrop');
        el.flowClose = $('marketFlowClose');
        el.flowGuideBtn = $('marketFlowGuideBtn');
        el.flowForceFoot = $('marketFlowForceFoot');
        el.flowForceHint = $('marketFlowForceHint');
        el.flowAckBtn = $('marketFlowAckBtn');
        el.flowMuteChk = $('marketFlowMuteChk');
        el.modalClose = $('marketModalClose');
        el.modalCancel = $('marketModalCancel');
        el.segTradeType = $('marketSegTradeType');
        el.segOrderType = $('marketSegOrderType');
        el.tradeTypeField = $('marketTradeTypeField');
        el.orderTypeField = $('marketOrderTypeField');
        el.segExpireDays = $('marketSegExpireDays');
        el.offerLabel = $('marketOfferLabel');
        el.barterWantSection = $('marketBarterWantSection');
        el.locInput = $('marketLocInput');
        el.locSuggest = $('marketLocSuggest');
        el.categorySelect = $('marketCategorySelect');
        el.categorySeg = $('marketCategorySeg');
        el.typeSeg = $('marketTypeSeg');
        el.wantCategorySeg = $('marketWantCategorySeg');
        el.wantTypeSeg = $('marketWantTypeSeg');
        el.typeField = $('marketTypeField');
        el.typeSelect = $('marketTypeSelect');
        el.wantTypeField = $('marketWantTypeField');
        el.wantTypeSelect = $('marketWantTypeSelect');
        el.giftCategoryOption = $('marketGiftCategoryOption');
        el.giftField = $('marketGiftLinkField');
        el.giftLinksList = $('marketGiftLinksList');
        el.giftHint = $('marketGiftHint');
        el.lotteryCategoryOption = $('marketLotteryCategoryOption');
        el.lotteryField = $('marketLotteryField');
        el.lotteryModeSeg = $('marketSegLotteryMode');
        el.lotteryAudienceSeg = $('marketSegLotteryAudience');
        el.lotteryModeHint = $('marketLotteryModeHint');
        el.lotteryAudienceHint = $('marketLotteryAudienceHint');
        el.lotteryPrizeCount = $('marketLotteryPrizeCount');
        el.lotteryProbField = $('marketLotteryProbField');
        el.lotteryProbability = $('marketLotteryProbability');
        el.lotteryCostField = $('marketLotteryCostField');
        el.lotteryCostHint = $('marketLotteryCostHint');
        el.lotteryPointCost = $('marketLotteryPointCost');
        el.lotteryDrawAtField = $('marketLotteryDrawAtField');
        el.lotteryDrawAtHint = $('marketLotteryDrawAtHint');
        el.lotteryDrawAt = $('marketLotteryDrawAt');
        el.locField = $('marketLocField');
        el.qualityField = $('marketQualityField');
        el.tradeTimeField = $('marketTradeTimeField');
        el.qualityInput = $('marketQualityInput');
        el.tradeTimeStart = $('marketTradeTimeStart');
        el.tradeTimeEnd = $('marketTradeTimeEnd');
        el.itemInfoInput = $('marketItemInfoInput');
        el.contactInput = $('marketContactInput');
        el.contactPublicSwitch = $('marketContactPublicSwitch');
        el.contactPublicSwitchLabel = $('marketContactPublicSwitchLabel');
        el.contactHint = $('marketContactHint');
        el.itemInput = $('marketItemInput');
        el.itemSuggest = $('marketItemSuggest');
        el.itemPreviewType = $('marketItemPreviewType');
        el.imageInput = $('marketImageInput');
        el.imagePreview = $('marketImagePreview');
        el.imagePreviewImg = $('marketImagePreviewImg');
        el.imagePlaceholder = $('marketImagePlaceholder');
        el.imageRemove = $('marketImageRemove');
        el.qtyInput = $('marketQtyInput');
        el.qtyLabel = $('marketQtyLabel');
        el.giveQtyField = $('marketGiveQtyField');
        el.qtyPriceRow = $('marketQtyPriceRow');
        el.stockField = $('marketStockField');
        el.stockLabel = $('marketStockLabel');
        el.stockInput = $('marketStockInput');
        el.priceInput = $('marketPriceInput');
        el.qtyUnitField = $('marketQtyUnitField');
        el.qtyUnitSelect = $('marketQtyUnitSelect');
        el.priceField = $('marketPriceField');
        el.hqPointsHint = $('marketHqPointsHint');
        el.barterQtyHint = $('marketBarterQtyHint');
        el.wantItemInput = $('marketWantItemInput');
        el.wantItemSuggest = $('marketWantItemSuggest');
        el.wantCategorySelect = $('marketWantCategorySelect');
        fillMainCategorySelects();
        el.wantQualityInput = $('marketWantQualityInput');
        el.wantQtyField = $('marketWantQtyField');
        el.wantQtyInput = $('marketWantQtyInput');
        el.wantQtyLabel = $('marketWantQtyLabel');
        el.wantImageInput = $('marketWantImageInput');
        el.wantImagePreview = $('marketWantImagePreview');
        el.wantImagePreviewImg = $('marketWantImagePreviewImg');
        el.wantImagePlaceholder = $('marketWantImagePlaceholder');
        el.wantImageRemove = $('marketWantImageRemove');
        el.wantItemPreviewType = $('marketWantItemPreviewType');
        el.btnSubmit = $('marketBtnSubmit');
        el.listingTermsWrap = $('marketListingTermsWrap');
        el.listingTermsChk = $('marketListingTermsChk');
        el.listingTermsLink = $('marketListingTermsLink');
        el.listingTermsHint = $('marketListingTermsHint');
        el.formError = $('marketFormError');
    }

    function init() {
        cacheElements();
        state.pageSize = readPageSize();
        wireEvents();
        initHeroParallax();
        loadComponentCatalogTypes();
        loadMineralCatalogSuggest();
        loadOtherCatalog();
        loadTerminalMineralCommodities();
        window.UssMarket = {
            openEditModal: openEditModal,
            listingEditUrl: listingEditUrl,
            renderManageOrderCardHtml: renderManageOrderCardHtml,
            renderListingCardHtml: renderListingCardHtml,
            renderSellerProfileHtml: renderSellerProfileHtml,
            isSuperAdminSession: isSuperAdminSession,
            isFleetExclusiveListing: isFleetExclusiveListing,
            isHqPointsListing: isHqPointsListing,
            openListingDetail: openListingDetail,
            cardMediaHtml: cardMediaHtml,
            primaryCategory: primaryCategory,
            formatQualityBrief: formatQualityBrief,
            primaryItemName: primaryItemName,
            formatPrice: formatPrice,
            formatDateMinute: formatDateMinute,
            formatDateShort: formatDateShort,
            formatDateYmd: formatDateYmd,
            dateTimeHtml: dateTimeHtml,
            timeLineHtml: timeLineHtml,
            listingWatermarkText: listingWatermarkText,
            openListingLightbox: openListingLightbox,
        };
        if (document.body.classList.contains('market-seller-body')) {
            return;
        }
        if (document.body.classList.contains('market-trades-body')) {
            openEditFromQuery();
            return;
        }
        syncCreateFormUi();
        refreshNavLoginState();
        window.addEventListener('storage', refreshNavLoginState);
        renderCategoryChips();
        syncTabs();
        hideGate();
        fetchOrders();
        loadRecentCompletionsTicker();
        openEditFromQuery();
        if (isLoggedIn() && window.UssMarketNotify && typeof window.UssMarketNotify.init === 'function') {
            window.UssMarketNotify.init();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
