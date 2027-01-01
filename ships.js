(function () {
    'use strict';

    var statusEl = document.getElementById('shpStatus');
    var calcEl = document.getElementById('shpCalc');
    var listEl = document.getElementById('shpShipList');
    var searchEl = document.getElementById('shpSearch');
    var makerFilterEl = document.getElementById('shpMakerFilter');
    var makerBtn = document.getElementById('shpMakerBtn');
    var makerBtnLogo = document.getElementById('shpMakerBtnLogo');
    var makerBtnLabel = document.getElementById('shpMakerBtnLabel');
    var makerMenu = document.getElementById('shpMakerMenu');
    var dashEl = document.getElementById('shpDash');
    var descEl = document.getElementById('shpDesc');
    var loadoutEl = document.getElementById('shpLoadout');
    var versionEl = document.getElementById('shpVersion');
    var langCn = document.getElementById('shpLangCn');
    var langUs = document.getElementById('shpLangUs');
    var modal = document.getElementById('shpModal');
    var modalTitle = document.getElementById('shpModalTitle');
    var modalSearch = document.getElementById('shpModalSearch');
    var modalFilters = document.getElementById('shpModalFilters');
    var modalHead = document.getElementById('shpModalHead');
    var modalList = document.getElementById('shpModalList');
    var modalTableWrap = document.querySelector('#shpModal .shp-modal-table-wrap');
    var modalCount = document.getElementById('shpModalCount');
    var modalClose = document.getElementById('shpModalClose');
    var modalCancel = document.getElementById('shpModalCancel');
    var modalRemove = document.getElementById('shpModalRemove');
    var simModal = document.getElementById('shpSimModal');
    var simTitle = document.getElementById('shpSimTitle');
    var simLead = document.getElementById('shpSimLead');
    var simBody = document.getElementById('shpSimBody');
    var simClose = document.getElementById('shpSimClose');
    var buyModal = document.getElementById('shpBuyModal');
    var buyTitle = document.getElementById('shpBuyTitle');
    var buyLead = document.getElementById('shpBuyLead');
    var buyBody = document.getElementById('shpBuyBody');
    var buyClose = document.getElementById('shpBuyClose');
    var buyAdd = document.getElementById('shpBuyAdd');
    var buyHint = document.getElementById('shpBuyHint');
    var buyItem = null;
    var buyPick = 0;
    var buyMode = 'add';
    var cartEl = document.getElementById('shpCart');
    var cartLaunch = document.getElementById('shpCartLaunch');
    var cartBadge = document.getElementById('shpCartBadge');
    var cartTitle = document.getElementById('shpCartTitle');
    var cartCountEl = document.getElementById('shpCartCount');
    var cartBody = document.getElementById('shpCartBody');
    var cartSumLabel = document.getElementById('shpCartSumLabel');
    var cartTotal = document.getElementById('shpCartTotal');
    var cartClose = document.getElementById('shpCartClose');
    var cartClear = document.getElementById('shpCartClear');
    var cartDone = document.getElementById('shpCartDone');
    var CART_KEY = 'ussxc-ship-cart-v1';
    var CART_ICO =
        '<svg class="shp-cart-ico" viewBox="0 0 1024 1024" aria-hidden="true"><path fill="currentColor" d="M423.253333 852.309333m-74.922666 0a74.922667 74.922667 0 1 0 149.845333 0 74.922667 74.922667 0 1 0-149.845333 0Z"/><path fill="currentColor" d="M732.16 852.309333m-74.922667 0a74.922667 74.922667 0 1 0 149.845334 0 74.922667 74.922667 0 1 0-149.845334 0Z"/><path fill="currentColor" d="M803.84 708.266667H370.858667c-45.738667 0-85.504-30.890667-96.597334-75.093334l-103.082666-448.853333c-3.413333-13.141333-15.872-22.869333-30.378667-22.869333H87.04c-18.773333 0-34.133333-15.36-34.133333-34.133334s15.36-34.133333 34.133333-34.133333h53.930667c45.738667 0 85.504 30.890667 96.597333 75.264l102.912 448.682667c3.413333 13.141333 15.872 22.869333 30.378667 22.869333H803.84c13.482667 0 25.6-8.533333 29.866667-21.504l86.698666-301.056c3.754667-11.093333 2.218667-21.504-3.754666-29.866667s-15.36-13.141333-25.6-13.141333H393.898667c-18.773333 0-34.133333-15.36-34.133334-34.133333s15.36-34.133333 34.133334-34.133334H890.88c32.426667 0 61.952 15.189333 81.066667 41.472 18.944 26.453333 23.893333 59.221333 13.482666 89.941334l-86.698666 301.056c-13.994667 42.325333-52.053333 69.632-94.890667 69.632z"/></svg>';
    var overlayLock = 0;
    var overlayScrollY = 0;

    var LOC_KEYS = [
        'hud_pitch',
        'hud_yaw',
        'dfm_ui_Rolling_Title',
        'RN_Hull',
        'masterMode_SCM',
        'masterMode_NAV',
        'item_TypeMissile',
        'port_NameMissileRack',
        'item_SubTypeMissileRack',
        'dfm_ui_ShieldFace_Left',
        'dfm_ui_ShieldFace_Right',
        'item_TypeLifeSupportGenerator',
        'port_NameLifeSupport',
        'ui_Hours',
        'ui_Minutes',
        'item_TypeEMP',
        'item_TypeArmor',
        'flightHUD_Label_BUBBLE',
        'port_NameCountermeasure',
        'ui_inventory_filter_category_name_vehicle_countermeasure',
        'hud_countermeasure_decoy',
        'hud_countermeasure_smokescreen',
        'item_TypeWeaponDefensive',
        'port_NameCountermeasure01',
        'port_NameCountermeasure02',
        'port_NameCountermeasure03',
        'port_NameCountermeasure04',
        'item_TypeFlightController',
        'item_SubTypeFlightBlade',
        'flightHUD_Label_Vel',
        'flightHUD_Label_AFB',
        'flightHUD_Label_MetersPerSec',
        'item_TypeWeaponMining',
        'item_TypeTractorBeam',
        'item_TypeTowingBeam',
        'item_TypeSalvageHead',
        'item_SubTypeMannedTurret',
        'item_SubTypePDCTurret',
        'item_SubTypeGunTurret',
        'port_NameSeatRemTurret',
        'port_NameGimbalMountSlot',
        'item_SubTypeUtility',
        'hud_Label_IR',
        'hud_Label_EM',
        'hud_Label_CS',
        'hud_Label_Ballistic',
        'hud_Label_Energy',
        'RN_HullHealth',
        'RN_resource_Shield',
        'hud_Label_EMP',
        'ui_ac_ShipDetails_Pilot',
        'ui_CIEmoteForward',
        'ui_CIVehicleDriveBackward',
        'ui_CIEmoteLeft',
        'ui_CIEmoteRight',
        'generic_go_up',
        'generic_go_down',
        'hud_Label_TurboMode_Boost',
        'hud_Label_Ammo',
        'hud_Label_AmmoCharge',
        'engineering_ui_Warning_overheating',
        'ui_weapons_charge',
        'hud_Label_RechargeRate',
        'ui_Seconds',
    ];

    var lang = 'cn';
    var ships = [];
    var shipIndex = [];
    var catalogByName = {};
    var catalogBySlug = {};
    var catalogByMaker = {};
    var catalogByCode = {};
    var catalogRows = [];
    var cardBySlug = {};
    var cardByName = {};
    var wikiThumbBySlug = {};
    var types = {};
    var loc = {};
    var locLc = {};
    var nameZhMap = null;
    var titleDup = {};
    var makerPrefixByKey = {};
    var makerPrefixGlobal = {};
    var pickerFilterOn = false;
    var pickerMaker = '';
    var current = null;
    var lastFlightGForce = null;
    var stockSlotSnapshot = null;
    var itemCache = {};
    var catalogCache = {};
    var catalogPrefetchGen = 0;
    var pickerHoverCache = {};
    var pickerHoverEl = null;
    var pickerHoverLink = null;
    var shopInflight = {};
    var shopQueue = [];
    var shopQueued = {};
    var shopWorkers = 0;
    var state = emptyState();
    var pickerSlot = null;
    var pickerGroup = [];
    var pickerItems = [];
    var pickerFilter = 'all';
    var pickerSort = { key: 'dps', dir: -1 };
    var simKind = '';
    var simShield = 0;
    var simSize = '';
    var simQuery = '';
    var simHit = '';
    var simDistance = 10;
    var weaponPool = [];
    var csAxis = 'height';
    var masterMode = 'scm';
    var powerPreset = 'factory';
    var modeAlloc = { scm: null, nav: null };
    var modeCustom = { scm: false, nav: false };
    var shareNote = '';
    var pipMotion = null;
    var pipDrag = null;
    var pipDragSuppressClick = false;
    var armOpen = false;
    var ordnanceOpen = false;

    function emptyState() {
        return { equipped: {}, powered: {}, pips: {}, groupOn: {} };
    }

    function apiUrl(path) {
        var base = (window.USS_SC_COMPONENTS_API_BASE || window.USS_AUTH_API_BASE || '').replace(/\/$/, '');
        return (base || '') + path;
    }

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function normName(name) {
        return String(name || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    }

    function t(cn, us) {
        return lang === 'cn' ? cn : us;
    }

    function locOr(key, fallback) {
        if (lang !== 'cn') return fallback;
        return loc[key] || loc[key + ',P'] || fallback;
    }

    function locPlain(key, fallback) {
        return String(locOr(key, fallback) || '').replace(/[：:]\s*$/, '');
    }

    function missileSignalLabel(raw) {
        var s = String(raw || '').trim();
        if (!s) return '';
        var k = s.replace(/\s+/g, '').toLowerCase();
        if (k === 'crosssection' || k === 'cs') return locPlain('hud_Label_CS', 'CrossSection');
        if (k === 'electromagnetic' || k === 'em') return locPlain('hud_Label_EM', 'Electromagnetic');
        if (k === 'infrared' || k === 'ir') return locPlain('hud_Label_IR', 'Infrared');
        return s;
    }

    function alphaLabel() {
        return t('单发伤害', 'Alpha');
    }

    function dpsLabel() {
        return t('每秒伤害', 'DPS');
    }

    function rpmLabel() {
        return t('射速', 'RPM');
    }

    function hpLabel() {
        return t('生命值', 'HP');
    }

    function lockOverlay() {
        if (!overlayLock) {
            overlayScrollY = window.scrollY || window.pageYOffset || 0;
            document.body.classList.add('shp-noscroll');
            document.body.style.top = '-' + overlayScrollY + 'px';
        }
        overlayLock += 1;
    }

    function unlockOverlay() {
        overlayLock = Math.max(0, overlayLock - 1);
        if (overlayLock) return;
        document.body.classList.remove('shp-noscroll');
        document.body.style.top = '';
        window.scrollTo(0, overlayScrollY);
    }

    function showOverlay(el) {
        if (!el) return;
        if (el.hidden) lockOverlay();
        el.hidden = false;
    }

    function hideOverlay(el) {
        if (!el || el.hidden) return;
        el.hidden = true;
        unlockOverlay();
    }

    function formatPrice(n) {
        var v = num(n);
        if (v == null) return '—';
        return v.toLocaleString(lang === 'cn' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 }) + ' aUEC';
    }

    function formatAuecNumber(n) {
        var v = Number(n);
        if (!isFinite(v) || v <= 0) return '';
        return v.toLocaleString(lang === 'cn' ? 'zh-CN' : 'en-US', { maximumFractionDigits: 0 });
    }

    function formatUsdHeroHtml(n) {
        var v = Number(n);
        if (!isFinite(v) || v <= 0) return esc('—');
        var amount = v % 1 === 0 ? String(Math.round(v)) : v.toFixed(2);
        return esc('$ ' + amount) + '<span class="shp-hero-usd">USD</span>';
    }

    function shipBuyInfo(ship) {
        var cat = catalogOf(ship) || {};
        var seen = {};
        var places = (cat.places || [])
            .map(function (place) {
                return String(place || '').trim();
            })
            .filter(function (place) {
                if (!place || seen[place]) return false;
                seen[place] = true;
                return true;
            });
        var usd = Number(cat.usd);
        var auec = Number(cat.auec);
        return {
            usd: isFinite(usd) && usd > 0 ? usd : 0,
            auec: isFinite(auec) && auec > 0 ? auec : 0,
            places: places,
        };
    }

    function renderHeroPrice() {
        var buy = shipBuyInfo(current);
        var segs = [];
        var seen = {};
        buy.places.forEach(function (place) {
            String(place || '')
                .split(/\s*[·•/|]\s*/)
                .forEach(function (part) {
                    part = String(part || '').trim();
                    if (!part || seen[part]) return;
                    seen[part] = true;
                    segs.push(part);
                });
        });
        var auecText = formatAuecNumber(buy.auec);
        var sub = auecText
            ? '<em class="shp-hero-price-sub">' + esc(auecText + ' aUEC') + '</em>'
            : '';
        var places = segs.length
            ? '<p class="shp-hero-places" title="' +
              esc(segs.join(' ')) +
              '">' +
              segs
                  .map(function (place, i) {
                      return (
                          '<span class="shp-hero-place shp-hero-place--' +
                          Math.min(i, 4) +
                          '">' +
                          esc(place) +
                          '</span>'
                      );
                  })
                  .join('') +
              '</p>'
            : '';
        return {
            price:
                '<div class="shp-hero-price">' +
                '<span class="shp-hero-price-k">' +
                esc(t('售价', 'Price')) +
                '</span>' +
                '<strong>' +
                formatUsdHeroHtml(buy.usd) +
                '</strong>' +
                sub +
                places +
                '</div>',
            places: '',
        };
    }

    function shopPlaceLine(loc) {
        if (!loc) return '';
        var parts =
            lang === 'cn'
                ? [loc.star_system_zh, loc.planet_zh, loc.moon_zh, loc.city_zh, loc.outpost_zh, loc.space_station_zh, loc.terminal_name_zh || loc.terminal_name]
                : [loc.star_system_en, loc.planet_en, loc.moon_en, loc.city_en, loc.outpost_en, loc.space_station_en, loc.terminal_name];
        var seen = {};
        var line = parts
            .map(function (part) {
                return String(part || '').trim();
            })
            .filter(function (part) {
                if (!part || seen[part]) return false;
                seen[part] = true;
                return true;
            })
            .join(' · ');
        if (line) return line;
        return String((lang === 'cn' ? loc.location_label_zh : loc.location_label_en) || loc.location_label_zh || loc.location_label_en || loc.terminal_name || '').trim();
    }

    function shopPlaceParts(loc) {
        var line = shopPlaceLine(loc) || '—';
        var terminal = String(
            (lang === 'cn' ? loc.terminal_name_zh || loc.terminal_name : loc.terminal_name) || ''
        ).trim();
        if (!terminal) return { title: line, path: '' };
        var path = line
            .split(' · ')
            .filter(function (part) {
                return part && part !== terminal;
            })
            .join(' · ');
        return { title: terminal, path: path };
    }

    function readCart() {
        try {
            var raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
            return Array.isArray(raw) ? raw : [];
        } catch (_) {
            return [];
        }
    }

    function writeCart(rows) {
        localStorage.setItem(CART_KEY, JSON.stringify(rows || []));
        renderCartChrome();
        if (cartEl && !cartEl.hidden) renderCart();
    }

    function cartCount() {
        return readCart().reduce(function (sum, row) {
            return sum + (num(row.qty) || 1);
        }, 0);
    }

    function renderCartChrome() {
        var n = cartCount();
        if (cartLaunch) cartLaunch.setAttribute('aria-label', t('购物车', 'Cart'));
        if (cartBadge) {
            cartBadge.textContent = String(n);
            cartBadge.hidden = !n;
        }
        if (cartTitle) cartTitle.textContent = t('购物车', 'Cart');
        if (cartCountEl) {
            var nItems = cartCount();
            cartCountEl.textContent = nItems ? nItems + t(' 件', ' items') : t('空', 'Empty');
        }
        if (cartSumLabel) cartSumLabel.textContent = t('合计', 'Total');
        if (cartClear) cartClear.textContent = t('清空', 'Clear');
        if (cartDone) cartDone.textContent = t('关闭', 'Close');
        if (buyTitle) buyTitle.textContent = t('选择购买地点', 'Choose a shop');
        if (buyHint) buyHint.textContent = t('点选一处商店后再加入购物车', 'Pick a shop, then add to cart');
        if (buyAdd) {
            buyAdd.textContent = buyMode === 'update' ? t('确认地点', 'Use this shop') : t('加入购物车', 'Add to cart');
        }
        if (buyClose) buyClose.setAttribute('aria-label', t('关闭', 'Close'));
        if (cartClose) cartClose.setAttribute('aria-label', t('关闭', 'Close'));
    }

    function cartLinePrice(row) {
        var v = num(row && row.price);
        return v == null ? 0 : v;
    }

    function shopFromItem(item, loc) {
        loc = loc || (item && item.cheapest_location);
        return {
            price: num(loc && loc.price_buy != null ? loc.price_buy : item && item.price_buy_min),
            loc: shopPlaceLine(loc) || '',
        };
    }

    function addCartItem(item, loc) {
        if (!item) return;
        var id = String(item.uuid || item.id_item || '');
        if (!id) return;
        var shop = shopFromItem(item, loc);
        var rows = readCart();
        var hit = rows.find(function (row) {
            return row.id === id;
        });
        if (hit) {
            hit.qty = (num(hit.qty) || 1) + 1;
            if (shop.price != null) hit.price = shop.price;
            if (shop.loc) hit.loc = shop.loc;
        } else {
            rows.push({
                id: id,
                qty: 1,
                name_en: item.name_en || '',
                name_zh: item.name_zh || '',
                size: item.size || item.size_num || '',
                price: shop.price,
                loc: shop.loc,
            });
        }
        writeCart(rows);
    }

    function applyCartShop(item, loc) {
        if (!item) return;
        var id = String(item.uuid || item.id_item || '');
        if (!id) return;
        var shop = shopFromItem(item, loc);
        var rows = readCart();
        var hit = rows.find(function (row) {
            return row.id === id;
        });
        if (hit) {
            hit.price = shop.price;
            hit.loc = shop.loc || hit.loc;
            writeCart(rows);
            return;
        }
        addCartItem(item, loc);
    }

    function nameLockHtml() {
        var lockHint = t('锁定', 'Locked');
        return (
            '<span class="shp-name-lock" title="' +
            esc(lockHint) +
            '" aria-label="' +
            esc(lockHint) +
            '">' +
            icon('lock') +
            '</span>'
        );
    }

    function nameBuyHtml(item) {
        if (!itemIsBuyable(item)) return '';
        var id = item && (item.uuid || item.id_item);
        if (!id) return '';
        return (
            '<button type="button" class="shp-name-buy" data-buy="' +
            esc(id) +
            '" aria-label="' +
            esc(t('购买', 'Buy')) +
            '" title="' +
            esc(t('购买', 'Buy')) +
            '">' +
            CART_ICO +
            '</button>'
        );
    }

    function nameBuyBlock(slot, item, title, sub, extra) {
        extra = extra || {};
        var canSwap = extra.canSwap;
        var group = extra.group || '';
        var hitClass = extra.hitClass || 'shp-arm-hit';
        var nameClass = extra.nameClass || 'shp-arm-name';
        var subClass = extra.subClass || 'shp-arm-en';
        var nameTag = extra.nameTag || 'strong';
        var slotId = slot && slot.id;
        var attrs =
            canSwap && slotId
                ? 'data-slot="' +
                  esc(slotId) +
                  '"' +
                  (group ? ' data-group="' + esc(group) + '"' : '')
                : 'disabled';
        var buyItem = buyItemOf(slot, item);
        var buy = nameBuyHtml(buyItem);
        var previewId = componentIdOf(buyItem);
        var lockMark = extra.lockAfterEn && !canSwap ? nameLockHtml() : '';
        return (
            '<div class="shp-name-buy-wrap">' +
            '<div class="shp-name-line">' +
            '<button type="button" class="' +
            hitClass +
            (previewId ? ' shp-item-preview' : '') +
            '" ' +
            attrs +
            (previewId ? ' data-item-id="' + esc(previewId) + '"' : '') +
            '><' +
            nameTag +
            ' class="' +
            nameClass +
            '">' +
            esc(title || t('空挂点', 'Empty')) +
            '</' +
            nameTag +
            '></button>' +
            buy +
            '</div>' +
            (sub || lockMark
                ? '<div class="shp-name-en-line">' +
                  (sub
                      ? '<button type="button" class="' +
                        subClass +
                        (previewId ? ' shp-item-preview' : '') +
                        '" ' +
                        attrs +
                        (previewId ? ' data-item-id="' + esc(previewId) + '"' : '') +
                        '>' +
                        esc(sub) +
                        '</button>'
                      : '') +
                  lockMark +
                  '</div>'
                : '') +
            '</div>'
        );
    }

    function buyItemOf(slot, item) {
        if (item && (item.uuid || item.id_item)) return item;
        var id = slot && slotEquipId(slot);
        if (!id) return null;
        return itemCache[id] || { uuid: id };
    }

    function startBuy(id, mode) {
        if (!id) return;
        var start = itemCache[id];
        if (start && itemIsBuyable(start)) {
            openBuy(start, mode);
            return;
        }
        if (start && itemBuyKnown(start) && !itemIsBuyable(start)) return;
        loadItem(id).then(function (item) {
            var next = item || start;
            if (!next) return;
            if (itemIsBuyable(next)) {
                openBuy(next, mode);
                return;
            }
            if (itemBuyKnown(next) && !itemIsBuyable(next)) return;
            return ensureShops(next).then(function (full) {
                if (itemIsBuyable(full || next)) openBuy(full || next, mode);
            });
        });
    }

    function buyShopsOf(item) {
        return ((item && item.purchase_locations) || []).slice().sort(function (a, b) {
            return (num(a.price_buy) || 0) - (num(b.price_buy) || 0);
        });
    }

    function itemBuyKnown(item) {
        if (!item) return false;
        if (Array.isArray(item.purchase_locations)) return true;
        return item.purchase_count != null;
    }

    function itemIsBuyable(item) {
        if (!item) return false;
        if (buyShopsOf(item).length) return true;
        if (item.purchase_count != null) return num(item.purchase_count) > 0;
        return item.price_buy_min != null && Number.isFinite(Number(item.price_buy_min)) && Number(item.price_buy_min) > 0;
    }

    function removeBuyButtons(id) {
        var key = String(id || '');
        if (!key) return;
        document.querySelectorAll('.shp-name-buy[data-buy]').forEach(function (btn) {
            if (btn.getAttribute('data-buy') === key) btn.remove();
        });
    }

    function removeCartItem(id) {
        writeCart(
            readCart().filter(function (row) {
                return row.id !== id;
            })
        );
    }

    function setCartQty(id, qty) {
        qty = Math.max(1, Math.floor(num(qty) || 1));
        writeCart(
            readCart().map(function (row) {
                if (row.id !== id) return row;
                return Object.assign({}, row, { qty: qty });
            })
        );
    }

    function mergeShopFields(target, full) {
        if (!target || !full) return target || full;
        target.purchase_locations = full.purchase_locations || [];
        target.cheapest_location = full.cheapest_location || target.cheapest_location;
        target.price_buy_min = full.price_buy_min != null ? full.price_buy_min : target.price_buy_min;
        target.purchase_count = full.purchase_count;
        return target;
    }

    function ensureShops(item) {
        if (item && Array.isArray(item.purchase_locations) && item.purchase_locations.length) {
            return Promise.resolve(item);
        }
        var id = item && (item.uuid || item.id_item);
        if (!id) return Promise.resolve(item);
        var cached = itemCache[id];
        if (cached && Array.isArray(cached.purchase_locations) && cached.purchase_locations.length) {
            return Promise.resolve(mergeShopFields(item, cached));
        }
        if (shopInflight[id]) return shopInflight[id];
        shopInflight[id] = fetchJson('/api/sc/components/' + encodeURIComponent(id))
            .then(function (data) {
                var full = data && data.item;
                if (!full) return item;
                rememberItem(id, full);
                var slim = itemCache[id] && itemCache[id] !== full ? mergeShopFields(itemCache[id], full) : full;
                if (item && item !== slim) mergeShopFields(item, full);
                return itemCache[id] || slim || full;
            })
            .then(
                function (out) {
                    delete shopInflight[id];
                    return out;
                },
                function (err) {
                    delete shopInflight[id];
                    throw err;
                }
            );
        return shopInflight[id];
    }

    function enqueueShop(id, front) {
        if (!id || shopQueued[id] || shopInflight[id]) return;
        var cached = itemCache[id];
        if (cached && Array.isArray(cached.purchase_locations) && cached.purchase_locations.length) return;
        if (cached && itemBuyKnown(cached) && !itemIsBuyable(cached)) return;
        shopQueued[id] = true;
        if (front) shopQueue.unshift(id);
        else shopQueue.push(id);
        pumpShopQueue();
    }

    function pumpShopQueue() {
        while (shopWorkers < 2 && shopQueue.length) {
            var id = shopQueue.shift();
            shopWorkers += 1;
            ensureShops(itemCache[id] || { uuid: id })
                .then(
                    function (item) {
                        if (item && !itemIsBuyable(item)) removeBuyButtons(item.uuid || item.id_item || id);
                    },
                    function () {}
                )
                .then(function () {
                    shopWorkers -= 1;
                    pumpShopQueue();
                });
        }
    }

    function queueShopsForItems(items, slot, front) {
        (items || []).forEach(function (row) {
            if (slot && !itemFitsSlot(slot, row)) return;
            enqueueShop(row && (row.uuid || row.id_item), front);
        });
    }

    function renderBuy(item) {
        if (!buyModal || !item) return;
        var title = itemTitle(item, item.name_en);
        var locs = buyShopsOf(item);
        if (buyPick < 0 || buyPick >= locs.length) buyPick = 0;
        var chosen = locs[buyPick];
        buyLead.innerHTML =
            '<strong>' +
            esc(title) +
            '</strong>' +
            (lang === 'cn' && item.name_en && title !== item.name_en ? '<span>' + esc(item.name_en) + '</span>' : '') +
            (chosen
                ? '<em>' + esc(formatPrice(chosen.price_buy)) + '</em>'
                : item.price_buy_min != null
                  ? '<em>' + esc(formatPrice(item.price_buy_min)) + '</em>'
                  : '');
        if (buyAdd) buyAdd.disabled = !locs.length;
        renderCartChrome();
        if (!locs.length) {
            buyBody.innerHTML = '<p class="shp-buy-empty">' + t('暂无购买地点数据', 'No purchase locations') + '</p>';
            return;
        }
        buyBody.innerHTML =
            '<div class="shp-buy-cols" aria-hidden="true"><span>' +
            esc(t('地点', 'Location')) +
            '</span><span>' +
            esc(t('价格', 'Price')) +
            '</span></div>' +
            locs
                .map(function (loc, i) {
                    var parts = shopPlaceParts(loc);
                    return (
                        '<button type="button" class="shp-buy-opt' +
                        (i === buyPick ? ' is-on' : '') +
                        (i === 0 ? ' is-best' : '') +
                        '" data-buy-pick="' +
                        i +
                        '" aria-pressed="' +
                        (i === buyPick ? 'true' : 'false') +
                        '"><span class="shp-buy-opt-copy"><b>' +
                        esc(parts.title) +
                        '</b>' +
                        (parts.path ? '<span class="shp-buy-opt-path">' + esc(parts.path) + '</span>' : '') +
                        (i === 0 ? '<i>' + t('最低价', 'Lowest') + '</i>' : '') +
                        '</span><span class="shp-buy-opt-price">' +
                        esc(formatPrice(loc.price_buy)) +
                        '</span></button>'
                    );
                })
                .join('');
    }

    function openBuy(item, mode) {
        if (!item || !buyModal) return;
        var id = String(item.uuid || item.id_item || '');
        buyItem = item;
        buyPick = 0;
        buyMode = mode || 'add';
        buyLead.textContent = '';
        if (buyAdd) buyAdd.disabled = true;
        showOverlay(buyModal);
        if (item.purchase_locations && item.purchase_locations.length) {
            var currentLoc = '';
            if (buyMode === 'update') {
                var cartRow = readCart().find(function (row) {
                    return row.id === id;
                });
                currentLoc = cartRow && cartRow.loc;
            }
            var shops = buyShopsOf(item);
            var match = shops.findIndex(function (loc) {
                return currentLoc && shopPlaceLine(loc) === currentLoc;
            });
            if (match >= 0) buyPick = match;
            renderBuy(item);
        } else {
            buyBody.innerHTML = '<p class="shp-buy-empty">' + t('正在读取购买地点…', 'Loading shops…') + '</p>';
        }
        ensureShops(item)
            .then(function (full) {
                var next = full || item;
                if (!itemIsBuyable(next)) {
                    removeBuyButtons(next.uuid || next.id_item || id);
                    closeBuy();
                    return;
                }
                buyItem = next;
                if (buyMode === 'update') {
                    var cartRow = readCart().find(function (row) {
                        return row.id === String(next.uuid || next.id_item || '');
                    });
                    var shops = buyShopsOf(next);
                    var match = shops.findIndex(function (loc) {
                        return cartRow && cartRow.loc && shopPlaceLine(loc) === cartRow.loc;
                    });
                    if (match >= 0) buyPick = match;
                }
                renderBuy(next);
            })
            .catch(function () {
                renderBuy(item);
            });
    }

    function confirmBuyShop() {
        if (!buyItem) return;
        var loc = buyShopsOf(buyItem)[buyPick];
        if (!loc) return;
        if (buyMode === 'update') applyCartShop(buyItem, loc);
        else addCartItem(buyItem, loc);
        closeBuy();
    }

    function closeBuy() {
        hideOverlay(buyModal);
        buyItem = null;
        buyPick = 0;
        buyMode = 'add';
    }

    function renderCart() {
        var rows = readCart();
        renderCartChrome();
        if (!cartBody) return;
        if (!rows.length) {
            cartBody.innerHTML =
                '<div class="shp-cart-empty">' +
                CART_ICO +
                '<p>' +
                t('购物车是空的', 'Cart is empty') +
                '</p></div>';
            if (cartTotal) cartTotal.textContent = '—';
            return;
        }
        cartBody.innerHTML = rows
            .map(function (row) {
                var title = lang === 'cn' ? row.name_zh || row.name_en : row.name_en || row.name_zh;
                var sub = lang === 'cn' && row.name_en && title !== row.name_en ? row.name_en : '';
                var price = cartLinePrice(row);
                var size = String(row.size || '').replace(/^s/i, '');
                return (
                    '<article class="shp-cart-row" data-cart-id="' +
                    esc(row.id) +
                    '">' +
                    '<div class="shp-cart-row-top">' +
                    '<div class="shp-cart-copy">' +
                    '<strong>' +
                    esc(title || row.id) +
                    '</strong>' +
                    (sub ? '<span class="shp-cart-en">' + esc(sub) + '</span>' : '') +
                    '</div>' +
                    (size ? '<b class="shp-cart-size">S' + esc(size) + '</b>' : '') +
                    '</div>' +
                    (row.loc ? '<p class="shp-cart-loc" title="' + esc(row.loc) + '">' + esc(row.loc) + '</p>' : '') +
                    '<div class="shp-cart-row-foot">' +
                    '<strong class="shp-cart-price">' +
                    esc(price ? formatPrice(price) : '—') +
                    '</strong>' +
                    '<div class="shp-cart-stepper">' +
                    '<button type="button" data-cart-dec="' +
                    esc(row.id) +
                    '" aria-label="' +
                    esc(t('减少', 'Decrease')) +
                    '">−</button>' +
                    '<input type="number" min="1" step="1" value="' +
                    esc(String(row.qty || 1)) +
                    '" data-cart-qty="' +
                    esc(row.id) +
                    '" aria-label="' +
                    esc(t('数量', 'Qty')) +
                    '">' +
                    '<button type="button" data-cart-inc="' +
                    esc(row.id) +
                    '" aria-label="' +
                    esc(t('增加', 'Increase')) +
                    '">+</button>' +
                    '</div>' +
                    '<button type="button" class="shp-cart-link" data-cart-shops="' +
                    esc(row.id) +
                    '">' +
                    t('地点', 'Shops') +
                    '</button>' +
                    '<button type="button" class="shp-cart-link is-drop" data-cart-drop="' +
                    esc(row.id) +
                    '">' +
                    t('移除', 'Remove') +
                    '</button>' +
                    '</div></article>'
                );
            })
            .join('');
        var sum = rows.reduce(function (acc, row) {
            return acc + cartLinePrice(row) * (num(row.qty) || 1);
        }, 0);
        if (cartTotal) cartTotal.textContent = formatPrice(sum);
    }

    function openCart() {
        renderCart();
        showOverlay(cartEl);
    }

    function closeCart() {
        hideOverlay(cartEl);
    }

    function setStatus(text, showCalc) {
        statusEl.textContent = text || '';
        statusEl.hidden = !text;
        calcEl.hidden = !showCalc;
    }

    function fetchJson(path, opts) {
        var cache = (opts && opts.cache) || 'default';
        var timeoutMs = opts && opts.timeout != null ? Number(opts.timeout) : 25000;
        var ctrl = typeof AbortController !== 'undefined' && timeoutMs > 0 ? new AbortController() : null;
        var timer = null;
        if (ctrl && timeoutMs > 0) {
            timer = setTimeout(function () {
                ctrl.abort();
            }, timeoutMs);
        }
        return fetch(apiUrl(path), { cache: cache, signal: ctrl ? ctrl.signal : undefined })
            .then(function (res) {
                return res.json().then(function (data) {
                    data._status = res.status;
                    return data;
                });
            })
            .finally(function () {
                if (timer) clearTimeout(timer);
            });
    }

    function hasCjk(text) {
        return /[\u4e00-\u9fff]/.test(String(text || ''));
    }

    function addCand(out, value) {
        var next = String(value || '').trim();
        if (next && out.indexOf(next) < 0) out.push(next);
    }

    function vehicleClassCandidates(className) {
        var raw = String(className || '').trim();
        var out = [];
        var seeds = [];
        if (!raw) return out;
        addCand(seeds, raw);
        addCand(seeds, raw.replace(/_GS$/i, ''));
        addCand(seeds, raw.replace(/_GS_/i, '_'));
        seeds.forEach(function (seed) {
            addCand(out, seed);
            addCand(out, seed.replace(/_Plat$/i, ''));
            addCand(out, seed.replace(/_BALLISTIC$/i, ''));
            addCand(out, seed.replace(/_TEMP_(Medical|Cargo)$/i, ''));
            addCand(out, seed.replace(/_(FW_25|TSG)$/i, ''));
            addCand(out, seed.replace(/_Boarded_ShatteredBlade$/i, ''));
            addCand(out, seed.replace(/_Executive_Edition$/i, '_Executive'));
            addCand(out, seed.replace(/_Exec_(Military|Stealth|StealthIndustrial)$/i, '_PYAM_Exec'));
            addCand(out, seed.replace(/^([A-Za-z0-9]+)_Spirit_([A-Za-z0-9]+)$/i, '$1_$2_Spirit'));
            addCand(out, seed.replace(/_Mk2_Heartseeker$/i, '_Heartseeker_Mk2'));
            addCand(out, seed.replace(/_MPUV_1T$/i, '_MPUV_Tractor'));
            addCand(out, seed.replace(/_L22_AlphaWolf/i, '_L22_Alpha_Wolf'));
            addCand(out, seed.replace(/_C8R_Pisces$/i, '_C8R_Pisces_Rescue'));
            addCand(out, seed.replace(/_Hornet_F7A_Mk1$/i, '_Hornet_F7A'));
            addCand(out, seed.replace(/^GAMA_/i, 'XIAN_'));
            addCand(out, seed.replace(/_Spirit_C1_Civilian$/i, '_Spirit_C1_Collector_Civilian'));
            addCand(out, seed.replace(/_BTALA$/i, '_Battaglia'));
            addCand(out, seed.replace(/_MOLE_/i, '_Mole_'));
            addCand(out, seed.replace(/_Sabre_Firebird_Collector_Milt$/i, '_Firebird_Collector_Milt'));
            addCand(out, seed.replace(/_Constellation_Mk5_Centaurus$/i, '_Constellation_Mk5_Andromeda'));
            addCand(out, seed.replace(/_Scorpius_Stealth$/i, '_Scorpius_Collector_Stealth'));
            addCand(out, seed.replace(/_Military$/i, '_Collector_Military'));
            addCand(out, seed.replace(/_Starlancer_Max\b/i, '_Starlancer_MAX'));
            addCand(out, seed.replace(/^MISC_Fury/i, 'Misc_Fury'));
            addCand(out, seed.replace(/^MISC_/, 'Misc_'));
            addCand(out, seed.replace(/^BANU_/, 'Banu_'));
            addCand(out, seed.replace(/_m80$/i, '_M80'));
            addCand(out, seed.replace(/_MOLE$/, '_Mole'));
            addCand(out, seed.replace(/_SanTokYai$/i, '_SantokYai'));
        });
        out.slice().forEach(function (seed) {
            addCand(out, seed.replace(/_BTALA$/i, '_Battaglia'));
            addCand(out, seed.replace(/_MOLE_/i, '_Mole_'));
            addCand(out, seed.replace(/_Military$/i, '_Collector_Military'));
        });
        return out;
    }

    function locGet(key) {
        if (loc[key]) return loc[key];
        return locLc[String(key || '').toLowerCase()] || '';
    }

    function locVehicle(prefix, ship) {
        var keys = vehicleClassCandidates(ship && ship.className).slice().sort(function (a, b) {
            return b.length - a.length;
        });
        var i;
        var hit;
        for (i = 0; i < keys.length; i += 1) {
            hit = locGet(prefix + keys[i]);
            if (hit) return hit;
        }
        return '';
    }

    function locDescText(raw) {
        var text = String(raw || '')
            .replace(/\\n/g, '\n')
            .replace(/\r/g, '')
            .trim();
        if (!text) return '';
        var blocks = text.split(/\n{2,}/);
        var head = blocks[0] || '';
        var rest = blocks.slice(1).join('\n\n').trim();
        if (rest && /制造商|定位/.test(head) && !/制造商|定位/.test(rest)) return rest;
        return text;
    }

    function shipListBaseSlug(slug) {
        var next = String(slug || '').toLowerCase();
        next = next.replace(/-collector(?:-[a-z0-9]+)*$/i, '');
        next = next.replace(/-exec-(?:military|stealth|stealthindustrial)$/i, '');
        next = next.replace(/-temp-(?:medical|cargo)$/i, '');
        next = next.replace(/-boarded(?:-[a-z0-9]+)*$/i, '');
        next = next.replace(/-(?:plat|ballistic|fw-25|tsg)$/i, '');
        next = next.replace(/-gs-military$/i, '');
        next = next.replace(/-gs(?=-|$)/i, '');
        if (next === 'crus-spirit-c1-civilian') next = 'crus-spirit-c1';
        if (next === 'rsi-scorpius-stealth') next = 'rsi-scorpius';
        if (next === 'mrai-guardian-military') next = 'mrai-guardian';
        return next;
    }

    function uniqueShipList(rows) {
        var seen = {};
        return (rows || []).filter(function (ship) {
            var slug = String((ship && ship.slug) || '').toLowerCase();
            var name = String((ship && ship.name) || '');
            if (!slug) return false;
            if (seen[slug]) return false;
            if (slug === 'drak-command-module' || /^command module$/i.test(name)) return false;
            if (/-temp-(?:medical|cargo)$/i.test(slug) || /-boarded(?:-|$)/i.test(slug)) return false;
            seen[slug] = true;
            return true;
        });
    }

    function nameTokens(name) {
        return normName(name).split(/\s+/).filter(Boolean);
    }

    function sameCatalogMaker(ship, row) {
        var code = String((ship && ship.slug) || '')
            .split('-')[0]
            .toLowerCase();
        var rowCode = String((row && row.makerCode) || '').toLowerCase();
        if (code && rowCode && code === rowCode) return true;
        var a = normName(ship && ship.manufacturer);
        var b = normName(row && row.makerEn);
        if (!a || !b) return true;
        return a.indexOf(b) >= 0 || b.indexOf(a) >= 0;
    }

    function tokensContained(shortTok, longTok) {
        var set = {};
        longTok.forEach(function (tok) {
            set[tok] = true;
        });
        return shortTok.every(function (tok) {
            return set[tok];
        });
    }

    function catalogFuzzy(ship) {
        var st = nameTokens(ship && ship.name);
        if (!st.length || !catalogRows.length) return null;
        var bestScore = Infinity;
        var best = [];
        catalogRows.forEach(function (row) {
            if (!sameCatalogMaker(ship, row)) return;
            var rt = nameTokens(row.name);
            if (!rt.length) return;
            if (st.length > rt.length) return;
            var shortTok = st.length <= rt.length ? st : rt;
            var longTok = st.length <= rt.length ? rt : st;
            if (!tokensContained(shortTok, longTok)) return;
            var score = Math.abs(st.length - rt.length) * 10;
            if (score < bestScore) {
                bestScore = score;
                best = [row];
            } else if (score === bestScore) {
                best.push(row);
            }
        });
        if (best.length === 1) return best[0];
        return null;
    }

    function catalogOf(ship) {
        if (!ship) return null;
        var slug = String(ship.slug || '');
        if (slug && catalogBySlug[slug]) return catalogBySlug[slug];
        var exact = catalogByName[normName(ship.name)];
        if (exact) return exact;
        return catalogFuzzy(ship);
    }

    function nameZhTokens(value) {
        return String(value || '')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
    }

    function hasTokenSequence(hay, needle) {
        if (!needle.length || hay.length < needle.length) return false;
        var i;
        var j;
        var ok;
        for (i = 0; i <= hay.length - needle.length; i += 1) {
            ok = true;
            for (j = 0; j < needle.length; j += 1) {
                if (hay[i + j] !== needle[j]) {
                    ok = false;
                    break;
                }
            }
            if (ok) return true;
        }
        return false;
    }

    function tokenModelsMatch(got, model) {
        if (!model.length || !got.length) return false;
        if (hasTokenSequence(got, model)) return true;
        if (model.length > got.length && hasTokenSequence(model, got)) return true;
        return false;
    }

    function nameZhLookupCandidates(name) {
        var raw = String(name || '').trim();
        var list = [];
        function push(part) {
            if (part && list.indexOf(part) < 0) list.push(part);
        }
        push(raw);
        push(raw.replace(/\s+Executive Edition$/i, ' Executive').trim());
        push(raw.replace(/\s+Edition$/i, '').trim());
        push(raw.replace(/\s+Starlifter$/i, '').trim());
        push(raw.replace(/\s+Rescue$/i, '').trim());
        push(raw.replace(/\s+Medivac$/i, '').trim());
        return list;
    }

    function lookupNameZhDict(ship) {
        if (!ship || !nameZhMap) return '';
        var byName = nameZhMap.byName || {};
        var byMaker = nameZhMap.byMakerName || {};
        var code = String(makerIdOf(ship) || '').toUpperCase();
        var candidates = nameZhLookupCandidates(ship.name);
        var i;
        for (i = 0; i < candidates.length; i += 1) {
            var raw = candidates[i];
            if (code && byMaker[code + '|' + raw]) return byMaker[code + '|' + raw];
            if (byName[raw]) return byName[raw];
            var lower = raw.toLowerCase();
            var hitKey = '';
            Object.keys(byName).forEach(function (key) {
                if (hitKey) return;
                if (key.toLowerCase() === lower) hitKey = key;
            });
            if (hitKey) return byName[hitKey];
            var model = nameZhTokens(raw);
            if (!model.length) continue;
            var best = '';
            var bestExtra = Infinity;
            Object.keys(byName).forEach(function (key) {
                var got = nameZhTokens(key);
                if (!tokenModelsMatch(got, model)) return;
                var extra = Math.abs(got.length - model.length);
                if (code && byMaker[code + '|' + key]) {
                    if (extra < bestExtra) {
                        best = byMaker[code + '|' + key];
                        bestExtra = extra;
                    }
                    return;
                }
                if (extra < bestExtra) {
                    best = byName[key];
                    bestExtra = extra;
                }
            });
            if (best) return best;
        }
        return '';
    }

    function shipDictZh(ship) {
        if (!ship) return '';
        if (ship._dictZh !== undefined) return ship._dictZh;
        ship._dictZh = lookupNameZhDict(ship);
        return ship._dictZh;
    }

    function shipTitle(ship) {
        var cat;
        var zh;
        if (lang === 'cn') {
            if (/^600i explorer$/i.test(shipNameEn(ship))) return '600i探索';
            zh = locVehicle('vehicle_Name', ship);
            if (zh) return zh;
            zh = shipDictZh(ship);
            if (zh) return zh;
            cat = catalogOf(ship);
            if (cat && hasCjk(cat.nameZh)) return cat.nameZh;
        }
        return (ship && ship.name) || '';
    }

    function shipNameEn(ship) {
        var raw = String((ship && ship.name) || '').trim();
        if (!raw) return '';
        var cat = catalogOf(ship);
        var catEn = String((cat && (cat.nameEn || cat.name)) || '').trim();
        if (catEn && catEn.toLowerCase().indexOf(raw.toLowerCase()) === 0 && catEn.length >= raw.length) {
            return catEn;
        }
        var taken = {};
        (ships || []).forEach(function (row) {
            var n = String((row && row.name) || '').trim().toLowerCase();
            if (n) taken[n] = true;
        });
        var hits = [];
        (catalogRows || []).forEach(function (row) {
            var n = String((row && row.name) || '').trim();
            if (!n) return;
            if (n.toLowerCase() === raw.toLowerCase()) {
                hits = [n];
                return;
            }
            if (hits.length === 1 && hits[0].toLowerCase() === raw.toLowerCase()) return;
            if (n.toLowerCase().indexOf(raw.toLowerCase() + ' ') !== 0) return;
            if (taken[n.toLowerCase()]) return;
            hits.push(n);
        });
        if (hits.length === 1) return hits[0];
        return raw;
    }

    function escapeRe(text) {
        return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function shipEnRest(ship) {
        if (!ship || !titleDup[ship.slug]) return '';
        var title = shipListTitle(ship);
        var mine = String(ship.name || '').trim();
        if (!mine) return '';
        var shortest = mine;
        ships.forEach(function (row) {
            if (shipListTitle(row) !== title) return;
            var en = String(row.name || '').trim();
            if (en && en.length < shortest.length) shortest = en;
        });
        if (mine.toLowerCase() === shortest.toLowerCase()) return '';
        var rest = mine.replace(new RegExp('^' + escapeRe(shortest) + '\\s*', 'i'), '').trim();
        return rest || mine;
    }

    function shipClassRest(ship) {
        var cn = String((ship && ship.className) || '');
        var m = cn.match(/_Exec_(StealthIndustrial|Military|Stealth)$/i);
        if (m) return m[1];
        m = cn.match(/_Collector_(Military|Stealth|Indust|Industrial|Medic|Competition|Milt)$/i);
        if (m) return m[1];
        return '';
    }

    function shipNameEnShown(ship) {
        var en = shipNameEn(ship);
        var tag = titleDup[ship && ship.slug] ? shipClassRest(ship) : '';
        if (!en) return tag || '';
        if (tag && !new RegExp('\\b' + escapeRe(tag) + '$', 'i').test(en)) return en + ' ' + tag;
        return en;
    }

    function pyamExecZhTag(ship) {
        var slug = String((ship && ship.slug) || '').toLowerCase();
        if (/-exec-stealthindustrial$/i.test(slug)) return '隐身工业';
        if (/-exec-military$/i.test(slug)) return '军事';
        if (/-exec-stealth$/i.test(slug)) return '隐身';
        return '';
    }

    function shipListLabel(ship) {
        var title = shipListTitle(ship);
        if (lang === 'cn') {
            var slug = String((ship && ship.slug) || '').toLowerCase();
            if (slug === 'anvl-lightning-f8c-collector-stealth') {
                return title.replace(/鬼祟/g, '隐身');
            }
            if (slug === 'anvl-lightning-f8c-collector-military') {
                return title.indexOf('战争') >= 0 ? title : title + ' 战争';
            }
            var zhTag = pyamExecZhTag(ship);
            return zhTag ? title + ' ' + zhTag : title;
        }
        var tag = titleDup[ship && ship.slug] ? shipClassRest(ship) : '';
        if (tag && title && !new RegExp('\\b' + escapeRe(tag) + '$', 'i').test(title)) return title + ' ' + tag;
        return title;
    }

    function makerKey(ship) {
        return normName(ship && ship.manufacturer) || String((ship && ship.slug) || '').split('-')[0].toLowerCase();
    }

    function rebuildMakerPrefixes() {
        makerPrefixByKey = {};
        makerPrefixGlobal = {};
        var groups = {};
        var globalCounts = {};
        ships.forEach(function (ship) {
            var key = makerKey(ship);
            if (key) {
                if (!groups[key]) groups[key] = [];
                groups[key].push(ship);
            }
            var first = String(shipTitle(ship) || '')
                .trim()
                .split(/[\s·]+/)[0];
            if (first) globalCounts[first] = (globalCounts[first] || 0) + 1;
        });
        Object.keys(groups).forEach(function (key) {
            var list = groups[key];
            var counts = {};
            list.forEach(function (ship) {
                var first = String(shipTitle(ship) || '')
                    .trim()
                    .split(/[\s·]+/)[0];
                if (first) counts[first] = (counts[first] || 0) + 1;
            });
            var best = '';
            var n = 0;
            Object.keys(counts).forEach(function (tok) {
                if (counts[tok] > n) {
                    n = counts[tok];
                    best = tok;
                }
            });
            if (!best) return;
            var sample = list[0];
            var maker = makerTitle(sample);
            var code = String((sample && sample.slug) || '').split('-')[0];
            var ok =
                n >= 2 ||
                (maker && maker.indexOf(best) === 0) ||
                (code && best.toLowerCase() === code.toLowerCase());
            if (ok) makerPrefixByKey[key] = best;
        });
        Object.keys(globalCounts).forEach(function (tok) {
            if (globalCounts[tok] >= 2 && hasCjk(tok) && tok.length <= 4) makerPrefixGlobal[tok] = true;
        });
    }

    function stripMakerPrefix(title, prefix) {
        if (!prefix || !title || title.indexOf(prefix) !== 0) return title;
        var next = title.charAt(prefix.length);
        if (next && !/[\s·\-]/.test(next) && !(hasCjk(next) && !hasCjk(prefix))) return title;
        var rest = title.slice(prefix.length).replace(/^[\s·\-]+/, '');
        return rest || title;
    }

    function shipListTitle(ship) {
        var title = String(shipTitle(ship) || '').trim();
        title = stripMakerPrefix(title, makerPrefixByKey[makerKey(ship)]);
        var code = makerIdOf(ship) || String((ship && ship.slug) || '').split('-')[0];
        if (code) {
            title = stripMakerPrefix(title, code);
            title = stripMakerPrefix(title, String(code).toUpperCase());
            title = stripMakerPrefix(title, String(code).toLowerCase());
        }
        return title;
    }

    function rebuildTitleDup() {
        rebuildMakerPrefixes();
        var counts = {};
        titleDup = {};
        ships.forEach(function (ship) {
            var title = shipListTitle(ship);
            counts[title] = (counts[title] || 0) + 1;
        });
        ships.forEach(function (ship) {
            if (counts[shipListTitle(ship)] > 1) titleDup[ship.slug] = true;
        });
    }

    function makerIdOf(ship) {
        var cat = catalogOf(ship);
        var code = String((cat && cat.makerCode) || '').toUpperCase();
        if (code) return code;
        return String((ship && ship.slug) || '')
            .split('-')[0]
            .toUpperCase();
    }

    function makerLogoOf(ship) {
        var cat = catalogOf(ship);
        if (cat && cat.makerLogo) return cat.makerLogo;
        var row = catalogByCode[makerIdOf(ship)];
        return (row && row.makerLogo) || '';
    }

    function makerLogoImg(src, cls) {
        if (!src) return '';
        return '<img class="' + (cls || 'shp-maker-logo') + '" src="' + esc(src) + '" alt="" onerror="this.remove()">';
    }

    function makerTitle(ship) {
        var cat = catalogOf(ship);
        var code = String((ship && ship.slug) || '')
            .split('-')[0]
            .toUpperCase();
        var maker = catalogByCode[code] || catalogByMaker[normName(ship && ship.manufacturer)];
        if (lang === 'cn' && cat && cat.makerZh) return cat.makerZh;
        if (lang === 'cn' && maker && maker.makerZh) return maker.makerZh;
        return (cat && cat.makerEn) || (maker && maker.makerEn) || (ship && ship.manufacturer) || '';
    }

    function roleTitle(ship) {
        var cat = catalogOf(ship);
        if (lang === 'cn') {
            if (ship && hasCjk(ship.roleZh)) return ship.roleZh;
            if (cat && hasCjk(cat.focusZh)) return cat.focusZh;
            return '';
        }
        return (ship && ship.role) || '';
    }

    function sizeTitle(ship) {
        var rank = Number(ship && ship.sizeRank);
        if (isFinite(rank) && rank > 0) return 'S' + String(Math.round(rank));
        if (lang === 'cn') {
            if (ship && hasCjk(ship.sizeZh)) return ship.sizeZh;
            return '';
        }
        return (ship && ship.sizeClass) || '';
    }

    function crewTitle(ship) {
        if (!ship || ship.crew == null || ship.crew === '') return '';
        return String(ship.crew) + (lang === 'cn' ? ' 船员' : ' crew');
    }

    function flightBladeTitle(slot) {
        if (!slot) return '';
        var title = slotTitle(slot);
        if (title && title !== t('空挂点', 'Empty')) return title;
        return locOr('item_SubTypeFlightBlade', t('飞行刀片', 'Flight blade'));
    }

    function shipDesc(ship) {
        var zh;
        if (lang === 'cn' && ship && ship.className) {
            zh = locDescText(locVehicle('vehicle_Desc', ship));
            if (zh) return zh;
        }
        return String((ship && ship.description) || '—').replace(/\\n/g, '\n');
    }

    function ingestCardMap(map) {
        if (!map) return;
        Object.keys(map).forEach(function (name) {
            var path = String(map[name] || '').trim();
            if (!path) return;
            cardByName[normName(name)] = path;
            var stem = path
                .split('/')
                .pop()
                .replace(/\.[a-z0-9]+$/i, '');
            if (stem) cardBySlug[stem.toLowerCase()] = path;
        });
    }

    function cardByLooseName(name) {
        var n = normName(name);
        if (!n) return '';
        if (cardByName[n]) return cardByName[n];
        var hit = '';
        var bestExtra = Infinity;
        var model = n.split(/\s+/).filter(Boolean);
        Object.keys(cardByName).forEach(function (key) {
            if (key === n || key.slice(-(n.length + 1)) === ' ' + n) {
                hit = cardByName[key];
                bestExtra = 0;
                return;
            }
            if (bestExtra === 0) return;
            var got = key.split(/\s+/).filter(Boolean);
            if (!tokenModelsMatch(got, model)) return;
            var extra = Math.abs(got.length - model.length);
            if (extra < bestExtra) {
                hit = cardByName[key];
                bestExtra = extra;
            }
        });
        return hit;
    }

    function shipImageNameKeys(ship) {
        var raw = String((ship && ship.name) || '').trim();
        var list = [];
        function push(part) {
            if (part && list.indexOf(part) < 0) list.push(part);
        }
        push(raw);
        push(raw.replace(/\s+PYAM Exec$/i, '').trim());
        push(raw.replace(/\s+Wikelo(?:\s+\w+)*\s+Special$/i, '').trim());
        push(raw.replace(/\s+Executive Edition$/i, '').trim());
        push(raw.replace(/\s+Star Fighter\s+/i, ' ').trim());
        push(raw.replace(/^Hornet (F7A Mk II)/i, 'F7A Hornet Mk II').trim());
        push(raw.replace(/^F7 Hornet Mk.*/i, 'F7C Hornet Mk II').trim());
        push(shipNameEn(ship));
        return list;
    }

    function shipImage(ship) {
        var wiki = String((ship && ship.image) || '').trim();
        if (wiki) return wiki;
        var slug = String((ship && ship.slug) || '').toLowerCase();
        if (slug && wikiThumbBySlug[slug]) return wikiThumbBySlug[slug];
        var slugs = [];
        function pushSlug(next) {
            next = String(next || '').toLowerCase();
            if (next && slugs.indexOf(next) < 0) slugs.push(next);
        }
        pushSlug(slug);
        pushSlug(shipListBaseSlug(slug));
        var i;
        var path;
        var cat;
        for (i = 0; i < slugs.length; i += 1) {
            path = cardBySlug[slugs[i]];
            if (path) return path;
            cat = catalogBySlug[slugs[i]];
            if (cat && cat.card) return cat.card;
        }
        cat = catalogOf(ship);
        if (cat && (cat.card || cat.image)) return cat.card || cat.image;
        var names = shipImageNameKeys(ship);
        for (i = 0; i < names.length; i += 1) {
            path = cardByLooseName(names[i]);
            if (path) return path;
        }
        return '';
    }

    function locClassToken(tok) {
        var raw = String(tok || '');
        if (/^s\d+$/i.test(raw)) return raw.toUpperCase();
        if (/^(mrck|misl|cml|jdrv|lfsp|qdrv)$/i.test(raw)) return raw.toUpperCase();
        if (/^(rsi|aegs|anvl|behr|drak|misc|orig|crus|vncl|gama|xnaa|krig|argo|jokr|grin|espr|banu)$/i.test(raw)) {
            return raw.toUpperCase();
        }
        return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    }

    function looksLikeItemId(text) {
        return /^[a-z]{2,12}(_[a-z0-9]+){2,}$/i.test(String(text || '').trim());
    }

    function prettyItemId(text) {
        var parts = String(text || '')
            .trim()
            .split(/[_\s]+/)
            .filter(Boolean);
        var out = [];
        parts.forEach(function (part) {
            if (/^(mrck|misl|cml|scitem)$/i.test(part)) return;
            if (/^s\d+$/i.test(part)) return;
            out.push(/^(l|r)$/i.test(part) ? part.toUpperCase() : locClassToken(part));
        });
        return out.join(' ').trim();
    }

    function classSideLoc(className) {
        var last = String(className || '')
            .trim()
            .split(/[_\s]+/)
            .pop();
        if (/^(l|left)$/i.test(last)) return locPlain('dfm_ui_ShieldFace_Left', 'Left');
        if (/^(r|right)$/i.test(last)) return locPlain('dfm_ui_ShieldFace_Right', 'Right');
        return '';
    }

    function itemClassCandidates(className) {
        var raw = String(className || '').trim();
        var out = [];
        var seeds = [];
        var parts;
        var titled;
        var last;
        var base;
        if (!raw) return out;
        addCand(seeds, raw);
        addCand(seeds, raw.replace(/_SCItem$/i, ''));
        addCand(seeds, raw.replace(/^LFSP_/i, 'LIFE_'));
        addCand(seeds, raw.replace(/^JDRV_/i, 'JUMP_'));
        addCand(seeds, raw.replace(/,P$/i, ''));
        parts = raw.replace(/[-\s]+/g, '_').split('_').filter(Boolean);
        if (parts.length) {
            titled = parts.map(locClassToken);
            addCand(seeds, titled.join('_'));
            last = titled[titled.length - 1];
            if (/^(L|R|Left|Right)$/i.test(last)) {
                base = titled.slice(0, -1).join('_');
                addCand(seeds, base);
                addCand(seeds, base + (/^r/i.test(last) ? '_Right' : '_Left'));
                addCand(seeds, base + '_' + last.charAt(0).toUpperCase());
            }
        }
        seeds.slice().forEach(function (seed) {
            addCand(seeds, seed.replace(/_S0+(\d)/g, '_S$1'));
            addCand(seeds, seed.replace(/_Explorer$/i, ''));
            addCand(seeds, seed.replace(/^JDRV_TARS_S0?(\d+).*/i, 'JUMP_TARS_S$1_C'));
            addCand(seeds, seed.replace(/^JUMP_TARS_S0?(\d+).*/i, 'JUMP_TARS_S$1_C'));
            addCand(seeds, seed.replace(/^LFSP_/i, 'LIFE_'));
            addCand(seeds, seed.replace(/ComfortAir(Max|Plus|Lite)$/i, 'ComfortAir_$1'));
            addCand(seeds, seed.replace(/Flair$/i, 'Flare'));
        });
        seeds.slice().forEach(function (seed) {
            var life = seed.match(/^(LFSP|LIFE)_(S0?\d+)_([A-Za-z0-9]+)_(.+)$/i);
            if (life) {
                addCand(seeds, 'LFSP_' + life[3] + '_' + life[2] + '_' + life[4]);
                addCand(seeds, 'LIFE_' + life[3] + '_' + life[2] + '_' + life[4]);
            }
        });
        seeds.forEach(function (seed) {
            addCand(out, seed);
        });
        return out;
    }

    function cmlKindOf(className, itemName) {
        var blob = String(className || '') + ' ' + String(itemName || '');
        if (/cml_?(chaff|noise)|(?:^|[^a-z])(chaff|noise)(?:[^a-z]|$)/i.test(blob)) return 'Chaff';
        if (/cml_?(flair|flare|decoy)|(?:^|[^a-z])(flair|flare|decoy)(?:[^a-z]|$)/i.test(blob)) return 'Flare';
        return '';
    }

    function stripCmlClass(className) {
        var raw = String(className || '').trim().replace(/Flair/gi, 'Flare');
        var prev = '';
        while (raw && raw !== prev) {
            prev = raw;
            raw = raw.replace(/_(Under|Top|Bottom|Upper|Lower|Front|Rear|Left|Right|Side|GS|Temp)$/i, '');
            raw = raw.replace(/_(Small|Large|Medium)$/i, '');
        }
        return raw;
    }

    function cmlNameSeeds(itemName, kind) {
        var name = String(itemName || '').trim();
        var out = [];
        var head;
        var maps;
        var i;
        if (!name || !kind) return out;
        head = name.split(/\s[-–—]\s/)[0] || name;
        head = head.replace(/\b(noise|decoy|flare|flares|chaff|launcher|ammo|box)\b/gi, ' ').replace(/\s+/g, ' ').trim();
        maps = [
            [/^aegis\s+hammerhead\b/i, 'AEGS_Hammerhead'],
            [/^aegis\s+gladius\b/i, 'AEGS_Gladius'],
            [/^aegis\s+eclipse\b/i, 'AEGS_Eclipse'],
            [/^aegis\s+avenger\b/i, 'AEGS_Avenger'],
            [/^aegis\s+sabre\b/i, 'AEGS_Sabre'],
            [/^misc\s+prospector\b/i, 'MISC_Prospector'],
            [/^joker\s*defcon\b/i, 'JOKR_Defcon'],
            [/^anvil\b/i, 'ANVL'],
            [/^drake\b/i, 'DRAK'],
            [/^rsi\b/i, 'RSI'],
            [/^origin\b/i, 'ORIG'],
        ];
        for (i = 0; i < maps.length; i += 1) {
            if (maps[i][0].test(head)) {
                addCand(out, maps[i][1] + '_CML_' + kind);
                break;
            }
        }
        return out;
    }

    function gimbalLocCandidates(className, itemName) {
        var raw = String(className || '').trim();
        var name = String(itemName || '').trim();
        var out = [];
        var size;
        var behr;
        addCand(out, raw);
        size = (name.match(/VariPuck\s+S(\d+)\s+Gimbal\s+Mount/i) || [])[1] || (raw.match(/Mount_Gimbal_S(\d+)/i) || [])[1];
        if (size) addCand(out, 'Mount_Gimbal_S' + size);
        behr = raw.match(/^Mount_Gimbal_(BEHR_.+)$/i);
        if (behr) addCand(out, 'BEHR_Mount_Gimbal_' + behr[1].replace(/^BEHR_/i, ''));
        addCand(out, raw.replace(/_S\d+$/i, ''));
        if (/SanTokYai|San'?tok/i.test(raw + ' ' + name)) addCand(out, 'XNAA_SanTokYai_Mount_Gimbal');
        return out;
    }

    function msdRackClass(itemName) {
        var m = String(itemName || '').match(/\bMSD-(\d)(\d)(\d)\b/i);
        var kind;
        if (!m) return '';
        kind = { 1: 'Single', 2: 'Dual', 4: 'Quad', 8: 'Octo' }[m[2]];
        if (!kind) return '';
        return 'MRCK_S0' + m[1] + '_BEHR_' + kind + '_S0' + m[3];
    }

    function rackLocCandidates(className, itemName) {
        var raw = String(className || '').trim();
        var out = [];
        var stripped = raw;
        var prev = '';
        var msd;
        addCand(out, raw);
        while (stripped && stripped !== prev) {
            prev = stripped;
            stripped = stripped.replace(/_(L|R|Left|Right|Lower|Upper|Top|Bottom|Front|Rear|Long|Short|GS|rt|rb|lt|lb)$/i, '');
        }
        addCand(out, stripped);
        msd = msdRackClass(itemName);
        if (msd) addCand(out, msd);
        return out;
    }

    function cmlLocCandidates(slot, item) {
        var className = String((item && itemClassOf(item)) || (slot && slot.className) || '').trim();
        var itemName = String((item && item.name_en) || (slot && slot.itemName) || '').trim();
        var out = [];
        var stripped;
        var kind;
        var aliased;
        var mfr;
        if (!className && !itemName) return out;
        stripped = stripCmlClass(className);
        addCand(out, stripped);
        kind = cmlKindOf(stripped || className, itemName);
        if (!kind) return out;
        aliased = stripped.replace(/_Decoy$/i, '_Flare').replace(/_Noise$/i, '_Chaff').replace(/_Flair$/i, '_Flare');
        addCand(out, aliased);
        if (!/_CML_/i.test(aliased)) addCand(out, aliased.replace(/_(Flare|Chaff)$/i, '_CML_$1'));
        if (/joker\s*defcon/i.test(itemName)) addCand(out, 'JOKR_Defcon_CML_' + kind);
        mfr = (stripped.match(/^([A-Za-z0-9]+)_/) || [])[1];
        if (mfr) addCand(out, mfr + '_CML_' + kind);
        cmlNameSeeds(itemName, kind).forEach(function (key) {
            addCand(out, key);
        });
        return out;
    }

    function locNameSeeds(slot, item) {
        var out = [];
        itemClassCandidates(itemClassOf(item)).forEach(function (key) {
            addCand(out, key);
        });
        itemClassCandidates(slot && slot.className).forEach(function (key) {
            addCand(out, key);
        });
        gimbalLocCandidates((item && itemClassOf(item)) || (slot && slot.className), (item && item.name_en) || (slot && slot.itemName)).forEach(function (key) {
            addCand(out, key);
        });
        rackLocCandidates((item && itemClassOf(item)) || (slot && slot.className), (item && item.name_en) || (slot && slot.itemName)).forEach(function (key) {
            addCand(out, key);
        });
        cmlLocCandidates(slot, item).forEach(function (key) {
            addCand(out, key);
        });
        flightBladeLocCandidates((item && itemClassOf(item)) || (slot && slot.className)).forEach(function (key) {
            addCand(out, key);
        });
        return out;
    }

    function flightBladeLocCandidates(className) {
        var cn = String(className || '').trim();
        var out = [];
        var rest;
        var kind = 'standard';
        var ship;
        var blade;
        var code;
        var kinds;
        if (!cn || !/^Controller_Flight_/i.test(cn)) return out;
        rest = cn.replace(/^Controller_Flight_/i, '');
        blade = rest.match(/^(.*?)(?:_Flight)?_Blade_(HND|SPD|STD)$/i);
        if (blade) {
            ship = blade[1];
            code = String(blade[2] || '').toUpperCase();
            kind = code === 'HND' ? 'Handling' : code === 'SPD' ? 'Speed' : 'standard';
        } else if (/_GS$/i.test(rest)) {
            ship = rest.replace(/_GS$/i, '');
        } else {
            ship = rest.replace(/_Flight$/i, '');
        }
        if (!ship) return out;
        kinds = kind === 'standard' ? ['standard', 'Standard'] : [kind];
        kinds.forEach(function (k) {
            addCand(out, 'FLBL_' + ship + '_' + k);
        });
        addCand(out, 'FLBL_generic_' + kind);
        addCand(out, 'FLBL_generic_standard');
        return out;
    }

    function slotEquipId(slot) {
        if (!slot) return '';
        if (Object.prototype.hasOwnProperty.call(state.equipped, slot.id)) return state.equipped[slot.id] || '';
        return slot.itemId || '';
    }

    function slotUsesStockItem(slot) {
        if (!slot) return false;
        var equippedId = String(slotEquipId(slot) || '');
        if (!equippedId) return false;
        var stockId = String(slot.itemId || '');
        return !stockId || equippedId === stockId;
    }

    function locItemName(slot, item) {
        if (!item && !slotEquipId(slot)) return '';
        var names = locNameSeeds(slot, item);
        if (slot && slot.grade) {
            names.slice().forEach(function (key) {
                if (!/_[A-D]$/i.test(key)) addCand(names, key + '_' + slot.grade);
            });
        }
        var i;
        var hit;
        for (i = 0; i < names.length; i += 1) {
            hit = loc['item_Name' + names[i]] || loc['item_name_' + names[i]];
            if (hit) return hit;
        }
        return '';
    }

    function rawItemName(item, slot) {
        return String(
            (item && item.name_en) ||
                (slot && slot.itemName) ||
                itemClassOf(item) ||
                (slot && slot.className) ||
                ''
        ).trim();
    }

    function readableItemName(item, slot) {
        var raw = rawItemName(item, slot);
        if (looksLikeItemId(raw)) return prettyItemId(raw) || raw;
        return raw;
    }

    function composedRackTitle(slot, item) {
        var raw = rawItemName(item, slot) || (slot && slot.className) || '';
        var type = '';
        var ship = '';
        var side = '';
        if (!looksLikeItemId(raw) && !/mrck/i.test(raw)) return '';
        type = locOr('item_SubTypeMissileRack', '');
        if (!hasCjk(type)) return '';
        ship = current ? shipListTitle(current) : '';
        side = classSideLoc((item && itemClassOf(item)) || (slot && slot.className) || raw);
        if (hasCjk(ship)) return ship + ' ' + type + (side ? ' · ' + side : '');
        return type + (side ? ' · ' + side : '');
    }

    function itemTitle(item, fallback, slot) {
        var zh;
        var readable;
        if (lang === 'cn') {
            zh = locItemName(slot, item) || (item && hasCjk(item.name_zh) && item.name_zh);
            if (zh) return zh;
            zh = composedRackTitle(slot, item);
            if (zh) return zh;
        }
        readable = readableItemName(item, slot);
        if (readable) return readable;
        if (!item) return fallback || '';
        return item.name_en || fallback || '';
    }

    function slotTitle(slot) {
        if (!slotEquipId(slot)) return t('空挂点', 'Empty');
        var item = slotItem(slot);
        var zh;
        var readable;
        if (lang === 'cn') {
            zh = locItemName(slot, item) || (item && hasCjk(item.name_zh) && item.name_zh);
            if (zh) return zh;
            zh = composedRackTitle(slot, item);
            if (zh) return zh;
        }
        readable = readableItemName(item, slot);
        if (readable) return readable;
        if (slotUsesStockItem(slot) && slot.itemName && !looksLikeItemId(slot.itemName)) return slot.itemName;
        return t('空挂点', 'Empty');
    }

    function slotEnglishName(slot, item) {
        if (!slotEquipId(slot)) return '';
        item = item || slotItem(slot);
        return readableItemName(item, slot);
    }

    function slotNameSub(slot, item, title) {
        if (lang !== 'cn') return '';
        var en = slotEnglishName(slot, item);
        if (!en || en === title) return '';
        return en;
    }

    function groupTitle(typeKey, fallback) {
        var row = types[typeKey];
        if (lang === 'cn' && row && row.label_zh) return row.label_zh;
        if (row && row.label_en) return row.label_en;
        return fallback || typeKey;
    }

    function num(value) {
        var n = Number(value);
        return isFinite(n) ? n : 0;
    }

    function fmt(value, digits) {
        if (value == null || value === '') return '—';
        var n = Number(value);
        if (!isFinite(n)) return String(value);
        if (digits != null) return n.toFixed(digits);
        var abs = Math.abs(n);
        var hasFrac = Math.abs(n - Math.round(n)) >= 0.05;
        if (abs >= 1000) {
            return n.toLocaleString('en-US', {
                maximumFractionDigits: hasFrac ? 1 : 0,
                minimumFractionDigits: 0,
            });
        }
        return String(Math.round(n * 10) / 10);
    }

    function fmtCoolPct(value) {
        var n = Number(value);
        if (!isFinite(n)) return '—';
        return Math.round(n) + '%';
    }

    function slotsOf() {
        return (current && current.slots) || [];
    }

    function isFlightSlot(slot) {
        if (!slot) return false;
        if (slot.typeKey === 'flight' || slot.role === 'flight' || slot.group === 'flight') return true;
        if (slot.portType === 'FlightController') return true;
        var hay = String(slot.className || '') + ' ' + String(slot.itemName || '');
        return /Controller_Flight_|Flight Blade|FlightController/i.test(hay);
    }

    function hydrateFlightSlots(ship) {
        if (!ship || !Array.isArray(ship.slots)) return ship;
        ship.slots.forEach(function (slot) {
            if (!isFlightSlot(slot)) return;
            slot.typeKey = 'flight';
            slot.group = slot.group || 'flight';
            slot.role = slot.role || 'flight';
            if (slot.editable === false) slot.editable = true;
            if (!slot.groupLabel) slot.groupLabel = locOr('item_SubTypeFlightBlade', t('飞行刀片', 'Flight blade'));
            if (slot.fitMin == null && slot.fitMax == null && slot.size != null && slot.size !== '') {
                slot.fitMin = slot.size;
                slot.fitMax = slot.size;
            }
            if (!Array.isArray(slot.fitTypes) || !slot.fitTypes.length) {
                slot.fitTypes = [{ type: 'FlightController' }];
            }
        });
        return ship;
    }

    function slotById(id) {
        return slotsOf().find(function (slot) {
            return slot.id === id;
        });
    }

    function childrenOf(id) {
        return slotsOf().filter(function (slot) {
            return slot.parentId === id;
        });
    }

    function slotItem(slot) {
        if (!slot) return null;
        var id = slotEquipId(slot);
        return id ? itemCache[id] || null : null;
    }

    function rememberItem(id, item) {
        if (!item) return null;
        if (id) itemCache[id] = item;
        if (item.uuid) itemCache[item.uuid] = item;
        if (item.id_item) itemCache[item.id_item] = item;
        return item;
    }

    function wiki(item) {
        return (item && item.wiki_fields) || {};
    }

    function itemSizeNum(item) {
        if (!item) return 0;
        return num(item.size_num != null ? item.size_num : item.size) || 0;
    }

    function itemWikiSubType(item) {
        var w = wiki(item);
        var sub = String(w.sub_type || item.sub_type || '').trim();
        if (!sub || /^undefined$/i.test(sub)) return '';
        return sub;
    }

    function itemWikiClassName(item) {
        var w = wiki(item);
        return String(w.class_name || item.class_name || '').trim();
    }

    function itemWikiClassification(item) {
        return String(wiki(item).classification || '').trim();
    }

    function itemTagHaystack(item) {
        return [itemWikiClassName(item), item.class_en, item.name_en, item.slug, itemWikiClassification(item)]
            .join(' ')
            .toUpperCase();
    }

    function subtypeMatches(subTypes, sub) {
        if (!subTypes || !subTypes.length) return true;
        if (!sub) return false;
        return subTypes.indexOf(sub) !== -1;
    }

    function wikiTypeEntriesMatch(fit, entry) {
        var fitType = String((fit && fit.type) || '');
        var entryType = String((entry && entry.type) || '');
        var fitSubs = fit && fit.subTypes;
        var entrySub = String((entry && entry.sub) || '');
        if (!fitType || !entryType) return false;
        if (fitType === entryType) {
            if (!entrySub) return true;
            if (fitType === 'QuantumDrive') {
                return subtypeMatches(fitSubs, entrySub) || subtypeMatches(fitSubs, 'QDrive');
            }
            if (
                fitType === 'PowerPlant' ||
                fitType === 'Cooler' ||
                fitType === 'Shield' ||
                fitType === 'FlightController' ||
                fitType === 'Radar'
            ) {
                return true;
            }
            return subtypeMatches(fitSubs, entrySub);
        }
        if ((fitType === 'Turret' || fitType === 'TurretBase') && entryType === 'WeaponMount') {
            return (
                subtypeMatches(fitSubs, 'GunTurret') ||
                subtypeMatches(fitSubs, 'Gun') ||
                subtypeMatches(fitSubs, 'Gimbal')
            );
        }
        if (fitType === 'WeaponGun' && entryType === 'WeaponGun') return subtypeMatches(fitSubs, entrySub);
        if (fitType === 'Radar' && entryType === 'Radar') return subtypeMatches(fitSubs, entrySub);
        if (fitType === 'QuantumDrive' && entryType === 'QuantumDrive') {
            return subtypeMatches(fitSubs, entrySub) || subtypeMatches(fitSubs, 'QDrive');
        }
        if (fitType === 'MissileLauncher' && entryType === 'MissileLauncher') return subtypeMatches(fitSubs, entrySub);
        if (fitType === 'BombLauncher' && entryType === 'BombLauncher') return subtypeMatches(fitSubs, entrySub);
        if (fitType === 'Missile' && entryType === 'Missile') return subtypeMatches(fitSubs, entrySub);
        return false;
    }

    function itemWikiTypeEntries(item) {
        var tk = item && item.type;
        var sub = itemWikiSubType(item);
        var cls = itemWikiClassName(item);
        var name = String((item && item.name_en) || '');
        var hay = (name + ' ' + cls).toLowerCase();
        var entries = [];
        function add(type, subType) {
            entries.push({ type: type, sub: subType || '' });
        }
        if (tk === 'ship_weapon') add('WeaponGun', sub || 'Gun');
        else if (tk === 'mining_laser') add('WeaponMining', sub);
        else if (tk === 'ship_turret') {
            if (/gimbal|vari ?puck|fixed mount|tmsb|pc2|mount_|spinal mount/i.test(hay)) {
                add('WeaponMount', 'Gimbal');
                add('Turret', 'GunTurret');
            } else if (/manned/i.test((sub + ' ' + hay))) {
                add('TurretBase', 'MannedTurret');
            } else {
                add('Turret', sub || 'GunTurret');
            }
        } else if (tk === 'missile_rack') {
            if (/bomb|bmbrck/i.test(sub + ' ' + hay)) add('BombLauncher', 'BombRack');
            else add('MissileLauncher', sub || 'MissileRack');
        }
        else if (tk === 'ship_missile') add('Missile', sub || 'Missile');
        else if (tk === 'shield') add('Shield', sub);
        else if (tk === 'power') add('PowerPlant', sub);
        else if (tk === 'flight') add('FlightController', sub);
        else if (tk === 'cooling') add('Cooler', sub);
        else if (tk === 'quantum') add('QuantumDrive', sub || 'QDrive');
        else if (tk === 'jump') add('JumpDrive', sub);
        else if (tk === 'radar') add('Radar', sub);
        else if (tk === 'ship_emp') add('EMP', sub);
        return entries;
    }

    function slotFitRange(slot) {
        var min = num(slot && slot.fitMin);
        var max = num(slot && slot.fitMax);
        if (min == null && max == null) {
            var sz = num(slot && slot.size);
            if (sz) return { min: sz, max: sz };
            return { min: 0, max: 99 };
        }
        if (min == null) min = max;
        if (max == null) max = min;
        return { min: min, max: max };
    }

    function itemMatchesRequiredTags(slot, item) {
        var tags = slot && slot.requiredTags;
        if (!tags || !tags.length) return true;
        var hay = itemTagHaystack(item);
        return tags.every(function (tag) {
            var want = String(tag || '')
                .replace(/^\$/, '')
                .toUpperCase();
            if (!want) return false;
            if (hay.indexOf(want) !== -1) return true;
            if (isFlightSlot(slot)) {
                var hull = want.replace(/_BLADE$/, '').replace(/_FLIGHT$/, '');
                return !!(hull && hay.indexOf(hull) !== -1);
            }
            return false;
        });
    }

    function itemIsGenericWeaponMount(item) {
        var cls = itemWikiClassName(item);
        return /^(Mount_Gimbal_S\d+|Default_Fixed_Mount_S\d+|Mount_Gimbal_Salvage)$/i.test(cls);
    }

    function itemIsGenericMissileRack(item) {
        var cls = itemWikiClassName(item);
        if (/TEMP_BOMB|_Cyclone_|_Meteor|_Left|_Right|Spirit_A1/i.test(cls)) return false;
        if (/^(G)?MRCK_S\d+_BEHR_(Single|Dual|Triple|Quad|Octo|Beehive|Non)_S\d+[a-z]?$/i.test(cls)) return true;
        if (/^BMBRCK_S\d+_BEHR_(Single|Dual|Triple|Quad)_S\d+[a-z]?$/i.test(cls)) return true;
        return false;
    }

    function itemIsPlaceholderRack(item) {
        return /TEMP_BOMB/i.test(itemWikiClassName(item));
    }

    function itemIsBombRack(item) {
        var hay =
            itemWikiClassName(item) +
            ' ' +
            itemWikiSubType(item) +
            ' ' +
            itemWikiClassification(item);
        return /BMBRCK|TEMP_BOMB|BombLauncher|BombRack/i.test(hay);
    }

    function slotRackOrdnanceKind(slot) {
        var fits = (slot && slot.fitTypes) || [];
        var hasBomb = fits.some(function (fit) {
            return String((fit && fit.type) || '') === 'BombLauncher';
        });
        var hasMissile = fits.some(function (fit) {
            return String((fit && fit.type) || '') === 'MissileLauncher';
        });
        if (hasBomb && hasMissile) return 'either';
        if (hasBomb) return 'bomb';
        if (hasMissile) return 'missile';
        return /bomb/i.test(String((slot && slot.portType) || '')) ? 'bomb' : 'missile';
    }

    function rackChildSpec(item) {
        if (!item) return { count: 0, size: 0, bomb: false };
        var w = wiki(item);
        var rack = w.missile_rack || {};
        var count = num(
            rack.missile_count != null ? rack.missile_count : w.max_missiles != null ? w.max_missiles : w.max_bombs
        );
        var size = num(rack.missile_size != null ? rack.missile_size : w.max_size);
        var hay = itemWikiSubType(item) + ' ' + itemWikiClassName(item) + ' ' + String(item.name_en || '');
        return { count: count || 0, size: size || 0, bomb: /bomb/i.test(hay) };
    }

    function cloneSlots(slots) {
        return (slots || []).map(function (slot) {
            return Object.assign({}, slot);
        });
    }

    function snapshotStockSlots() {
        stockSlotSnapshot = cloneSlots(slotsOf());
    }

    function restoreStockSlots() {
        if (!current || !stockSlotSnapshot) return;
        current.slots = cloneSlots(stockSlotSnapshot);
    }

    function spliceRackKids(rackSlot, kids) {
        if (!current || !rackSlot) return;
        var without = slotsOf().filter(function (slot) {
            return slot.parentId !== rackSlot.id;
        });
        var at = without.findIndex(function (slot) {
            return slot.id === rackSlot.id;
        });
        if (at < 0) current.slots = without.concat(kids);
        else current.slots = without.slice(0, at + 1).concat(kids, without.slice(at + 1));
    }

    function clearSlotRuntime(slot) {
        if (!slot || !slot.id) return;
        delete state.equipped[slot.id];
        delete state.powered[slot.id];
        delete state.pips[slot.id];
    }

    function syncMissileChildren(rackSlot, rackItem) {
        if (!rackSlot || rackSlot.typeKey !== 'missile_rack') return;
        childrenOf(rackSlot.id).forEach(clearSlotRuntime);
        if (!rackItem) {
            spliceRackKids(rackSlot, []);
            return;
        }
        var spec = rackChildSpec(rackItem);
        var size = spec.size || num(rackSlot.size) || 0;
        var kids = [];
        var i;
        for (i = 0; i < spec.count; i += 1) {
            kids.push({
                id: String(rackSlot.id) + '.ordnance:' + i,
                parentId: rackSlot.id,
                group: 'missile',
                typeKey: 'ship_missile',
                groupLabel: spec.bomb ? t('炸弹', 'Bomb') : t('导弹', 'Missile'),
                label: (rackSlot.label || rackSlot.groupLabel || '') + ' · ' + (i + 1),
                role: 'missile',
                size: size,
                fitMin: size,
                fitMax: size,
                editable: true,
                itemId: '',
                itemName: '',
                className: '',
                portType: spec.bomb ? 'Bomb' : 'Missile',
            });
        }
        spliceRackKids(rackSlot, kids);
        kids.forEach(function (kid) {
            state.equipped[kid.id] = '';
            state.powered[kid.id] = true;
        });
    }

    function itemFitsShipHull(slot, item) {
        if (!current || !item || !slot) return true;
        if (slot.typeKey !== 'ship_turret' && slot.typeKey !== 'missile_rack') return true;
        if (slot.typeKey === 'ship_turret' && itemIsGenericWeaponMount(item)) return true;
        if (slot.typeKey === 'missile_rack' && itemIsGenericMissileRack(item)) return true;
        var shipClass = String(current.className || '');
        var itemClass = itemWikiClassName(item);
        if (!shipClass || !itemClass) return true;
        var shipParts = shipClass.split('_').filter(Boolean);
        var hay = (itemClass + ' ' + String((item && item.name_en) || '')).toUpperCase();
        if (shipParts.length >= 2) {
            var series = (shipParts[0] + '_' + shipParts[1]).toUpperCase();
            if (hay.indexOf(series) !== -1) return true;
            var hull = shipParts[1].toUpperCase();
            if (hull.length >= 4 && hay.indexOf(hull) !== -1) return true;
        }
        return false;
    }

    function itemMatchesFitTypes(slot, item) {
        var fitTypes = slot && slot.fitTypes;
        if (!fitTypes || !fitTypes.length) return true;
        var entries = itemWikiTypeEntries(item);
        if (!entries.length) return false;
        return fitTypes.some(function (fit) {
            return entries.some(function (entry) {
                return wikiTypeEntriesMatch(fit, entry);
            });
        });
    }

    function itemFitsHardpointSize(slot, item) {
        var range = slotFitRange(slot);
        var sz = itemSizeNum(item);
        if (!sz) return true;
        return sz >= range.min && sz <= range.max;
    }

    function itemFitsParentMount(slot, item, parentSlot, parentItem) {
        if (!slot || !parentSlot) return true;
        parentItem = parentItem || slotItem(parentSlot);
        if (slot.role === 'missile') {
            if (!parentItem) return true;
            var spec = rackChildSpec(parentItem);
            var missileSize = itemSizeNum(item);
            if (spec.size && missileSize && missileSize !== spec.size) return false;
            return true;
        }
        if (slot.role !== 'gun') return true;
        var portMin = num(slot.fitMin);
        var portMax = num(slot.fitMax);
        if (portMin == null) portMin = num(slot.size);
        if (portMax == null) portMax = num(slot.size);
        if (portMin != null && portMax != null) return true;
        var turret = wiki(parentItem).turret || {};
        var gunMin = num(turret.min_size);
        var gunMax = num(turret.max_size);
        if (gunMax == null) gunMax = itemSizeNum(parentItem) || num(parentSlot.size);
        if (gunMin == null) gunMin = 1;
        var sz = itemSizeNum(item);
        if (!sz) return false;
        return sz >= gunMin && sz <= gunMax;
    }

    function itemFitsSlot(slot, item) {
        if (!slot || !item) return false;
        if (itemIsPlaceholderRack(item)) return false;
        if (slot.typeKey && item.type !== slot.typeKey) return false;
        if (slot.typeKey === 'missile_rack') {
            var rackKind = slotRackOrdnanceKind(slot);
            var itemBomb = itemIsBombRack(item);
            if (rackKind === 'bomb' && !itemBomb) return false;
            if (rackKind === 'missile' && itemBomb) return false;
        }
        if (!itemMatchesRequiredTags(slot, item)) return false;
        if (!itemMatchesFitTypes(slot, item)) return false;
        if (!itemFitsHardpointSize(slot, item)) return false;
        if (!itemFitsShipHull(slot, item)) return false;
        var parent = slot.parentId ? slotById(slot.parentId) : null;
        if (!itemFitsParentMount(slot, item, parent, parent ? slotItem(parent) : null)) return false;
        return true;
    }

    function pickerFetchSize(slot) {
        if (!slot) return '';
        if ((slot.requiredTags && slot.requiredTags.length) || (slot.portTags && slot.portTags.length)) return '';
        var min = num(slot.fitMin);
        var max = num(slot.fitMax);
        if (min == null && max == null) return slot.size != null ? String(slot.size) : '';
        if (min != null && max != null && min === max) return String(min);
        return '';
    }

    function slotFitTitle(slot) {
        if (!slot) return '';
        var range = slotFitRange(slot);
        if (range.min && range.max && range.min !== range.max) return 'S' + range.min + '–S' + range.max;
        return 'S' + (range.max || range.min || slot.size || '');
    }

    function onlineState(item) {
        var rn = wiki(item).resource_network;
        var states = rn && rn.states;
        if (!Array.isArray(states) || !states.length) return null;
        var online = null;
        states.forEach(function (s) {
            if (String((s && s.name) || '').toLowerCase() === 'online') online = s;
        });
        return online || states[0];
    }

    function sigNumber(value) {
        if (value && typeof value === 'object') return num(value.nominal);
        return num(value);
    }

    function itemSignature(item, slot) {
        var hit = onlineState(item);
        var sig = (hit && hit.signature) || (slot && slot.signature) || null;
        if (!sig) return null;
        return { em: sigNumber(sig.em), ir: sigNumber(sig.ir) };
    }

    function itemPowerRanges(item, slot) {
        var hit = onlineState(item);
        var ranges = (hit && (hit.power_ranges || hit.powerRanges)) || (slot && slot.powerRanges) || [];
        return Array.isArray(ranges) ? ranges : [];
    }

    function rangeModifier(ranges, pips) {
        if (!ranges || !ranges.length) return 1;
        var n = num(pips);
        for (var i = 0; i < ranges.length; i += 1) {
            var start = num(ranges[i] && ranges[i].start);
            var next = i < ranges.length - 1 ? num(ranges[i + 1] && ranges[i + 1].start) : Infinity;
            if (n >= start && n < next) {
                var mod = ranges[i] && ranges[i].modifier;
                return mod != null && isFinite(Number(mod)) ? Number(mod) : 1;
            }
        }
        return 1;
    }

    function slotPowerPips(slot, pips) {
        pips = pips || state.pips;
        if (!slot) return 0;
        if (slot.typeKey === 'ship_weapon') return num(pips.weapons);
        if (slot.role === 'flight' || slot.group === 'flight') return num(pips.engine);
        if (slot.typeKey === 'shield') return shieldAssignedPips(slot, pips);
        return num(pips[slot.id]);
    }

    function coolerEffective(slot, item, filled) {
        var spec = itemPowerSpec(slot, item);
        if (!(filled >= (spec.floor || 1) && spec.units)) return 0;
        return coolerRated(slot) * (filled / spec.units) * rangeModifier(itemPowerRanges(item, slot), filled);
    }

    function armorSignalMul(axis) {
        var sig = current && current.armor && current.armor.signal;
        if (!sig) return 1;
        return 1 + num(sig[axis]) / 100;
    }

    function radarImpact() {
        var best = null;
        slotsOf().forEach(function (slot) {
            if (slot.typeKey !== 'radar') return;
            var item = slotItem(slot);
            var r = wiki(item).radar;
            if (!r) return;
            var frac = slotFraction(slot);
            if (!best || frac > best.frac) best = { radar: r, frac: frac, slot: slot };
        });
        if (!best) {
            return { aim: 0, aimPct: 0, live: false };
        }
        var aim = best.radar.aim_assist || {};
        var max = num(aim.distance_max_assignment);
        var min = num(aim.distance_min_assignment);
        var spec = itemPowerSpec(best.slot, slotItem(best.slot));
        var units = spec.units || 1;
        var pips = num(state.pips[best.slot.id]);
        var ratio = units ? Math.max(0, Math.min(1, pips / units)) : 0;
        var band = pips > 0 ? rangeModifier(itemPowerRanges(slotItem(best.slot), best.slot), pips) : 1;
        var distance = min + Math.max(0, max - min) * ratio * band;
        return {
            aim: distance,
            aimPct: max > 0 ? Math.round((distance / max) * 100) : 0,
            live: pips > 0 && distance > 0,
        };
    }

    function fmtAimAssist(n, live) {
        if (!live || !num(n)) return '—';
        return fmt(n) + ' m';
    }

    function weaponMode(item) {
        var weapon = wiki(item).vehicle_weapon;
        if (!weapon) return null;
        var mode = (weapon.modes && weapon.modes[0]) || weapon;
        var ammo = weapon.ammunition || wiki(item).ammunition || {};
        var dmg = weapon.damage || {};
        var pellets = num(mode.pellets_per_shot || weapon.pellets_per_shot) || 1;
        var impact = 0;
        var map = ammo.impact_damage_map || {};
        Object.keys(map).forEach(function (key) {
            impact += num(map[key]);
        });
        if (!impact && Array.isArray(ammo.impact_damage)) {
            ammo.impact_damage.forEach(function (row) {
                impact += num(row && row.damage);
            });
        }
        return {
            dps: num(dmg.burst || mode.damage_per_second || weapon.damage_per_second),
            alpha: num(dmg.alpha_total || mode.damage_per_shot || weapon.damage_per_shot) || impact * pellets,
            sustained: num(dmg.sustained_60s),
            rpm: num(mode.rpm || mode.rounds_per_minute || weapon.rpm),
            range: num(weapon.range || ammo.range),
            speed: num(ammo.speed),
            type: String(weapon.type || ''),
            pellets: pellets,
            ammoPerShot: num(mode.ammo_per_shot || weapon.ammo_per_shot) || 1,
        };
    }

    function usageOf(slot, item) {
        var rn = wiki(item).resource_network || {};
        var power = (rn.usage && rn.usage.power) || {};
        var max = power.max != null ? power.max : power.maximum;
        var min = power.min != null ? power.min : power.minimum;
        return {
            min: num(min != null ? min : slot && slot.powerMin),
            max: num(max != null ? max : slot && slot.powerMax),
            coolantMax: num(
                ((rn.usage && rn.usage.coolant) || {}).max != null
                    ? rn.usage.coolant.max
                    : slot && slot.coolantMax
            ),
        };
    }

    function itemPowerSpec(slot, item) {
        var use = usageOf(slot, item);
        var units = num(use.max != null && use.max > 0 ? use.max : slot && slot.powerMax);
        var minRaw = num(use.min != null ? use.min : slot && slot.powerMin);
        if (units <= 0) units = 1;
        var maxPips = Math.max(1, Math.round(units) || Math.ceil(units));
        var floor = minRaw >= 1 ? Math.round(minRaw) : 1;
        return { units: maxPips, floor: Math.min(Math.max(1, floor), maxPips) };
    }

    function shieldSlots() {
        return slotsOf().filter(function (slot) {
            return slot.typeKey === 'shield' && (slotItem(slot) || slot.itemId);
        });
    }

    function activeShieldSlots() {
        return shieldSlots().filter(function (slot) {
            return state.powered[slot.id] !== false;
        });
    }

    function shieldConcurrentLimit() {
        var n = num(current && current.power && current.power.pools && current.power.pools.shields);
        if (n > 0) return n;
        var slots = activeShieldSlots();
        var used = num(current && current.power && current.power.used && current.power.used.Shield);
        if (!(used > 0) || !slots.length) return 1e9;
        var count = 0;
        var acc = 0;
        for (var i = 0; i < slots.length; i += 1) {
            var units = itemPowerSpec(slots[i], slotItem(slots[i])).units;
            if (!units) continue;
            if (count && acc + units - used > 0.05) break;
            acc += units;
            count += 1;
            if (acc + 0.05 >= used) break;
        }
        return count || 1e9;
    }

    function shieldPowerSlots() {
        var slots = activeShieldSlots();
        var limit = shieldConcurrentLimit();
        return slots.length > limit ? slots.slice(0, limit) : slots;
    }

    function isActiveShield(slot) {
        if (!slot || slot.typeKey !== 'shield') return false;
        return shieldPowerSlots().some(function (row) {
            return row.id === slot.id;
        });
    }

    function shieldAssignedMap(pips) {
        pips = pips || state.pips;
        var map = {};
        var left = num(pips.shields);
        var slots = shieldPowerSlots();
        slots.forEach(function (slot) {
            map[slot.id] = 0;
        });
        slots.forEach(function (slot) {
            var spec = itemPowerSpec(slot, slotItem(slot));
            var floor = spec.floor || 1;
            if (left >= floor) {
                map[slot.id] = floor;
                left -= floor;
            }
        });
        slots.forEach(function (slot) {
            if (!map[slot.id]) return;
            var spec = itemPowerSpec(slot, slotItem(slot));
            var add = Math.max(0, Math.min(spec.units - num(map[slot.id]), left));
            map[slot.id] = num(map[slot.id]) + add;
            left -= add;
        });
        return map;
    }

    function shieldAssignedPips(slot, pips) {
        if (!slot || !isActiveShield(slot)) return 0;
        return num(shieldAssignedMap(pips)[slot.id]);
    }

    function shieldLiveRegen(slot, item, pips) {
        if (!slot || !item || !wiki(item).shield) return 0;
        var spec = itemPowerSpec(slot, item);
        var filled = shieldAssignedPips(slot, pips);
        if (!(filled > 0 && spec.units)) return 0;
        return num(wiki(item).shield.regen_rate) * (filled / spec.units) * rangeModifier(itemPowerRanges(item, slot), filled);
    }

    function plantPips() {
        var plants = [];
        slotsOf().forEach(function (slot) {
            if (slot.typeKey !== 'power') return;
            if (state.powered[slot.id] === false) return;
            var item = slotItem(slot);
            var gen = wiki(item).power_plant && wiki(item).power_plant.power_segment_generation;
            var units = num(gen != null ? gen : slot.powerGen);
            if (!units) return;
            plants.push({
                units: units,
                size: num(item && item.size) || num(slot.size) || 0,
            });
        });
        var n = plants.length;
        if (!n) {
            var hasPlant = slotsOf().some(function (slot) {
                return slot.typeKey === 'power' && (slotItem(slot) || slot.itemId);
            });
            return hasPlant ? 0 : num(current && current.power && current.power.segments);
        }
        var share = 0;
        var sizes = 0;
        plants.forEach(function (plant) {
            share += Math.round(plant.units / n);
            sizes += plant.size;
        });
        if (n > 1 && !sizes && current && current.power && current.power.segments) {
            return num(current.power.segments);
        }
        return share + (n - 1) * sizes;
    }

    function weaponPoolStats() {
        var pools = (current && current.power && current.power.pools) || {};
        var poolSize = num(pools.weapons);
        var raw = 0;
        var guns = [];
        slotsOf().forEach(function (slot) {
            if (slot.typeKey !== 'ship_weapon') return;
            if (state.powered[slot.id] === false) return;
            var item = slotItem(slot);
            if (!item && !slot.itemId) return;
            guns.push(slot);
            raw += num(usageOf(slot, item).max || slot.powerMax);
        });
        if (!poolSize && guns.length) poolSize = Math.max(4, Math.ceil(raw) || guns.length);
        var points;
        if (current && /tiburon/i.test(String(current.slug || current.className || ''))) {
            var rounded = Math.round(raw * 1000) / 1000;
            points = Number.isInteger(rounded) ? rounded + 1 : Math.ceil(rounded);
        } else {
            points = Math.ceil(raw);
        }
        return {
            poolSize: poolSize,
            consumption: points,
            consumptionRaw: raw,
            usable: Math.min(poolSize, points),
        };
    }

    function powerColumns() {
        var cols = [];
        var scm = masterMode !== 'nav';
        var guns = slotsOf().filter(function (slot) {
            return slot.typeKey === 'ship_weapon';
        });
        if (guns.length) {
            var pool = weaponPoolStats();
            cols.push({
                id: 'weapons',
                family: 'weapons',
                kind: 'weapons',
                label: groupTitle('ship_weapon', t('武器', 'Weapons')),
                max: pool.poolSize || pool.usable || 1,
                usable: pool.usable,
                min: 0,
                locked: false,
            });
        }
        var flight = slotsOf().find(function (slot) {
            return slot.role === 'flight' || slot.group === 'flight';
        });
        var engineSpec = itemPowerSpec(flight, slotItem(flight));
        cols.push({
            id: 'engine',
            family: 'engine',
            kind: 'engine',
            label: t('推进', 'Engines'),
            max: engineSpec.units || 4,
            min: engineSpec.floor,
            locked: false,
        });
        var shields = shieldPowerSlots();
        if (shields.length) {
            var shieldMax = 0;
            var shieldBoot = 0;
            shields.forEach(function (slot) {
                var spec = itemPowerSpec(slot, slotItem(slot));
                shieldMax += spec.units;
                if (!shieldBoot || spec.floor < shieldBoot) shieldBoot = spec.floor;
            });
            cols.push({
                id: 'shields',
                family: 'shields',
                kind: 'shields',
                label: groupTitle('shield', t('护盾', 'Shields')),
                max: shieldMax || shields.length,
                min: shieldBoot || 1,
                locked: !scm,
            });
        }
        function pushSlotCols(match, family, kind, label, lockWhen) {
            slotsOf().forEach(function (slot) {
                if (!match(slot)) return;
                var spec = itemPowerSpec(slot, slotItem(slot));
                cols.push({
                    id: slot.id,
                    family: family,
                    kind: kind,
                    slotId: slot.id,
                    label: label(slot),
                    max: spec.units,
                    min: spec.floor,
                    locked: !!lockWhen,
                });
            });
        }
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'quantum';
            },
            'quantum',
            'quantum',
            function () {
                return groupTitle('quantum', 'Quantum');
            },
            scm
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'radar';
            },
            'radar',
            'radar',
            function () {
                return groupTitle('radar', 'Radar');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.group === 'life';
            },
            'life',
            'life',
            function () {
                return locOr('item_TypeLifeSupportGenerator', 'Life support');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'cooling';
            },
            'cooling',
            'cooling',
            function () {
                return groupTitle('cooling', 'Cooler');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'mining_laser';
            },
            'mining',
            'weapons',
            function () {
                return groupTitle('mining_laser', locOr('item_TypeWeaponMining', 'Mining laser'));
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'salvage';
            },
            'salvage',
            'salvage',
            function () {
                return locOr('item_TypeSalvageHead', 'Salvage');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'tractor';
            },
            'tractor',
            'tractor',
            function () {
                return locOr('item_TypeTractorBeam', 'Tractor beam');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'towing';
            },
            'towing',
            'towing',
            function () {
                return locOr('item_TypeTowingBeam', 'Towing beam');
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'qed';
            },
            'qed',
            'qed',
            function () {
                return 'QED';
            },
            false
        );
        pushSlotCols(
            function (slot) {
                return slot.typeKey === 'ship_emp' || slot.role === 'emp';
            },
            'emp',
            'emp',
            function () {
                return locOr('hud_Label_EMP', locOr('item_TypeEMP', 'EMP'));
            },
            !scm
        );
        return cols;
    }

    function slotSwitchedOn(slot) {
        return !!(slot && state.powered[slot.id] !== false);
    }

    function colHardwareOn(col) {
        if (!col) return false;
        if (col.slotId) return slotSwitchedOn(slotById(col.slotId));
        if (col.id === 'weapons') {
            return slotsOf().some(function (slot) {
                return slot.typeKey === 'ship_weapon' && slotSwitchedOn(slot) && (slotItem(slot) || slot.itemId);
            });
        }
        if (col.id === 'shields') return activeShieldSlots().length > 0;
        return true;
    }

    function colUsable(col) {
        if (!col) return 0;
        if (col.locked) return 0;
        if (!colHardwareOn(col)) return 0;
        if (col.usable != null) return Math.min(col.max, col.usable);
        return col.max;
    }

    function colUsesPlant(col) {
        return !!col;
    }

    function startPips(col) {
        if (!col) return 1;
        var floor = num(col.min);
        if (floor >= 1) return Math.max(1, Math.round(floor));
        return 1;
    }

    function colAssignedPips(col, pips) {
        if (!col || state.groupOn[col.id] === false || !colHardwareOn(col)) return 0;
        var filled = num((pips || state.pips)[col.id]);
        var need = startPips(col);
        if (need > 0 && filled < need) return 0;
        return filled;
    }

    function usedPips() {
        var cols = powerColumns();
        var sum = 0;
        cols.forEach(function (col) {
            if (!colUsesPlant(col)) return;
            sum += colAssignedPips(col);
        });
        return sum;
    }

    function pipRatio(col, mode) {
        if (!col || state.groupOn[col.id] === false || !colHardwareOn(col)) return 0;
        var units = colUsable(col) || col.max;
        var floor = startPips(col);
        var pips = colAssignedPips(col);
        if (!units || pips <= 0) return 0;
        if (mode === 'span') {
            var span = units - floor;
            if (span <= 0) return pips >= units ? 1 : 0;
            if (pips < floor) return 0;
            return Math.max(0, Math.min(1, (pips - floor) / span));
        }
        return Math.max(0, Math.min(1, pips / units));
    }

    function liveTurn(base, boost) {
        var start = num(base);
        var top = boost == null ? start : num(boost);
        var col = powerColumns().find(function (row) {
            return row.id === 'engine';
        });
        return start + (top - start) * pipRatio(col, 'span');
    }

    function colFraction(id) {
        var col = powerColumns().find(function (row) {
            return row.id === id;
        });
        if (!col) return 0;
        var den = colUsable(col) || col.max;
        if (!den) return 0;
        return Math.max(0, Math.min(1, colAssignedPips(col) / den));
    }

    function slotPowered(slot) {
        if (!slot) return false;
        if (state.powered[slot.id] === false) return false;
        if (slot.typeKey === 'ship_weapon') {
            var weapons = powerColumns().find(function (col) {
                return col.id === 'weapons';
            });
            return colAssignedPips(weapons || { id: 'weapons', min: 1, family: 'weapons' }) > 0;
        }
        if (slot.role === 'flight' || slot.group === 'flight') {
            var engine = powerColumns().find(function (col) {
                return col.id === 'engine';
            });
            return colAssignedPips(engine || { id: 'engine', min: 1, family: 'engine' }) > 0;
        }
        if (slot.typeKey === 'shield') {
            var spec = itemPowerSpec(slot, slotItem(slot));
            return (
                isActiveShield(slot) &&
                state.groupOn.shields !== false &&
                shieldAssignedPips(slot) >= (spec.floor || 1)
            );
        }
        if (
            slot.typeKey === 'quantum' ||
            slot.typeKey === 'radar' ||
            slot.typeKey === 'cooling' ||
            slot.typeKey === 'mining_laser' ||
            slot.typeKey === 'ship_emp' ||
            slot.group === 'life'
        ) {
            var spec = itemPowerSpec(slot, slotItem(slot));
            return state.groupOn[slot.id] !== false && num(state.pips[slot.id]) >= (spec.floor || 1);
        }
        return true;
    }

    function slotFraction(slot) {
        if (!slotPowered(slot)) return 0;
        if (slot.typeKey === 'ship_weapon') return colFraction('weapons');
        if (slot.role === 'flight' || slot.group === 'flight') return colFraction('engine');
        if (slot.typeKey === 'shield') return colFraction('shields');
        if (
            slot.typeKey === 'quantum' ||
            slot.typeKey === 'radar' ||
            slot.typeKey === 'cooling' ||
            slot.typeKey === 'mining_laser' ||
            slot.typeKey === 'ship_emp' ||
            slot.group === 'life'
        ) {
            return colFraction(slot.id);
        }
        return 1;
    }

    function isBallistic(item) {
        var shot = weaponMode(item);
        var blob = ((shot && shot.type) || '') + ' ' + ((item && item.class_en) || '') + ' ' + ((wiki(item).classification_label) || '');
        return /ballistic|distortion/i.test(blob) && !/laser|neutron|plasma|energy|tachyon/i.test(blob);
    }

    function weaponFamily(item) {
        var blob = [
            weaponMode(item) && weaponMode(item).type,
            item && item.class_en,
            wiki(item).classification_label,
            wiki(item).sub_type_label,
        ]
            .join(' ')
            .toLowerCase();
        if (/distortion/.test(blob)) return 'distortion';
        if (/ballistic|gatling|cannon/.test(blob) && !/laser|neutron|plasma|mass driver|energy/.test(blob)) return 'ballistic';
        if (/laser|neutron|plasma|energy|tachyon|electron/.test(blob)) return 'energy';
        return 'other';
    }

    function familyCols(cols, family) {
        return cols.filter(function (col) {
            return col.family === family;
        });
    }

    function coolerRated(slot) {
        var item = slotItem(slot);
        var gen = wiki(item).cooler && wiki(item).cooler.coolant_segment_generation;
        return num(gen != null ? gen : slot && slot.coolantGen);
    }

    function coolingPair(pips) {
        pips = pips || state.pips;
        var generation = 0;
        var family = {
            coolers: 0,
            engine: 0,
            life: 0,
            radar: 0,
            quantum: 0,
            shields: 0,
            mining: 0,
            emp: 0,
            salvage: 0,
            qed: 0,
        };
        var ranged = 0;
        slotsOf().forEach(function (slot) {
            if (!slotSwitchedOn(slot)) return;
            var item = slotItem(slot);
            if (slot.typeKey === 'cooling') {
                var filled = num(pips[slot.id]);
                generation += coolerEffective(slot, item, filled);
                family.coolers += filled;
                return;
            }
            if (slot.typeKey === 'shield' || slot.typeKey === 'ship_weapon' || slot.typeKey === 'power') return;
            var filled2 = slotPowerPips(slot, pips);
            if (slot.role === 'flight' || slot.group === 'flight') family.engine = filled2;
            else if (slot.group === 'life') family.life += filled2;
            else if (slot.typeKey === 'radar') family.radar += filled2;
            else if (slot.typeKey === 'quantum') family.quantum += filled2;
            else if (slot.typeKey === 'mining_laser') family.mining += filled2;
            else if (slot.typeKey === 'ship_emp' || slot.role === 'emp') family.emp += filled2;
            else if (slot.typeKey === 'tractor' || slot.typeKey === 'towing' || slot.typeKey === 'salvage') family.salvage += filled2;
            else if (slot.typeKey === 'qed') family.qed += filled2;
            if (
                filled2 > 0 &&
                (slot.group === 'life' || slot.typeKey === 'radar' || slot.typeKey === 'quantum')
            ) {
                ranged += filled2 * rangeModifier(itemPowerRanges(item, slot), filled2);
            }
        });
        family.engine = num(pips.engine);
        family.shields = num(pips.shields);
        var assigned = shieldAssignedMap(pips);
        activeShieldSlots().forEach(function (slot) {
            var take = num(assigned[slot.id]);
            if (take > 0) ranged += take * rangeModifier(itemPowerRanges(slotItem(slot), slot), take);
        });
        var pool = weaponPoolStats();
        var weapons = Math.min(num(pips.weapons), pool.consumptionRaw);
        var consumption =
            family.coolers +
            family.engine +
            family.life +
            family.radar +
            family.quantum +
            family.mining +
            family.emp +
            family.salvage +
            family.qed +
            family.shields +
            weapons +
            ranged;
        return { generation: generation, consumption: consumption };
    }

    function allocateMode() {
        var plant = plantPips();
        var cols = powerColumns();
        var scm = masterMode !== 'nav';
        var next = {};
        cols.forEach(function (col) {
            next[col.id] = 0;
        });
        var remaining = plant;
        var heatEps = 1e-9;
        function give(col, want) {
            if (!col || col.locked) return 0;
            var cap = colUsable(col);
            var have = num(next[col.id]);
            var need = startPips(col);
            var target = Math.min(num(want), cap);
            if (target > 0 && target < need) return 0;
            if (have < need && remaining < need - have) return 0;
            var add = Math.max(0, Math.min(target - have, remaining, cap - have));
            if (have < need && have + add < need) return 0;
            next[col.id] = have + add;
            remaining -= add;
            return add;
        }
        function giveMin(family) {
            familyCols(cols, family).forEach(function (col) {
                give(col, startPips(col));
            });
        }
        function giveMax(family) {
            familyCols(cols, family).forEach(function (col) {
                give(col, colUsable(col));
            });
        }
        function stealFloor(col) {
            if (!col) return 0;
            if (col.family === 'weapons') return 0;
            return startPips(col);
        }
        function stealFrom(family) {
            var list = familyCols(cols, family);
            var i;
            for (i = list.length - 1; i >= 0; i -= 1) {
                var col = list[i];
                var have = num(next[col.id]);
                var floor = stealFloor(col);
                if (col.locked || have <= floor) continue;
                next[col.id] = have - 1;
                remaining += 1;
                return true;
            }
            return false;
        }
        function stealFromFamilies(order) {
            var i;
            for (i = 0; i < order.length; i += 1) {
                if (stealFrom(order[i])) return true;
            }
            return false;
        }
        function heatOf(pips) {
            return coolingPair(pips);
        }
        function heatCovered() {
            var pair = heatOf(next);
            return pair.generation + heatEps >= pair.consumption;
        }
        function snap() {
            return { remaining: remaining, pips: Object.assign({}, next) };
        }
        function restore(saved) {
            remaining = saved.remaining;
            Object.keys(next).forEach(function (id) {
                delete next[id];
            });
            Object.assign(next, saved.pips);
        }
        function simFillAfterCooler(cooler, n) {
            var sim = Object.assign({}, next);
            var left = remaining - (n - num(next[cooler.id]));
            sim[cooler.id] = n;
            function simGive(col, want) {
                if (!col || col.locked) return;
                var cap = colUsable(col);
                var have = num(sim[col.id]);
                var need = startPips(col);
                var target = Math.min(num(want), cap);
                if (target > 0 && target < need) return;
                var add = Math.max(0, Math.min(target - have, left, cap - have));
                if (have < need && have + add < need) return;
                sim[col.id] = have + add;
                left -= add;
            }
            if (scm) {
                giveMaxTo(simGive, 'weapons');
                giveMaxTo(simGive, 'shields');
                giveMaxTo(simGive, 'radar');
                giveMaxTo(simGive, 'engine');
            } else {
                giveMaxTo(simGive, 'engine');
            }
            return sim;
        }
        function giveMaxTo(fn, family) {
            familyCols(cols, family).forEach(function (col) {
                fn(col, colUsable(col));
            });
        }
        function firstCoolerOutput(cooler, n) {
            var slot = cooler.slotId ? slotById(cooler.slotId) : null;
            return coolerEffective(slot, slotItem(slot), n);
        }
        function sizeFirstCooler(cooler) {
            var floor = startPips(cooler);
            var cap = Math.min(colUsable(cooler), remaining);
            if (!cooler || floor <= 0 || floor > remaining) return 0;
            var n;
            for (n = floor; n <= cap; n += 1) {
                var sim = simFillAfterCooler(cooler, n);
                if (firstCoolerOutput(cooler, n) + heatEps >= heatOf(sim).consumption) return n;
            }
            return cap;
        }

        giveMin('life');
        giveMin('mining');
        giveMin('salvage');
        if (scm) {
            giveMin('emp');
            giveMin('weapons');
            giveMin('shields');
        } else {
            giveMin('quantum');
        }
        giveMin('radar');
        giveMin('engine');

        var coolers = familyCols(cols, 'cooling').filter(function (col) {
            return colHardwareOn(col) && !col.locked;
        });
        var first = coolers[0];
        if (first && remaining > 0) {
            var need = sizeFirstCooler(first);
            if (need > 0) give(first, need);
        }

        giveMax('mining');
        giveMax('salvage');
        if (scm) {
            giveMax('weapons');
            giveMax('shields');
            giveMax('radar');
            giveMax('engine');
        } else {
            giveMax('engine');
        }

        if (scm && remaining > 0) {
            coolers.forEach(function (col) {
                if (col === first || remaining <= 0) return;
                while (remaining > 0 && num(next[col.id]) < colUsable(col)) {
                    if (heatCovered()) return;
                    if (!give(col, num(next[col.id]) + (num(next[col.id]) < startPips(col) ? startPips(col) : 1))) break;
                }
            });
        }

        var stealHeat = scm
            ? ['engine', 'radar', 'shields', 'weapons', 'life']
            : ['radar', 'engine', 'weapons', 'life'];
        var stealCool = scm ? ['radar', 'shields'] : ['radar'];
        var fillSlack = ['engine'];
        var step;
        function bootCoolerFloor() {
            var i;
            for (i = 0; i < coolers.length; i += 1) {
                var col = coolers[i];
                var floor = startPips(col);
                if (floor <= 0 || num(next[col.id]) >= floor) continue;
                while (remaining < floor) {
                    if (!stealFromFamilies(stealHeat)) return false;
                }
                return give(col, floor) > 0;
            }
            return false;
        }
        function trimFirstCooler() {
            if (!first) return false;
            var have = num(next[first.id]);
            var floor = startPips(first);
            if (have <= floor) return false;
            next[first.id] = have - 1;
            remaining += 1;
            if (heatCovered()) return true;
            next[first.id] = have;
            remaining -= 1;
            return false;
        }
        function addSlackPip() {
            var pair = heatOf(next);
            var slack = pair.generation - pair.consumption;
            if (slack <= heatEps || remaining <= 0) return false;
            var i;
            for (i = 0; i < fillSlack.length; i += 1) {
                var list = familyCols(cols, fillSlack[i]);
                var j;
                for (j = 0; j < list.length; j += 1) {
                    var col = list[j];
                    var have = num(next[col.id]);
                    if (have >= colUsable(col)) continue;
                    if (1 > slack + heatEps) return false;
                    return give(col, have + 1) > 0;
                }
            }
            return false;
        }
        function stealThenFill() {
            var i;
            for (i = 0; i < stealCool.length; i += 1) {
                var saved = snap();
                if (!stealFrom(stealCool[i])) continue;
                while (addSlackPip()) {}
                if (remaining < saved.remaining && heatCovered()) return true;
                restore(saved);
            }
            return false;
        }
        for (step = 0; step < 200; step += 1) {
            if (!heatCovered()) {
                if (bootCoolerFloor() || stealFromFamilies(stealCool) || stealFromFamilies(stealHeat)) continue;
                break;
            }
            if (trimFirstCooler()) continue;
            if (remaining <= 0) break;
            if (!addSlackPip() && !stealThenFill()) break;
        }

        if (scm && remaining > 0) {
            familyCols(cols, 'life').forEach(function (col) {
                while (remaining > 0 && num(next[col.id]) < colUsable(col)) {
                    var saved = snap();
                    if (!give(col, num(next[col.id]) + 1)) break;
                    if (coolers.length && !heatCovered()) {
                        restore(saved);
                        break;
                    }
                }
            });
        }

        optimizeCoolerPips(next, cols);
        cols.forEach(function (col) {
            if (col.locked) next[col.id] = 0;
            if (num(next[col.id]) > 0 && num(next[col.id]) < startPips(col)) next[col.id] = 0;
            state.groupOn[col.id] = num(next[col.id]) >= startPips(col) && num(next[col.id]) > 0;
        });
        state.pips = next;
        modeAlloc[masterMode] = Object.assign({}, next);
        clampPips();
    }

    function coolerScore(pips) {
        var pair = coolingPair(pips);
        var ratio = pair.generation > 0 ? Math.min(pair.consumption / pair.generation, 1) : pair.consumption > 0 ? 1 : 0;
        var em = 0;
        var ir = 0;
        slotsOf().forEach(function (slot) {
            if (slot.typeKey !== 'cooling' || !slotSwitchedOn(slot)) return;
            var item = slotItem(slot);
            var spec = itemPowerSpec(slot, item);
            var filled = num(pips[slot.id]);
            if (!(filled >= (spec.floor || 1) && spec.units)) return;
            var sig = itemSignature(item, slot);
            if (!sig) return;
            var scale = (filled / spec.units) * rangeModifier(itemPowerRanges(item, slot), filled);
            em += sig.em * scale;
            ir += sig.ir * scale;
        });
        return {
            covers: pair.generation + 1e-9 >= pair.consumption,
            score: armorSignalMul('em') * em + armorSignalMul('ir') * ratio * ir,
        };
    }

    function coolerCombos(coolers, total) {
        var out = [];
        var cur = [];
        function walk(index, left) {
            if (index === coolers.length) {
                if (left === 0) out.push(cur.slice());
                return;
            }
            var specFloor = coolers[index].min || 1;
            var specMax = colUsable(coolers[index]);
            var n;
            for (n = specFloor; n <= specMax && n <= left; n += 1) {
                cur.push(n);
                walk(index + 1, left - n);
                cur.pop();
            }
        }
        walk(0, total);
        return out;
    }

    function optimizeCoolerPips(pips, cols) {
        var coolers = familyCols(cols, 'cooling').filter(function (col) {
            return colHardwareOn(col);
        });
        if (coolers.length < 2) return;
        var total = 0;
        coolers.forEach(function (col) {
            total += num(pips[col.id]);
        });
        if (total <= 0) return;
        var current = coolers.map(function (col) {
            return num(pips[col.id]);
        });
        var best = coolerScore(pips);
        if (!best.covers) return;
        var picked = current;
        coolerCombos(coolers, total).forEach(function (combo) {
            var copy = Object.assign({}, pips);
            coolers.forEach(function (col, index) {
                copy[col.id] = combo[index];
            });
            var hit = coolerScore(copy);
            if (!hit.covers) return;
            var better = hit.score < best.score - 1e-6;
            var same = Math.abs(hit.score - best.score) <= 1e-6;
            var i;
            if (same) {
                for (i = 0; i < combo.length; i += 1) {
                    if (combo[i] !== picked[i]) {
                        better = combo[i] > picked[i];
                        break;
                    }
                }
            }
            if (better) {
                best = hit;
                picked = combo;
            }
        });
        coolers.forEach(function (col, index) {
            pips[col.id] = picked[index];
        });
    }

    function autoPower() {
        allocateMode();
    }

    function predictedAutoPips() {
        var prevPips = Object.assign({}, state.pips);
        var prevOn = Object.assign({}, state.groupOn);
        var prevAlloc = modeAlloc[masterMode];
        allocateMode();
        var nextPips = Object.assign({}, state.pips);
        var nextOn = Object.assign({}, state.groupOn);
        state.pips = prevPips;
        state.groupOn = prevOn;
        modeAlloc[masterMode] = prevAlloc;
        return { pips: nextPips, groupOn: nextOn };
    }

    function pipsMatchAuto() {
        var auto = predictedAutoPips();
        var ids = {};
        powerColumns().forEach(function (col) {
            ids[col.id] = true;
        });
        Object.keys(auto.pips).forEach(function (id) {
            ids[id] = true;
        });
        Object.keys(state.pips).forEach(function (id) {
            ids[id] = true;
        });
        return Object.keys(ids).every(function (id) {
            var onNow = state.groupOn[id] !== false;
            var onAuto = auto.groupOn[id] !== false;
            return num(state.pips[id]) === num(auto.pips[id]) && onNow === onAuto;
        });
    }

    function applyFactoryPips() {
        modeCustom.scm = false;
        modeCustom.nav = false;
        powerPreset = 'factory';
        allocateMode();
    }

    function pipTrimRank(col) {
        if (!col || col.locked) return 9;
        if (col.kind === 'radar') return 1;
        if (col.kind === 'shields') return 2;
        if (col.kind === 'weapons') return 3;
        if (col.kind === 'engine') return 4;
        if (col.kind === 'cooling') return 6;
        return 5;
    }

    function clampPips() {
        var plant = plantPips();
        var cols = powerColumns().slice();
        cols.forEach(function (col) {
            if (!colHardwareOn(col)) return;
            var cap = colUsable(col);
            if (col.locked) {
                state.pips[col.id] = 0;
                return;
            }
            if (num(state.pips[col.id]) > cap) state.pips[col.id] = cap;
            if (num(state.pips[col.id]) < 0) state.pips[col.id] = 0;
            if (num(state.pips[col.id]) > 0 && num(state.pips[col.id]) < startPips(col)) {
                state.pips[col.id] = 0;
                state.groupOn[col.id] = false;
            }
        });
        var used = usedPips();
        if (used <= plant) return;
        cols = cols.filter(colUsesPlant);
        cols.sort(function (a, b) {
            return pipTrimRank(a) - pipTrimRank(b);
        });
        var i;
        var col;
        var cur;
        var drop;
        for (i = 0; i < cols.length && used > plant; i += 1) {
            col = cols[i];
            if (col.locked) continue;
            cur = num(state.pips[col.id]);
            if (!cur) continue;
            drop = Math.min(cur, used - plant);
            var nextVal = cur - drop;
            if (nextVal > 0 && nextVal < startPips(col)) {
                drop = cur;
                nextVal = 0;
                state.groupOn[col.id] = false;
            }
            state.pips[col.id] = nextVal;
            used -= drop;
        }
    }

    function stockWeaponRow(item, slot) {
        var rows = (current && current.weaponry && current.weaponry.weapons) || [];
        var uuid = String((item && (item.uuid || item.id_item)) || (slot && slot.itemId) || '');
        var name = String((item && item.name_en) || (slot && slot.itemName) || '');
        return (
            rows.find(function (row) {
                return uuid && row.uuid && row.uuid === uuid;
            }) ||
            rows.find(function (row) {
                return name && row.name === name;
            }) ||
            null
        );
    }

    function gunCapacitor(item) {
        return (wiki(item).vehicle_weapon && wiki(item).vehicle_weapon.capacitor) || null;
    }

    function gunUsesCapacitor(item) {
        var cap = gunCapacitor(item);
        return num(cap && cap.regen_per_second) > 0;
    }

    function gunPowerScale(slot, item) {
        if (!slotPowered(slot)) return 0;
        if (gunUsesCapacitor(item)) return slotFraction(slot);
        return 1;
    }

    function weaponFireRate(item) {
        var shot = weaponMode(item);
        if (!shot) return 0;
        if (shot.rpm) return (shot.rpm / 60) * (shot.ammoPerShot || 1);
        if (shot.dps && shot.alpha) return shot.dps / shot.alpha;
        return 0;
    }

    function weaponSustained(item, slot, burst) {
        var scale = gunPowerScale(slot, item);
        if (scale <= 0) return 0;
        var shot = weaponMode(item);
        var wikiSus = shot && shot.sustained;
        if (wikiSus) return wikiSus * scale;
        var cap = gunCapacitor(item);
        var regen = num(cap && cap.regen_per_second) * scale;
        if (regen) {
            var rate = weaponFireRate(item);
            if (!rate) return burst * scale;
            return burst * Math.min(1, regen / rate);
        }
        var stock = stockWeaponRow(item, slot);
        if (stock && stock.sustained != null && stock.dps) {
            return stock.sustained * (shot && shot.dps ? burst / shot.dps : 1);
        }
        var heat = wiki(item).vehicle_weapon && wiki(item).vehicle_weapon.heat;
        var fire = heat && num(heat.overheat_max_time);
        var cool = heat && num(heat.overheat_cooldown);
        if (fire && cool) return burst * (fire / (fire + cool));
        return burst;
    }

    function slotByPrefix(prefix) {
        if (!prefix) return null;
        return (
            slotsOf().find(function (row) {
                return String(row.id).indexOf(prefix + ':') === 0 && row.role === 'mount';
            }) || null
        );
    }

    function portStem(id) {
        return String(id || '').replace(/:\d+$/, '');
    }

    function nestedUnder(slot, parent) {
        if (!slot || !parent) return false;
        if (slot.parentId === parent.id) return true;
        return portStem(slot.id).indexOf(portStem(parent.id) + '.loadout.') === 0;
    }

    function turretStem(slot) {
        var stem = portStem(slot && slot.id);
        var cut = stem.lastIndexOf('.loadout.');
        if (cut < 0) return '';
        return stem.slice(0, cut);
    }

    function locBlob(slot) {
        if (!slot) return '';
        var item = slotItem(slot);
        var fields = wiki(item);
        return [
            slot.itemName,
            slot.className,
            slot.itemSubType,
            slot.classification,
            slot.portType,
            slot.turretRole,
            slot.label,
            slot.id,
            fields.sub_type,
            fields.classification,
            fields.classification_label,
            fields.sub_type_label,
        ]
            .join(' ')
            .toLowerCase();
    }

    function outerHardpoint(slot) {
        var cur = slot;
        var hops = 0;
        while (cur && hops < 8) {
            hops += 1;
            if (cur.parentId) {
                var parent = slotById(cur.parentId);
                if (!parent) break;
                cur = parent;
                continue;
            }
            var id = String(cur.id || '');
            var cut = id.replace(/\.loadout\.\d+:\d+$/i, '');
            if (!cut || cut === id) break;
            var found = slotByPrefix(cut);
            if (!found || found === cur) break;
            cur = found;
        }
        return cur;
    }

    function isGimbalSlot(slot) {
        if (!slot) return false;
        if (slot.mountKind === 'gimbal') return true;
        var blob = [slot.className, slot.itemName, slot.label].join(' ');
        return /gimbal|mount_gimbal/i.test(blob);
    }

    function isUtilitySlot(slot) {
        if (!slot) return false;
        if (isPdcSlot(slot)) return false;
        var blob = locBlob(slot);
        return /tractor|towing/i.test(blob) || /utility/i.test(String(slot.itemSubType || '')) || /utility/i.test(blob);
    }

    function isPdcSlot(slot) {
        if (!slot) return false;
        var role = String(slot.turretRole || '').toLowerCase();
        if (role === 'pdc') return true;
        var sub = String(slot.itemSubType || '').toLowerCase();
        if (sub === 'pdcturret') return true;
        var blob = locBlob(slot);
        return /\bpdc\b|point.?defen|pdcturret/.test(blob);
    }

    function armKids(slot) {
        var named = childrenOf(slot.id);
        if (named.length) return named;
        var stem = portStem(slot.id);
        return slotsOf().filter(function (row) {
            if (row === slot) return false;
            var s = portStem(row.id);
            if (s.indexOf(stem + '.loadout.') !== 0) return false;
            var rest = s.slice((stem + '.loadout.').length);
            return rest.indexOf('.loadout.') < 0;
        });
    }

    function itemTurnSpeed(item) {
        var turret = wiki(item).turret || {};
        return num(turret.yaw_axis && turret.yaw_axis.speed) || num(turret.pitch_axis && turret.pitch_axis.speed);
    }

    function turnOfSlot(slot) {
        if (!slot || !slotEquipId(slot)) return 0;
        var liveTurn = itemTurnSpeed(slotItem(slot));
        if (liveTurn) return liveTurn;
        if (slotUsesStockItem(slot)) return num(slot.turn);
        return 0;
    }

    function gunLocation(slot) {
        if (!slot) return 'pilot';
        var top = outerHardpoint(slot) || slot;
        var blob = locBlob(top) + ' ' + locBlob(slot);
        var role = String(top.turretRole || slot.turretRole || '');
        if (isPdcSlot(top) || isPdcSlot(slot)) return 'pdc';
        if (isUtilitySlot(top) || isUtilitySlot(slot)) return 'utility';
        if (role === 'Remote' || /remote|unmanned|ai_turret/.test(blob)) return 'remoteOperator';
        if (role === 'Manned' || /mannedturret|turretbase|\bmanned\b/.test(blob)) return 'mannedTurret';
        var stem = turretStem(top);
        if (stem && !slotByPrefix(stem)) return 'mannedTurret';
        if (isGimbalSlot(top) || /gimbal|weaponmount/.test(blob)) return 'pilot';
        if (top.role === 'mount' && (top.mountKind === 'turret' || /turret/.test(blob))) {
            return /gun.?turret/.test(blob) ? 'remoteOperator' : 'mannedTurret';
        }
        return 'pilot';
    }

    function gunSource(slot) {
        var locn = gunLocation(slot);
        return locn === 'pilot' ? 'pilot' : 'turret';
    }

    function empInfo() {
        var slot = slotsOf().find(function (row) {
            return row.role === 'emp' || row.typeKey === 'ship_emp';
        });
        var item = slot ? slotItem(slot) : null;
        var emp = item && wiki(item).emp;
        if (emp) {
            return {
                damage: num(emp.distortion_damage),
                radius: num(emp.emp_radius),
                charge: num(emp.charge_duration),
                cooldown: num(emp.cooldown_duration),
                on: slotFraction(slot) > 0,
            };
        }
        if (current && current.emp) {
            return {
                damage: num(current.emp.damage),
                radius: num(current.emp.radius),
                charge: num(current.emp.charge),
                cooldown: num(current.emp.cooldown),
                on: true,
            };
        }
        return null;
    }

    function pctText(value) {
        if (value == null || value === '') return '—';
        return fmt(value) + '%';
    }

    function signatureIr() {
        var total = 0;
        slotsOf().forEach(function (slot) {
            if (slot.typeKey !== 'cooling' || !slotPowered(slot)) return;
            var item = slotItem(slot);
            var spec = itemPowerSpec(slot, item);
            var pips = num(state.pips[slot.id]);
            if (!(pips >= (spec.floor || 1) && spec.units)) return;
            var sig = itemSignature(item, slot);
            if (!sig) return;
            total += sig.ir * (pips / spec.units) * rangeModifier(itemPowerRanges(item, slot), pips);
        });
        return total;
    }

    function signatureEm() {
        var total = 0;
        var plant = plantPips();
        var pool = weaponPoolStats();
        var weaponPips = num(state.pips.weapons);
        var used = 0;
        powerColumns().forEach(function (col) {
            if (col.id === 'weapons' || state.groupOn[col.id] === false || !colHardwareOn(col)) return;
            used += num(state.pips[col.id]);
        });
        used += Math.min(weaponPips, pool.consumptionRaw);
        var usedRatio = plant > 0 ? used / plant : 0;
        var plants = slotsOf().filter(function (slot) {
            return slot.typeKey === 'power' && slotSwitchedOn(slot);
        });
        if (plants.length && usedRatio > 0) {
            var share = Math.round(plant * usedRatio) / plants.length;
            plants.forEach(function (slot) {
                var item = slotItem(slot);
                var sig = itemSignature(item, slot);
                if (!sig) return;
                total += sig.em * rangeModifier(itemPowerRanges(item, slot), share) * usedRatio;
            });
        }
        var guns = slotsOf().filter(function (slot) {
            return slot.typeKey === 'ship_weapon' && slotPowered(slot) && slotItem(slot);
        });
        var gunShare = guns.length ? Math.min(1, weaponPips / Math.max(1, pool.usable || pool.consumption || guns.length)) : 0;
        guns.forEach(function (slot) {
            var item = slotItem(slot);
            var sig = itemSignature(item, slot);
            if (!sig) return;
            total += sig.em * rangeModifier(itemPowerRanges(item, slot), weaponPips) * gunShare;
        });
        slotsOf().forEach(function (slot) {
            if (slot.typeKey === 'power' || slot.typeKey === 'ship_weapon' || slot.typeKey === 'ship_missile') return;
            if (slot.typeKey === 'cooling' || slot.typeKey === 'radar' || slot.typeKey === 'quantum' || slot.group === 'life' || slot.role === 'flight' || slot.group === 'flight' || slot.typeKey === 'mining_laser' || slot.typeKey === 'ship_emp' || slot.typeKey === 'tractor' || slot.typeKey === 'towing' || slot.typeKey === 'salvage' || slot.typeKey === 'qed') {
                if (!slotPowered(slot)) return;
                var item = slotItem(slot);
                var spec = itemPowerSpec(slot, item);
                var pips = slotPowerPips(slot);
                if (!(pips > 0 && spec.units)) return;
                var sig = itemSignature(item, slot);
                if (!sig) return;
                total += sig.em * (pips / spec.units) * rangeModifier(itemPowerRanges(item, slot), pips);
                return;
            }
            if (slot.typeKey === 'shield' && isActiveShield(slot) && slotPowered(slot)) {
                var take = shieldAssignedPips(slot);
                if (!(take > 0)) return;
                var shieldItem = slotItem(slot);
                var shieldSig = itemSignature(shieldItem, slot);
                if (!shieldSig) return;
                total += shieldSig.em * (take / Math.max(1, itemPowerSpec(slot, shieldItem).units)) * rangeModifier(itemPowerRanges(shieldItem, slot), take);
            }
        });
        return total;
    }

    function liveBoostRegen(boost) {
        boost = boost || {};
        var col = powerColumns().find(function (row) {
            return row.id === 'engine';
        });
        var ratio = pipRatio(col, 'span');
        var pips = num(state.pips.engine);
        if (!col || pips < num(col.min) || state.groupOn.engine === false) return { regen: null, delay: boost.delay };
        var curve = masterMode === 'nav' ? boost.curveNav : boost.curve;
        var mul = curveMultiplier(curve, ratio);
        var perSec = num(boost.regenPerSec) * mul;
        var regen = perSec > 0 && num(boost.capacitor) > 0 ? num(boost.capacitor) / perSec : num(boost.regen);
        return { regen: regen, delay: boost.delay };
    }

    function curveMultiplier(points, ratio) {
        if (!Array.isArray(points) || points.length < 2) return 1;
        var t = Math.max(0, Math.min(1, num(ratio)));
        var bestY = num(points[0] && (points[0].y != null ? points[0].y : points[0][1]));
        var bestD = Infinity;
        for (var i = 0; i <= 1000; i += 1) {
            var sample = bezierPoint(points, i / 1000);
            var dist = Math.abs(sample.x - t);
            if (dist < bestD) {
                bestD = dist;
                bestY = sample.y;
            }
        }
        return bestY;
    }

    function bezierPoint(points, t) {
        var xs = points.map(function (row) {
            return num(row && (row.x != null ? row.x : row[0]));
        });
        var ys = points.map(function (row) {
            return num(row && (row.y != null ? row.y : row[1]));
        });
        while (xs.length > 1) {
            var nx = [];
            var ny = [];
            for (var i = 0; i < xs.length - 1; i += 1) {
                nx.push(xs[i] + (xs[i + 1] - xs[i]) * t);
                ny.push(ys[i] + (ys[i + 1] - ys[i]) * t);
            }
            xs = nx;
            ys = ny;
        }
        return { x: xs[0], y: ys[0] };
    }

    function computeStats() {
        var alpha = 0;
        var dps = 0;
        var sustained = 0;
        var pilotDps = 0;
        var turretDps = 0;
        var pilotSustained = 0;
        var turretSustained = 0;
        var pilotAlpha = 0;
        var turretAlpha = 0;
        var byLocation = {
            pilot: { dps: 0, sustained: 0, alpha: 0 },
            mannedTurret: { dps: 0, sustained: 0, alpha: 0 },
            remoteOperator: { dps: 0, sustained: 0, alpha: 0 },
            pdc: { dps: 0, sustained: 0, alpha: 0 },
        };
        var missile = 0;
        var shieldHp = 0;
        var shieldRegen = 0;
        var coolGen = 0;
        var coolNeed = 0;
        var ir = 0;
        var em = 0;
        var quantum = '';
        var gunsOn = masterMode !== 'nav';
        slotsOf().forEach(function (slot) {
            var item = slotItem(slot);
            var frac = slotFraction(slot);
            if ((slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') && gunsOn) {
                var shot = weaponMode(item);
                if (shot && frac > 0) {
                    var scale = gunPowerScale(slot, item);
                    var live = shot.dps * scale;
                    var liveAlpha = shot.alpha * scale;
                    var liveSustained = weaponSustained(item, slot, shot.dps);
                    dps += live;
                    alpha += liveAlpha;
                    sustained += liveSustained;
                    var locn = gunLocation(slot);
                    var bucket = byLocation[locn] || byLocation.pilot;
                    bucket.dps += live;
                    bucket.alpha += liveAlpha;
                    bucket.sustained += liveSustained;
                    if (locn === 'pilot') {
                        pilotDps += live;
                        pilotAlpha += liveAlpha;
                        pilotSustained += liveSustained;
                    } else {
                        turretDps += live;
                        turretAlpha += liveAlpha;
                        turretSustained += liveSustained;
                    }
                }
            }
            if (slot.typeKey === 'ship_missile' && item) {
                missile += num(wiki(item).missile && wiki(item).missile.damage_total);
            }
            if (slot.typeKey === 'shield' && item && wiki(item).shield) {
                var shieldSpec = itemPowerSpec(slot, item);
                if (shieldAssignedPips(slot) >= (shieldSpec.floor || 1)) {
                    shieldHp += num(wiki(item).shield.max_health);
                }
                if (isActiveShield(slot)) {
                    shieldRegen += shieldLiveRegen(slot, item);
                }
            }
            if (slot.typeKey === 'quantum' && item && wiki(item).quantum_drive && wiki(item).quantum_drive.standard_jump) {
                quantum = wiki(item).quantum_drive.standard_jump.drive_speed_formatted || '';
            }
        });
        if (!shieldHp && current) {
            shieldHp = num(current.shieldHp) * colFraction('shields');
            shieldRegen = num(current.shieldRegen) * colFraction('shields');
        }
        var heat = coolingPair(state.pips);
        coolGen = heat.generation;
        coolNeed = heat.consumption;
        var coolRatio = coolGen > 0 ? Math.min(coolNeed / coolGen, 1) : coolNeed > 0 ? 1 : 0;
        ir = signatureIr() * coolRatio * armorSignalMul('ir');
        em = signatureEm() * armorSignalMul('em');
        var radar = radarImpact();
        var coolPct = coolGen > 0 ? (coolNeed / coolGen) * 100 : coolNeed > 0 ? 100 : 0;
        var coolOver = coolGen > 0 ? coolNeed > coolGen : coolNeed > 0;
        var engine = colFraction('engine');
        var emp = empInfo();
        return {
            alpha: alpha,
            dps: dps,
            sustained: sustained,
            pilotDps: pilotDps,
            turretDps: turretDps,
            pilotSustained: pilotSustained,
            turretSustained: turretSustained,
            pilotAlpha: pilotAlpha,
            turretAlpha: turretAlpha,
            byLocation: byLocation,
            missile: missile || (current && current.weaponry && current.weaponry.missileDamage) || 0,
            emp: emp,
            shieldHp: shieldHp,
            shieldRegen: shieldRegen,
            coolGen: coolGen,
            coolNeed: coolNeed,
            coolPct: coolPct,
            coolOver: coolOver,
            coolBarPct: Math.max(0, Math.min(100, coolPct)),
            ir: ir,
            em: em,
            radar: radar,
            quantum: quantum,
            engine: engine,
            plant: plantPips(),
            used: usedPips(),
        };
    }

    function snapshot() {
        return {
            equipped: Object.assign({}, state.equipped),
            powered: Object.assign({}, state.powered),
            pips: Object.assign({}, state.pips),
            groupOn: Object.assign({}, state.groupOn),
        };
    }

    function restore(snap) {
        state = snap
            ? {
                  equipped: Object.assign({}, snap.equipped),
                  powered: Object.assign({}, snap.powered),
                  pips: Object.assign({}, snap.pips),
                  groupOn: Object.assign({}, snap.groupOn),
              }
            : emptyState();
    }

    function stockState() {
        var next = emptyState();
        slotsOf().forEach(function (slot) {
            next.equipped[slot.id] = slot.itemId || '';
            next.powered[slot.id] = true;
        });
        return next;
    }

    function changed() {
        if (powerPreset !== 'factory') return true;
        return slotsOf().some(function (slot) {
            return (state.equipped[slot.id] || '') !== (slot.itemId || '');
        });
    }

    function shipSearchHay(ship) {
        var cat = catalogOf(ship) || {};
        return [
            ship.name,
            shipNameEn(ship),
            ship.slug,
            ship.className,
            shipTitle(ship),
            shipListLabel(ship),
            cat.nameZh,
            ship.manufacturer,
            cat.makerZh,
            cat.makerEn,
            roleTitle(ship),
            ship.role,
        ]
            .join(' ')
            .toLowerCase();
    }

    function renderPickerList() {
        var q = pickerFilterOn
            ? String(searchEl.value || '')
                  .trim()
                  .toLowerCase()
            : '';
        var onBtn;
        listEl.innerHTML = ships
            .filter(function (ship) {
                if (pickerMaker && makerIdOf(ship) !== pickerMaker) return false;
                if (!q) return true;
                return shipSearchHay(ship).indexOf(q) !== -1;
            })
            .map(function (ship) {
                var img = shipImage(ship);
                var meta = [];
                if (lang === 'cn' && shipNameEnShown(ship)) meta.push(esc(shipNameEnShown(ship)));
                return (
                    '<button type="button" class="shp-ship' +
                    (current && current.slug === ship.slug ? ' is-on' : '') +
                    '" data-slug="' +
                    esc(ship.slug) +
                    '" role="option"' +
                    (current && current.slug === ship.slug ? ' aria-selected="true"' : '') +
                    '>' +
                    (img ? '<img src="' + esc(img) + '" alt="">' : '<span></span>') +
                    '<span><span class="shp-ship-name">' +
                    esc(shipListLabel(ship)) +
                    '</span><span class="shp-ship-meta">' +
                    meta.join(' · ') +
                    '</span></span></button>'
                );
            })
            .join('');
        onBtn = listEl.querySelector('.shp-ship.is-on');
        if (onBtn && !listEl.hidden) onBtn.scrollIntoView({ block: 'nearest' });
    }

    function openShipList() {
        listEl.hidden = false;
        searchEl.setAttribute('aria-expanded', 'true');
        renderPickerList();
    }

    function closeShipList() {
        listEl.hidden = true;
        searchEl.setAttribute('aria-expanded', 'false');
    }

    function closeMakerMenu() {
        if (!makerMenu || !makerBtn) return;
        makerMenu.hidden = true;
        makerBtn.setAttribute('aria-expanded', 'false');
    }

    function setPickerMaker(id, label, logo) {
        pickerMaker = String(id || '');
        var all = !pickerMaker;
        if (makerBtn) {
            makerBtn.classList.toggle('is-all', all);
            makerBtn.setAttribute('aria-label', all ? t('全部船厂', 'All makers') : label || t('全部船厂', 'All makers'));
        }
        if (makerBtnLabel) {
            makerBtnLabel.textContent = all ? '' : label || '';
            makerBtnLabel.hidden = all;
        }
        if (makerBtnLogo) {
            if (!all && logo) {
                makerBtnLogo.src = logo;
                makerBtnLogo.hidden = false;
            } else {
                makerBtnLogo.removeAttribute('src');
                makerBtnLogo.hidden = true;
            }
        }
        if (makerMenu) {
            Array.prototype.forEach.call(makerMenu.querySelectorAll('[data-maker]'), function (el) {
                el.classList.toggle('is-on', el.getAttribute('data-maker') === pickerMaker);
            });
        }
        if (!listEl.hidden) renderPickerList();
    }

    function fillMakerMenu() {
        if (!makerMenu) return;
        var seen = {};
        var rows = [];
        ships.forEach(function (ship) {
            var id = makerIdOf(ship);
            if (!id || seen[id]) return;
            seen[id] = true;
            rows.push({
                id: id,
                label: makerTitle(ship),
                logo: makerLogoOf(ship),
            });
        });
        rows.sort(function (a, b) {
            return String(a.label).localeCompare(String(b.label), lang === 'cn' ? 'zh-CN' : 'en');
        });
        makerMenu.innerHTML =
            '<button type="button" class="shp-maker-item' +
            (!pickerMaker ? ' is-on' : '') +
            '" role="option" data-maker="">' +
            '<svg class="shp-maker-filter-ico" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M900 154H124c-33.137 0-60 26.863-60 60s26.863 60 60 60h776c33.137 0 60-26.863 60-60s-26.863-60-60-60zM720 452H124c-33.137 0-60 26.863-60 60s26.863 60 60 60h596c33.137 0 60-26.863 60-60s-26.863-60-60-60zM540 750H124c-33.137 0-60 26.863-60 60s26.863 60 60 60h416c33.137 0 60-26.863 60-60s-26.863-60-60-60z" fill="currentColor"/></svg>' +
            '<span>' +
            esc(t('全部船厂', 'All makers')) +
            '</span></button>' +
            rows
                .map(function (row) {
                    return (
                        '<button type="button" class="shp-maker-item' +
                        (row.id === pickerMaker ? ' is-on' : '') +
                        '" role="option" data-maker="' +
                        esc(row.id) +
                        '">' +
                        makerLogoImg(row.logo) +
                        '<span>' +
                        esc(row.label) +
                        '</span></button>'
                    );
                })
                .join('');
        var current = rows.find(function (row) {
            return row.id === pickerMaker;
        });
        setPickerMaker(
            pickerMaker,
            current ? current.label : t('全部船厂', 'All makers'),
            current ? current.logo : ''
        );
    }

    function icon(kind) {
        if (kind === 'weapons') {
            var inner =
                (typeof window !== 'undefined' && window.__SHP_WEAPONS_ICON_INNER) || '';
            return (
                '<svg class="shp-ico shp-ico--weapons-art" viewBox="0 0 1325 1323" aria-hidden="true">' +
                inner +
                '</svg>'
            );
        }
        var coolerSnow =
            'M842.7 325.4L808 306l-77.1 43.5 0.2-75.5-34.7-19.4-34.9 19.6-0.4 114.6L547 453.2l0.4-128.1 102.1-57.6 0.1-39.1-34.7-19.5-67.2 37.9 0.2-86.5-34.7-19.4-34.9 19.7-0.3 86.4-66.9-37.5-34.9 19.7-0.1 39.1 101.7 57-0.4 128.1-113.8-63.7 0.4-114.5-34.7-19.5-34.9 19.7-0.2 75.4-76.8-43-34.9 19.6-0.1 39.2 76.8 43-67.2 37.9-0.2 39.1 34.8 19.5 102.1-57.6 113.7 63.7-114.2 64.4-101.7-57-34.8 19.7-0.2 39.1 67 37.5-77.1 43.5-0.1 39.2L216 718l77.1-43.5-0.2 75.5 34.7 19.4 34.9-19.7 0.4-114.5L477 570.8l-0.4 128.1-102.1 57.6-0.1 39.1 34.7 19.5 67.2-37.9-0.2 86.4 34.7 19.5 34.9-19.7 0.3-86.5 66.9 37.6 34.9-19.7 0.1-39.2-101.7-56.9 0.4-128.1 113.8 63.7-0.4 114.5 34.7 19.5 34.9-19.7 0.2-75.4 76.8 43 34.9-19.7 0.1-39.1-76.8-43 67.2-37.9 0.2-39.1-34.8-19.5-102 57.6-113.8-63.7 114.2-64.4 101.7 57 34.8-19.7 0.2-39.1-67-37.6 77.1-43.4z';
        var paths = {
            missile:
                '<path d="M190.87169796 756.37610358c-52.49560744-47.42706603-54.3058008-40.54833126-6.15465742-90.87170667-8.32688946-8.32688946-17.01581758-16.29174024-24.98066836-24.98066836-25.34270704-26.79086173-25.34270704-55.02987814 0.36203867-80.73462385 65.8910383-65.16696095 46.34095001-60.09841955 138.66081136-48.87522072 28.23901641 3.62038672 47.42706603-2.5342707 66.97715432-23.53251367 48.51318204-51.40949142 87.25131994-87.97539729 136.850618-138.2987727 9.41300547-9.41300547 16.65377891-11.5852375 29.6871711-6.51669609 71.68365705 28.96309376 122.36907113 78.20035314 151.69420355 150.24604887 5.79261875 13.75746953 4.34446406 22.44639766-6.51669609 33.30755782-53.94376212 52.49560744-94.49209338 94.49209338-148.43585551 147.71177816-10.86116016 10.86116016-16.65377891 20.99824297-13.75746953 36.92794454 4.34446406 23.17047501 5.43058008 46.70298868 7.96485078 70.23550236 2.17223203 18.82601094-3.25834805 35.11775118-16.65377891 48.51318205-13.03339219 13.03339219-25.70474571 26.42882305-39.10017657 39.10017657-24.61862969 23.17047501-52.49560744 23.53251368-77.83831448 0.36203867-8.68892813-7.96485078-17.01581758-17.01581758-21.72232031-21.72232032-21.36028165 9.0509668-41.63444728 25.70474571-56.47803283 21.72232032-19.55008829-5.06854141-22.80843633-14.11950821-41.63444728-30.04920977 39.10017657-39.10017657 74.9420051-75.66608244 111.50791097-111.50791097 28.96309376-28.23901641 53.58172345-91.95782268 62.27065158-131.05799925 1.08611602-3.98242539 1.08611602-8.32688946 1.81019336-14.11950821-37.65202188 5.06854141-100.64675081 23.89455235-127.43761253 48.51318205-36.92794454 34.75571251-72.04569572 70.59754103-108.24956292 106.07733088-5.79261875 6.5166961-11.94727617 12.67135352-18.82601095 19.55008829z" fill="currentColor" stroke="none"/>' +
                '<path d="M717.27592701 486.29525429c-30.04920977-87.25131994-87.61335862-144.81546879-174.86467856-175.5887559 64.08084494-66.25307697 139.38488871-105.35325354 225.55009263-127.07557386 65.16696095-16.65377891 93.76801604 9.0509668 76.39015979 77.11423712-21.72232032 86.16520393-61.90861291 161.10720903-127.07557386 225.55009264zM413.8875199 614.45694417s-18.46397227 57.56414884-38.37609923 78.92443049c-47.06502736 51.40949142-101.00878948 102.45694417-149.8840102 152.05624222-15.20562422 15.20562422-26.79086173 10.13708282-39.82425391-2.89630937-12.67135352-12.67135352-19.18804961-24.25659102-3.98242539-39.46221525 50.68541408-49.96133673 100.64675081-100.64675081 151.69420355-150.24604886 21.72232032-20.99824297 80.37258518-38.37609923 80.37258518-38.37609923z" fill="currentColor" stroke="none"/>',
            engine:
                '<path d="M4.4 6.6 9.6 12 4.4 17.4"/>' +
                '<path d="M10.2 6.6 15.4 12 10.2 17.4"/>' +
                '<path d="M16 6.6 21.2 12 16 17.4"/>',
            shields:
                '<path d="M12 3.6 19.1 6.3v5.7c0 4.15-2.85 7.15-7.1 8.45C7.75 19.15 4.9 16.15 4.9 12V6.3Z"/>',
            quantum:
                '<ellipse cx="12" cy="12" rx="8.7" ry="3.55"/>' +
                '<ellipse cx="12" cy="12" rx="8.7" ry="3.55" transform="rotate(60 12 12)"/>' +
                '<ellipse cx="12" cy="12" rx="8.7" ry="3.55" transform="rotate(120 12 12)"/>' +
                '<circle cx="12" cy="12" r="1.55" fill="currentColor" stroke="none"/>',
            radar:
                '<circle cx="5.2" cy="18.6" r="1.35" fill="currentColor" stroke="none"/>' +
                '<path d="M5.2 13.7A4.9 4.9 0 0 1 10.1 18.6"/>' +
                '<path d="M5.2 9.15A9.45 9.45 0 0 1 14.65 18.6"/>' +
                '<path d="M5.2 4.6A14 14 0 0 1 19.2 18.6"/>',
            life:
                '<path d="M12 19.7S4.4 15.05 4.4 10.15A3.85 3.85 0 0 1 12 7.55a3.85 3.85 0 0 1 7.6 2.6c0 4.9-7.6 9.55-7.6 9.55z"/>' +
                '<path d="M3.3 11.55h3.55l1.15-2.35 1.7 4.55 1.35-2.85h2.05l1.15 2.35 1.05-2.35h4.35"/>',
            cooling: '<path d="' + coolerSnow + '" fill="currentColor" stroke="none"/>',
            power:
                '<path d="M13.4 3.2 6.6 13.4h4.6L10.4 20.8 17.4 10.2h-4.6L13.4 3.2Z" fill="currentColor"/>',
            lock:
                '<path d="M8.1 10.8V8.2a3.9 3.9 0 0 1 7.8 0v2.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
                '<rect x="6.3" y="10.6" width="11.4" height="9.2" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
            emp:
                '<circle cx="12" cy="12" r="3.1" fill="currentColor"/><path d="M12 3.4v2.4M12 18.2v2.4M3.4 12h2.4M18.2 12h2.4M6.1 6.1l1.7 1.7M16.2 16.2l1.7 1.7M17.9 6.1l-1.7 1.7M7.8 16.2 6.1 17.9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
        };
        var solid = kind === 'missile' || kind === 'cooling';
        var view = kind === 'missile' || kind === 'cooling' ? '0 0 1024 1024' : '0 0 24 24';
        var cls = 'shp-ico' + (solid ? ' shp-ico--solid' : '');
        return '<svg class="' + cls + '" viewBox="' + view + '" aria-hidden="true">' + (paths[kind] || paths.power) + '</svg>';
    }

    function kv(label, value) {
        return '<div class="shp-kv"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
    }

    function trioHead(label, a, b, c) {
        return (
            '<div class="shp-trio shp-trio-head"><span>' +
            esc(label) +
            '</span><b>' +
            esc(a) +
            '</b><b>' +
            esc(b) +
            '</b><b>' +
            esc(c) +
            '</b></div>'
        );
    }

    function trioVals(label, a, b, c) {
        return (
            '<div class="shp-trio"><span>' +
            esc(label) +
            '</span><b>' +
            esc(a) +
            '</b><b>' +
            esc(b) +
            '</b><b>' +
            esc(c) +
            '</b></div>'
        );
    }

    function metric(label, value, extra, main) {
        return (
            '<div class="shp-metric' +
            (main ? ' is-main' : '') +
            '"><span>' +
            esc(label) +
            '</span><strong>' +
            esc(value) +
            '</strong>' +
            (extra ? '<em>' + esc(extra) + '</em>' : '') +
            '</div>'
        );
    }

    function toneClass(kind, value) {
        var n = Number(value);
        if (value == null || value === '' || !isFinite(n)) return '';
        if (kind === 'signal') {
            if (n > 0) return 'is-debuff';
            if (n < 0) return 'is-buff';
            return 'is-neutral';
        }
        if (kind === 'protect') {
            if (n > 0) return 'is-buff';
            if (n < 0) return 'is-debuff';
            return 'is-neutral';
        }
        return '';
    }

    function toneCell(text, kind, value) {
        var cls = toneClass(kind, value);
        return '<b' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(text) + '</b>';
    }

    function signedPct(value) {
        if (value == null || value === '') return '—';
        var n = Number(value);
        if (!isFinite(n)) return '—';
        return (n > 0 ? '+' : '') + fmt(n) + '%';
    }

    function trio(label, row, suffix, kind) {
        var src = row || {};
        return (
            '<div class="shp-trio"><span>' +
            esc(label) +
            '</span>' +
            toneCell(suffix === '%' ? pctText(src.physical) : fmt(src.physical), kind, src.physical) +
            toneCell(suffix === '%' ? pctText(src.energy) : fmt(src.energy), kind, src.energy) +
            toneCell(suffix === '%' ? pctText(src.distortion) : fmt(src.distortion), kind, src.distortion) +
            '</div>'
        );
    }

    function dmgKindLabel(kind) {
        if (kind === 'physical') return t('物理', 'Phys');
        if (kind === 'energy') return locOr('hud_Label_Energy', t('能量', 'Energy'));
        if (kind === 'ballistic') return locOr('hud_Label_Ballistic', t('实弹', 'Ballistic'));
        return t('畸变', 'Distortion');
    }

    function shieldFaceTitle(face) {
        var raw = String(face || '').trim();
        if (!raw) return '';
        return locOr('flightHUD_Label_' + raw.toUpperCase(), raw);
    }

    function statTag(type, label, value, toneKind, toneVal) {
        var cls = toneClass(toneKind, toneVal);
        return (
            '<span class="shp-stat-tag' +
            (type ? ' shp-stat-tag--' + type : '') +
            (cls ? ' ' + cls : '') +
            '"><i>' +
            esc(label) +
            '</i><b>' +
            esc(value) +
            '</b></span>'
        );
    }

    function typeTags(row, mode, toneKind) {
        var src = row || {};
        return ['physical', 'energy', 'distortion']
            .map(function (kind) {
                var n = src[kind];
                var val = '—';
                if (n != null && n !== '') {
                    if (mode === '%') val = pctText(n);
                    else if (mode === 'signed') val = signedPct(n);
                    else val = fmt(n);
                }
                var type = kind === 'energy' ? 'energy' : kind === 'distortion' ? 'dist' : 'phys';
                return statTag(type, dmgKindLabel(kind), val, toneKind, n);
            })
            .join('');
    }

    function effectiveArmorHp(hp, reduction) {
        var cut = num(reduction) / 100;
        if (!hp) return 0;
        if (cut >= 0.95) return hp;
        return hp / Math.max(0.05, 1 - cut);
    }

    function cmCounts() {
        var stock = (current && current.countermeasures) || {};
        var decoy = 0;
        var noise = 0;
        var saw = false;
        slotsOf().forEach(function (slot) {
            if (slot.role !== 'countermeasure' && slot.group !== 'countermeasure') return;
            var item = slotItem(slot);
            var ammo = wiki(item).ammunition || {};
            var cap = num(ammo.capacity != null ? ammo.capacity : ammo.initial_capacity);
            var blob = ((item && item.name_en) || '') + ' ' + (slot.itemName || '') + ' ' + (slot.className || '');
            saw = true;
            if (/noise|chaff/i.test(blob)) noise += cap;
            else decoy += cap;
        });
        if (saw && (decoy || noise)) return { decoy: decoy, noise: noise };
        return { decoy: num(stock.decoy), noise: num(stock.noise) };
    }

    function agiTag(label, value, boost, live) {
        var shown = live && value != null ? fmt(value) : value != null ? fmt(0) : '—';
        if (live && boost != null) shown += ' / ' + fmt(boost);
        return statTag('', label, shown);
    }

    function dmgCell(value) {
        return value ? fmt(value) : '—';
    }

    function dmgRow(label, row) {
        row = row || {};
        return (
            '<div class="shp-dmg-row"><i>' +
            esc(label) +
            '</i><b>' +
            dmgCell(row.dps) +
            '</b><b>' +
            dmgCell(row.sustained) +
            '</b><b>' +
            dmgCell(row.alpha) +
            '</b></div>'
        );
    }

    function renderCombatCard(stats) {
        var empVal =
            stats.emp && stats.emp.on
                ? fmt(stats.emp.damage) + (stats.emp.radius ? ' · ' + fmt(stats.emp.radius) + ' m' : '')
                : '—';
        var locn = stats.byLocation || {};
        return (
            '<section class="shp-card shp-combat"><div class="shp-card-head"><h3>' +
            t('伤害', 'Damage') +
            '</h3><span class="shp-mode-tag">' +
            locOr(masterMode === 'nav' ? 'masterMode_NAV' : 'masterMode_SCM', masterMode === 'nav' ? 'NAV' : 'SCM') +
            '</span></div>' +
            '<div class="shp-metrics shp-metrics-3">' +
            metric(t('爆发伤害', 'Burst DPS'), fmt(stats.dps), '', true) +
            metric(t('持续伤害', 'Sustained DPS'), fmt(stats.sustained)) +
            metric(alphaLabel(), fmt(stats.alpha)) +
            '</div>' +
            '<div class="shp-dmg-head"><i></i><b>' +
            esc(t('爆发', 'Burst')) +
            '</b><b>' +
            esc(t('持续', 'Sust.')) +
            '</b><b>' +
            esc(alphaLabel()) +
            '</b></div>' +
            '<div class="shp-dmg-rows">' +
            dmgRow(locOr('ui_ac_ShipDetails_Pilot', 'Pilot'), locn.pilot) +
            dmgRow(locOr('item_SubTypeMannedTurret', 'Manned turret'), locn.mannedTurret) +
            dmgRow(locOr('port_NameSeatRemTurret', 'Remote turret'), locn.remoteOperator) +
            dmgRow(locOr('item_SubTypePDCTurret', 'PDS'), locn.pdc) +
            '</div>' +
            '<div class="shp-side-rows">' +
            kv(locOr('item_TypeMissile', t('导弹', 'Missile')), fmt(stats.missile)) +
            kv(locOr('hud_Label_EMP', 'EMP'), empVal) +
            (stats.emp
                ? kv(
                      t('电磁脉冲充能', 'EMP charge'),
                      (stats.emp.charge != null ? fmt(stats.emp.charge) + ' s' : '—') +
                          (stats.emp.cooldown != null ? ' · ' + fmt(stats.emp.cooldown) + ' s' : '')
                  )
                : '') +
            '</div></section>'
        );
    }

    function gAxisLabel(dir) {
        if (dir === 'forward') return locOr('ui_CIEmoteForward', 'Forward');
        if (dir === 'back') return locOr('ui_CIVehicleDriveBackward', 'Back');
        if (dir === 'left') return locOr('ui_CIEmoteLeft', 'Left');
        if (dir === 'right') return locOr('ui_CIEmoteRight', 'Right');
        if (dir === 'up') return locOr('generic_go_up', 'Up');
        return locOr('generic_go_down', 'Down');
    }

    function gForceAxes(src) {
        src = src || {};
        var axes = {
            forward: num(src.forward),
            back: num(src.back),
            left: num(src.left),
            right: num(src.right),
            up: num(src.up),
            down: num(src.down),
        };
        if (!axes.up && !axes.down && (axes.left || axes.right)) {
            var lateral = Math.max(axes.left, axes.right);
            axes.up = lateral;
            axes.down = lateral;
        }
        return axes;
    }

    function gChartHtml(gForce) {
        if (!gForce) return '';
        return (
            '<div class="shp-gchart">' +
            '<div class="shp-gchart-head"><span>' +
            esc(t('G 值', 'G-force')) +
            '</span><div class="shp-gchart-keys">' +
            '<span class="shp-gchart-key is-base">' +
            esc(t('常规', 'Normal')) +
            '</span><span class="shp-gchart-key is-boost">' +
            esc(locOr('hud_Label_TurboMode_Boost', 'Boost')) +
            '</span></div></div>' +
            '<canvas class="shp-gchart-canvas" id="shpGChart" width="320" height="260" aria-label="' +
            esc(t('G 值', 'G-force')) +
            '"></canvas>' +
            '<div class="shp-gchart-axis">' +
            '<span>X ' +
            esc(gAxisLabel('left')) +
            ' / ' +
            esc(gAxisLabel('right')) +
            '</span><span>Y ' +
            esc(gAxisLabel('down')) +
            ' / ' +
            esc(gAxisLabel('up')) +
            '</span><span>Z ' +
            esc(gAxisLabel('back')) +
            ' / ' +
            esc(gAxisLabel('forward')) +
            '</span></div></div>'
        );
    }

    function projectG(x, y, z) {
        var ang = (42 * Math.PI) / 180;
        return { x: x + z * Math.cos(ang), y: -y - z * Math.sin(ang) };
    }

    function drawGChart(canvas, gForce) {
        if (!canvas || !gForce) return;
        var rect = canvas.getBoundingClientRect();
        var dpr = window.devicePixelRatio || 1;
        var width = Math.max(240, Math.round(rect.width || 320));
        var height = Math.max(210, Math.round(rect.height || 260));
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        var ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        var base = gForceAxes(gForce);
        var boost = gForceAxes(gForce.boost);
        var line = '#5fb8ff';
        var boostLine = '#ff5c5c';
        var ends = [
            { dir: 'right', axis: 'X', vec: [1, 0, 0] },
            { dir: 'left', axis: 'X', vec: [-1, 0, 0] },
            { dir: 'up', axis: 'Y', vec: [0, 1, 0] },
            { dir: 'down', axis: 'Y', vec: [0, -1, 0] },
            { dir: 'forward', axis: 'Z', vec: [0, 0, 1] },
            { dir: 'back', axis: 'Z', vec: [0, 0, -1] },
        ];
        var peak = 0.01;
        ends.forEach(function (item) {
            peak = Math.max(peak, base[item.dir] || 0, boost[item.dir] || 0);
        });
        var pad = 68;
        var minX = Infinity;
        var maxX = -Infinity;
        var minY = Infinity;
        var maxY = -Infinity;
        ends.forEach(function (item) {
            var p = projectG(item.vec[0] * peak, item.vec[1] * peak, item.vec[2] * peak);
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        });
        var scale = Math.min(
            (width - pad * 2) / Math.max(0.2, maxX - minX),
            (height - pad * 2) / Math.max(0.2, maxY - minY)
        );
        var cx = width / 2 - ((minX + maxX) / 2) * scale;
        var cy = height / 2 - ((minY + maxY) / 2) * scale;
        function pt(x, y, z) {
            var p = projectG(x, y, z);
            return { x: cx + p.x * scale, y: cy + p.y * scale };
        }
        function along(item, mag) {
            return pt(item.vec[0] * mag, item.vec[1] * mag, item.vec[2] * mag);
        }
        function strokeLine(a, b, color, width) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        var origin = pt(0, 0, 0);
        ctx.lineCap = 'round';
        ends.forEach(function (item) {
            strokeLine(origin, along(item, peak), 'rgba(232,244,255,0.32)', 1.35);
        });
        ends.forEach(function (item) {
            var g0 = Math.max(0, base[item.dir] || 0);
            var g1 = Math.max(g0, boost[item.dir] || 0);
            var mid = along(item, g0);
            var tip = along(item, g1);
            if (g0 > 0.001) strokeLine(origin, mid, line, 2.6);
            if (g1 - g0 > 0.001) strokeLine(mid, tip, boostLine, 2.8);
        });
        var titleFont = '11px "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
        var numFont = '700 12px "Segoe UI", sans-serif';
        var titleH = 14;
        var numH = 15;
        var gap = 14;
        function labelLines(item) {
            var g0 = Math.max(0, base[item.dir] || 0);
            var g1 = Math.max(g0, boost[item.dir] || 0);
            var extra = g1 - g0 > 0.001;
            var rows = [
                {
                    text: item.axis + ' ' + gAxisLabel(item.dir),
                    font: titleFont,
                    color: 'rgba(200,220,235,0.92)',
                    height: titleH,
                },
                { text: fmt(g0, 2), font: numFont, color: '#e8f4ff', height: numH },
            ];
            if (extra) {
                rows.push({ text: fmt(g1, 2), font: numFont, color: boostLine, height: numH });
            }
            return rows;
        }
        function measureBlock(rows) {
            var w = 0;
            var h = 0;
            rows.forEach(function (row) {
                ctx.font = row.font;
                w = Math.max(w, ctx.measureText(row.text).width);
                h += row.height;
            });
            return { w: w, h: h };
        }
        function drawBlock(rows, left, top) {
            var y = top;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'top';
            rows.forEach(function (row) {
                ctx.font = row.font;
                ctx.fillStyle = row.color;
                ctx.fillText(row.text, left, y);
                y += row.height;
            });
        }
        function paintPair(dirs, mode) {
            var items = ends.filter(function (item) {
                return dirs.indexOf(item.dir) >= 0;
            });
            var packs = items.map(function (item) {
                var rows = labelLines(item);
                return { item: item, rows: rows, size: measureBlock(rows) };
            });
            if (mode === 'y') {
                var maxW = 0;
                packs.forEach(function (pack) {
                    maxW = Math.max(maxW, pack.size.w);
                });
                var left = Math.max(4, Math.min(width - maxW - 4, origin.x - maxW / 2));
                packs.forEach(function (pack) {
                    var end = along(pack.item, peak);
                    var top =
                        pack.item.dir === 'up' ? end.y - gap - pack.size.h : end.y + gap;
                    top = Math.max(4, Math.min(height - pack.size.h - 4, top));
                    drawBlock(pack.rows, left, top);
                });
                return;
            }
            if (mode === 'x') {
                var maxH = 0;
                packs.forEach(function (pack) {
                    maxH = Math.max(maxH, pack.size.h);
                });
                var top = Math.max(4, Math.min(height - maxH - 4, origin.y - maxH / 2));
                packs.forEach(function (pack) {
                    var end = along(pack.item, peak);
                    var left =
                        pack.item.dir === 'left' ? end.x - gap - pack.size.w : end.x + gap;
                    left = Math.max(4, Math.min(width - pack.size.w - 4, left));
                    drawBlock(pack.rows, left, top);
                });
                return;
            }
            packs.forEach(function (pack) {
                var end = along(pack.item, peak);
                var dx = end.x - origin.x;
                var dy = end.y - origin.y;
                var len = Math.hypot(dx, dy) || 1;
                var cx = end.x + (dx / len) * (gap + pack.size.w / 2);
                var cy = end.y + (dy / len) * (gap + pack.size.h / 2);
                var left = Math.max(4, Math.min(width - pack.size.w - 4, cx - pack.size.w / 2));
                var top = Math.max(4, Math.min(height - pack.size.h - 4, cy - pack.size.h / 2));
                drawBlock(pack.rows, left, top);
            });
        }
        paintPair(['up', 'down'], 'y');
        paintPair(['left', 'right'], 'x');
        paintPair(['forward', 'back'], 'z');
    }

    function bindGChart(gForce) {
        var canvas = document.getElementById('shpGChart');
        if (!canvas || !gForce) return;
        function paint() {
            drawGChart(canvas, gForce);
        }
        paint();
        requestAnimationFrame(paint);
    }

    window.addEventListener('resize', function () {
        var canvas = document.getElementById('shpGChart');
        var gForce = lastFlightGForce || (current && current.gForce);
        if (canvas && gForce) drawGChart(canvas, gForce);
    });

    function equippedFlightController() {
        var slot = slotsOf().find(isFlightSlot);
        var item = slotItem(slot);
        return (item && wiki(item).flight_controller) || null;
    }

    function flightAxisBoost(mul) {
        mul = mul || {};
        var x = mul.accel_x || {};
        var y = mul.accel_y || {};
        var z = mul.accel_z || {};
        return {
            forward: num(y.positive) || 1,
            back: num(y.negative) || 1,
            left: num(x.negative) || num(x.positive) || 1,
            right: num(x.positive) || 1,
            up: num(z.positive) || 1,
            down: num(z.negative) || 1,
        };
    }

    function applyFlightBladeToGForce(gForce, mul) {
        if (!gForce) return gForce;
        var axes = gForceAxes(gForce);
        var scale = flightAxisBoost(mul);
        var boost = {};
        Object.keys(axes).forEach(function (key) {
            var base = num(axes[key]);
            boost[key] = base ? Math.round(base * scale[key] * 100) / 100 : base;
        });
        return Object.assign({}, axes, { boost: boost });
    }

    function flightCardState() {
        var fc = equippedFlightController();
        var agi = Object.assign({}, (current && current.agility) || {});
        var boost = Object.assign({}, (current && current.boost) || {});
        var gForce = current && current.gForce;
        var scm = current && current.scm;
        var scmBoost = current && current.scmBoost;
        var scmBoostBack = current && current.scmBoostBack;
        var maxSpeed = current && current.maxSpeed;
        if (fc) {
            if (fc.pitch != null) agi.pitch = num(fc.pitch);
            if (fc.yaw != null) agi.yaw = num(fc.yaw);
            if (fc.roll != null) agi.roll = num(fc.roll);
            if (fc.pitch_boosted != null) agi.pitchBoost = num(fc.pitch_boosted);
            if (fc.yaw_boosted != null) agi.yawBoost = num(fc.yaw_boosted);
            if (fc.roll_boosted != null) agi.rollBoost = num(fc.roll_boosted);
            if (fc.scm_speed != null) scm = num(fc.scm_speed);
            if (fc.boost_speed_forward != null) scmBoost = num(fc.boost_speed_forward);
            if (fc.boost_speed_backward != null) scmBoostBack = num(fc.boost_speed_backward);
            if (fc.max_speed != null) maxSpeed = num(fc.max_speed);
            var cap = fc.boost_capacitor || {};
            if (cap.capacity != null) boost.capacitor = num(cap.capacity);
            if (cap.regen_per_sec != null) boost.regenPerSec = num(cap.regen_per_sec);
            if (cap.regen_delay != null) boost.delay = num(cap.regen_delay);
            if (cap.regen_time != null) boost.regen = num(cap.regen_time);
            if (fc.boost_multiplier) gForce = applyFlightBladeToGForce(gForce, fc.boost_multiplier);
        }
        lastFlightGForce = gForce || null;
        return {
            agility: agi,
            boost: boost,
            gForce: gForce,
            scm: scm,
            scmBoost: scmBoost,
            scmBoostBack: scmBoostBack,
            maxSpeed: maxSpeed,
        };
    }

    function renderFlightCard(stats, agi, fuel, boost, engine, flightBlade, rangeGm) {
        var live = !!engine;
        var flight = flightCardState();
        agi = flight.agility || agi || {};
        boost = flight.boost || boost || {};
        var qtVal = (stats.quantum || '—') + (fuel.spool != null ? ' · ' + fmt(fuel.spool) + ' s' : '');
        var hydro = fuel.hydrogen != null ? fmt(fuel.hydrogen) + ' SCU' : '—';
        var qtFuel =
            (fuel.quantum != null ? fmt(fuel.quantum) + ' SCU' : '—') + (rangeGm ? ' · ' + fmt(rangeGm) + ' Gm' : '');
        var liveBoost = liveBoostRegen(boost);
        var regen =
            (liveBoost.regen != null ? fmt(liveBoost.regen) + ' s' : '—') +
            (liveBoost.delay != null ? ' · ' + fmt(liveBoost.delay) + ' s' : '');
        return (
            '<section class="shp-card shp-flight"><div class="shp-card-head"><h3>' +
            t('飞行', 'Flight') +
            '</h3>' +
            (flightBladeTitle(flightBlade) ? '<span class="shp-mode-tag">' + esc(flightBladeTitle(flightBlade)) + '</span>' : '') +
            '</div>' +
            '<div class="shp-metrics shp-metrics-3">' +
            metric(locOr('hud_pitch', 'Pitch'), live && agi.pitch != null ? fmt(agi.pitch) : '—', live ? fmt(Math.round(liveTurn(agi.pitch, agi.pitchBoost))) : '', true) +
            metric(locOr('hud_yaw', 'Yaw'), live && agi.yaw != null ? fmt(agi.yaw) : '—', live ? fmt(Math.round(liveTurn(agi.yaw, agi.yawBoost))) : '') +
            metric(locOr('dfm_ui_Rolling_Title', 'Roll'), live && agi.roll != null ? fmt(agi.roll) : '—', live ? fmt(Math.round(liveTurn(agi.roll, agi.rollBoost))) : '') +
            '</div>' +
            gChartHtml(flight.gForce) +
            '<div class="shp-side-rows">' +
            kv(locOr('masterMode_SCM', 'SCM'), fmt(flight.scm) + (flight.scmBoost ? ' / ' + fmt(flight.scmBoost) : '')) +
            (flight.scmBoostBack ? kv(t('后退加力', 'Boost back'), fmt(flight.scmBoostBack)) : '') +
            kv(locOr('masterMode_NAV', 'NAV'), flight.maxSpeed != null ? fmt(flight.maxSpeed) : '—') +
            kv(t('加力恢复', 'Boost regen'), regen) +
            kv(t('氢燃料', 'Hydrogen'), hydro) +
            kv(t('量子燃料', 'QT fuel'), qtFuel) +
            kv(groupTitle('quantum', 'Quantum'), qtVal) +
            '</div></section>'
        );
    }

    function renderDefenseCard(stats, armor, shield) {
        var face = shieldFaceTitle(current.shieldFace || (shield && shield.face));
        var armorHp = num(current.armorHp || (armor && armor.health));
        var dr = (armor && armor.damageReduction) || {};
        var sig = (armor && armor.signal) || {};
        var cm = cmCounts();
        return (
            '<section class="shp-card shp-defense"><div class="shp-card-head"><h3>' +
            t('防御', 'Defense') +
            '</h3>' +
            (face ? '<span class="shp-mode-tag">' + esc(face) + '</span>' : '') +
            '</div>' +
            '<div class="shp-metrics shp-metrics-3">' +
            metric(groupTitle('shield', 'Shield') + ' ' + hpLabel(), fmt(stats.shieldHp), '', true) +
            metric(t('回复 /秒', 'Regen /s'), fmt(stats.shieldRegen)) +
            metric(locOr('item_TypeArmor', t('护甲', 'Armor')) + ' ' + hpLabel(), fmt(armorHp)) +
            '</div>' +
            '<div class="shp-def-layer"><div class="shp-def-kicker"><span>' +
            esc(groupTitle('shield', 'Shield')) +
            '</span>' +
            (shield && shield.regenTime != null
                ? '<em>' + t('充满', 'Full') + ' ' + fmt(shield.regenTime) + ' s</em>'
                : '') +
            '</div>' +
            trioHead('', dmgKindLabel('physical'), dmgKindLabel('energy'), dmgKindLabel('distortion')) +
            trio(t('抗性', 'Resistance'), shield && shield.resistance, '%', 'protect') +
            trio(t('吸收', 'Absorption'), shield && shield.absorption, '%', 'protect') +
            '</div>' +
            '<div class="shp-def-layer"><div class="shp-def-kicker"><span>' +
            esc(locOr('item_TypeArmor', t('装甲', 'Armor'))) +
            '</span></div>' +
            trioHead('', dmgKindLabel('physical'), dmgKindLabel('energy'), dmgKindLabel('distortion')) +
            trio(t('偏转', 'Deflection'), armor && armor.deflection, '', 'protect') +
            trio(t('伤害减免', 'Damage reduction'), dr, '%', 'protect') +
            trioVals(
                t('等效生命值', 'Effective HP'),
                fmt(effectiveArmorHp(armorHp, dr.physical)),
                fmt(effectiveArmorHp(armorHp, dr.energy)),
                fmt(effectiveArmorHp(armorHp, dr.distortion))
            ) +
            trioHead('', locPlain('hud_Label_IR', 'IR'), locPlain('hud_Label_EM', 'EM'), locPlain('hud_Label_CS', 'CS')) +
            '<div class="shp-trio"><span>' +
            esc(t('信号', 'Signature')) +
            '</span>' +
            toneCell(signedPct(sig.ir), 'signal', sig.ir) +
            toneCell(signedPct(sig.em), 'signal', sig.em) +
            toneCell(signedPct(sig.cs), 'signal', sig.cs) +
            '</div></div>' +
            '<div class="shp-def-layer"><div class="shp-def-kicker"><span>' +
            esc(cmPanelTitle()) +
            '</span></div><div class="shp-side-rows">' +
            kv(t('诱饵', 'Decoy'), fmt(cm.decoy)) +
            kv(t('噪声', 'Noise'), fmt(cm.noise)) +
            '</div></div></section>'
        );
    }

    function csValue() {
        var cs = (current && current.signature && current.signature.cs) || {};
        var raw = cs[csAxis] != null ? cs[csAxis] : cs.length;
        return num(raw) * armorSignalMul('cs');
    }

    function csLabel() {
        if (csAxis === 'width') return t('宽', 'W');
        if (csAxis === 'height') return t('高', 'H');
        return t('长', 'L');
    }

    function renderRadarImpact(radar) {
        var live = !!(radar && radar.live);
        var pct = num(radar && radar.aimPct);
        return (
            '<div class="shp-coolrow shp-aimrow"><span>' +
            esc(t('瞄准辅助', 'Aim assist')) +
            '</span><div class="shp-bar"><i class="shp-aim-bar" style="width:' +
            pct +
            '%"></i></div><strong class="shp-aim">' +
            esc(fmtAimAssist(radar && radar.aim, live)) +
            '</strong></div>'
        );
    }

    function paintRadarImpact(radar) {
        if (!dashEl) return;
        var live = !!(radar && radar.live);
        var aimEl = dashEl.querySelector('.shp-aim');
        if (aimEl) aimEl.textContent = fmtAimAssist(radar && radar.aim, live);
        var bar = dashEl.querySelector('.shp-aim-bar');
        if (bar) bar.style.width = num(radar && radar.aimPct) + '%';
    }

    function renderDash() {
        var stats = computeStats();
        var img = shipImage(current);
        var dim = current.dimension || {};
        var hullHp = num(current.health);
        var desc = shipDesc(current);
        var hasDesc = !!(desc && desc !== '—');
        var heroBuy = renderHeroPrice();
        dashEl.innerHTML =
            '<section class="shp-card shp-ident"><div class="shp-ident-top">' +
            (img ? '<img class="shp-ident-img" src="' + esc(img) + '" alt="">' : '<div class="shp-ident-img"></div>') +
            '<div class="shp-ident-copy"><div class="shp-ident-titles"><h2>' +
            esc(shipListLabel(current)) +
            '</h2>' +
            (lang === 'cn' && shipNameEnShown(current)
                ? '<p class="shp-ident-en">' + esc(shipNameEnShown(current)) + '</p>'
                : '') +
            '</div><p class="shp-maker">' +
            makerLogoImg(makerLogoOf(current)) +
            '<span>' +
            esc(makerTitle(current)) +
            '</span></p>' +
            '<div class="shp-chips">' +
            [sizeTitle(current), roleTitle(current), crewTitle(current)]
                .filter(Boolean)
                .map(function (chip) {
                    return '<span class="shp-chip">' + esc(chip) + '</span>';
                })
                .join('') +
            '</div></div>' +
            heroBuy.price +
            '</div>' +
            heroBuy.places +
            (hasDesc ? '<div class="shp-ident-desc"><p>' + esc(desc) + '</p></div>' : '') +
            '<div class="shp-ident-foot"><div class="shp-sims">' +
            '<button type="button" class="shp-sim-btn" data-sim="penetration">' +
            t('穿透', 'Penetration') +
            '</button>' +
            '<button type="button" class="shp-sim-btn" data-sim="deflection">' +
            locOr('item_TypeArmor', 'Armor') +
            '</button>' +
            '<button type="button" class="shp-sim-btn" data-sim="travel">' +
            t('航行时间', 'Travel time') +
            '</button></div>' +
            '<div class="shp-ident-hull">' +
            '<div class="shp-ident-hull-rows">' +
            metric(locOr('RN_HullHealth', t('船体健康值', 'Hull HP')), fmt(hullHp), '', true) +
            metric(
                t('尺寸', 'Size'),
                [dim.length, dim.width, dim.height].every(function (n) {
                    return n != null;
                })
                    ? dim.length + ' × ' + dim.width + ' × ' + dim.height + ' m'
                    : '—'
            ) +
            metric(t('质量', 'Mass'), current.mass != null ? fmt(current.mass) + ' kg' : '—') +
            metric(t('货物', 'Cargo'), current.cargo == null ? '—' : fmt(current.cargo) + ' SCU') +
            '</div></div></div></section>' +
            '<section class="shp-card shp-power"><div class="shp-power-head"><h3>' +
            t('电源', 'Power') +
            '</h3><strong class="shp-power-used">' +
            fmt(stats.used) +
            ' / ' +
            fmt(stats.plant) +
            '</strong></div>' +
            '<div class="shp-power-meta"><div class="shp-sigs"><div><span class="shp-mini">' +
            esc(locPlain('hud_Label_IR', 'IR')) +
            '</span><strong class="shp-sig-ir">' +
            fmt(stats.ir) +
            '</strong></div><div><span class="shp-mini">' +
            esc(locPlain('hud_Label_EM', 'EM')) +
            '</span><strong class="shp-sig-em">' +
            fmt(stats.em) +
            '</strong></div><button type="button" class="shp-cs" id="shpCsCycle" title="' +
            t('切换截面轴向', 'Cycle cross-section axis') +
            ' · ' +
            csLabel() +
            '"><span class="shp-mini">' +
            esc(locPlain('hud_Label_CS', 'CS')) +
            '</span><strong>' +
            fmt(csValue()) +
            '</strong></button></div>' +
            '<div class="shp-meters">' +
            '<div class="shp-coolrow' +
            (stats.coolOver ? ' is-over' : '') +
            '"><span>' +
            groupTitle('cooling', 'Cooling') +
            '</span><div class="shp-bar"><i style="width:' +
            stats.coolBarPct +
            '%"></i></div><strong>' +
            fmtCoolPct(stats.coolPct) +
            '</strong></div>' +
            renderRadarImpact(stats.radar) +
            '</div></div>' +
            renderPowerCols() +
            '<div class="shp-power-bar"><div class="shp-modes">' +
            '<button type="button" class="shp-mode' +
            (masterMode === 'scm' ? ' is-on' : '') +
            '" data-mode="scm">' +
            locOr('masterMode_SCM', 'SCM') +
            '</button>' +
            '<button type="button" class="shp-mode' +
            (masterMode === 'nav' ? ' is-on' : '') +
            '" data-mode="nav">' +
            locOr('masterMode_NAV', 'NAV') +
            '</button></div>' +
            '<div class="shp-power-foot">' +
            '<button type="button" class="shp-btn" id="shpShare">' +
            (shareNote || t('分享', 'Share')) +
            '</button>' +
            '<button type="button" class="shp-btn" id="shpReset"' +
            (changed() ? '' : ' disabled') +
            '>' +
            t('恢复原厂', 'Reset loadout') +
            '</button>' +
            '<button type="button" class="shp-btn' +
            (powerPreset === 'auto' ? ' is-on' : '') +
            '" id="shpAutoPower"' +
            (pipsMatchAuto() ? ' disabled' : '') +
            ' title="' +
            esc(
                pipsMatchAuto()
                    ? t('电源已是自动分配', 'Power is already auto-allocated')
                    : t('按战斗优先重新分配电源', 'Fill remaining power for combat')
            ) +
            '">' +
            t('自动分配', 'Auto') +
            '</button>' +
            '</div></div></section>';
        applyPipMotion();
        if (descEl) {
            descEl.hidden = true;
            descEl.innerHTML = '';
        }
        bindIdentDescFit();
    }

    var identDescObs = null;

    function fitIdentDesc() {
        var box = dashEl && dashEl.querySelector('.shp-ident-desc');
        var p = box && box.querySelector('p');
        if (!box || !p || box.clientHeight < 8) return;
        var max = 15.2;
        var min = 10.8;
        var lo = min;
        var hi = max;
        var best = min;
        box.style.overflow = 'hidden';
        p.style.lineHeight = '1.42';
        p.style.fontSize = max + 'px';
        if (p.scrollHeight <= box.clientHeight + 1) return;
        while (hi - lo > 0.2) {
            var mid = (lo + hi) / 2;
            p.style.fontSize = mid + 'px';
            if (p.scrollHeight <= box.clientHeight + 1) {
                best = mid;
                lo = mid;
            } else {
                hi = mid;
            }
        }
        p.style.fontSize = best + 'px';
        if (p.scrollHeight > box.clientHeight + 1) box.style.overflow = 'auto';
    }

    function bindIdentDescFit() {
        var box = dashEl && dashEl.querySelector('.shp-ident-desc');
        if (identDescObs) {
            identDescObs.disconnect();
            identDescObs = null;
        }
        if (!box) return;
        window.requestAnimationFrame(function () {
            fitIdentDesc();
            window.requestAnimationFrame(fitIdentDesc);
        });
        if (window.ResizeObserver) {
            identDescObs = new ResizeObserver(function () {
                fitIdentDesc();
            });
            identDescObs.observe(box);
        }
    }

    function snapshotPips() {
        var snap = {};
        powerColumns().forEach(function (col) {
            var on = state.groupOn[col.id] !== false;
            snap[col.id] = on ? num(state.pips[col.id]) : 0;
        });
        return snap;
    }

    function filledOf(col) {
        return colAssignedPips(col);
    }

    function setPipLevel(colId, level) {
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        if (!col || col.locked) return false;
        var currentLevel = filledOf(col);
        var usedWithout = usedPips() - currentLevel;
        var need = startPips(col);
        var allowed = Math.max(0, Math.min(level, colUsable(col), plantPips() - usedWithout));
        if (allowed > 0 && allowed < need) allowed = 0;
        if (allowed === currentLevel) return false;
        if (!pipMotion) pipMotion = snapshotPips();
        state.pips[colId] = allowed;
        state.groupOn[colId] = allowed >= need && allowed > 0;
        powerPreset = 'custom';
        modeCustom[masterMode] = true;
        modeAlloc[masterMode] = Object.assign({}, state.pips);
        return true;
    }

    function stackOf(colId) {
        var pip = dashEl.querySelector('.shp-pip[data-pcol="' + colId + '"]');
        return pip ? pip.parentElement : null;
    }

    function levelFromPoint(colId, clientY) {
        var stack = stackOf(colId);
        if (!stack) return 0;
        var pips = stack.querySelectorAll('.shp-pip');
        if (!pips.length) return 0;
        var i;
        var rect;
        var level;
        for (i = 0; i < pips.length; i += 1) {
            rect = pips[i].getBoundingClientRect();
            level = Number(pips[i].getAttribute('data-pip')) || 0;
            if (clientY > rect.bottom) return i === 0 ? 0 : Number(pips[i - 1].getAttribute('data-pip')) || 0;
            if (clientY >= rect.top) return level;
        }
        return Number(pips[pips.length - 1].getAttribute('data-pip')) || 0;
    }

    function allowedPipLevel(colId, level) {
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        if (!col) return 0;
        var currentLevel = filledOf(col);
        var usedWithout = usedPips() - currentLevel;
        var need = startPips(col);
        var allowed = Math.max(0, Math.min(level, col.max, plantPips() - usedWithout));
        if (allowed > 0 && allowed < need) return 0;
        return allowed;
    }

    function paintPowerPreview(colId, allowed) {
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        var prevPips = state.pips[colId];
        var prevOn = state.groupOn[colId];
        var need = startPips(col);
        if (allowed > 0 && allowed < need) allowed = 0;
        state.pips[colId] = allowed;
        state.groupOn[colId] = allowed >= need && allowed > 0;
        var stats = computeStats();
        state.pips[colId] = prevPips;
        state.groupOn[colId] = prevOn;
        var usedEl = dashEl.querySelector('.shp-power-used');
        if (usedEl) usedEl.textContent = fmt(Math.max(0, stats.plant - stats.used)) + ' / ' + fmt(stats.plant);
        var irEl = dashEl.querySelector('.shp-sig-ir');
        if (irEl) irEl.textContent = fmt(stats.ir);
        var emEl = dashEl.querySelector('.shp-sig-em');
        if (emEl) emEl.textContent = fmt(stats.em);
        paintRadarImpact(stats.radar);
        var coolRow = dashEl.querySelector('.shp-coolrow:not(.shp-aimrow)');
        if (coolRow) coolRow.classList.toggle('is-over', !!stats.coolOver);
        var coolBar = dashEl.querySelector('.shp-coolrow:not(.shp-aimrow) .shp-bar > i');
        if (coolBar) coolBar.style.width = stats.coolBarPct + '%';
        var coolStrong = dashEl.querySelector('.shp-coolrow:not(.shp-aimrow) strong');
        if (coolStrong) coolStrong.textContent = fmtCoolPct(stats.coolPct);
    }

    function previewPipLevel(colId, level) {
        var stack = stackOf(colId);
        if (!stack) return;
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        if (!col) return;
        var allowed = allowedPipLevel(colId, level);
        var prevPreview = stack.hasAttribute('data-preview')
            ? Number(stack.getAttribute('data-preview'))
            : filledOf(col);
        stack.setAttribute('data-preview', String(allowed));
        stack.querySelectorAll('.shp-pip').forEach(function (pip) {
            var i = Number(pip.getAttribute('data-pip'));
            var on = i <= allowed;
            pip.classList.toggle('is-on', on);
            pip.classList.toggle('is-low', on && allowed < col.max);
            pip.classList.toggle('is-preview', on);
            pip.classList.toggle('is-top', i === allowed && allowed > 0);
            pip.textContent = i === allowed && allowed > 0 ? String(allowed) : '';
            pip.classList.remove('is-rise', 'is-fall');
            if (allowed > prevPreview && i > prevPreview && i <= allowed) {
                pip.style.setProperty('--shp-pip-i', String(i - prevPreview - 1));
                void pip.offsetWidth;
                pip.classList.add('is-rise');
            } else if (allowed < prevPreview && i > allowed && i <= prevPreview) {
                void pip.offsetWidth;
                pip.classList.add('is-fall');
            }
        });
        var count = stack.parentElement.querySelector('.shp-pcount');
        if (count) {
            count.textContent = String(allowed);
            if (allowed !== prevPreview) {
                count.classList.remove('is-tick');
                void count.offsetWidth;
                count.classList.add('is-tick');
            }
        }
        stack.parentElement.classList.add('is-drag');
        paintPowerPreview(colId, allowed);
    }

    function applyPipMotion() {
        if (!pipMotion) return;
        var prev = pipMotion;
        pipMotion = null;
        powerColumns().forEach(function (col) {
            var filled = filledOf(col);
            var before = prev[col.id] || 0;
            var stack = stackOf(col.id);
            if (!stack || filled === before) return;
            stack.querySelectorAll('.shp-pip').forEach(function (pip) {
                var i = Number(pip.getAttribute('data-pip'));
                if (filled > before && i > before && i <= filled) {
                    pip.classList.add('is-rise');
                    pip.style.setProperty('--shp-pip-i', String(i - before - 1));
                } else if (filled < before && i > filled && i <= before) {
                    pip.classList.add('is-fall');
                }
            });
            var count = stack.parentElement.querySelector('.shp-pcount');
            if (count) count.classList.add('is-tick');
        });
        var usedEl = dashEl.querySelector('.shp-power-used');
        if (usedEl) usedEl.classList.add('is-tick');
    }

    function renderPowerCols() {
        return (
            '<div class="shp-pcols">' +
            powerColumns()
                .map(function (col) {
                    var filled = colAssignedPips(col);
                    var on = filled > 0;
                    var usable = colUsable(col);
                    var need = startPips(col);
                    var pips = '';
                    function pipBtn(level, span) {
                        var dead = !col.locked && level > usable;
                        var boot = span > 1;
                        return (
                            '<button type="button" class="shp-pip' +
                            (boot ? ' is-boot' : '') +
                            (level <= filled ? ' is-on' : '') +
                            (level <= filled && filled < usable ? ' is-low' : '') +
                            (level === filled && filled > 0 ? ' is-top' : '') +
                            (dead ? ' is-dead' : '') +
                            '" data-pcol="' +
                            esc(col.id) +
                            '" data-pip="' +
                            level +
                            '"' +
                            (boot ? ' style="--shp-boot:' + span + '"' : '') +
                            ' aria-label="' +
                            esc(
                                boot
                                    ? col.label + ' · ' + t('启动', 'Start') + ' ' + span
                                    : col.label + ' ' + level
                            ) +
                            '"' +
                            (col.locked || dead ? ' disabled' : '') +
                            '>' +
                            (level === filled && filled > 0 ? filled : '') +
                            '</button>'
                        );
                    }
                    if (need > 1) pips += pipBtn(need, need);
                    for (var i = need > 1 ? need + 1 : 1; i <= col.max; i += 1) {
                        pips += pipBtn(i, 1);
                    }
                    return (
                        '<div class="shp-pcol' +
                        (col.locked ? ' is-locked' : on ? '' : ' is-off') +
                        '"><div class="shp-pstack">' +
                        pips +
                        '</div><button type="button" class="shp-pcol-icon" data-ptoggle="' +
                        esc(col.id) +
                        '" aria-label="' +
                        esc(col.label) +
                        '" title="' +
                        esc(col.label) +
                        '">' +
                        icon(col.kind) +
                        '</button><span class="shp-pcount">' +
                        filled +
                        '</span></div>'
                    );
                })
                .join('') +
            '</div>'
        );
    }

    function itemStat(slot, item) {
        if (!item && !slot.itemName) return '';
        if (slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') {
            var shot = weaponMode(item);
            if (!shot) return '';
            var on = slotFraction(slot) > 0;
            return fmt(shot.dps * (on ? gunPowerScale(slot, item) : 0)) + ' ' + dpsLabel();
        }
        if (slot.typeKey === 'shield' && item && wiki(item).shield) {
            return fmt(slotPowered(slot) ? num(wiki(item).shield.max_health) : 0) + ' ' + hpLabel();
        }
        if (slot.typeKey === 'power' && item && wiki(item).power_plant) {
            var gen = num(wiki(item).power_plant.power_segment_generation);
            return fmt(slotSwitchedOn(slot) ? gen : 0) + ' ' + t('电源格', 'pips');
        }
        if (isFlightSlot(slot) && item && wiki(item).flight_controller) {
            var scm = num(wiki(item).flight_controller.scm_speed);
            if (!scm) return '';
            return fmt(scm) + ' ' + locOr('flightHUD_Label_MetersPerSec', 'm/s');
        }
        if (slot.typeKey === 'cooling' && item && wiki(item).cooler) {
            return fmt(coolerEffective(slot, item, num(state.pips[slot.id]))) + t(' /秒', ' /s');
        }
        if (slot.typeKey === 'quantum' && item && wiki(item).quantum_drive && wiki(item).quantum_drive.standard_jump) {
            return wiki(item).quantum_drive.standard_jump.drive_speed_formatted || '';
        }
        if (slot.typeKey === 'ship_missile' && item && wiki(item).missile) {
            return fmt(wiki(item).missile.damage_total);
        }
        if ((slot.role === 'emp' || slot.typeKey === 'ship_emp') && item && wiki(item).emp) {
            return fmt(wiki(item).emp.distortion_damage);
        }
        return '';
    }

    function classTagOf(item) {
        var en = String((item && (item.class_en || item.class || '')) || '').toLowerCase();
        var zh = String((item && (item.class_zh || item.class_short_zh)) || '');
        var blob = en + ' ' + zh;
        var row;
        if (/stealth|隐/.test(blob)) row = { key: 'stealth', cn: '隐', us: 'Stl', tone: 'stl', title: item.class_zh || item.class_en || 'Stealth' };
        else if (/competition|racing|竞/.test(blob)) row = { key: 'race', cn: '竞', us: 'Comp', tone: 'race', title: item.class_zh || item.class_en || 'Competition' };
        else if (/industrial|工/.test(blob)) row = { key: 'ind', cn: '工', us: 'Ind', tone: 'ind', title: item.class_zh || item.class_en || 'Industrial' };
        else if (/military|军/.test(blob)) row = { key: 'mil', cn: '军', us: 'Mil', tone: 'mil', title: item.class_zh || item.class_en || 'Military' };
        else if (/civilian|民/.test(blob)) row = { key: 'civ', cn: '民', us: 'Civ', tone: 'civ', title: item.class_zh || item.class_en || 'Civilian' };
        else return null;
        row.label = lang === 'cn' ? row.cn : row.us;
        return row;
    }

    function classTagHtml(item) {
        var tag = classTagOf(item);
        if (!tag) return '';
        return (
            '<span class="shp-class shp-class--' +
            tag.tone +
            '" title="' +
            esc(tag.title) +
            '">' +
            esc(tag.label) +
            '</span>'
        );
    }

    function gradeLetter(item, slot) {
        var raw = String(
            (item && (item.grade_letter || item.grade)) ||
                (slot && slot.grade) ||
                (wiki(item).grade_letter || wiki(item).grade) ||
                ''
        )
            .trim()
            .toUpperCase();
        return /^[A-D]$/.test(raw) ? raw : '';
    }

    function showsGradeTag(slot) {
        var k = slot && slot.typeKey;
        return (
            k === 'power' ||
            k === 'shield' ||
            k === 'cooling' ||
            k === 'radar' ||
            k === 'quantum' ||
            k === 'jump'
        );
    }

    function isComponentSwapType(typeKey) {
        return (
            typeKey === 'power' ||
            typeKey === 'cooling' ||
            typeKey === 'shield' ||
            typeKey === 'quantum' ||
            typeKey === 'jump' ||
            typeKey === 'radar' ||
            typeKey === 'flight'
        );
    }

    function slotSwappable(slot) {
        if (isFlightSlot(slot)) return true;
        if (!slot || !slot.typeKey) return false;
        if (slot.editable !== false) return true;
        return slot.typeKey === 'ship_emp' || isComponentSwapType(slot.typeKey);
    }

    function cmPanelTitle() {
        return locOr(
            'port_NameCountermeasure',
            locOr('ui_inventory_filter_category_name_vehicle_countermeasure', 'Countermeasures')
        );
    }

    function isCounterSlot(slot) {
        return !!(slot && (slot.role === 'countermeasure' || slot.group === 'countermeasure'));
    }

    function cmSubtitle(slot) {
        if (lang !== 'cn') return slot.label || '';
        var list = slotsOf().filter(isCounterSlot);
        var n = list.indexOf(slot) + 1;
        var key = 'port_NameCountermeasure' + (n < 10 ? '0' + n : String(n));
        return loc[key] || locOr('port_NameCountermeasure', '');
    }

    function gradeTagHtml(item, slot) {
        var g = gradeLetter(item, slot);
        if (!g) return '';
        return (
            '<span class="shp-grade shp-grade--' +
            g.toLowerCase() +
            '" title="' +
            esc(t('等级', 'Grade') + ' ' + g) +
            '">' +
            esc(g) +
            '</span>'
        );
    }

    function comboTagHtml(item, slot) {
        if (!showsGradeTag(slot)) return '';
        var tag = classTagOf(item);
        var g = gradeLetter(item, slot);
        var label = (tag ? tag.label : '') + (g || '');
        if (!label) return '';
        var tone = tag ? ' shp-class--' + tag.tone : '';
        var grade = g ? ' shp-grade--' + g.toLowerCase() : '';
        var title = [tag && tag.title, g ? t('等级', 'Grade') + ' ' + g : ''].filter(Boolean).join(' · ');
        return (
            '<span class="shp-class shp-combo' +
            tone +
            grade +
            '" title="' +
            esc(title) +
            '">' +
            esc(label) +
            '</span>'
        );
    }

    function itemTagsHtml(item, slot, badge) {
        var html = comboTagHtml(item, slot);
        if (badge) html += '<span class="shp-pilot-badge">' + esc(badge) + '</span>';
        if (!html) return '';
        return '<span class="shp-item-tags">' + html + '</span>';
    }

    function itemMeta(slot, item) {
        var bits = [];
        if (slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') {
            var shot = weaponMode(item);
            if (shot) {
                var on = slotFraction(slot) > 0;
                bits.push(alphaLabel() + ' ' + fmt(shot.alpha * (on ? 1 : 0)));
                if (shot.rpm) bits.push(rpmLabel() + ' ' + fmt(shot.rpm));
                if (shot.range) bits.push(fmt(shot.range) + ' m');
                var ammo = wiki(item).ammunition || {};
                if (ammo.speed) bits.push(fmt(ammo.speed) + ' m/s');
            }
        }
        if ((slot.role === 'emp' || slot.typeKey === 'ship_emp') && item && wiki(item).emp) {
            if (wiki(item).emp.emp_radius) bits.push(fmt(wiki(item).emp.emp_radius) + ' m');
            if (wiki(item).emp.charge_duration) bits.push(fmt(wiki(item).emp.charge_duration) + ' s');
        }
        if (slot.typeKey === 'shield' && item && wiki(item).shield) {
            bits.push(fmt(shieldLiveRegen(slot, item)) + t(' /秒', ' /s'));
        }
        if (isFlightSlot(slot) && item && wiki(item).flight_controller) {
            var fcMeta = wiki(item).flight_controller;
            if (fcMeta.boost_speed_forward != null) {
                bits.push(locOr('flightHUD_Label_AFB', 'Boost') + ' ' + fmt(fcMeta.boost_speed_forward));
            }
            if (fcMeta.boost_speed_backward != null) {
                bits.push(t('后推', 'Boost back') + ' ' + fmt(fcMeta.boost_speed_backward));
            }
            if (fcMeta.pitch != null) bits.push(locOr('hud_pitch', 'Pitch') + ' ' + fmt(fcMeta.pitch));
            if (fcMeta.yaw != null) bits.push(locOr('hud_yaw', 'Yaw') + ' ' + fmt(fcMeta.yaw));
            if (fcMeta.roll != null) bits.push(locOr('dfm_ui_Rolling_Title', 'Roll') + ' ' + fmt(fcMeta.roll));
        }
        var use = usageOf(slot, item);
        if (use.max) bits.push(fmt(use.max) + ' ' + t('电源', 'pwr'));
        return bits.filter(Boolean).join(' · ');
    }

    function renderItem(slot, child, badge) {
        var item = slotItem(slot);
        var canSwap = slotSwappable(slot);
        var powered = slotPowered(slot);
        var title = slotTitle(slot);
        var depth = typeof child === 'number' ? child : child ? 1 : 0;
        var tags = itemTagsHtml(item, slot, badge);
        return (
            '<div class="shp-item' +
            (tags ? '' : ' is-plain') +
            (depth ? ' is-child is-nest-' + Math.min(depth, 3) : '') +
            (powered ? '' : ' is-off') +
            '"' +
            (depth ? ' style="--shp-nest:' + depth + '"' : '') +
            '>' +
            sizeTagHtml(slot.size) +
            tags +
            nameBuyBlock(slot, item, title, slotNameSub(slot, item, title), {
                canSwap: canSwap,
                hitClass: 'shp-card-hit',
                nameClass: 'shp-item-name',
                subClass: 'shp-item-sub',
                nameTag: 'span',
            }) +
            '<span class="shp-item-stat">' +
            esc(itemStat(slot, item) || '—') +
            '</span><div class="shp-item-tools">' +
            (slot.typeKey && slot.typeKey !== 'missile_rack' && slot.typeKey !== 'ship_turret' && slot.group !== 'life' && !isFlightSlot(slot)
                ? '<button type="button" class="shp-icon-btn' +
                  (state.powered[slot.id] === false ? ' is-off' : '') +
                  '" data-power="' +
                  esc(slot.id) +
                  '" title="' +
                  t('电源', 'Power') +
                  '">' +
                  icon('power') +
                  '</button>'
                : '<span class="shp-icon-slot"></span>') +
            (canSwap
                ? '<button type="button" class="shp-icon-btn" data-remove="' +
                  esc(slot.id) +
                  '" title="' +
                  t('卸下', 'Remove') +
                  '"><svg class="shp-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
                : '<span class="shp-icon-slot"></span>') +
            '</div></div>'
        );
    }

    function panelIconKind(id) {
        var map = {
            armament: 'weapons',
            ordnance: 'missile',
            quantum: 'quantum',
            shield: 'shields',
            power: 'power',
            cooling: 'cooling',
            radar: 'radar',
            flight: 'engine',
            life: 'life',
            utility: 'engine',
            countermeasure: 'emp',
        };
        return map[id] || '';
    }

    function panel(id, title, body, extra) {
        var kind = panelIconKind(id);
        return (
            '<section class="shp-panel" data-panel="' +
            esc(id) +
            '"><div class="shp-panel-head"><h3>' +
            (kind ? '<span class="shp-panel-ico" aria-hidden="true">' + icon(kind) + '</span>' : '') +
            '<span class="shp-panel-title">' +
            esc(title) +
            '</span></h3>' +
            (extra || '') +
            '</div>' +
            body +
            '</section>'
        );
    }

    function expandBtn(attr, open) {
        var label = open ? t('收起全部', 'Collapse all') : t('展开全部', 'Expand all');
        return (
            '<button type="button" class="shp-icon-btn shp-arm-expand" ' +
            attr +
            '="1" aria-expanded="' +
            (open ? 'true' : 'false') +
            '" aria-label="' +
            esc(label) +
            '" title="' +
            esc(label) +
            '"><svg class="shp-ico' +
            (open ? ' is-open' : '') +
            '" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M512 461.54l-360.6-360.66a45.66 45.66 0 0 0-64.5-.96 45.66 45.66 0 0 0 .9 64.5L478.94 555.74a46.8 46.8 0 0 0 16.32 10.44c1.98.84 4.2.84 6.3 1.38 3.42.72 6.84 1.86 10.44 1.86s6.96-1.08 10.44-1.86c2.04-.54 4.32-.54 6.3-1.38a46.2 46.2 0 0 0 16.32-10.44l391.2-391.26a45.6 45.6 0 0 0 .96-64.5 45.6 45.6 0 0 0-64.44.96L512 461.54z"/><path d="M512 829.1l-360.6-360.66a45.66 45.66 0 0 0-64.5-.96 45.6 45.6 0 0 0 .84 64.56L478.88 923.24a46.8 46.8 0 0 0 16.32 10.44c1.98.84 4.2.84 6.36 1.32 3.42.78 6.84 1.92 10.44 1.92s6.96-1.14 10.38-1.92c2.1-.54 4.32-.54 6.36-1.32a46.2 46.2 0 0 0 16.32-10.44l391.14-391.2a45.6 45.6 0 0 0 1.02-64.56 45.66 45.66 0 0 0-64.5.9L512 829.1z"/></svg></button>'
        );
    }

    function armExpandBtn() {
        return expandBtn('data-arm-expand', armOpen);
    }

    function missileExpandBtn() {
        return expandBtn('data-ordnance-expand', ordnanceOpen);
    }

    function locArmTitle(locn) {
        if (locn === 'mannedTurret') return locOr('item_SubTypeMannedTurret', 'Manned turret');
        if (locn === 'remoteOperator') return locOr('port_NameSeatRemTurret', 'Remote turret');
        if (locn === 'pdc') return locOr('item_SubTypePDCTurret', 'Point Defense Systems');
        if (locn === 'utility') return locOr('item_SubTypeUtility', 'Utility');
        return locOr('ui_ac_ShipDetails_Pilot', 'Pilot');
    }

    function collectArmGimbals(slot) {
        var out = [];
        if (isGimbalSlot(slot)) out.push(slot);
        armKids(slot).forEach(function (kid) {
            if (kid.role === 'mount') out = out.concat(collectArmGimbals(kid));
        });
        return out;
    }

    function collectArmGuns(slot) {
        var out = [];
        if (slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') out.push(slot);
        armKids(slot).forEach(function (kid) {
            out = out.concat(collectArmGuns(kid));
        });
        return out;
    }

    function armUnitSize(unit) {
        var size = num(unit.cat && unit.cat.size);
        unit.gimbals.forEach(function (slot) {
            size = Math.max(size, num(slot.size));
        });
        unit.guns.forEach(function (slot) {
            size = Math.max(size, num(slot.size));
        });
        return size;
    }

    function armFrontRear(slot) {
        var name = String((slot && (slot.label || slot.itemName || slot.id)) || '').toUpperCase();
        if (/FRONT|NOSE/.test(name)) return 0;
        if (/REAR|TAIL/.test(name)) return 2;
        return 1;
    }

    function slotIds(list) {
        return (list || [])
            .map(function (slot) {
                return slot && slot.id;
            })
            .filter(Boolean)
            .join(',');
    }

    function armSlotKey(slot) {
        var item = slotItem(slot);
        return (item && (item.uuid || item.id_item)) || (slot && (slot.className || slot.itemName || slot.id)) || '';
    }

    function armKindKey(slot) {
        if (!slot) return '';
        return String(slot.itemName || slot.typeKey || slot.turretRole || '').toLowerCase();
    }

    function armMergeSig(unit) {
        return [
            unit.locn,
            armUnitSize(unit),
            unit.cat && unit.cat.size != null ? unit.cat.size : '',
            armKindKey(unit.cat) || unit.locn,
            unit.gimbals.length,
            unit.guns.length,
            unit.gimbals.map(armSlotKey).sort().join(','),
            unit.guns.map(armSlotKey).sort().join(','),
        ].join('|');
    }

    function armGunsMixed(unit) {
        var keys = {};
        (unit.guns || []).forEach(function (slot) {
            keys[armSlotKey(slot) || '#empty'] = true;
        });
        return Object.keys(keys).length > 1;
    }

    function mergeArmUnits(units) {
        var out = [];
        units.forEach(function (unit) {
            if (unit.locn === 'pilot') {
                unit.count = 1;
                unit.cats = unit.cat ? [unit.cat] : [];
                out.push(unit);
                return;
            }
            var sig = armMergeSig(unit);
            var prev = out.find(function (row) {
                return row.mergeSig === sig;
            });
            if (prev) {
                prev.count += 1;
                prev.gimbals = prev.gimbals.concat(unit.gimbals);
                prev.guns = prev.guns.concat(unit.guns);
                prev.roots = prev.roots.concat(unit.roots);
                if (unit.cat) prev.cats.push(unit.cat);
                return;
            }
            unit.count = 1;
            unit.cats = unit.cat ? [unit.cat] : [];
            unit.mergeSig = sig;
            out.push(unit);
        });
        return out;
    }

    function buildArmUnits(roots) {
        var units = [];
        var stemMap = {};
        roots.forEach(function (slot) {
            var locn = gunLocation(slot);
            if (locn === 'utility') return;
            var stem = turretStem(slot);
            if (locn === 'mannedTurret' && isGimbalSlot(slot) && stem && !slotByPrefix(stem)) {
                if (!stemMap[stem]) {
                    stemMap[stem] = {
                        locn: locn,
                        cat: null,
                        stem: stem,
                        gimbals: [],
                        guns: [],
                        roots: [],
                    };
                    units.push(stemMap[stem]);
                }
                stemMap[stem].gimbals.push(slot);
                stemMap[stem].guns = stemMap[stem].guns.concat(collectArmGuns(slot));
                stemMap[stem].roots.push(slot);
                return;
            }
            units.push({
                locn: locn,
                cat: isGimbalSlot(slot) && locn === 'pilot' ? null : slot,
                stem: stem,
                gimbals: collectArmGimbals(slot),
                guns: collectArmGuns(slot),
                roots: [slot],
            });
        });
        units.sort(function (a, b) {
            var order = { pilot: 0, mannedTurret: 1, remoteOperator: 2, pdc: 3 };
            var sa = order[a.locn] == null ? 4 : order[a.locn];
            var sb = order[b.locn] == null ? 4 : order[b.locn];
            if (sa !== sb) return sa - sb;
            var fa = armFrontRear(a.cat || a.roots[0]) - armFrontRear(b.cat || b.roots[0]);
            if (fa) return fa;
            return armUnitSize(b) - armUnitSize(a);
        });
        return units;
    }

    function armUnitsForView(roots) {
        var units = buildArmUnits(roots);
        return armOpen ? units : mergeArmUnits(units);
    }

    function armPairs(unit) {
        var splitGuns = function (gimbal, guns) {
            var list = guns || [];
            if (armOpen && list.length) {
                return list.map(function (gun) {
                    return { gimbal: gimbal, guns: [gun] };
                });
            }
            return [{ gimbal: gimbal, guns: list.slice() }];
        };
        if (unit.gimbals.length) {
            var pairs = [];
            unit.gimbals.forEach(function (gimbal) {
                pairs = pairs.concat(splitGuns(gimbal, collectArmGuns(gimbal)));
            });
            return pairs;
        }
        return splitGuns(null, unit.guns);
    }

    function armPairKey(pair) {
        return (
            armSlotKey(pair.gimbal) +
            '>' +
            (pair.guns || [])
                .map(armSlotKey)
                .sort()
                .join('+')
        );
    }

    function armMountCount(unit) {
        var n = Number(unit.count) || 1;
        if (n >= 2) return n;
        if (unit.locn === 'pilot') return 1;
        var pairs = armPairs(unit);
        if (pairs.length < 2) return 1;
        var first = armPairKey(pairs[0]);
        if (!first || !pairs.every(function (pair) { return armPairKey(pair) === first; })) return 1;
        return pairs.length;
    }

    function armBadgeCount(unit) {
        if (armOpen || unit.locn === 'pilot') return 1;
        return armMountCount(unit);
    }

    function armCountHtml(n) {
        var count = Number(n) || 0;
        if (count < 2) return '';
        return '<span class="shp-arm-x">×' + count + '</span>';
    }

    function sizeTagHtml(size) {
        if (size == null || size === '' || size === '—') {
            return '<span class="shp-size is-empty">—</span>';
        }
        return '<span class="shp-size">S' + esc(size) + '</span>';
    }

    function armStatHtml(label, value) {
        if (value == null || value === '' || value === '—') return '';
        return '<span class="shp-arm-stat"><i>' + esc(label) + '</i><b>' + esc(value) + '</b></span>';
    }

    function armToolsHtml(slots) {
        var first = slots[0];
        if (!first) return '';
        var canSwap = slotSwappable(first);
        var ids = slotIds(slots);
        var lockTitle = t('锁定', 'Locked');
        return (
            '<div class="shp-arm-tools">' +
            (first.typeKey !== 'ship_turret' && first.typeKey !== 'missile_rack' && first.group !== 'life'
                ? '<button type="button" class="shp-icon-btn' +
                  (slots.some(function (slot) {
                      return state.powered[slot.id] === false;
                  })
                      ? ' is-off'
                      : '') +
                  '" data-power="' +
                  esc(ids) +
                  '" title="' +
                  t('电源', 'Power') +
                  '">' +
                  icon('power') +
                  '</button>'
                : '') +
            (canSwap
                ? armRemoveHtml(slots)
                : first.typeKey === 'ship_weapon'
                  ? ''
                  : '<span class="shp-icon-btn is-lock" title="' +
                    esc(lockTitle) +
                    '" aria-label="' +
                    esc(lockTitle) +
                    '">' +
                    icon('lock') +
                    '</span>') +
            '</div>'
        );
    }

    function armRemoveHtml(slots) {
        var first = slots && slots[0];
        if (!first) return '';
        var canSwap = slotSwappable(first);
        if (!canSwap) return '';
        return (
            '<button type="button" class="shp-icon-btn shp-arm-remove" data-remove="' +
            esc(slotIds(slots)) +
            '" title="' +
            t('卸下', 'Remove') +
            '"><svg class="shp-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
        );
    }

    function gunAmmoLoad(item) {
        var vw = wiki(item).vehicle_weapon || {};
        var cap = vw.capacitor || {};
        var ammo = wiki(item).ammunition || {};
        return (
            num(ammo.capacity) ||
            num(ammo.initial_capacity) ||
            num(vw.capacity) ||
            num(cap.max_ammo_load) ||
            0
        );
    }

    function gunOverheatSec(item) {
        var heat = wiki(item).vehicle_weapon && wiki(item).vehicle_weapon.heat;
        return heat ? num(heat.overheat_max_time) : 0;
    }

    function gunChargeSec(item, scale) {
        var cap = gunCapacitor(item);
        var load = num(cap && cap.max_ammo_load);
        var regen = num(cap && cap.regen_per_second) * (scale == null ? 1 : scale);
        if (!load || !regen) return 0;
        return load / regen;
    }

    function gunRegenRate(item, scale) {
        var cap = gunCapacitor(item);
        var regen = num(cap && cap.regen_per_second);
        if (!regen) return 0;
        return regen * (scale == null ? 1 : scale);
    }

    function locSec(value) {
        var n = Number(value);
        var shown = !isFinite(n)
            ? String(value)
            : Math.abs(n - Math.round(n)) < 0.05
              ? String(Math.round(n))
              : fmt(n, 1);
        return String(locOr('ui_Seconds', '%i s') || '%i s').replace('%i', shown);
    }

    function gunCombat(guns) {
        var gun = guns[0];
        var item = gun ? slotItem(gun) : null;
        var shot = weaponMode(item) || {};
        var on = gun && slotFraction(gun) > 0;
        var scale = gunPowerScale(gun, item);
        var dps = 0;
        guns.forEach(function (slot) {
            var gItem = slotItem(slot);
            var gShot = weaponMode(gItem);
            if (!gShot) return;
            if (slotFraction(slot) <= 0) return;
            dps += gShot.dps * gunPowerScale(slot, gItem);
        });
        var load = gunAmmoLoad(item);
        var charge = gunChargeSec(item, scale);
        var overheat = gunOverheatSec(item);
        return {
            dps: dps,
            stats:
                armStatHtml(alphaLabel(), on && shot.alpha ? fmt(shot.alpha * scale) : '') +
                armStatHtml(locOr('hud_Label_AmmoCharge', 'Ammo'), load ? fmt(load) : '') +
                (charge
                    ? armStatHtml(locOr('ui_weapons_charge', 'Charge'), locSec(charge))
                    : armStatHtml(
                          locOr('engineering_ui_Warning_overheating', 'Overheat'),
                          on && overheat ? locSec(overheat) : ''
                      )),
        };
    }

    function renderArmCell(kind, unit, slots, title, kicker, stats) {
        var first = slots[0];
        var item = first ? slotItem(first) : null;
        var canSwap = slotSwappable(first);
        var ids = slotIds(slots);
        var size = first ? first.size : armUnitSize(unit);
        var powered = !first || slots.every(slotPowered);
        var nCount = kind === 'gimbal' || kind === 'gun' ? (armOpen ? 1 : slots.length) : slots.length;
        var countHtml = armCountHtml(nCount);
        var sizeTag = sizeTagHtml(size);
        var nameBlock = nameBuyBlock(first, item, title || t('空挂点', 'Empty'), slotNameSub(first, item, title), {
            canSwap: canSwap,
            lockAfterEn: kind === 'gun' && !canSwap,
            group: ids,
        });
        return (
            '<div class="shp-arm-cell is-' +
            kind +
            (powered ? '' : ' is-off') +
            (nCount >= 2 ? ' has-count' : '') +
            '">' +
            '<div class="shp-arm-cell-main">' +
            (kind === 'gun'
                ? '<div class="shp-arm-gun-head">' + countHtml + sizeTag + nameBlock + '</div>'
                : kind === 'gimbal'
                  ? (kicker ? '<span class="shp-arm-kicker">' + esc(kicker) + '</span>' : '') +
                    '<div class="shp-arm-mount-head">' +
                    countHtml +
                    sizeTag +
                    nameBlock +
                    '</div>'
                  : '<div class="shp-arm-cell-top">' +
                    armCountHtml(slots.length) +
                    sizeTag +
                    (kicker ? '<span class="shp-arm-kicker">' + esc(kicker) + '</span>' : '') +
                    '</div>' +
                    nameBlock) +
            (kind === 'gimbal'
                ? '<div class="shp-arm-stats">' +
                  (stats || '') +
                  (canSwap ? armRemoveHtml(slots) : nameLockHtml()) +
                  '</div>'
                : stats
                  ? '<div class="shp-arm-stats">' + stats + '</div>'
                  : '') +
            '</div>' +
            '</div>'
        );
    }

    function turnStatHtml(turn) {
        return armStatHtml(t('转向度/s', 'deg/s'), turn ? fmt(turn) : '');
    }

    function gimbalTurnStats(gimbals) {
        return turnStatHtml(turnOfSlot(gimbals && gimbals[0]));
    }

    function turretTurnOf(unit) {
        var turn = turnOfSlot(unit && unit.cat);
        if (turn) return turn;
        (unit && unit.cats ? unit.cats : []).some(function (slot) {
            turn = turnOfSlot(slot);
            return !!turn;
        });
        return turn || 0;
    }

    function renderGimbalCell(unit, gimbals) {
        var gimbal = gimbals[0];
        if (!gimbal) {
            return (
                '<div class="shp-arm-cell is-gimbal is-empty"><div class="shp-arm-cell-main">' +
                '<div class="shp-arm-mount-head">' +
                sizeTagHtml() +
                '</div></div></div>'
            );
        }
        return renderArmCell(
            'gimbal',
            unit,
            gimbals,
            slotTitle(gimbal),
            locOr('port_NameGimbalMountSlot', 'Gimbal'),
            gimbalTurnStats(gimbals)
        );
    }

    function renderGunCell(unit, guns) {
        var gun = guns[0];
        if (!gun) {
            return (
                '<div class="shp-arm-cell is-gun is-empty"><div class="shp-arm-cell-main">' +
                '<div class="shp-arm-gun-head">' +
                sizeTagHtml() +
                '<strong>' +
                esc(t('空挂点', 'Empty')) +
                '</strong></div></div></div>'
            );
        }
        return renderArmCell('gun', unit, guns, slotTitle(gun), '', gunCombat(guns).stats);
    }

    function renderArmAct(guns) {
        var gun = guns[0];
        if (!gun) return '<div class="shp-arm-cell is-act is-empty"><strong>—</strong></div>';
        var combat = gunCombat(guns);
        var powered = guns.every(slotPowered);
        return (
            '<div class="shp-arm-cell is-act' +
            (powered ? '' : ' is-off') +
            '">' +
            (combat.dps
                ? '<div class="shp-arm-dps"><b>' + esc(fmt(combat.dps)) + '</b><i>' + esc(dpsLabel()) + '</i></div>'
                : '<div class="shp-arm-dps"><b>—</b></div>') +
            armToolsHtml(guns) +
            '</div>'
        );
    }

    function renderPilotCell(unit) {
        return (
            '<div class="shp-arm-cell is-cat">' +
            '<div class="shp-arm-cat-body">' +
            armCountHtml(unit.count || 1) +
            sizeTagHtml(armUnitSize(unit)) +
            '<strong class="shp-arm-name">' +
            esc(locArmTitle('pilot')) +
            '</strong></div></div>'
        );
    }

    function renderTurretCell(unit) {
        var catSlot = unit.cat;
        var title = catSlot ? slotTitle(catSlot) : locArmTitle(unit.locn);
        if (lang === 'cn' && catSlot && !hasCjk(title)) title = locArmTitle(unit.locn);
        var item = catSlot ? slotItem(catSlot) : null;
        var catSlots = unit.cats && unit.cats.length ? unit.cats : catSlot ? [catSlot] : [];
        var turn = turretTurnOf(unit);
        var canSwap = slotSwappable(catSlot);
        return (
            '<div class="shp-arm-cell is-cat' +
            (armBadgeCount(unit) >= 2 ? ' has-count' : '') +
            '">' +
            '<div class="shp-arm-cat-body">' +
            armCountHtml(armBadgeCount(unit)) +
            sizeTagHtml((catSlot && catSlot.size) || armUnitSize(unit)) +
            '<span class="shp-arm-kicker">' +
            esc(locArmTitle(unit.locn)) +
            '</span>' +
            nameBuyBlock(catSlot, item, title, catSlot && slotNameSub(catSlot, item, title), {
                canSwap: canSwap,
                lockAfterEn: !canSwap,
                group: slotIds(catSlots),
            }) +
            '</div>' +
            (turn ? '<div class="shp-arm-stats">' + turnStatHtml(turn) + '</div>' : '') +
            '</div>'
        );
    }

    function armHeadHtml() {
        return (
            '<div class="shp-arm-head">' +
            '<span>' +
            esc(t('类别', 'Type')) +
            '</span><span>' +
            esc(locOr('port_NameGimbalMountSlot', 'Gimbal')) +
            '</span><span>' +
            esc(groupTitle('ship_weapon', t('武器', 'Weapon'))) +
            '</span><span>' +
            esc(dpsLabel()) +
            '</span></div>'
        );
    }

    function renderArmRow(unit) {
        var pilot = unit.locn === 'pilot';
        return (
            '<div class="shp-arm-row ' +
            (pilot ? 'is-pilot' : 'is-turret') +
            '">' +
            (pilot ? renderPilotCell(unit) : renderTurretCell(unit)) +
            renderGimbalCell(unit, unit.gimbals) +
            renderGunCell(unit, unit.guns) +
            renderArmAct(unit.guns) +
            '</div>'
        );
    }

    function renderArmKid(unit, pair) {
        return (
            '<div class="shp-arm-kid">' +
            renderGimbalCell(unit, pair.gimbal ? [pair.gimbal] : []) +
            renderGunCell(unit, pair.guns) +
            renderArmAct(pair.guns) +
            '</div>'
        );
    }

    function renderArmTree(unit) {
        var pairs = armPairs(unit);
        if (armOpen) {
            if (!pairs.length) pairs = [{ gimbal: null, guns: [] }];
            return (
                '<div class="shp-arm-tree">' +
                renderTurretCell(unit) +
                '<div class="shp-arm-tree-kids">' +
                pairs.map(function (pair) {
                    return renderArmKid(unit, pair);
                }).join('') +
                '</div></div>'
            );
        }
        if (pairs.length < 2) return renderArmRow(unit);
        return pairs
            .map(function (pair, i) {
                return (
                    '<div class="shp-arm-row is-turret' +
                    (i ? ' is-cont' : '') +
                    '">' +
                    (i ? '<div class="shp-arm-cell is-cat is-hold" aria-hidden="true"></div>' : renderTurretCell(unit)) +
                    renderGimbalCell(unit, pair.gimbal ? [pair.gimbal] : []) +
                    renderGunCell(unit, pair.guns) +
                    renderArmAct(pair.guns) +
                    '</div>'
                );
            })
            .join('');
    }

    function renderArmUnit(unit) {
        if (unit.locn === 'pilot') return renderArmRow(unit);
        if (armOpen || armGunsMixed(unit)) return renderArmTree(unit);
        return renderArmRow(unit);
    }

    function missileGroups(missiles) {
        var map = {};
        var order = [];
        (missiles || []).forEach(function (slot) {
            var key = armSlotKey(slot);
            if (!map[key]) {
                map[key] = [];
                order.push(map[key]);
            }
            map[key].push(slot);
        });
        return order;
    }

    function missileRackSig(rack, missiles) {
        return [
            armSlotKey(rack),
            rack && rack.size != null ? rack.size : '',
            (missiles || []).length,
            (missiles || []).map(armSlotKey).sort().join(','),
        ].join('|');
    }

    function buildMissileUnits() {
        var units = slotsOf()
            .filter(function (slot) {
                return slot.typeKey === 'missile_rack';
            })
            .map(function (rack) {
                var missiles = childrenOf(rack.id);
                return {
                    rack: rack,
                    racks: [rack],
                    missiles: missiles,
                    count: 1,
                    sig: missileRackSig(rack, missiles),
                };
            });
        if (ordnanceOpen) return units;
        var out = [];
        units.forEach(function (unit) {
            var prev = out.find(function (row) {
                return row.sig === unit.sig;
            });
            if (prev) {
                prev.count += 1;
                prev.racks = prev.racks.concat(unit.racks);
                prev.missiles = prev.missiles.concat(unit.missiles);
                return;
            }
            out.push(unit);
        });
        return out;
    }

    function missileHeadHtml() {
        return (
            '<div class="shp-arm-head is-missile">' +
            '<span>' +
            esc(locOr('port_NameMissileRack', t('导弹架', 'Missile rack'))) +
            '</span><span>' +
            esc(locOr('item_TypeMissile', t('导弹', 'Missile'))) +
            '</span><span></span></div>'
        );
    }

    function renderMissileRackCell(unit) {
        var rack = unit.rack;
        var title = rack ? slotTitle(rack) : locOr('port_NameMissileRack', t('导弹架', 'Missile rack'));
        var item = rack ? slotItem(rack) : null;
        var canSwap = rack && rack.typeKey && rack.editable !== false;
        return (
            '<div class="shp-arm-cell is-cat' +
            ((unit.count || 1) >= 2 ? ' has-count' : '') +
            '">' +
            '<div class="shp-arm-cat-body">' +
            armCountHtml(unit.count || 1) +
            sizeTagHtml(rack && rack.size) +
            nameBuyBlock(rack, item, title, rack && slotNameSub(rack, item, title), {
                canSwap: canSwap,
                lockAfterEn: !canSwap,
                group: slotIds(unit.racks),
            }) +
            '</div>' +
            (canSwap ? '<div class="shp-arm-stats">' + armRemoveHtml(unit.racks) + '</div>' : '') +
            '</div>'
        );
    }

    function renderMissileCell(slots) {
        var first = slots[0];
        if (!first) return '<div class="shp-arm-cell is-empty"><strong>' + esc(t('空挂点', 'Empty')) + '</strong></div>';
        var item = slotItem(first);
        var title = slotTitle(first);
        var canSwap = slotSwappable(first);
        var powered = slots.every(slotPowered);
        return (
            '<div class="shp-arm-cell is-miss' +
            (powered ? '' : ' is-off') +
            (slots.length >= 2 ? ' has-count' : '') +
            '"><div class="shp-arm-cat-body">' +
            armCountHtml(slots.length) +
            sizeTagHtml(first.size) +
            nameBuyBlock(first, item, title || t('空挂点', 'Empty'), slotNameSub(first, item, title), {
                canSwap: canSwap,
                group: slotIds(slots),
            }) +
            '</div></div>'
        );
    }

    function renderMissileAct(slots) {
        var first = slots[0];
        if (!first) return '<div class="shp-arm-cell is-act is-empty"><strong>—</strong></div>';
        var item = slotItem(first);
        var dmg = itemStat(first, item);
        var powered = slots.every(slotPowered);
        return (
            '<div class="shp-arm-cell is-act' +
            (powered ? '' : ' is-off') +
            '">' +
            (dmg
                ? '<div class="shp-arm-dps"><b>' + esc(dmg) + '</b></div>'
                : '<div class="shp-arm-dps"><b>—</b></div>') +
            armToolsHtml(slots) +
            '</div>'
        );
    }

    function renderMissileUnit(unit) {
        var groups = ordnanceOpen
            ? (unit.missiles || []).map(function (slot) {
                  return [slot];
              })
            : missileGroups(unit.missiles);
        if (!groups.length) groups = [[]];
        return groups
            .map(function (slots, i) {
                return (
                    '<div class="shp-arm-row is-missile' +
                    (i ? ' is-cont' : '') +
                    '">' +
                    (i ? '<div class="shp-arm-cell is-cat is-hold" aria-hidden="true"></div>' : renderMissileRackCell(unit)) +
                    renderMissileCell(slots) +
                    renderMissileAct(slots) +
                    '</div>'
                );
            })
            .join('');
    }

    function renderLoadout() {
        var html = '';
        var mounts = slotsOf().filter(function (slot) {
            if (slot.role !== 'mount') return false;
            return !slotsOf().some(function (other) {
                return other.role === 'mount' && other !== slot && nestedUnder(slot, other);
            });
        });
        var gunsLoose = slotsOf().filter(function (slot) {
            return (slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') && !slot.parentId && !slotsOf().some(function (other) {
                return other.role === 'mount' && nestedUnder(slot, other);
            });
        });
        var roots = mounts.concat(gunsLoose);
        var utilRoots = roots.filter(function (slot) {
            return gunLocation(slot) === 'utility';
        });
        var armRoots = roots.filter(function (slot) {
            return gunLocation(slot) !== 'utility';
        });
        var armBody = armUnitsForView(armRoots)
            .map(renderArmUnit)
            .join('');
        slotsOf()
            .filter(function (slot) {
                return slot.role === 'emp' || slot.typeKey === 'ship_emp';
            })
            .forEach(function (emp) {
                armBody += renderItem(emp, false);
            });
        html += panel(
            'armament',
            groupTitle('ship_weapon', t('武器', 'Armament')),
            armBody ? armHeadHtml() + armBody : '<p class="shp-empty">' + t('没有武器挂点', 'No weapons') + '</p>',
            armExpandBtn()
        );

        var missileUnits = buildMissileUnits();
        if (missileUnits.length) {
            html += panel(
                'ordnance',
                locOr('item_TypeMissile', t('导弹', 'Ordnance')),
                missileHeadHtml() + missileUnits.map(renderMissileUnit).join(''),
                missileExpandBtn()
            );
        }

        var quantum = slotsOf().filter(function (slot) {
            return slot.group === 'quantum';
        });
        if (quantum.length) {
            html += panel(
                'quantum',
                groupTitle('quantum', 'Quantum'),
                quantum
                    .map(function (slot) {
                        return renderItem(slot, !!slot.parentId);
                    })
                    .join('')
            );
        }

        [
            ['shield', groupTitle('shield', 'Shields')],
            ['power', groupTitle('power', 'Power plant')],
            ['cooling', groupTitle('cooling', 'Coolers')],
            ['radar', groupTitle('radar', 'Radar')],
            ['flight', locOr('item_SubTypeFlightBlade', groupTitle('flight', 'Flight blades'))],
        ].forEach(function (row) {
            var list = slotsOf().filter(function (slot) {
                if (row[0] === 'flight') return isFlightSlot(slot);
                return slot.typeKey === row[0];
            });
            if (!list.length) return;
            html += panel(
                row[0],
                row[1],
                list
                    .map(function (slot) {
                        return renderItem(slot, false);
                    })
                    .join('')
            );
        });

        var life = slotsOf().filter(function (slot) {
            return slot.group === 'life';
        });
        if (life.length) {
            html += panel(
                'life',
                locOr('item_TypeLifeSupportGenerator', t('维生系统', 'Life support')),
                life
                    .map(function (slot) {
                        return renderItem(slot, false);
                    })
                    .join('')
            );
        }

        if (utilRoots.length) {
            html += panel(
                'utility',
                locArmTitle('utility'),
                utilRoots
                    .map(function (slot) {
                        var html = renderItem(slot, false);
                        childrenOf(slot.id).forEach(function (kid) {
                            html += renderItem(kid, 1);
                            childrenOf(kid.id).forEach(function (grand) {
                                html += renderItem(grand, 2);
                            });
                        });
                        return html;
                    })
                    .join('')
            );
        }
        var counters = slotsOf().filter(isCounterSlot);
        if (counters.length) {
            html += panel(
                'countermeasure',
                cmPanelTitle(),
                counters
                    .map(function (slot) {
                        return renderItem(slot, false);
                    })
                    .join('')
            );
        }
        var stats = computeStats();
        var agi = current.agility || {};
        var fuel = current.fuel || {};
        var boost = current.boost || {};
        var rangeGm = fuel.range ? fuel.range / 1e9 : 0;
        var flightBlade = slotsOf().find(isFlightSlot);
        loadoutEl.innerHTML =
            '<div class="shp-loadout-main">' +
            html +
            '</div><aside class="shp-loadout-side">' +
            renderCombatCard(stats) +
            renderDefenseCard(stats, current.armor || {}, current.shield || {}) +
            renderFlightCard(stats, agi, fuel, boost, stats.engine, flightBlade, rangeGm) +
            '</aside>';
    }

    function packLoadout() {}

    function pelletDamage(item) {
        var ammo = wiki(item).ammunition || {};
        var map = ammo.impact_damage_map || {};
        var shot = weaponMode(item) || {};
        var pellets = shot.pellets || 1;
        var physical = num(map.physical);
        var energy = num(map.energy);
        var distortion = num(map.distortion);
        if (!physical && !energy && !distortion) {
            var family = weaponFamily(item);
            var alpha = num(shot.alpha) / pellets;
            if (family === 'energy') energy = alpha;
            else if (family === 'distortion') distortion = alpha;
            else physical = alpha;
        }
        return {
            physical: physical,
            energy: energy,
            distortion: distortion,
            pellets: pellets,
        };
    }

    function pierceResult(item, armor, shieldPct, shield) {
        var def = (armor && armor.deflection) || {};
        var pellet = pelletDamage(item);
        var shielded = num(shieldPct) > 0;
        var absorb = (shield && shield.absorption) || {};
        function soaked(alpha, pct) {
            if (!shielded) return alpha;
            var cut = num(pct) / 100;
            if (cut >= 1) return 0;
            if (cut <= 0) return alpha;
            return alpha * (1 - cut);
        }
        var tracks = [];
        if (pellet.physical > 0) {
            tracks.push({
                type: 'physical',
                alpha: soaked(pellet.physical, absorb.physical),
                deflect: num(def.physical),
                blocked: false,
            });
        }
        if (pellet.energy > 0) tracks.push({ type: 'energy', alpha: pellet.energy, deflect: num(def.energy), blocked: shielded });
        if (pellet.distortion > 0) tracks.push({ type: 'distortion', alpha: pellet.distortion, deflect: 0, blocked: shielded });
        var live = tracks.filter(function (row) {
            return !row.blocked;
        });
        if (!live.length) {
            var blocked = tracks[0] || { type: '', alpha: 0 };
            return { pierce: false, blocked: tracks.length > 0, type: blocked.type, alpha: blocked.alpha, deflect: 0, gap: -1 };
        }
        var best = null;
        live.forEach(function (row) {
            row.gap = row.alpha - row.deflect;
            row.pierce = row.gap > 0;
            row.blocked = false;
            if (!best || (row.pierce && !best.pierce) || row.gap > best.gap) best = row;
        });
        return best;
    }

    function pierceLabel(hit) {
        if (hit && hit.blocked) return t('护盾挡住', 'Shielded');
        if (hit && hit.pierce) return t('穿透', 'Pierce');
        return t('偏转', 'Deflect');
    }

    function pierceClass(hit) {
        if (hit && hit.pierce) return 'is-pierce';
        return 'is-hold';
    }

    function equippedGuns() {
        return slotsOf()
            .filter(function (slot) {
                return (slot.typeKey === 'ship_weapon' || slot.typeKey === 'mining_laser') && slotFraction(slot) > 0;
            })
            .map(function (slot) {
                return { slot: slot, item: slotItem(slot) };
            })
            .filter(function (row) {
                return row.item;
            });
    }

    function quantumProfile() {
        var item = null;
        slotsOf().some(function (slot) {
            if (slot.typeKey !== 'quantum') return false;
            item = slotItem(slot);
            return !!item;
        });
        var qd = wiki(item).quantum_drive || {};
        var jump = qd.standard_jump || {};
        var fuel = (current && current.fuel) || {};
        var speed = num(jump.drive_speed) || num(fuel.speed);
        var spool = jump.spool_up_time != null ? num(jump.spool_up_time) : num(fuel.spool);
        var published = qd.travel_time_10gm || {};
        return {
            name: item ? itemTitle(item, item.name_en) : '',
            speed: speed,
            spool: spool,
            accel1: num(jump.stage_one_accel_rate),
            accel2: num(jump.stage_two_accel_rate),
            travel10: published.seconds != null ? num(published.seconds) : 0,
            rangeM: num(fuel.range),
            stockSpeed: num(fuel.speed),
        };
    }

    function quantumCruiseSeconds(gm, speed, accel1, accel2) {
        var distance = Math.max(0, num(gm));
        var stageOne = num(accel1) / 1000;
        var stageTwo = num(accel2) / 1000;
        var cruise = num(speed) / 1000;
        if (!cruise || !stageOne || !stageTwo || stageOne === stageTwo) return 0;
        var metres = distance * 1e6;
        var slack =
            metres - (4 * Math.pow(cruise, 2) * (2 * stageOne + stageTwo)) / (3 * Math.pow(stageOne + stageTwo, 2));
        var seconds;
        if (slack < 0) {
            var curve =
                (3 * Math.pow(stageTwo - stageOne, 2) * Math.pow(stageOne + stageTwo, 2) * metres) /
                    (8 * Math.pow(cruise, 2) * Math.pow(stageOne, 3)) -
                1;
            var root;
            if (curve > 1) {
                var log = -Math.log(curve - Math.sqrt(Math.pow(curve, 2) - 1));
                root = 0.5 * (Math.exp(-log / 3) + Math.exp(log / 3));
                seconds = ((4 * stageOne * cruise) / (Math.pow(stageTwo, 2) - Math.pow(stageOne, 2))) * (2 * root - 1);
            } else {
                seconds =
                    ((4 * stageOne * cruise) / (Math.pow(stageTwo, 2) - Math.pow(stageOne, 2))) *
                    (2 * Math.cos((1 / 3) * Math.acos(curve)) - 1);
            }
        } else {
            seconds =
                (4 * cruise) / (stageOne + stageTwo) +
                metres / cruise -
                (4 * cruise * (2 * stageOne + stageTwo)) / (3 * Math.pow(stageOne + stageTwo, 2));
        }
        if (!isFinite(seconds) || seconds < 0) return 0;
        return seconds;
    }

    function travelSeconds(profile, gm) {
        var distance = Math.max(0, num(gm));
        var cruise = quantumCruiseSeconds(distance, profile.speed, profile.accel1, profile.accel2);
        if (!cruise && profile.travel10 > 0) cruise = profile.travel10 * (distance / 10);
        if (!cruise && profile.speed) cruise = (distance * 1e9) / profile.speed;
        return num(profile.spool) + cruise;
    }

    function fmtDuration(seconds) {
        var total = Math.max(0, num(seconds));
        var hours = Math.floor(total / 3600);
        var minutes = Math.floor((total % 3600) / 60);
        var secs = total % 60;
        var bits = [];
        if (hours) bits.push(lang === 'cn' && loc.ui_Hours ? loc.ui_Hours.replace('%i', String(hours)) : hours + ' h');
        if (minutes) bits.push(lang === 'cn' && loc.ui_Minutes ? loc.ui_Minutes.replace('%i', String(minutes)) : minutes + ' min');
        if (!hours) bits.push(fmt(secs, 1) + ' s');
        return bits.join(' ') || '0 s';
    }

    function travelRangeGm(profile) {
        return profile && profile.rangeM ? profile.rangeM / 1e9 : 0;
    }

    function travelSliderMax(profile) {
        return Math.max(50, travelRangeGm(profile) || 0, Number(simDistance) || 0, 10);
    }

    function paintTravelReadout() {
        var profile = quantumProfile();
        var rangeGm = travelRangeGm(profile);
        var total = travelSeconds(profile, simDistance);
        var cruise = Math.max(0, total - (profile.spool || 0));
        var driveChanged = profile.speed && profile.stockSpeed && Math.abs(profile.speed - profile.stockSpeed) > 1;
        var totalEl = document.getElementById('shpTravelTotal');
        var cruiseEl = document.getElementById('shpTravelCruise');
        var spoolEl = document.getElementById('shpTravelSpool');
        var speedEl = document.getElementById('shpTravelSpeed');
        var noteEl = document.getElementById('shpTravelNote');
        var rangeEl = document.getElementById('shpSimDistanceRange');
        if (totalEl) totalEl.textContent = total ? fmtDuration(total) : '—';
        if (cruiseEl) cruiseEl.textContent = total ? fmtDuration(cruise) : '—';
        if (spoolEl) spoolEl.textContent = fmt(profile.spool) + ' s';
        if (speedEl) speedEl.textContent = profile.speed ? fmt(profile.speed / 1e6, 1) + ' Mm/s' : '—';
        if (rangeEl) {
            var sliderMax = travelSliderMax(profile);
            rangeEl.max = String(sliderMax);
            rangeEl.value = String(simDistance || 0);
            rangeEl.style.setProperty(
                '--pct',
                sliderMax > 0 ? Math.max(0, Math.min(100, (num(simDistance) / sliderMax) * 100)) + '%' : '0%'
            );
        }
        Array.prototype.forEach.call(document.querySelectorAll('[data-sim-distance]'), function (btn) {
            btn.classList.toggle('is-on', Number(simDistance) === Number(btn.getAttribute('data-sim-distance')));
        });
        if (noteEl) {
            noteEl.textContent =
                (profile.name ? profile.name + ' · ' : '') +
                t('最大航程', 'Max range') +
                ' ' +
                (rangeGm ? fmt(rangeGm) + ' Gm' : '—') +
                (rangeGm && simDistance > rangeGm ? ' · ' + t('超出当前航程', 'Beyond current range') : '') +
                (driveChanged
                    ? ' · ' + t('驱动器已更换，航程仍按本船原厂量子燃料估算', 'Drive changed; range still uses this ship’s stock quantum fuel')
                    : '');
        }
    }

    function sizeButtons() {
        return ['', '1', '2', '3', '4', '5', '6']
            .map(function (size) {
                return (
                    '<button type="button" data-sim-size="' +
                    size +
                    '"' +
                    (simSize === size ? ' class="is-on"' : '') +
                    '>' +
                    (size ? 'S' + size : t('全部', 'All')) +
                    '</button>'
                );
            })
            .join('');
    }

    function hitButtons() {
        return [
            ['', t('不限结果', 'Any result')],
            ['pierce', t('穿透', 'Pierce')],
            ['hold', t('未穿透', 'Held')],
        ]
            .map(function (row) {
                return (
                    '<button type="button" data-sim-hit="' +
                    row[0] +
                    '"' +
                    (simHit === row[0] ? ' class="is-on"' : '') +
                    '>' +
                    row[1] +
                    '</button>'
                );
            })
            .join('');
    }

    function shieldButtons() {
        return [
            ['0', t('护盾关闭', 'Shields down')],
            ['100', t('护盾在线', 'Shields up')],
        ]
            .map(function (row) {
                return (
                    '<button type="button" data-sim-shield="' +
                    row[0] +
                    '"' +
                    (String(simShield > 0 ? 100 : 0) === row[0] ? ' class="is-on"' : '') +
                    '>' +
                    row[1] +
                    '</button>'
                );
            })
            .join('');
    }

    function bestGunHit(armor, shield) {
        var hit = null;
        var gunName = '';
        equippedGuns().forEach(function (gun) {
            var result = pierceResult(gun.item, armor, simShield, shield);
            var better =
                !hit ||
                (!result.blocked && hit.blocked) ||
                (result.blocked === hit.blocked && result.pierce && !hit.pierce) ||
                (result.blocked === hit.blocked && result.pierce === hit.pierce && result.gap > hit.gap);
            if (better) {
                hit = result;
                gunName = itemTitle(gun.item, gun.item.name_en);
            }
        });
        return { hit: hit, gunName: gunName };
    }

    function renderSim() {
        if (!simKind || !current) return;
        if (simKind === 'penetration') {
            simTitle.textContent = t('穿透', 'Penetration');
            simLead.textContent = t(
                '用当前挂载武器的单发伤害，对比目标船体的物理/能量偏转。护盾在线时，能量弹打不进装甲。畸变不计入船体穿透。',
                'Compares each equipped gun’s pellet with the target’s physical and energy deflection. Energy stays off the hull while shields hold. Distortion is not counted as hull penetration.'
            );
            var rows = ships
                .filter(function (ship) {
                    if (simSize && String(ship.sizeRank || '') !== simSize) return false;
                    if (!simQuery) return true;
                    return shipSearchHay(ship).indexOf(simQuery) !== -1;
                })
                .map(function (ship) {
                    var picked = bestGunHit(ship.armor || {}, ship.shield || {});
                    return { ship: ship, hit: picked.hit, gunName: picked.gunName };
                })
                .filter(function (row) {
                    if (simHit === 'pierce') return row.hit && row.hit.pierce;
                    if (simHit === 'hold') return !(row.hit && row.hit.pierce);
                    return true;
                })
                .sort(function (a, b) {
                    return num(b.hit && b.hit.gap) - num(a.hit && a.hit.gap);
                });
            var pierced = rows.filter(function (row) {
                return row.hit && row.hit.pierce;
            }).length;
            simBody.innerHTML =
                '<div class="shp-sim-tools">' +
                '<label>' +
                t('目标舰船', 'Target ship') +
                '<input type="search" id="shpSimQuery" value="' +
                esc(simQuery) +
                '" placeholder="' +
                t('搜索舰船', 'Search ships') +
                '"></label>' +
                '<div class="shp-sim-field"><span>' +
                t('目标护盾', 'Target shield') +
                '</span><div class="shp-sim-seg" role="group">' +
                shieldButtons() +
                '</div></div></div>' +
                '<div class="shp-sim-field shp-sim-sizes-wrap"><span>' +
                t('尺寸', 'Size') +
                '</span><div class="shp-sim-seg" role="group">' +
                sizeButtons() +
                '</div></div>' +
                '<div class="shp-sim-tabs" role="tablist">' +
                hitButtons() +
                '</div>' +
                '<p class="shp-sim-summary">' +
                t('当前列表', 'This list') +
                ' ' +
                rows.length +
                ' · ' +
                t('穿透', 'Pierce') +
                ' ' +
                pierced +
                ' · ' +
                t('未穿透', 'Held') +
                ' ' +
                (rows.length - pierced) +
                '</p>' +
                '<div class="shp-sim-head"><span>' +
                t('舰船', 'Ship') +
                '</span><span>' +
                t('单发 / 偏转', 'Alpha / deflection') +
                '</span><span>' +
                t('结果', 'Result') +
                '</span></div>' +
                '<div class="shp-sim-list">' +
                (rows.length
                    ? rows
                          .map(function (row) {
                              return (
                                  '<div class="shp-sim-row"><div><strong>' +
                                  esc(shipListLabel(row.ship)) +
                                  '</strong><span>' +
                                  esc(lang === 'cn' ? row.ship.name : makerTitle(row.ship)) +
                                  (sizeTitle(row.ship) ? ' · ' + sizeTitle(row.ship) : '') +
                                  (row.gunName ? ' · ' + esc(row.gunName) : '') +
                                  '</span></div><div>' +
                                  fmt(row.hit && row.hit.alpha) +
                                  '<span>' +
                                  esc(dmgKindLabel((row.hit && row.hit.type) || 'physical')) +
                                  ' · ' +
                                  fmt(row.hit && row.hit.deflect) +
                                  '</span></div><div class="' +
                                  pierceClass(row.hit) +
                                  '">' +
                                  pierceLabel(row.hit) +
                                  '</div></div>'
                              );
                          })
                          .join('')
                    : '<p class="shp-empty">' + t('没有匹配的舰船', 'No matching ships') + '</p>') +
                '</div>' +
                '<p class="shp-sim-note">' +
                t('单发高于对应偏转才会穿透。打开时先看同尺寸舰船，点“全部”可看其他尺寸。', 'A pellet pierces when it beats the matching deflection. Same-size ships are shown first; All lists every size.') +
                '</p>';
            return;
        }
        if (simKind === 'deflection') {
            simTitle.textContent = locOr('item_TypeArmor', 'Armor');
            simLead.textContent = t(
                '用每把武器的单发伤害，对比本船物理/能量偏转。护盾在线时，能量弹打不进装甲。畸变不计入船体穿透。',
                'Compares each weapon pellet with this ship’s physical and energy deflection. Energy stays off the hull while shields hold. Distortion is not counted as hull penetration.'
            );
            var armorNow = current.armor || { deflection: {} };
            var list = weaponPool
                .filter(function (item) {
                    if (simSize && String(item.size) !== simSize) return false;
                    if (!simQuery) return true;
                    return [item.name_en, item.name_zh, itemTitle(item, item.name_en)].join(' ').toLowerCase().indexOf(simQuery) !== -1;
                })
                .map(function (item) {
                    return { item: item, hit: pierceResult(item, armorNow, simShield, current.shield || {}) };
                })
                .filter(function (row) {
                    if (simHit === 'pierce') return row.hit && row.hit.pierce;
                    if (simHit === 'hold') return !(row.hit && row.hit.pierce);
                    return true;
                })
                .sort(function (a, b) {
                    var pierceDelta = (b.hit && b.hit.pierce ? 1 : 0) - (a.hit && a.hit.pierce ? 1 : 0);
                    if (pierceDelta) return pierceDelta;
                    var sizeDelta = num(a.item.size) - num(b.item.size);
                    if (sizeDelta) return sizeDelta;
                    return num(b.hit && b.hit.gap) - num(a.hit && a.hit.gap);
                });
            var weaponPierced = list.filter(function (row) {
                return row.hit && row.hit.pierce;
            }).length;
            simBody.innerHTML =
                '<div class="shp-sim-metrics">' +
                '<div class="shp-metric"><span>' +
                dmgKindLabel('physical') +
                '</span><strong>' +
                fmt(armorNow.deflection && armorNow.deflection.physical) +
                '</strong></div>' +
                '<div class="shp-metric"><span>' +
                dmgKindLabel('energy') +
                '</span><strong>' +
                fmt(armorNow.deflection && armorNow.deflection.energy) +
                '</strong></div>' +
                '<div class="shp-metric"><span>' +
                locOr('item_TypeArmor', t('护甲', 'Armor')) +
                ' ' +
                hpLabel() +
                '</span><strong>' +
                fmt(armorNow.health) +
                '</strong></div></div>' +
                '<div class="shp-sim-tools">' +
                '<label>' +
                t('武器', 'Weapon') +
                '<input type="search" id="shpSimQuery" value="' +
                esc(simQuery) +
                '" placeholder="' +
                t('搜索武器', 'Search weapons') +
                '"></label>' +
                '<div class="shp-sim-field"><span>' +
                t('本船护盾', 'This shield') +
                '</span><div class="shp-sim-seg" role="group">' +
                shieldButtons() +
                '</div></div></div>' +
                '<div class="shp-sim-field shp-sim-sizes-wrap"><span>' +
                t('尺寸', 'Size') +
                '</span><div class="shp-sim-seg" role="group">' +
                sizeButtons() +
                '</div></div>' +
                '<div class="shp-sim-tabs" role="tablist">' +
                hitButtons() +
                '</div>' +
                '<p class="shp-sim-summary">' +
                (weaponPool.length
                    ? t('当前列表', 'This list') + ' ' + list.length + ' · ' + t('穿透', 'Pierce') + ' ' + weaponPierced
                    : t('正在读取武器…', 'Loading weapons…')) +
                '</p>' +
                '<div class="shp-sim-head"><span>' +
                t('武器', 'Weapon') +
                '</span><span>' +
                t('单发 / 偏转', 'Alpha / deflection') +
                '</span><span>' +
                t('结果', 'Result') +
                '</span></div>' +
                '<div class="shp-sim-list">' +
                (weaponPool.length
                    ? list
                          .map(function (row) {
                              return (
                                  '<div class="shp-sim-row"><div><strong>' +
                                  esc(itemTitle(row.item, row.item.name_en)) +
                                  '</strong>' +
                                  (lang === 'cn' && row.item.name_en && itemTitle(row.item, row.item.name_en) !== row.item.name_en
                                      ? '<div class="shp-item-sub">' + esc(row.item.name_en) + '</div>'
                                      : '') +
                                  '<span>S' +
                                  esc(row.item.size || '—') +
                                  '</span></div><div>' +
                                  fmt(row.hit.alpha) +
                                  '<span>' +
                                  esc(dmgKindLabel(row.hit.type || 'physical')) +
                                  ' · ' +
                                  fmt(row.hit.deflect) +
                                  '</span></div><div class="' +
                                  pierceClass(row.hit) +
                                  '">' +
                                  pierceLabel(row.hit) +
                                  '</div></div>'
                              );
                          })
                          .join('') || '<p class="shp-empty">' + t('没有匹配的武器', 'No matching weapons') + '</p>'
                    : '<p class="shp-empty">' + t('正在读取武器…', 'Loading weapons…') + '</p>') +
                '</div>';
            return;
        }
        simTitle.textContent = t('航行时间', 'Travel time');
        simLead.textContent = t(
            '航行时间按量子驱动器的两段加速和巡航速度计算，并加上启动时间。',
            'Travel time uses the drive’s two acceleration stages and cruise speed, plus spool.'
        );
        var profile = quantumProfile();
        simBody.innerHTML =
            '<div class="shp-travel">' +
            '<p class="shp-travel-total"><span>' +
            t('航行时间', 'Travel time') +
            '</span><strong id="shpTravelTotal">—</strong></p>' +
            '<div class="shp-travel-stats">' +
            '<div class="shp-travel-stat"><span>' +
            t('巡航', 'Cruise') +
            '</span><strong id="shpTravelCruise">—</strong></div>' +
            '<div class="shp-travel-stat"><span>' +
            t('启动', 'Spool') +
            '</span><strong id="shpTravelSpool">—</strong></div>' +
            '<div class="shp-travel-stat"><span>' +
            t('速度', 'Speed') +
            '</span><strong id="shpTravelSpeed">—</strong></div></div>' +
            '<div class="shp-travel-dist">' +
            '<label class="shp-travel-dist-label" for="shpSimDistance">' +
            t('距离', 'Distance') +
            ' (Gm)</label>' +
            '<div class="shp-travel-dist-row">' +
            '<input type="range" class="shp-travel-range" id="shpSimDistanceRange" min="0.1" step="0.1" aria-label="' +
            t('距离', 'Distance') +
            '">' +
            '<input type="number" class="shp-travel-gm" id="shpSimDistance" min="0" step="any" inputmode="decimal" value="' +
            esc(simDistance) +
            '"></div>' +
            '<div class="shp-travel-presets" role="group">' +
            [1, 10, 50]
                .map(function (gm) {
                    return (
                        '<button type="button" data-sim-distance="' +
                        gm +
                        '">' +
                        gm +
                        ' Gm</button>'
                    );
                })
                .join('') +
            '</div></div>' +
            '<p class="shp-sim-note" id="shpTravelNote"></p></div>';
        paintTravelReadout();
    }

    function openSim(kind) {
        simKind = kind;
        simQuery = '';
        simHit = '';
        simSize = '';
        if (kind === 'penetration' && current && current.sizeRank >= 1 && current.sizeRank <= 6) {
            simSize = String(current.sizeRank);
        }
        if (kind === 'deflection') {
            var gunSizes = equippedGuns()
                .map(function (gun) {
                    return String((gun.item && gun.item.size) || '');
                })
                .filter(Boolean);
            if (gunSizes.length) simSize = gunSizes[0];
        }
        simShield = kind === 'penetration' || kind === 'deflection' ? 0 : simShield;
        showOverlay(simModal);
        renderSim();
        if (kind === 'deflection' && !weaponPool.length) {
            loadAllComponents('ship_weapon').then(function (items) {
                weaponPool = items || [];
                if (simKind === 'deflection') renderSim();
            });
        }
    }

    function closeSim() {
        simKind = '';
        hideOverlay(simModal);
    }

    function renderAll() {
        document.body.classList.toggle('is-en', lang !== 'cn');
        document.documentElement.lang = lang === 'cn' ? 'zh-CN' : 'en';
        var pageTitleZh = document.querySelector('.shp-title-zh');
        if (pageTitleZh) pageTitleZh.textContent = lang === 'cn' ? '舰船' : 'Ships';
        renderCartChrome();
        if (!current) return;
        rebuildTitleDup();
        pickerFilterOn = false;
        renderDash();
        renderLoadout();
        bindGChart((flightCardState() || {}).gForce || current.gForce);
        renderPickerList();
        if (simKind) renderSim();
    }

    function itemClassOf(item) {
        var wikiFields = (item && item.wiki_fields) || {};
        return String((item && (item.className || item.class_name)) || wikiFields.class_name || '').trim();
    }

    function normItemClass(className) {
        return String(className || '')
            .trim()
            .replace(/_Gen2_/gi, '_')
            .replace(/_SCItem$/i, '')
            .toLowerCase();
    }

    function normItemTitle(name) {
        return String(name || '')
            .replace(/[“”"']/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function itemMatchesHint(item, hint) {
        if (!item || !hint) return false;
        var hintId = String(hint.itemId || hint.uuid || hint.id_item || '').trim();
        var itemId = String(item.uuid || item.id_item || '').trim();
        if (hintId && itemId && hintId === itemId) return true;
        var hintClass = String(hint.className || '').trim();
        if (hintClass && normItemClass(itemClassOf(item)) === normItemClass(hintClass)) return true;
        var hintName = normItemTitle(hint.itemName || hint.name_en || '');
        if (hintName && (normItemTitle(item.name_en) === hintName || normItemTitle(item.name_zh) === hintName)) {
            return true;
        }
        return false;
    }

    function loadItemByName(hint) {
        if (!hint || !hint.itemName || !hint.typeKey) return Promise.resolve(null);
        if (!hint.itemId && !hint.className) return Promise.resolve(null);
        var query =
            '/api/sc/components?type=' +
            encodeURIComponent(hint.typeKey) +
            '&q=' +
            encodeURIComponent(hint.itemName) +
            '&limit=20';
        if (hint.size) query += '&size=' + encodeURIComponent(hint.size);
        return fetchJson(query)
            .then(function (data) {
                var items = (data && data.items) || [];
                var hit =
                    items.find(function (item) {
                        return itemMatchesHint(item, hint);
                    }) ||
                    items.find(function (item) {
                        return (
                            hint.itemName &&
                            normItemTitle(item.name_en) === normItemTitle(hint.itemName)
                        );
                    }) ||
                    null;
                if (hit && hint.itemId) rememberItem(hint.itemId, hit);
                if (hit && hint.className) rememberItem(hint.className, hit);
                return hit;
            })
            .catch(function () {
                return null;
            });
    }

    function loadItem(id, hint) {
        if (id && itemCache[id]) return Promise.resolve(itemCache[id]);
        if (!id) return loadItemByName(hint);
        return fetchJson('/api/sc/components/' + encodeURIComponent(id))
            .then(function (data) {
                var item = data && data.item;
                if (item) return rememberItem(id, item);
                return loadItemByName(hint || { itemId: id });
            })
            .catch(function () {
                return loadItemByName(hint || { itemId: id });
            });
    }

    function pushItemNameKeys(locKeys, seeds) {
        (seeds || []).forEach(function (key) {
            locKeys.push('item_Name' + key);
            locKeys.push('item_name_' + key);
        });
    }

    function loadSlotItems() {
        var seen = {};
        var jobs = [];
        var locKeys = [];
        var slotList = [];
        slotsOf().forEach(function (slot) {
            var id = state.equipped[slot.id] || slot.itemId;
            var key = id || slot.itemName;
            pushItemNameKeys(locKeys, locNameSeeds(slot, null));
            if (!key || seen[key] || (!slot.typeKey && slot.group !== 'life' && slot.role !== 'flight' && slot.group !== 'flight')) return;
            seen[key] = true;
            slotList.push(slot);
            jobs.push(loadItem(id, slot));
        });
        return Promise.all(jobs).then(function (items) {
            (items || []).forEach(function (item, idx) {
                pushItemNameKeys(locKeys, locNameSeeds(slotList[idx], item));
            });
            return lookupLoc(locKeys);
        });
    }

    function catalogKey(typeKey, size) {
        return String(typeKey || '') + '|' + String(size || '');
    }

    function catalogSizeOf(slot) {
        return typeof slot === 'object' && slot ? pickerFetchSize(slot) : slot || '';
    }

    function catalogItemsNow(typeKey, slot) {
        var pack = catalogCache[catalogKey(typeKey, catalogSizeOf(slot))];
        return pack && pack.items ? pack.items : null;
    }

    function prefetchCatalogLoc(items) {
        var keys = [];
        (items || []).forEach(function (item) {
            pushItemNameKeys(keys, locNameSeeds(null, item));
        });
        return lookupLoc(keys);
    }

    function whenIdle(fn, timeoutMs) {
        if (typeof requestIdleCallback === 'function') {
            requestIdleCallback(function () {
                fn();
            }, { timeout: timeoutMs || 800 });
            return;
        }
        setTimeout(fn, 40);
    }

    function shipCatalogJobs() {
        var jobs = [];
        var seen = {};
        slotsOf().forEach(function (slot) {
            if (!slotSwappable(slot)) return;
            var size = pickerFetchSize(slot);
            var key = catalogKey(slot.typeKey, size);
            if (seen[key]) return;
            seen[key] = true;
            jobs.push({ typeKey: slot.typeKey, size: size, slot: slot, key: key });
        });
        var rank = {
            ship_weapon: 0,
            ship_turret: 1,
            missile_rack: 2,
            ship_missile: 3,
            mining_laser: 4,
            shield: 5,
            power: 6,
            cooling: 7,
            quantum: 8,
            radar: 9,
            flight: 10,
            ship_emp: 11,
        };
        jobs.sort(function (a, b) {
            return (rank[a.typeKey] != null ? rank[a.typeKey] : 20) - (rank[b.typeKey] != null ? rank[b.typeKey] : 20);
        });
        return jobs;
    }

    function scheduleCatalogPrefetch() {
        if (!current) return;
        var gen = ++catalogPrefetchGen;
        var jobs = shipCatalogJobs();
        function run(i) {
            if (gen !== catalogPrefetchGen) return;
            var idx = i || 0;
            while (idx < jobs.length && catalogItemsNow(jobs[idx].typeKey, jobs[idx].slot)) idx += 1;
            if (idx >= jobs.length) {
                slotsOf().forEach(function (slot) {
                    var eq = slotItem(slot);
                    var id = eq && (eq.uuid || eq.id_item);
                    if (id) enqueueShop(id, true);
                });
                return;
            }
            var job = jobs[idx];
            loadAllComponents(job.typeKey, job.slot)
                .then(function () {
                    if (gen !== catalogPrefetchGen) return;
                    whenIdle(function () {
                        run(idx + 1);
                    }, 300);
                })
                .catch(function () {
                    whenIdle(function () {
                        run(idx + 1);
                    }, 300);
                });
        }
        whenIdle(function () {
            run(0);
        }, 80);
    }

    function lookupShipDesc(ship) {
        var keys = [];
        vehicleClassCandidates(ship && ship.className).forEach(function (key) {
            keys.push('vehicle_Desc' + key);
            keys.push('vehicle_Name' + key);
        });
        return lookupLoc(keys);
    }

    function lookupShipNames() {
        var keys = [];
        (shipIndex.length ? shipIndex : ships).forEach(function (ship) {
            vehicleClassCandidates(ship.className).forEach(function (className) {
                keys.push('vehicle_Name' + className);
            });
        });
        return lookupLoc(keys);
    }

    function storeLocHits(body) {
        ((body && body.hits) || []).forEach(function (hit) {
            var query = hit.query || hit.key;
            var val = hit.value || hit.text_zh;
            if (query && val) {
                loc[query] = val;
                locLc[String(query).toLowerCase()] = val;
            }
            if (hit.key && val) {
                loc[hit.key] = val;
                locLc[String(hit.key).toLowerCase()] = val;
            }
        });
    }

    function lookupLoc(keys) {
        var need = keys.filter(function (key, index) {
            return key && keys.indexOf(key) === index && !locGet(key);
        });
        if (!need.length) return Promise.resolve();
        var listed = [];
        var singles = [];
        need.forEach(function (key) {
            if (key.indexOf(',') >= 0) singles.push(key);
            else listed.push(key);
        });
        var chunks = [];
        while (listed.length) chunks.push(listed.splice(0, 80));
        singles.forEach(function (key) {
            chunks.push([key]);
        });
        var cursor = 0;
        var conc = 6;
        function pump() {
            if (cursor >= chunks.length) return Promise.resolve();
            var batch = chunks.slice(cursor, cursor + conc);
            cursor += conc;
            return Promise.all(
                batch.map(function (chunk) {
                    var q = chunk.length === 1 ? 'key=' : 'keys=';
                    return fetchJson('/api/localization/lookup?' + q + encodeURIComponent(chunk.join(','))).then(
                        storeLocHits
                    );
                })
            ).then(pump);
        }
        return pump();
    }

    function applyStock() {
        restoreStockSlots();
        state = stockState();
        slotsOf().forEach(function (slot) {
            state.powered[slot.id] = true;
        });
        applyFactoryPips();
    }

    function loadShip(slug, keepList) {
        setStatus(t('正在读取挂点…', 'Loading hardpoints…'), true);
        if (!keepList) closeShipList();
        return fetchJson('/api/ships/loadouts/' + encodeURIComponent(slug)).then(function (data) {
            if (data && data.syncing) {
                setStatus(data.message || '正在同步舰船挂点', false);
                return;
            }
            if (!data || !data.ship) {
                setStatus((data && data.message) || '没有这艘船的挂点', true);
                return;
            }
            current = hydrateFlightSlots(data.ship);
            snapshotStockSlots();
            masterMode = 'scm';
            modeAlloc = { scm: null, nav: null };
            modeCustom = { scm: false, nav: false };
            csAxis = 'height';
            shareNote = '';
            if (data.version) {
                versionEl.hidden = false;
                versionEl.textContent = data.version;
            }
            applyStock();
            applyFactoryPips();
            setStatus('', true);
            renderAll();
            var url = new URL(window.location.href);
            url.searchParams.set('ship', current.slug);
            history.replaceState(null, '', url.pathname + url.search);
            if (keepList) openShipList();
            var shown = current.slug;
            return Promise.all([lookupShipDesc(current), loadSlotItems()]).then(function () {
                if (!current || current.slug !== shown) return;
                applyFactoryPips();
                renderAll();
                scheduleCatalogPrefetch();
            });
        }).catch(function (err) {
            setStatus((err && err.message) || t('舰船挂点没有拉到', 'Could not load ship'), true);
        });
    }

    function saveBuild() {}

    function loadAllComponents(typeKey, slot) {
        var size = catalogSizeOf(slot);
        var key = catalogKey(typeKey, size);
        var pack = catalogCache[key];
        if (pack && pack.items) return Promise.resolve(pack.items);
        if (pack && pack.promise) return pack.promise;
        var acc = [];
        function page(n) {
            var query = '/api/sc/components?type=' + encodeURIComponent(typeKey) + '&limit=100&page=' + n;
            if (size) query += '&size=' + encodeURIComponent(size);
            return fetchJson(query).then(function (data) {
                var items = (data && data.items) || [];
                acc = acc.concat(items);
                items.forEach(function (item) {
                    rememberItem(item.uuid || item.id_item, item);
                });
                var total = Number(data.total || acc.length);
                if (items.length && acc.length < total) return page(n + 1);
                return acc;
            });
        }
        var promise = page(1)
            .then(function (items) {
                catalogCache[key] = { items: items };
                prefetchCatalogLoc(items);
                return items;
            })
            .catch(function (err) {
                delete catalogCache[key];
                throw err;
            });
        catalogCache[key] = { promise: promise };
        return promise;
    }

    function pickerColumns(slot) {
        var cols;
        if (slot.typeKey === 'ship_weapon') {
            cols = [
                ['name', t('名称', 'Name')],
                ['dps', dpsLabel()],
                ['alpha', alphaLabel()],
                ['ammoSpeed', t('弹速', 'Muzzle velocity')],
                ['range', t('射程', 'Range')],
                ['ammo', locOr('hud_Label_AmmoCharge', 'Ammo')],
            ];
        } else if (slot.typeKey === 'mining_laser') {
            cols = [
                ['name', t('名称', 'Name')],
                ['mineRange', t('距离', 'Range')],
                ['throughput', t('开采吞吐', 'Throughput')],
            ];
        } else if (slot.typeKey === 'shield') {
            cols = [
                ['name', t('名称', 'Name')],
                ['power', t('电源', 'Power')],
                ['hp', hpLabel()],
                ['regen', t('回复', 'Regen')],
            ];
        } else if (slot.typeKey === 'power') {
            cols = [
                ['name', t('名称', 'Name')],
                ['pips', t('电源格', 'Pips')],
            ];
        } else if (isFlightSlot(slot)) {
            cols = [
                ['name', t('名称', 'Name')],
                ['scm', locOr('flightHUD_Label_Vel', 'SCM')],
                ['boostFwd', locOr('flightHUD_Label_AFB', 'Boost')],
                ['pitch', locOr('hud_pitch', 'Pitch')],
                ['yaw', locOr('hud_yaw', 'Yaw')],
                ['roll', locOr('dfm_ui_Rolling_Title', 'Roll')],
            ];
        } else if (slot.typeKey === 'cooling') {
            cols = [
                ['name', t('名称', 'Name')],
                ['power', t('电源', 'Power')],
                ['cool', t('冷却/秒', 'Cool/s')],
            ];
        } else if (slot.typeKey === 'quantum') {
            cols = [
                ['name', t('名称', 'Name')],
                ['power', t('电源', 'Power')],
                ['speed', t('速度', 'Speed')],
                ['spool', t('卷绕', 'Spool')],
            ];
        } else if (slot.typeKey === 'radar') {
            cols = [
                ['name', t('名称', 'Name')],
                ['power', t('电源', 'Power')],
                ['aim', t('锁定距离', 'Lock range')],
                ['radarIr', locPlain('hud_Label_IR', 'IR')],
                ['radarEm', locPlain('hud_Label_EM', 'EM')],
            ];
        } else if (slot.typeKey === 'ship_missile') {
            cols = [
                ['name', t('名称', 'Name')],
                ['dmg', t('伤害', 'Damage')],
                ['signal', t('信号', 'Signal')],
                ['missileSpeed', t('速度', 'Speed')],
                ['lockTime', t('锁定时间', 'Lock time')],
            ];
        } else if (slot.typeKey === 'missile_rack') {
            cols = [
                ['name', t('名称', 'Name')],
                ['missiles', t('导弹数', 'Missiles')],
                ['missileSize', t('导弹尺寸', 'Missile size')],
            ];
        } else if (slot.typeKey === 'ship_emp') {
            cols = [
                ['name', t('名称', 'Name')],
                ['empDmg', t('伤害', 'Damage')],
                ['empRadius', t('半径', 'Radius')],
                ['empCharge', locOr('ui_weapons_charge', 'Charge')],
            ];
        } else if (slot.typeKey === 'ship_turret') {
            cols = [
                ['name', t('名称', 'Name')],
                ['mounts', t('炮位', 'Mounts')],
                ['fitSize', t('兼容尺寸', 'Fit')],
            ];
        } else {
            cols = [
                ['name', t('名称', 'Name')],
                ['power', t('电源', 'Power')],
                ['size', 'S'],
            ];
        }
        if (showsGradeTag(slot)) cols.splice(1, 0, ['class', t('类', 'Class')]);
        return cols;
    }

    function pickerJump(item) {
        return (wiki(item).quantum_drive && wiki(item).quantum_drive.standard_jump) || {};
    }

    function pickerRadar(item) {
        return wiki(item).radar || {};
    }

    function pickerMine(item) {
        return wiki(item).mining_laser || {};
    }

    function pickerValue(item, key) {
        var shot = weaponMode(item);
        var ammo = wiki(item).ammunition || (wiki(item).vehicle_weapon && wiki(item).vehicle_weapon.ammunition) || {};
        var missile = wiki(item).missile || {};
        var emp = wiki(item).emp || {};
        var rack = wiki(item).missile_rack || {};
        var turret = wiki(item).turret || {};
        var radar = pickerRadar(item);
        var jump = pickerJump(item);
        var mine = pickerMine(item);
        if (key === 'name') return itemTitle(item, item.name_en);
        if (key === 'dps') return shot ? shot.dps : 0;
        if (key === 'alpha') return shot ? shot.alpha : 0;
        if (key === 'rpm') return shot ? shot.rpm : 0;
        if (key === 'range') return shot ? shot.range : 0;
        if (key === 'ammoSpeed') return (weaponMode(item) && weaponMode(item).speed) || num(ammo.speed);
        if (key === 'ammo') return gunAmmoLoad(item);
        if (key === 'hp') return num(wiki(item).shield && wiki(item).shield.max_health);
        if (key === 'regen') return num(wiki(item).shield && wiki(item).shield.regen_rate);
        if (key === 'pips') return num(wiki(item).power_plant && wiki(item).power_plant.power_segment_generation);
        if (key === 'scm') return num(wiki(item).flight_controller && wiki(item).flight_controller.scm_speed);
        if (key === 'boostFwd') return num(wiki(item).flight_controller && wiki(item).flight_controller.boost_speed_forward);
        if (key === 'pitch') return num(wiki(item).flight_controller && wiki(item).flight_controller.pitch);
        if (key === 'yaw') return num(wiki(item).flight_controller && wiki(item).flight_controller.yaw);
        if (key === 'roll') return num(wiki(item).flight_controller && wiki(item).flight_controller.roll);
        if (key === 'cool') return num(wiki(item).cooler && wiki(item).cooler.coolant_segment_generation);
        if (key === 'power') return num(usageOf(null, item).max);
        if (key === 'speed') return num(jump.drive_speed);
        if (key === 'spool') return num(jump.spool_up_time);
        if (key === 'aim') return num((radar.aim_assist || {}).distance_max_assignment);
        if (key === 'radarIr') return num((radar.sensitivity || {}).infrared);
        if (key === 'radarEm') return num((radar.sensitivity || {}).electromagnetic);
        if (key === 'dmg') return num(missile.damage_total);
        if (key === 'signal') return missileSignalLabel(missile.signal_type);
        if (key === 'missileSpeed') return num(missile.speed);
        if (key === 'lockTime') return num(missile.lock_time);
        if (key === 'missiles') {
            return num(
                rack.missile_count != null
                    ? rack.missile_count
                    : wiki(item).max_missiles != null
                      ? wiki(item).max_missiles
                      : wiki(item).max_bombs
            );
        }
        if (key === 'missileSize') return num(rack.missile_size != null ? rack.missile_size : wiki(item).max_size);
        if (key === 'empDmg') return num(emp.distortion_damage);
        if (key === 'empRadius') return num(emp.emp_radius);
        if (key === 'empCharge') return num(emp.charge_duration);
        if (key === 'mounts') return num(turret.mounts);
        if (key === 'fitSize') {
            var min = turret.min_size != null ? turret.min_size : wiki(item).min_size;
            var max = turret.max_size != null ? turret.max_size : wiki(item).max_size;
            if (min == null && max == null) return '';
            if (min != null && max != null && String(min) !== String(max)) return 'S' + min + '–S' + max;
            return 'S' + (min != null ? min : max);
        }
        if (key === 'mineRange') return num(mine.optimal_range != null ? mine.optimal_range : mine.maximum_range);
        if (key === 'throughput') return num(mine.extraction_throughput);
        if (key === 'size') return num(item.size);
        if (key === 'grade') return item.grade_letter || '';
        if (key === 'class') return (classTagOf(item) || {}).label || '';
        return '';
    }

    function pickerUnit(key) {
        if (key === 'range' || key === 'aim' || key === 'empRadius' || key === 'mineRange') return ' m';
        if (key === 'scm' || key === 'boostFwd') return ' m/s';
        if (key === 'ammoSpeed' || key === 'missileSpeed') return ' m/s';
        if (key === 'regen' || key === 'cool') return t(' /秒', ' /s');
        if (key === 'throughput') return ' SCU/s';
        if (key === 'speed') return '';
        return '';
    }

    function pickerLowerBetter(key) {
        return key === 'spool' || key === 'lockTime' || key === 'empCharge' || key === 'power';
    }

    function deltaHtml(next, prev, lowerBetter, unit) {
        if (next == null || next === '') return '—';
        if (typeof next !== 'number') return esc(String(next));
        if (!next && next !== 0) return '—';
        var body = esc(fmt(next)) + esc(unit || '');
        if (prev == null || typeof prev !== 'number' || next === prev) return body;
        var diff = next - prev;
        var good = lowerBetter ? diff < 0 : diff > 0;
        var cls = good ? 'shp-delta-up' : 'shp-delta-down';
        return body + ' <span class="' + cls + '">' + (diff > 0 ? '+' : '') + esc(fmt(diff)) + '</span>';
    }

    function pickerCellHtml(item, currentItem, key) {
        var next = pickerValue(item, key);
        var prev = currentItem ? pickerValue(currentItem, key) : 0;
        if (key === 'speed') {
            if (!next) return '—';
            var jump = pickerJump(item);
            var shown = jump.drive_speed_formatted ? esc(String(jump.drive_speed_formatted)) : esc(fmt(next));
            if (typeof prev === 'number' && prev && prev !== next) {
                var sdiff = next - prev;
                shown +=
                    ' <span class="' +
                    (sdiff > 0 ? 'shp-delta-up' : 'shp-delta-down') +
                    '">' +
                    (sdiff > 0 ? '+' : '') +
                    esc(fmt(sdiff)) +
                    '</span>';
            }
            return shown;
        }
        if (key === 'spool' || key === 'lockTime' || key === 'empCharge') {
            if (!next) return '—';
            var time = locSec(next);
            if (typeof prev === 'number' && prev && prev !== next) {
                var tdiff = next - prev;
                var tgood = tdiff < 0;
                time +=
                    ' <span class="' +
                    (tgood ? 'shp-delta-up' : 'shp-delta-down') +
                    '">' +
                    (tdiff > 0 ? '+' : '') +
                    esc(fmt(tdiff)) +
                    '</span>';
            }
            return time;
        }
        if (key === 'signal' || key === 'fitSize' || key === 'class') return next ? esc(String(next)) : '—';
        if (key === 'missileSize' || key === 'size') return next ? 'S' + esc(fmt(next)) : '—';
        if (typeof next !== 'number' || (!next && next !== 0)) return next ? esc(String(next)) : '—';
        if (!next) return '—';
        return deltaHtml(next, typeof prev === 'number' ? prev : 0, pickerLowerBetter(key), pickerUnit(key));
    }

    function idsFromAttr(value) {
        return String(value || '')
            .split(',')
            .map(function (id) {
                return id.trim();
            })
            .filter(Boolean);
    }

    function openPicker(slotId, groupIds) {
        var slot = slotById(slotId);
        if (!slotSwappable(slot)) return;
        pickerSlot = slot;
        pickerGroup = (groupIds && groupIds.length ? groupIds : [slot.id])
            .map(slotById)
            .filter(Boolean);
        pickerFilter = 'all';
        var sortKey =
            slot.typeKey === 'ship_weapon'
                ? 'dps'
                : slot.typeKey === 'shield'
                  ? 'hp'
                  : slot.typeKey === 'power'
                    ? 'pips'
                    : slot.typeKey === 'cooling'
                      ? 'cool'
                      : slot.typeKey === 'quantum'
                        ? 'speed'
                        : slot.typeKey === 'ship_missile'
                          ? 'dmg'
                          : slot.typeKey === 'radar'
                            ? 'aim'
                            : isFlightSlot(slot)
                              ? 'scm'
                            : slot.typeKey === 'ship_emp'
                              ? 'empDmg'
                              : slot.typeKey === 'mining_laser'
                                ? 'mineRange'
                                : slot.typeKey === 'missile_rack'
                                  ? 'missiles'
                                  : 'name';
        pickerSort = { key: sortKey, dir: sortKey === 'name' ? 1 : -1 };
        showOverlay(modal);
        modalTitle.textContent = t('更换', 'Swap') + ' · ' + groupTitle(slot.typeKey, slot.groupLabel) + ' ' + slotFitTitle(slot);
        modalSearch.value = '';
        modalSearch.placeholder = t('搜索', 'Search') + ' ' + slotFitTitle(slot) + ' ' + groupTitle(slot.typeKey, slot.groupLabel);
        var warmed = catalogItemsNow(slot.typeKey, slot);
        if (warmed) {
            pickerItems = warmed;
            modalList.innerHTML = '';
        } else {
            modalList.innerHTML = '<tr><td>' + t('正在读取配件…', 'Loading items…') + '</td></tr>';
        }
        modalFilters.hidden = slot.typeKey !== 'ship_weapon';
        if (slot.typeKey === 'ship_weapon') {
            modalFilters.innerHTML = [
                ['all', t('全部', 'All')],
                ['energy', locOr('hud_Label_Energy', t('能量', 'Energy'))],
                ['ballistic', locOr('hud_Label_Ballistic', t('实弹', 'Ballistic'))],
                ['distortion', t('畸变', 'Distortion')],
            ]
                .map(function (row) {
                    return '<button type="button" class="shp-filter' + (pickerFilter === row[0] ? ' is-on' : '') + '" data-filter="' + row[0] + '">' + row[1] + '</button>';
                })
                .join('');
        }
        if (warmed) {
            renderPicker();
            modalSearch.focus();
            queueShopsForItems(warmed, slot, true);
        }
        loadAllComponents(slot.typeKey, slot)
            .then(function (items) {
                pickerItems = items;
                renderPicker();
                modalSearch.focus();
                queueShopsForItems(items, slot, true);
            })
            .catch(function () {
                modalList.innerHTML = '<tr><td>' + t('配件列表没有拉到', 'Could not load items') + '</td></tr>';
            });
    }

    function componentIdOf(item) {
        if (!item) return '';
        var raw = item.id_item != null && item.id_item !== '' ? item.id_item : item.uuid;
        return raw != null ? String(raw).trim() : '';
    }

    function componentDetailHref(item) {
        var id = componentIdOf(item);
        if (!id) return '';
        var page = String(location.pathname || '');
        var path = /ships\.html$/i.test(page)
            ? page.replace(/ships\.html$/i, 'ship-component-detail.html')
            : '/ship-component-detail';
        return path + '?id=' + encodeURIComponent(id);
    }

    function componentImageCandidates(item) {
        var out = [];
        var seen = {};
        function add(url) {
            var raw = String(url || '').trim();
            if (!raw || seen[raw]) return;
            seen[raw] = true;
            if (raw.charAt(0) === '/') raw = apiUrl(raw);
            out.push(raw);
        }
        if (item && item.image) {
            add(item.image.url);
            add(item.image.remote_url);
            add(item.image.original_url);
        }
        ((item && item.images) || []).forEach(function (row) {
            add(row && row.url);
        });
        var id = componentIdOf(item);
        if (id) add('/api/sc/components/image/' + encodeURIComponent(id) + '?layer=wiki&size=thumb');
        return out;
    }

    function pickerItemByAnyId(id) {
        var key = String(id || '').trim();
        if (!key) return null;
        if (itemCache[key]) return itemCache[key];
        var i;
        for (i = 0; i < pickerItems.length; i += 1) {
            var item = pickerItems[i];
            if (String(item.uuid || '') === key || String(item.id_item || '') === key) return item;
        }
        return { uuid: key, id_item: key };
    }

    function ensurePickerHoverEl() {
        if (pickerHoverEl) return pickerHoverEl;
        var figure = document.createElement('figure');
        figure.className = 'shp-name-hover';
        figure.hidden = true;
        figure.setAttribute('aria-hidden', 'true');
        var frame = document.createElement('span');
        frame.className = 'shp-name-hover-frame';
        var img = document.createElement('img');
        img.className = 'shp-name-hover-img';
        img.decoding = 'async';
        img.loading = 'eager';
        img.referrerPolicy = 'no-referrer';
        frame.appendChild(img);
        figure.appendChild(frame);
        document.body.appendChild(figure);
        pickerHoverEl = figure;
        return figure;
    }

    function hidePickerNameHover() {
        pickerHoverLink = null;
        if (!pickerHoverEl) return;
        pickerHoverEl.hidden = true;
        pickerHoverEl.style.transform = '';
        var frame = pickerHoverEl.querySelector('.shp-name-hover-frame');
        if (frame) frame.style.width = '';
    }

    function positionPickerNameHover(link) {
        if (!pickerHoverEl || pickerHoverEl.hidden || !link) return;
        var anchor = link.getBoundingClientRect();
        var frame = pickerHoverEl.querySelector('.shp-name-hover-frame');
        var frameRect = frame ? frame.getBoundingClientRect() : pickerHoverEl.getBoundingClientRect();
        var width = frameRect.width || 160;
        var height = frameRect.height || 160;
        var gap = 8;
        var left = anchor.right + gap;
        var centerY = anchor.top + anchor.height / 2;
        var margin = 8;
        if (left + width > window.innerWidth - margin) left = anchor.left - width - gap;
        if (left < margin) left = margin;
        if (centerY - height / 2 < margin) centerY = margin + height / 2;
        else if (centerY + height / 2 > window.innerHeight - margin) centerY = window.innerHeight - margin - height / 2;
        pickerHoverEl.style.left = Math.round(left) + 'px';
        pickerHoverEl.style.top = Math.round(centerY) + 'px';
        pickerHoverEl.style.transform = 'translateY(-50%)';
    }

    function showPickerNameHover(link, item, src) {
        if (!link || pickerHoverLink !== link) return;
        var figure = ensurePickerHoverEl();
        var frame = figure.querySelector('.shp-name-hover-frame');
        var img = figure.querySelector('.shp-name-hover-img');
        if (!img || !frame) return;
        img.alt = itemTitle(item, item && item.name_en) || '';
        img.onload = function () {
            if (img.naturalWidth && img.naturalHeight) {
                var h = frame.getBoundingClientRect().height || 160;
                var w = Math.round((h * img.naturalWidth) / img.naturalHeight);
                if (w > 176) w = 176;
                frame.style.width = Math.max(48, w) + 'px';
            }
            if (pickerHoverLink === link) positionPickerNameHover(link);
            else hidePickerNameHover();
        };
        if (img.src !== src) {
            frame.style.width = '';
            img.src = src;
        }
        figure.hidden = false;
        if (img.complete && img.naturalWidth > 0) img.onload();
        else positionPickerNameHover(link);
    }

    function resolvePickerNameHover(link, item) {
        var id = componentIdOf(item);
        if (!id) return;
        var cached = pickerHoverCache[id];
        if (cached && cached.status === 'fail') return;
        if (cached && cached.status === 'ok' && cached.src) {
            showPickerNameHover(link, item, cached.src);
            return;
        }
        if (cached && cached.status === 'loading') return;
        var candidates = componentImageCandidates(item);
        if (!candidates.length) {
            pickerHoverCache[id] = { status: 'fail' };
            return;
        }
        pickerHoverCache[id] = { status: 'loading' };
        (function tryCandidate(index) {
            if (index >= candidates.length) {
                pickerHoverCache[id] = { status: 'fail' };
                return;
            }
            var src = candidates[index];
            var probe = new Image();
            probe.referrerPolicy = 'no-referrer';
            probe.onload = function () {
                pickerHoverCache[id] = { status: 'ok', src: src };
                if (pickerHoverLink === link) showPickerNameHover(link, item, src);
            };
            probe.onerror = function () {
                tryCandidate(index + 1);
            };
            probe.src = src;
        })(0);
    }

    function beginPickerNameHover(link) {
        if (!link) return;
        var id = link.getAttribute('data-item-id');
        var item = pickerItemByAnyId(id);
        if (!item) return;
        pickerHoverLink = link;
        resolvePickerNameHover(link, item);
    }

    function renderPicker() {
        if (!pickerSlot) return;
        var cols = pickerColumns(pickerSlot);
        var nCols = Math.max(1, cols.length);
        var nameShare = nCols <= 3 ? 44 : nCols <= 4 ? 36 : nCols <= 5 ? 30 : 24;
        var statShare = nCols > 1 ? (100 - nameShare) / (nCols - 1) : 100;
        var tableEl = modalHead && modalHead.parentNode;
        if (tableEl) {
            var oldGroup = tableEl.querySelector('colgroup');
            if (oldGroup) oldGroup.remove();
            tableEl.insertAdjacentHTML(
                'afterbegin',
                '<colgroup>' +
                    cols
                        .map(function (col, i) {
                            return '<col style="width:' + (i ? statShare : nameShare).toFixed(2) + '%">';
                        })
                        .join('') +
                    '</colgroup>'
            );
        }
        modalHead.innerHTML =
            '<tr>' +
            cols
                .map(function (col) {
                    return '<th data-sort="' + col[0] + '">' + esc(col[1]) + '</th>';
                })
                .join('') +
            '</tr>';
        var q = String(modalSearch.value || '')
            .trim()
            .toLowerCase();
        var currentItem = slotItem(pickerSlot);
        var rows = pickerItems.filter(function (item) {
            if (!itemFitsSlot(pickerSlot, item)) return false;
            if (pickerFilter !== 'all' && pickerSlot.typeKey === 'ship_weapon' && weaponFamily(item) !== pickerFilter) return false;
            if (!q) return true;
            return [item.name_en, item.name_zh, item.manufacturer, item.manufacturer_zh, item.class_en, item.class_zh, item.class_short_zh, (classTagOf(item) || {}).label]
                .join(' ')
                .toLowerCase()
                .indexOf(q) !== -1;
        });
        rows.sort(function (a, b) {
            var av = pickerValue(a, pickerSort.key);
            var bv = pickerValue(b, pickerSort.key);
            if (typeof av === 'string' || typeof bv === 'string') return String(av).localeCompare(String(bv)) * pickerSort.dir;
            return (num(av) - num(bv)) * pickerSort.dir;
        });
        var currentId = state.equipped[pickerSlot.id] || '';
        modalList.innerHTML =
            rows
                .map(function (item) {
                    var id = item.uuid || item.id_item;
                    return (
                        '<tr data-id="' +
                        esc(id) +
                        '"' +
                        (id === currentId ? ' class="is-on"' : '') +
                        '>' +
                        cols
                            .map(function (col) {
                                if (col[0] === 'name') {
                                    var title = itemTitle(item, item.name_en);
                                    var cid = componentIdOf(item);
                                    var href = componentDetailHref(item);
                                    var nameInner =
                                        '<strong>' +
                                        esc(title) +
                                        '</strong>' +
                                        (lang === 'cn' && item.name_en && title !== item.name_en
                                            ? '<div class="shp-item-sub">' + esc(item.name_en) + '</div>'
                                            : '');
                                    if (cid && href) {
                                        return (
                                            '<td class="shp-namecell"><a class="shp-item-link" href="' +
                                            esc(href) +
                                            '" target="_blank" rel="noopener noreferrer" data-item-id="' +
                                            esc(cid) +
                                            '">' +
                                            nameInner +
                                            '</a></td>'
                                        );
                                    }
                                    return '<td class="shp-namecell">' + nameInner + '</td>';
                                }
                                if (col[0] === 'class') {
                                    return '<td class="shp-classcell">' + comboTagHtml(item, pickerSlot) + '</td>';
                                }
                                return '<td>' + pickerCellHtml(item, currentItem, col[0]) + '</td>';
                            })
                            .join('') +
                        '</tr>'
                    );
                })
                .join('') || '<tr><td>' + t('没有匹配的配件', 'No matching items') + '</td></tr>';
        modalCount.textContent = rows.length + t(' 件可装', ' items fit');
    }

    function closePicker() {
        hidePickerNameHover();
        closeBuy();
        hideOverlay(modal);
        pickerSlot = null;
        pickerGroup = [];
    }

    function equipOne(slot, id) {
        if (!slot) return;
        var item = id ? itemCache[id] : null;
        if (id && item && !itemFitsSlot(slot, item)) return;
        var prev = state.equipped[slot.id] || '';
        var next = id || '';
        state.equipped[slot.id] = next;
        if (slot.typeKey === 'missile_rack' && prev !== next) {
            syncMissileChildren(slot, item);
            return;
        }
        if (slot.role === 'mount') {
            childrenOf(slot.id).forEach(function (gun) {
                var gunId = state.equipped[gun.id] || '';
                if (!gunId) return;
                var gunItem = itemCache[gunId];
                if (!gunItem || !itemFitsSlot(gun, gunItem)) state.equipped[gun.id] = '';
            });
        }
    }

    function equip(slot, id) {
        equipOne(slot, id);
        clampPips();
        saveBuild();
        renderAll();
    }

    function equipGroup(slots, id) {
        (slots && slots.length ? slots : []).forEach(function (slot) {
            equipOne(slot, id);
        });
        clampPips();
        saveBuild();
        renderAll();
    }

    var INDEX_CACHE_KEY = 'uss.shp.loadoutIndex.v1';

    function readIndexCache() {
        try {
            var raw = sessionStorage.getItem(INDEX_CACHE_KEY);
            var data = raw ? JSON.parse(raw) : null;
            if (data && data.ok && data.ships && data.ships.length) return data;
        } catch (e) {}
        return null;
    }

    function writeIndexCache(data) {
        try {
            if (data && data.ok && data.ships && data.ships.length) {
                sessionStorage.setItem(INDEX_CACHE_KEY, JSON.stringify(data));
            }
        } catch (e) {}
    }

    function applyCatalogBody(body) {
        catalogRows = (body && body.ships) || [];
        catalogRows.forEach(function (ship) {
            catalogByName[normName(ship.name)] = ship;
            catalogByMaker[normName(ship.makerEn)] = ship;
            if (ship.makerCode) catalogByCode[String(ship.makerCode).toUpperCase()] = ship;
            var card = String(ship.card || '')
                .split('/')
                .pop()
                .replace(/\.[a-z0-9]+$/i, '');
            if (card) catalogBySlug[card] = ship;
        });
        catalogRows.forEach(function (row) {
            var card = String((row && row.card) || '').trim();
            if (!card) return;
            var stem = card
                .split('/')
                .pop()
                .replace(/\.[a-z0-9]+$/i, '');
            if (stem && !cardBySlug[stem.toLowerCase()]) cardBySlug[stem.toLowerCase()] = card;
        });
    }

    function refreshShipUi() {
        rebuildTitleDup();
        fillMakerMenu();
        if (listEl && !listEl.hidden) renderPickerList();
        if (current) renderAll();
    }

    function applyIndex(index) {
        shipIndex = index.ships || [];
        ships = uniqueShipList(shipIndex);
        if (index.version) {
            versionEl.hidden = false;
            versionEl.textContent = index.version;
        }
        rebuildTitleDup();
        fillMakerMenu();
        setStatus('', true);
    }

    function pickFirstShip() {
        var want = new URLSearchParams(window.location.search).get('ship');
        return (
            shipIndex.find(function (ship) {
                return ship.slug === want;
            }) ||
            ships.find(function (ship) {
                return ship.slug === 'aegs-avenger-stalker';
            }) ||
            ships[0]
        );
    }

    function showFirstShip() {
        var first = pickFirstShip();
        if (!first) return Promise.resolve();
        if (current && current.slug === first.slug) return Promise.resolve();
        return loadShip(first.slug);
    }

    function boot() {
        var tries = 0;
        var painted = false;
        function loadIndex() {
            return fetchJson('/api/ships/loadouts', { timeout: 40000 }).then(function (data) {
                if (data && data.syncing && tries < 30) {
                    tries += 1;
                    if (!painted) setStatus(data.message || '正在同步舰船挂点', false);
                    return new Promise(function (resolve) {
                        setTimeout(resolve, 1500);
                    }).then(loadIndex);
                }
                if (!data || !data.ok) throw new Error((data && data.message) || '舰船挂点还没有同步');
                if (data.ships && data.ships.length && !data.ships[0].className) {
                    return fetchJson('/api/ships/loadouts?className=1', { timeout: 40000 }).then(function (fresh) {
                        if (fresh && fresh.ok) return fresh;
                        return data;
                    });
                }
                return data;
            });
        }
        function paintIndex(index) {
            if (!index || !index.ok) return;
            writeIndexCache(index);
            applyIndex(index);
            painted = true;
            return showFirstShip();
        }
        var cached = readIndexCache();
        if (cached) {
            applyIndex(cached);
            painted = true;
            showFirstShip();
        }
        fetch('ship-name-zh.json?v=5')
            .then(function (res) {
                return res.ok ? res.json() : null;
            })
            .then(function (local) {
                if (local && local.byName) nameZhMap = local;
                refreshShipUi();
            })
            .catch(function () {});
        fetchJson('/api/ships/name-zh')
            .then(function (data) {
                if (data && data.byName && Object.keys(data.byName).length) {
                    nameZhMap = data;
                    refreshShipUi();
                }
            })
            .catch(function () {});
        fetchJson('/api/ships/catalog')
            .then(function (body) {
                applyCatalogBody(body);
                refreshShipUi();
            })
            .catch(function () {});
        fetchJson('/api/sc/components/types')
            .then(function (body) {
                types = (body && body.types) || body || {};
                if (current) renderAll();
            })
            .catch(function () {});
        lookupLoc(LOC_KEYS)
            .then(function () {
                if (current) renderAll();
            })
            .catch(function () {});
        fetch('ship-cards.json?v=5')
            .then(function (res) {
                return res.ok ? res.json() : null;
            })
            .then(function (map) {
                ingestCardMap(map);
                if (current) renderAll();
            })
            .catch(function () {});
        fetch('ship-wiki-thumbs.json?v=1')
            .then(function (res) {
                return res.ok ? res.json() : null;
            })
            .then(function (body) {
                if (body && body.bySlug) wikiThumbBySlug = body.bySlug;
                if (current) renderAll();
            })
            .catch(function () {});
        loadIndex()
            .then(function (index) {
                return paintIndex(index);
            })
            .then(function () {
                whenIdle(function () {
                    lookupShipNames()
                        .then(refreshShipUi)
                        .catch(function () {});
                }, 400);
            })
            .catch(function (err) {
                if (!painted) setStatus(err && err.message ? err.message : '舰船数据没有拉到', false);
            });
    }

    searchEl.addEventListener('focus', function () {
        pickerFilterOn = false;
        closeMakerMenu();
        openShipList();
        searchEl.select();
    });
    searchEl.addEventListener('input', function () {
        pickerFilterOn = true;
        closeMakerMenu();
        openShipList();
    });
    if (makerBtn) {
        makerBtn.addEventListener('click', function (event) {
            event.stopPropagation();
            var open = makerMenu && !makerMenu.hidden;
            if (open) closeMakerMenu();
            else {
                fillMakerMenu();
                makerMenu.hidden = false;
                makerBtn.setAttribute('aria-expanded', 'true');
            }
        });
    }
    if (makerMenu) {
        makerMenu.addEventListener('click', function (event) {
            var item = event.target.closest('[data-maker]');
            if (!item) return;
            event.stopPropagation();
            setPickerMaker(item.getAttribute('data-maker'), item.textContent.trim(), (item.querySelector('img') || {}).src || '');
            closeMakerMenu();
            openShipList();
        });
    }
    listEl.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-slug]');
        if (btn) {
            closeShipList();
            closeMakerMenu();
            searchEl.blur();
            loadShip(btn.getAttribute('data-slug'));
        }
    });
    document.addEventListener('click', function (event) {
        if (!event.target.closest('#shpPicker')) closeShipList();
        if (!event.target.closest('#shpMakerFilter')) closeMakerMenu();
    });
    dashEl.addEventListener('click', function (event) {
        var simBtn = event.target.closest('[data-sim]');
        if (simBtn) {
            openSim(simBtn.getAttribute('data-sim'));
            return;
        }
        var modeBtn = event.target.closest('[data-mode]');
        if (modeBtn) {
            var nextMode = modeBtn.getAttribute('data-mode') === 'nav' ? 'nav' : 'scm';
            if (nextMode === masterMode) return;
            masterMode = nextMode;
            if (modeCustom[masterMode] && modeAlloc[masterMode]) {
                state.pips = Object.assign({}, modeAlloc[masterMode]);
                powerColumns().forEach(function (col) {
                    if (col.locked) state.pips[col.id] = 0;
                    state.groupOn[col.id] = num(state.pips[col.id]) > 0;
                });
                clampPips();
            } else if (powerPreset === 'factory') {
                applyFactoryPips();
            } else {
                allocateMode();
            }
            renderAll();
            return;
        }
        if (event.target.closest('#shpCsCycle')) {
            csAxis = csAxis === 'height' ? 'length' : csAxis === 'length' ? 'width' : 'height';
            renderAll();
            return;
        }
        if (event.target.id === 'shpShare' || event.target.closest('#shpShare')) {
            var href = window.location.href;
            var done = function () {
                shareNote = t('已复制', 'Copied');
                renderDash();
                setTimeout(function () {
                    shareNote = '';
                    if (current) renderDash();
                }, 1400);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(href).then(done).catch(done);
            } else {
                done();
            }
            return;
        }
        if (pipDragSuppressClick) {
            pipDragSuppressClick = false;
            return;
        }
        var pip = event.target.closest('[data-pip]');
        if (pip) {
            applyPipClick(pip.getAttribute('data-pcol'), Number(pip.getAttribute('data-pip')));
            return;
        }
        var toggle = event.target.closest('[data-ptoggle]');
        if (toggle) {
            var id = toggle.getAttribute('data-ptoggle');
            var toggleCol = powerColumns().find(function (row) {
                return row.id === id;
            });
            if (toggleCol && toggleCol.locked) return;
            pipMotion = snapshotPips();
            var need = startPips(toggleCol);
            var live = colAssignedPips(toggleCol);
            if (live > 0) {
                state.pips[id] = 0;
                state.groupOn[id] = false;
            } else {
                var usedWithout = usedPips();
                var give = Math.min(need, colUsable(toggleCol), plantPips() - usedWithout);
                if (give >= need && need > 0) {
                    state.pips[id] = give;
                    state.groupOn[id] = true;
                } else {
                    state.groupOn[id] = false;
                    state.pips[id] = 0;
                }
            }
            powerPreset = 'custom';
            modeCustom[masterMode] = true;
            modeAlloc[masterMode] = Object.assign({}, state.pips);
            saveBuild();
            renderAll();
            return;
        }
        if (event.target.id === 'shpReset') {
            applyStock();
            saveBuild();
            renderAll();
        }
        if (event.target.id === 'shpAutoPower') {
            if (pipsMatchAuto()) return;
            pipMotion = snapshotPips();
            modeCustom[masterMode] = false;
            autoPower();
            powerPreset = 'auto';
            saveBuild();
            renderAll();
        }
    });
    function applyPipClick(colId, level) {
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        if (!col || col.locked) return false;
        var currentLevel = filledOf(col);
        var next = currentLevel === level ? level - 1 : level;
        if (!setPipLevel(colId, next)) return false;
        saveBuild();
        renderAll();
        return true;
    }

    dashEl.addEventListener('pointerdown', function (event) {
        var stack = event.target.closest('.shp-pstack');
        if (!stack || event.button) return;
        var pip = event.target.closest('[data-pip]') || stack.querySelector('[data-pcol]');
        if (!pip) return;
        var colId = pip.getAttribute('data-pcol');
        var col = powerColumns().find(function (row) {
            return row.id === colId;
        });
        if (!col || col.locked) return;
        pipDrag = {
            colId: colId,
            startY: event.clientY,
            moved: false,
            pointerId: event.pointerId,
            hitPip: event.target.closest('[data-pip]') ? Number(pip.getAttribute('data-pip')) : 0,
        };
        stack.setAttribute('data-preview', String(filledOf(col)));
    });
    dashEl.addEventListener('pointermove', function (event) {
        if (!pipDrag) return;
        if (Math.abs(event.clientY - pipDrag.startY) > 4) {
            if (!pipDrag.moved) {
                pipDrag.moved = true;
                var stack = stackOf(pipDrag.colId);
                if (stack && stack.setPointerCapture) stack.setPointerCapture(pipDrag.pointerId);
            }
        }
        if (!pipDrag.moved) return;
        previewPipLevel(pipDrag.colId, levelFromPoint(pipDrag.colId, event.clientY));
    });
    function endPipDrag(event) {
        if (!pipDrag) return;
        var drag = pipDrag;
        pipDrag = null;
        var stack = stackOf(drag.colId);
        if (stack) {
            stack.parentElement.classList.remove('is-drag');
            stack.removeAttribute('data-preview');
        }
        if (!drag.moved) {
            if (drag.hitPip) {
                pipDragSuppressClick = true;
                applyPipClick(drag.colId, drag.hitPip);
                setTimeout(function () {
                    pipDragSuppressClick = false;
                }, 0);
            }
            return;
        }
        pipDragSuppressClick = true;
        setTimeout(function () {
            pipDragSuppressClick = false;
        }, 0);
        if (setPipLevel(drag.colId, levelFromPoint(drag.colId, event.clientY))) {
            saveBuild();
            renderAll();
        } else {
            renderAll();
        }
    }
    dashEl.addEventListener('pointerup', endPipDrag);
    dashEl.addEventListener('pointercancel', endPipDrag);
    loadoutEl.addEventListener('click', function (event) {
        hidePickerNameHover();
        var buyBtn = event.target.closest('[data-buy]');
        if (buyBtn) {
            event.preventDefault();
            event.stopPropagation();
            startBuy(buyBtn.getAttribute('data-buy'), 'add');
            return;
        }
        var expand = event.target.closest('[data-arm-expand]');
        if (expand) {
            armOpen = !armOpen;
            renderLoadout();
            return;
        }
        var ordExpand = event.target.closest('[data-ordnance-expand]');
        if (ordExpand) {
            ordnanceOpen = !ordnanceOpen;
            renderLoadout();
            return;
        }
        var power = event.target.closest('[data-power]');
        if (power) {
            var pids = idsFromAttr(power.getAttribute('data-power'));
            var turnOff = pids.some(function (pid) {
                var slot = slotById(pid);
                return slot ? slotPowered(slot) : state.powered[pid] !== false;
            });
            pipMotion = snapshotPips();
            pids.forEach(function (pid) {
                var slot = slotById(pid);
                var spec;
                state.powered[pid] = !turnOff;
                if (!slot) return;
                if (
                    slot.typeKey === 'cooling' ||
                    slot.typeKey === 'radar' ||
                    slot.typeKey === 'quantum' ||
                    slot.group === 'life'
                ) {
                    if (turnOff) {
                        state.groupOn[pid] = false;
                    } else {
                        state.groupOn[pid] = true;
                        spec = itemPowerSpec(slot, slotItem(slot));
                        if (num(state.pips[pid]) < spec.floor) state.pips[pid] = spec.floor;
                    }
                }
            });
            clampPips();
            powerPreset = 'custom';
            modeCustom[masterMode] = true;
            modeAlloc[masterMode] = Object.assign({}, state.pips);
            saveBuild();
            renderAll();
            return;
        }
        var remove = event.target.closest('[data-remove]');
        if (remove) {
            var removeSlots = idsFromAttr(remove.getAttribute('data-remove')).map(slotById).filter(Boolean);
            if (removeSlots.length) equipGroup(removeSlots, '');
            return;
        }
        var hit = event.target.closest('[data-slot]');
        if (hit) openPicker(hit.getAttribute('data-slot'), idsFromAttr(hit.getAttribute('data-group')));
    });
    function itemPreviewTarget(event) {
        return event.target.closest('.shp-item-link, .shp-item-preview');
    }
    function onItemPreviewOver(event) {
        var link = itemPreviewTarget(event);
        if (!link) return;
        if (link.contains(event.relatedTarget)) return;
        beginPickerNameHover(link);
    }
    function onItemPreviewOut(event) {
        var link = itemPreviewTarget(event);
        if (!link) return;
        if (link.contains(event.relatedTarget)) return;
        if (pickerHoverLink === link) hidePickerNameHover();
    }
    function onItemPreviewFocus(event) {
        var link = itemPreviewTarget(event);
        if (link) beginPickerNameHover(link);
    }
    function onItemPreviewBlur(event) {
        var link = itemPreviewTarget(event);
        if (link && pickerHoverLink === link) hidePickerNameHover();
    }
    modalList.addEventListener('mouseover', onItemPreviewOver);
    modalList.addEventListener('mouseout', onItemPreviewOut);
    modalList.addEventListener('focusin', onItemPreviewFocus);
    modalList.addEventListener('focusout', onItemPreviewBlur);
    loadoutEl.addEventListener('mouseover', onItemPreviewOver);
    loadoutEl.addEventListener('mouseout', onItemPreviewOut);
    loadoutEl.addEventListener('focusin', onItemPreviewFocus);
    loadoutEl.addEventListener('focusout', onItemPreviewBlur);
    dashEl.addEventListener('mouseover', onItemPreviewOver);
    dashEl.addEventListener('mouseout', onItemPreviewOut);
    if (modalTableWrap) {
        modalTableWrap.addEventListener(
            'scroll',
            function () {
                hidePickerNameHover();
            },
            { passive: true }
        );
    }
    window.addEventListener('resize', hidePickerNameHover);
    window.addEventListener('scroll', hidePickerNameHover, true);
    modalList.addEventListener('click', function (event) {
        if (event.target.closest('.shp-item-link')) return;
        var row = event.target.closest('[data-id]');
        if (!row || !pickerSlot) return;
        var id = row.getAttribute('data-id');
        loadItem(id).then(function (item) {
            var locKeys = [];
            pushItemNameKeys(locKeys, locNameSeeds(pickerSlot, item));
            return lookupLoc(locKeys).then(function () {
                equipGroup(pickerGroup.length ? pickerGroup : [pickerSlot], id);
                closePicker();
            });
        });
    });
    modalHead.addEventListener('click', function (event) {
        var th = event.target.closest('[data-sort]');
        if (!th) return;
        var key = th.getAttribute('data-sort');
        if (pickerSort.key === key) pickerSort.dir *= -1;
        else pickerSort = { key: key, dir: key === 'name' ? 1 : -1 };
        renderPicker();
    });
    modalFilters.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-filter]');
        if (!btn) return;
        pickerFilter = btn.getAttribute('data-filter');
        Array.prototype.forEach.call(modalFilters.querySelectorAll('[data-filter]'), function (el) {
            el.classList.toggle('is-on', el.getAttribute('data-filter') === pickerFilter);
        });
        renderPicker();
    });
    modalSearch.addEventListener('input', renderPicker);
    modalClose.addEventListener('click', closePicker);
    modalCancel.addEventListener('click', closePicker);
    modalRemove.addEventListener('click', function () {
        if (pickerSlot) equipGroup(pickerGroup.length ? pickerGroup : [pickerSlot], '');
        closePicker();
    });
    modal.addEventListener('click', function (event) {
        if (event.target === modal) closePicker();
    });
    simClose.addEventListener('click', closeSim);
    simModal.addEventListener('click', function (event) {
        if (event.target === simModal) closeSim();
        var sizeBtn = event.target.closest('[data-sim-size]');
        if (sizeBtn) {
            simSize = sizeBtn.getAttribute('data-sim-size') || '';
            renderSim();
            return;
        }
        var hitBtn = event.target.closest('[data-sim-hit]');
        if (hitBtn) {
            simHit = hitBtn.getAttribute('data-sim-hit') || '';
            renderSim();
            return;
        }
        var shieldBtn = event.target.closest('[data-sim-shield]');
        if (shieldBtn) {
            simShield = Number(shieldBtn.getAttribute('data-sim-shield')) || 0;
            renderSim();
            return;
        }
        var distBtn = event.target.closest('[data-sim-distance]');
        if (distBtn) {
            simDistance = Number(distBtn.getAttribute('data-sim-distance')) || 10;
            var distInput = document.getElementById('shpSimDistance');
            if (distInput) distInput.value = String(simDistance);
            paintTravelReadout();
        }
    });
    simModal.addEventListener('input', function (event) {
        if (event.target.id === 'shpSimQuery') {
            simQuery = String(event.target.value || '')
                .trim()
                .toLowerCase();
            renderSim();
            var again = document.getElementById('shpSimQuery');
            if (again) {
                again.focus();
                again.setSelectionRange(again.value.length, again.value.length);
            }
            return;
        }
        if (event.target.id === 'shpSimDistance' || event.target.id === 'shpSimDistanceRange') {
            var raw = parseFloat(String(event.target.value || ''));
            if (isFinite(raw) && raw >= 0) simDistance = raw;
            if (event.target.id === 'shpSimDistanceRange') {
                var typed = document.getElementById('shpSimDistance');
                if (typed) typed.value = String(simDistance);
            }
            paintTravelReadout();
        }
    });
    langCn.addEventListener('click', function () {
        lang = 'cn';
        langCn.classList.add('is-active');
        langUs.classList.remove('is-active');
        langCn.setAttribute('aria-pressed', 'true');
        langUs.setAttribute('aria-pressed', 'false');
        fillMakerMenu();
        renderAll();
    });
    langUs.addEventListener('click', function () {
        lang = 'us';
        langUs.classList.add('is-active');
        langCn.classList.remove('is-active');
        langUs.setAttribute('aria-pressed', 'true');
        langCn.setAttribute('aria-pressed', 'false');
        fillMakerMenu();
        renderAll();
    });
    function guardOverlayWheel(root) {
        if (!root) return;
        root.addEventListener(
            'wheel',
            function (event) {
                var wrap = event.target.closest('.shp-modal-table-wrap, .shp-buy-body, .shp-cart-body, .shp-sim-body');
                if (!wrap) {
                    event.preventDefault();
                    return;
                }
                var top = wrap.scrollTop <= 0 && event.deltaY < 0;
                var bottom = wrap.scrollTop + wrap.clientHeight >= wrap.scrollHeight - 1 && event.deltaY > 0;
                if (top || bottom) event.preventDefault();
            },
            { passive: false }
        );
    }
    guardOverlayWheel(modal);
    guardOverlayWheel(simModal);
    guardOverlayWheel(buyModal);
    guardOverlayWheel(cartEl);

    if (cartLaunch) cartLaunch.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartDone) cartDone.addEventListener('click', closeCart);
    if (cartClear) {
        cartClear.addEventListener('click', function () {
            writeCart([]);
        });
    }
    if (cartEl) {
        cartEl.addEventListener('click', function (event) {
            if (event.target === cartEl) closeCart();
            var drop = event.target.closest('[data-cart-drop]');
            if (drop) {
                removeCartItem(drop.getAttribute('data-cart-drop'));
                return;
            }
            var inc = event.target.closest('[data-cart-inc]');
            if (inc) {
                var incId = inc.getAttribute('data-cart-inc');
                var incRow = readCart().find(function (row) {
                    return row.id === incId;
                });
                setCartQty(incId, (num(incRow && incRow.qty) || 1) + 1);
                return;
            }
            var dec = event.target.closest('[data-cart-dec]');
            if (dec) {
                var decId = dec.getAttribute('data-cart-dec');
                var decRow = readCart().find(function (row) {
                    return row.id === decId;
                });
                setCartQty(decId, Math.max(1, (num(decRow && decRow.qty) || 1) - 1));
                return;
            }
            var shops = event.target.closest('[data-cart-shops]');
            if (shops) {
                var sid = shops.getAttribute('data-cart-shops');
                loadItem(sid).then(function (item) {
                    if (item) openBuy(item, 'update');
                });
            }
        });
        cartEl.addEventListener('change', function (event) {
            var qty = event.target.closest('[data-cart-qty]');
            if (!qty) return;
            setCartQty(qty.getAttribute('data-cart-qty'), qty.value);
        });
    }
    if (buyClose) buyClose.addEventListener('click', closeBuy);
    if (buyAdd) buyAdd.addEventListener('click', confirmBuyShop);
    if (buyModal) {
        buyModal.addEventListener('click', function (event) {
            if (event.target === buyModal) {
                closeBuy();
                return;
            }
            var pick = event.target.closest('[data-buy-pick]');
            if (!pick || !buyItem) return;
            buyPick = Number(pick.getAttribute('data-buy-pick')) || 0;
            renderBuy(buyItem);
        });
    }

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            if (buyModal && !buyModal.hidden) {
                closeBuy();
                return;
            }
            if (cartEl && !cartEl.hidden) {
                closeCart();
                return;
            }
            if (!simModal.hidden) closeSim();
            if (!modal.hidden) closePicker();
            closeShipList();
        }
    });
    var packTimer = 0;
    window.addEventListener('resize', function () {
        window.clearTimeout(packTimer);
        packTimer = window.setTimeout(function () {
            packLoadout();
            fitIdentDesc();
        }, 120);
    });

    renderCartChrome();
    boot();
})();
