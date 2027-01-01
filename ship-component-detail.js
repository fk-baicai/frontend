(function () {
    if (typeof document === 'undefined') return;

    var UI_LANG_LS_KEY = 'uss_sc_catalog_ui_lang';
    var detailUiLang = 'cn';
    var detailTypes = {};
    var currentDetailItem = null;
    var currentDetailMeta = null;
    var currentDetailRequestedId = '';

    var API_BASE = (
        (typeof window !== 'undefined' &&
            (window.USS_SC_COMPONENTS_API_BASE || window.USS_AUTH_API_BASE || window.USS_REGISTER_API_BASE)) ||
        ''
    ).replace(/\/$/, '');

    var els = {
        gate: document.getElementById('scDetailGate'),
        article: document.getElementById('scDetailArticle'),
        typeBadge: document.getElementById('scDetailTypeBadge'),
        titleZh: document.getElementById('scDetailTitleZh'),
        titleEn: document.getElementById('scDetailTitleEn'),
        componentNote: document.getElementById('scDetailComponentNote'),
        highlights: document.getElementById('scDetailHighlights'),
        basics: document.getElementById('scDetailBasics'),
        specs: document.getElementById('scDetailSpecs'),
        locations: document.getElementById('scDetailLocations'),
        blueprint: document.getElementById('scDetailBlueprint'),
        footnote: document.getElementById('scDetailFootnote'),
        media: document.getElementById('scDetailMedia'),
        imageBtn: document.getElementById('scDetailImageBtn'),
        image: document.getElementById('scDetailImage'),
        imagePager: document.getElementById('scDetailImagePager'),
        imagePagerMeta: document.getElementById('scDetailImagePagerMeta'),
        imagePrev: document.getElementById('scDetailImagePrev'),
        imageNext: document.getElementById('scDetailImageNext'),
        loadout: document.getElementById('scDetailLoadout'),
        imageUpload: document.getElementById('scDetailImageUpload'),
        imageUploadBtn: document.getElementById('scDetailImageUploadBtn'),
        imageUploadHint: document.getElementById('scDetailImageUploadHint'),
        imageFile: document.getElementById('scDetailImageFile'),
        uploadToast: document.getElementById('scDetailUploadToast'),
        uploadToastTitle: document.getElementById('scDetailUploadToastTitle'),
        uploadToastSub: document.getElementById('scDetailUploadToastSub'),
        imgDesk: document.getElementById('scImgDesk'),
        imgDeskList: document.getElementById('scImgDeskList'),
        imgDeskReward: document.getElementById('scImgDeskReward'),
        imgDeskMeta: document.getElementById('scImgDeskMeta'),
        imgDeskClose: document.getElementById('scImgDeskClose'),
        imgDeskAdd: document.getElementById('scImgDeskAdd'),
        imgDeskPager: document.getElementById('scImgDeskPager'),
    };

    var uploadToastTimer = 0;
    var currentImageLightboxSrc = '';
    var currentImageLightboxBy = '';

    function hideUploadToast() {
        if (uploadToastTimer) {
            clearTimeout(uploadToastTimer);
            uploadToastTimer = 0;
        }
        if (els.uploadToast) {
            els.uploadToast.classList.remove('is-on');
            els.uploadToast.hidden = true;
        }
    }

    function showUploadToast(reward) {
        if (!els.uploadToast) return;
        var fleet = !!(reward && reward.fleet);
        if (els.uploadToastTitle) {
            els.uploadToastTitle.textContent = '上传成功';
        }
        if (els.uploadToastSub) {
            if (fleet) {
                els.uploadToastSub.innerHTML =
                    '已提交审核，录用成功后 USS总部积分+0.5<span class="sc-upload-toast__cap">（最高上限增加8积分）</span>';
            } else {
                els.uploadToastSub.textContent = '已提交管理员审核';
            }
        }
        els.uploadToast.hidden = false;
        requestAnimationFrame(function () {
            els.uploadToast.classList.add('is-on');
        });
        if (uploadToastTimer) clearTimeout(uploadToastTimer);
        uploadToastTimer = setTimeout(hideUploadToast, 5200);
    }

    function isPlaceholderItemName(s) {
        var v = String(s || '').trim();
        if (!v) return false;
        if (/^@[A-Za-z_][A-Za-z0-9_.]*$/i.test(v)) return true;
        if (/\[(?:PH|WIP|TMP|TBD|TODO)\]/i.test(v)) return true;
        if (/WCPR-Made|XIAN Nox Cooler Name/i.test(v)) return true;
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
        'ReadyGrip Tractor Module': '迅握 牵引模块',
        'Abrade Scraper Module': '研磨 刮削模块',
        'Cinch Scraper Module': '紧固刮削 模块',
        'Trawler Scraper Module': '拖网 刮削模块',
        'Hart Scraper Module': '拯救 刮削模块（小号）',
        'Comer Scraper Module': '拯救 刮削模块（中号）',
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
            .replace(/\bTractor Module\b/gi, '牵引模块')
            .replace(/\bScraper Module\b/gi, '刮削模块')
            .replace(/\bFuel Nozzle\b/gi, '燃料喷嘴')
            .replace(/\s*\(Modified\)/gi, '（改装）')
            .replace(/\s*\(Used\)/gi, '（旧）')
            .replace(/\bRed Alert\b/gi, '红色警报')
            .replace(/\bWoodland\b/gi, '林地');
        return /[\u4e00-\u9fff]/.test(s) ? s : raw;
    }

    function isInternalItemKey(s) {
        var v = String(s || '').trim();
        if (!v || /\s/.test(v) || /[\u4e00-\u9fff]/.test(v)) return false;
        return /^[a-z][a-z0-9]*(_[a-z0-9]+)+$/.test(v);
    }

    function readCatalogUiLang() {
        try {
            var raw = localStorage.getItem(UI_LANG_LS_KEY);
            if (raw === 'us' || raw === 'cn') return raw;
        } catch (e) {
            /* ignore */
        }
        return 'cn';
    }

    function isCatalogEnglish() {
        return detailUiLang === 'us';
    }

    function syncDetailUiLangGlobal() {
        window.USS_CATALOG_UI_LANG = detailUiLang || 'cn';
        try {
            document.body.classList.toggle('sc-catalog-lang-us', isCatalogEnglish());
            document.body.classList.toggle('sc-catalog-lang-cn', !isCatalogEnglish());
        } catch (e) {
            /* ignore */
        }
    }

    function resolveDetailTypeLabel(item) {
        if (!item) return '—';
        if (isCatalogEnglish()) {
            if (item.type_label_en != null && String(item.type_label_en).trim() !== '') {
                return String(item.type_label_en).trim();
            }
            var tEn = detailTypes[item.type];
            if (tEn && tEn.label_en) return String(tEn.label_en).trim();
            return item.type || '—';
        }
        if (item.type_label_zh) return item.type_label_zh;
        var tZh = detailTypes[item.type];
        if (tZh && tZh.label_zh) return tZh.label_zh;
        return TYPE_LABELS[item.type] || item.type || '—';
    }

    function resolveDetailClass(item) {
        if (!item) return '—';
        if (isCatalogEnglish()) return item.class_en || '—';
        return item.class_zh || item.class_short_zh || '—';
    }

    function detailFieldLabel(cn, en) {
        return isCatalogEnglish() ? en : cn;
    }

    function resolveDetailDisplayName(item) {
        var zh = String((item && item.name_zh) || '').trim();
        var en = String((item && (item.name_en || item.name)) || '').trim();
        if (isCatalogEnglish()) {
            var primaryEn = en || '—';
            if (isPlaceholderItemName(en)) primaryEn = '—';
            return { primary: primaryEn, subtitle: '' };
        }
        var slugOverride = DISPLAY_NAME_OVERRIDES_BY_SLUG[String((item && item.slug) || '').toLowerCase()];
        if (slugOverride) zh = slugOverride;
        var wiki = window.ShipComponentWiki;
        if (item && item.type === 'flight' && wiki && typeof wiki.lookupFlightBladeZh === 'function') {
            var locZh = wiki.lookupFlightBladeZh(item);
            if (locZh) zh = locZh;
        }
        if (isPlaceholderItemName(zh)) zh = '';
        var primary = zh || en || '—';
        if (!/[\u4e00-\u9fff]/.test(primary) && en) {
            var fb = fallbackLocalizeItemEn(en);
            if (fb && /[\u4e00-\u9fff]/.test(fb)) primary = fb;
        }
        if (isInternalItemKey(en)) en = '';
        var subtitle = '';
        if (en && en !== primary && !isPlaceholderItemName(en)) {
            subtitle = en;
        }
        return { primary: primary, subtitle: subtitle };
    }

    var TYPE_LABELS = {
        cooling: '冷却器',
        power: '发电机',
        shield: '护盾',
        quantum: '量子驱动器',
        jump: '跳跃模块',
        radar: '雷达',
        flight: '飞行刀片',
        ship_weapon: '武器',
        ship_turret: '炮塔',
        ship_emp: 'EMP',
        ship_missile: '导弹',
        missile_rack: '导弹架',
        mining_laser: '采矿激光',
        ship_module: '采矿模组',
        mining_gadget: '器具',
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

    var TYPE_GROUP = {
        ship_weapon: 'weapon',
        ship_turret: 'weapon',
        ship_emp: 'weapon',
        ship_missile: 'weapon',
        missile_rack: 'weapon',
        mining_laser: 'mining',
        ship_module: 'mining',
        mining_gadget: 'mining',
        personal_weapon: 'fps_weapon',
        personal_armor: 'fps_armor',
        magazine: 'fps_magazine',
        attachment_ironsight: 'fps_magazine',
        attachment_barrel: 'fps_magazine',
        attachment_bottom: 'fps_magazine',
        attachment_utility: 'fps_magazine',
        attachment_missile: 'fps_magazine',
        attachment_other: 'fps_magazine',
        salvage_scraper: 'component',
        fuel_nozzle: 'component',
    };

    var FPS_WEAPON_TYPES = {
        weapon_pistol: 1,
        weapon_smg: 1,
        weapon_rifle: 1,
        weapon_sniper: 1,
        weapon_shotgun: 1,
        weapon_lmg: 1,
        weapon_launcher: 1,
        weapon_crossbow: 1,
        weapon_throwable: 1,
        weapon_melee: 1,
        weapon_misc: 1,
    };

    var FPS_ARMOR_TYPES = {
        armor_helmet: 1,
        armor_torso: 1,
        armor_legs: 1,
        armor_arms: 1,
        armor_backpack: 1,
        armor_undersuit: 1,
    };

    function apiUrl(path) {
        return API_BASE + path;
    }

    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function displayFmt() {
        return (typeof window !== 'undefined' && window.ScDisplayFormat) || null;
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

    function formatVolume(n) {
        var f = displayFmt();
        if (f) return f.formatDisplayVolumeScuFromRaw(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return (Number(n) / 1000000).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' SCU';
    }

    function formatBackpackCargoScu(item) {
        var c =
            item &&
            item.wiki_fields &&
            item.wiki_fields.dimension &&
            item.wiki_fields.dimension.cargo_dimension;
        if (!c || c.width == null || c.height == null || c.length == null) return '—';
        var scu = Number(c.width) * Number(c.height) * Number(c.length);
        if (!Number.isFinite(scu) || scu <= 0) return '—';
        var f = displayFmt();
        if (f) return f.formatDisplayScu(scu);
        return scu.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' SCU';
    }

    function formatSpeed(n) {
        var f = displayFmt();
        if (f) return f.formatDisplaySpeed(n);
        if (n == null || !Number.isFinite(Number(n))) return '—';
        return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m/s';
    }

    function getItemIdFromSearch(search) {
        var params = new URLSearchParams(search || '');
        var id = params.get('id') || params.get('id_item') || params.get('uuid') || '';
        return String(id || '').trim();
    }

    function getItemIdFromHash() {
        var hash = String(window.location.hash || '').replace(/^#/, '').trim();
        if (!hash) return '';
        if (hash.indexOf('=') >= 0) return getItemIdFromSearch(hash);
        return hash;
    }

    function getStoredItemId() {
        try {
            var stored = sessionStorage.getItem('scComponentDetailId');
            return stored ? String(stored).trim() : '';
        } catch (e) {
            return '';
        }
    }

    function getItemId() {
        var id = getItemIdFromSearch(window.location.search);
        if (id) return id;
        id = getItemIdFromHash();
        if (id) return id;
        return getStoredItemId();
    }

    function componentDetailHref(idItem) {
        var id = String(idItem || '').trim();
        if (!id) return '';
        try {
            var url = new URL('ship-component-detail', window.location.href);
            url.searchParams.set('id', id);
            return url.pathname + url.search;
        } catch (e) {
            return 'ship-component-detail?id=' + encodeURIComponent(id);
        }
    }

    function bindCardOpenDetail(root, itemId) {
        if (!root) return;
        var href = componentDetailHref(itemId);
        if (!href) return;
        root.setAttribute('title', '打开配件详情');
        root.setAttribute('role', 'link');
        root.addEventListener('click', function (ev) {
            if (ev.target && ev.target.closest && ev.target.closest('button, textarea, input, label, a, select')) {
                return;
            }
            window.location.href = href;
        });
    }

    function syncDetailUrlId(id) {
        var cid = String(id || '').trim();
        if (!cid) return;
        try {
            var url = new URL(window.location.href);
            if (url.searchParams.get('id') === cid) return;
            url.searchParams.set('id', cid);
            history.replaceState(null, '', url.pathname + url.search + url.hash);
        } catch (e) {
            /* ignore */
        }
    }

    function showGate(msg, isError) {
        if (!els.gate) return;
        els.gate.textContent = msg;
        els.gate.classList.remove('is-hidden');
        if (isError) els.gate.classList.add('sc-gate--error');
        else els.gate.classList.remove('sc-gate--error');
        if (els.article) els.article.classList.add('is-hidden');
    }

    function hideGate() {
        if (els.gate) els.gate.classList.add('is-hidden');
    }

    var LOCATION_LABEL_OMIT = {
        '舰船配件': 1,
        'ship parts': 1,
        shipparts: 1,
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

    function trimTrailingDotZeroZero(text) {
        return String(text == null ? '' : text).replace(/\.00(?!\d)/g, '');
    }

    function renderFieldCell(label, value, emphasis, tone, delta) {
        var valueClass = 'sc-mission-field-value';
        var inner = escapeHtml(trimTrailingDotZeroZero(value));
        if (delta) {
            var deltaCls = tone === 'good' ? ' sc-mod-good' : tone === 'bad' ? ' sc-mod-bad' : '';
            inner +=
                '<span class="sc-stat-delta' +
                deltaCls +
                '">' +
                escapeHtml(trimTrailingDotZeroZero(delta)) +
                '</span>';
        } else {
            if (tone === 'good') valueClass += ' is-mod-good';
            if (tone === 'bad') valueClass += ' is-mod-bad';
        }
        return (
            '<div class="sc-mission-field' +
            (emphasis ? ' sc-mission-field--emphasis' : '') +
            '"><span class="sc-mission-field-label">' +
            escapeHtml(label) +
            '</span><span class="' +
            valueClass +
            '">' +
            inner +
            '</span></div>'
        );
    }

    function renderFieldGridHtml(rows) {
        return (rows || [])
            .map(function (row) {
                return renderFieldCell(row.label, row.value, !!row.emphasis, row.tone, row.delta);
            })
            .join('');
    }

    function personalWeaponWiki(item) {
        return item && item.wiki_fields && item.wiki_fields.personal_weapon;
    }

    function suitArmorWiki(item) {
        return item && item.wiki_fields && item.wiki_fields.suit_armor;
    }

    function magazineWiki(item) {
        return item && item.wiki_fields && item.wiki_fields.magazine;
    }

    function vehicleWeaponWiki(item) {
        return item && item.wiki_fields && item.wiki_fields.vehicle_weapon;
    }

    function formatLocalizedWikiScalar(val) {
        if (val == null || val === '') return '—';
        if (isCatalogEnglish()) return String(val);
        var wiki = window.ShipComponentWiki;
        if (wiki && wiki.formatWikiScalar) {
            var localized = wiki.formatWikiScalar(val);
            if (localized != null && localized !== '') return localized;
        }
        return String(val);
    }

    function buildWeaponGroupHighlights(item) {
        var chips = [
            { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
            { label: detailFieldLabel('尺寸', 'Size'), value: item.size_label || item.size || '—' },
        ];
        var wf = item.wiki_fields || {};
        var wiki = window.ShipComponentWiki;
        if (item.type === 'ship_weapon') {
            var weapon = vehicleWeaponWiki(item);
            chips.push({
                label: detailFieldLabel('武器类型', 'Weapon type'),
                value: formatLocalizedWikiScalar(weapon && weapon.type),
            });
            if (wiki && typeof wiki.detailPersonalWeaponShotDamageChips === 'function') {
                (wiki.detailPersonalWeaponShotDamageChips(weapon) || []).forEach(function (chip) {
                    chips.push({
                        label: chip.label,
                        value: formatWikiChipValue(chip.value),
                    });
                });
            }
        } else if (item.type === 'ship_turret') {
            chips.push({
                label: detailFieldLabel('炮台类型', 'Sub type'),
                value: formatLocalizedWikiScalar(wf.sub_type_label || wf.sub_type),
            });
        } else if (item.type === 'ship_missile') {
            var missile = wf.missile;
            chips.push({
                label: detailFieldLabel('信号类型', 'Signal type'),
                value: formatLocalizedWikiScalar(missile && missile.signal_type),
            });
            if (wiki && typeof wiki.detailPersonalWeaponShotDamageChips === 'function') {
                (wiki.detailPersonalWeaponShotDamageChips(missile) || []).forEach(function (chip) {
                    chips.push({
                        label: chip.label,
                        value: formatWikiChipValue(chip.value),
                    });
                });
            }
        } else if (item.type === 'missile_rack') {
            var rack = wf.missile_rack || {};
            var count = rack.missile_count != null ? rack.missile_count : wf.max_missiles;
            chips.push({
                label: detailFieldLabel('导弹数', 'Missile count'),
                value: formatWikiChipValue(count),
            });
        } else {
            chips.push({
                label: detailFieldLabel('等级用途', 'Class'),
                value: resolveDetailClass(item),
            });
        }
        return chips;
    }

    function wikiChipNumberLocale() {
        return isCatalogEnglish() ? 'en-US' : 'zh-CN';
    }

    function rpmChipSuffix() {
        return isCatalogEnglish() ? ' RPM' : ' 发/分';
    }

    function formatWikiChipValue(val, suffix) {
        if (val == null || val === '') return '—';
        var n = Number(val);
        var text;
        if (typeof val !== 'boolean' && Number.isFinite(n)) {
            var f = displayFmt();
            text =
                f && f.formatFixedDecimal2
                    ? f.formatFixedDecimal2(n)
                    : n.toLocaleString(wikiChipNumberLocale(), {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                      });
            if (text == null) return '—';
            text = trimTrailingDotZeroZero(text);
        } else {
            text = trimTrailingDotZeroZero(String(val));
        }
        return suffix ? text + suffix : text;
    }

    function renderHighlights(item) {
        if (!els.highlights) return;
        var group = inferGroupFromItemType(item.type) || TYPE_GROUP[item.type] || 'component';
        var chips;
        if (item.type === 'armor_backpack') {
            chips = [
                { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                { label: detailFieldLabel('储物容量', 'Cargo capacity'), value: formatBackpackCargoScu(item) },
            ];
        } else if (group === 'fps_weapon') {
            var weapon = personalWeaponWiki(item);
            var wiki = window.ShipComponentWiki;
            if (item.type === 'weapon_melee' && wiki) {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('挥砍伤害', 'Blade slash damage'),
                        value: formatWikiChipValue(
                            wiki.formatMeleeCategoryDamage
                                ? wiki.formatMeleeCategoryDamage(item, 'BladeSlash')
                                : wiki.getMeleeCategoryDamage && wiki.getMeleeCategoryDamage(item, 'BladeSlash')
                        ),
                    },
                    {
                        label: detailFieldLabel('刺击伤害', 'Blade stab damage'),
                        value: formatWikiChipValue(
                            wiki.formatMeleeCategoryDamage
                                ? wiki.formatMeleeCategoryDamage(item, 'BladeStab')
                                : wiki.getMeleeCategoryDamage && wiki.getMeleeCategoryDamage(item, 'BladeStab')
                        ),
                    },
                ];
            } else if (item.type === 'weapon_throwable' && wiki) {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('伤害类型', 'Damage type'),
                        value: formatWikiChipValue(wiki.formatGrenadeDamageType && wiki.formatGrenadeDamageType(item)),
                    },
                    {
                        label: detailFieldLabel('伤害', 'Damage'),
                        value: formatWikiChipValue(wiki.formatGrenadeDamage && wiki.formatGrenadeDamage(item)),
                    },
                    {
                        label: detailFieldLabel('作用范围', 'Area of effect'),
                        value: formatWikiChipValue(wiki.formatGrenadeAreaOfEffect && wiki.formatGrenadeAreaOfEffect(item)),
                    },
                ];
            } else {
            var hasCombatStats =
                weapon &&
                (weapon.damage_per_shot != null ||
                    (Array.isArray(weapon.damages) && weapon.damages.length) ||
                    weapon.rpm != null ||
                    weapon.rof != null ||
                    weapon.magazine_size != null ||
                    weapon.capacity != null);
            if (hasCombatStats) {
                var rpmNum =
                    wiki && wiki.personalWeaponRpmNumber
                        ? wiki.personalWeaponRpmNumber(weapon)
                        : weapon && (weapon.rpm != null ? weapon.rpm : weapon.rof);
                var dmgChips =
                    wiki && typeof wiki.detailPersonalWeaponShotDamageChips === 'function'
                        ? wiki.detailPersonalWeaponShotDamageChips(weapon)
                        : [];
                if (!dmgChips.length) {
                    dmgChips = [
                        {
                            label: detailFieldLabel('单发伤害', 'Damage per shot'),
                            value: formatWikiChipValue(weapon && weapon.damage_per_shot),
                        },
                    ];
                } else {
                    dmgChips = dmgChips.map(function (chip) {
                        return {
                            label: chip.label,
                            value: formatWikiChipValue(chip.value),
                        };
                    });
                }
                chips = [{ label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true }].concat(
                    dmgChips
                );
                var magazineCapLabel = detailFieldLabel('弹匣容量', 'Magazine capacity');
                chips.push(
                    {
                        label: detailFieldLabel('射速', 'Rate of fire'),
                        value: formatWikiChipValue(rpmNum, rpmChipSuffix()),
                    },
                    {
                        label: magazineCapLabel,
                        value: formatWikiChipValue(
                            wiki && typeof wiki.getPersonalWeaponMagazineCapacity === 'function'
                                ? wiki.getPersonalWeaponMagazineCapacity(weapon, item)
                                : weapon &&
                                      (weapon.magazine_size != null && Number(weapon.magazine_size) !== 0
                                          ? weapon.magazine_size
                                          : weapon.capacity)
                        ),
                    }
                );
                chips = chips.filter(function (chip) {
                    if (chip.label !== magazineCapLabel) return true;
                    var v = String(chip.value == null ? '' : chip.value);
                    return v && v !== '—' && Number(v) !== 0;
                });
            } else {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('武器类型', 'Weapon type'),
                        value:
                            (weapon && weapon.type) ||
                            (isCatalogEnglish() ? resolveDetailTypeLabel(item) : TYPE_LABELS[item.type]) ||
                            '—',
                    },
                    { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                ];
            }
            }
        } else if (group === 'fps_armor') {
            var wiki = window.ShipComponentWiki;
            chips = [
                { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                {
                    label: detailFieldLabel('护甲等级', 'Class'),
                    value:
                        (wiki && wiki.formatArmorClassLabel && wiki.formatArmorClassLabel(item)) || '—',
                },
                {
                    label: detailFieldLabel('部位', 'Slot'),
                    value:
                        (wiki && wiki.formatArmorSlotLabel && wiki.formatArmorSlotLabel(item)) || '—',
                },
            ];
        } else if (group === 'fps_magazine') {
            var wiki = window.ShipComponentWiki;
            var wf = item.wiki_fields || {};
            var mag = wf.magazine;
            var ammo = wf.ammunition;
            var sight = wf.iron_sight;
            var stab = wf.stabilizer;
            var laser = wf.laser_pointer;
            var mod = wf.weapon_modifier;
            if (item.type === 'magazine') {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('最大弹药', 'Max ammo'),
                        value: formatWikiChipValue(
                            wiki && wiki.getMagazineCapacityValue
                                ? wiki.getMagazineCapacityValue(mag)
                                : mag && (mag.max_ammo_count != null ? mag.max_ammo_count : mag.initial_ammo_count)
                        ),
                    },
                    {
                        label: detailFieldLabel('弹速', 'Projectile speed'),
                        value: formatWikiChipValue(ammo && ammo.speed, ' m/s'),
                    },
                ];
            } else if (item.type === 'attachment_ironsight') {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('放大倍率', 'Zoom scale'),
                        value: formatWikiChipValue(sight && sight.zoom_scale, '×'),
                    },
                    {
                        label: detailFieldLabel('最大射程', 'Max range'),
                        value: formatWikiChipValue(sight && sight.max_range, ' m'),
                    },
                ];
            } else if (item.type === 'attachment_barrel') {
                var barrelBase = mod && mod.base ? mod.base : null;
                var damageChip = '—';
                if (barrelBase && barrelBase.damage_change != null && barrelBase.damage_change !== 0) {
                    var w = window.ShipComponentWiki;
                    var pct = Math.abs(Number(barrelBase.damage_change)) * 100;
                    damageChip =
                        w && w.formatFixedDecimal2
                            ? w.formatFixedDecimal2(pct) + '%'
                            : pct.toFixed(2) + '%';
                } else if (barrelBase && barrelBase.damage_multiplier != null) {
                    damageChip = formatWikiChipValue(barrelBase.damage_multiplier);
                }
                var soundMult =
                    barrelBase && barrelBase.sound_radius_multiplier != null
                        ? barrelBase.sound_radius_multiplier
                        : null;
                var fireMult =
                    barrelBase && barrelBase.fire_rate_multiplier != null ? barrelBase.fire_rate_multiplier : null;
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    { label: detailFieldLabel('伤害修正', 'Damage modifier'), value: damageChip },
                ];
                if (soundMult != null && soundMult !== 1) {
                    chips.push({
                        label: detailFieldLabel('声响系数', 'Sound radius multiplier'),
                        value: formatWikiChipValue(soundMult),
                    });
                }
                if (fireMult != null && fireMult !== 1) {
                    chips.push({
                        label: detailFieldLabel('射速系数', 'Fire rate multiplier'),
                        value: formatWikiChipValue(fireMult),
                    });
                }
                if (chips.length < 4 && stab && stab.spread != null) {
                    chips.push({
                        label: detailFieldLabel('散布', 'Spread'),
                        value: formatWikiChipValue(stab.spread),
                    });
                }
                if (chips.length === 2) {
                    chips.push({
                        label: detailFieldLabel('声响系数', 'Sound radius multiplier'),
                        value: '—',
                    });
                }
            } else if (item.type === 'attachment_bottom') {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    {
                        label: detailFieldLabel('激光射程', 'Laser range'),
                        value: formatWikiChipValue(laser && laser.range, ' m'),
                    },
                    { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                ];
            } else if (item.type === 'attachment_utility' || item.type === 'attachment_missile') {
                var modFlat = wf.weapon_modifier || {};
                var dmgMult = modFlat.base ? modFlat.base.damage_multiplier : modFlat.damage_multiplier;
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    { label: detailFieldLabel('伤害修正', 'Damage modifier'), value: formatWikiChipValue(dmgMult) },
                    { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                ];
            } else {
                chips = [
                    { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                    { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                    { label: detailFieldLabel('尺寸', 'Size'), value: item.size_label || item.size || '—' },
                ];
            }
        } else if (group === 'weapon') {
            chips = buildWeaponGroupHighlights(item);
        } else if (item.type === 'flight') {
            var fc = (item.wiki_fields && item.wiki_fields.flight_controller) || {};
            chips = [
                { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                {
                    label: detailFieldLabel('速度', 'SCM'),
                    value: formatWikiChipValue(fc.scm_speed, ' m/s'),
                },
                {
                    label: detailFieldLabel('加力', 'Boost'),
                    value: formatWikiChipValue(fc.boost_speed_forward, ' m/s'),
                },
                { label: detailFieldLabel('尺寸', 'Size'), value: item.size_label || item.size || '—' },
            ];
        } else {
            chips = [
                { label: detailFieldLabel('最低买入价', 'Lowest buy'), value: formatPrice(item.price_buy_min), accent: true },
                { label: detailFieldLabel('尺寸', 'Size'), value: item.size_label || item.size || '—' },
                { label: detailFieldLabel('等级用途', 'Class'), value: resolveDetailClass(item) },
            ];
            if (group !== 'mining') {
                chips.splice(1, 0, {
                    label: detailFieldLabel('等级', 'Grade'),
                    value: item.grade || item.grade_letter || '—',
                });
            }
        }
        els.highlights.className = 'sc-detail-hero-stats sc-detail-hero-stats--' + chips.length;
        els.highlights.innerHTML = chips
            .map(function (chip) {
                return renderFieldCell(chip.label, chip.value, !!chip.accent);
            })
            .join('');

        var oldModifierHost = document.getElementById('scDetailModifierTags');
        if (oldModifierHost) oldModifierHost.remove();
    }

    function renderModifierTagsHtml(item) {
        var wiki = window.ShipComponentWiki;
        if (!wiki || typeof wiki.buildMiningModifierTags !== 'function') return '';
        if (item.type !== 'mining_laser' && item.type !== 'ship_module' && item.type !== 'mining_gadget') return '';
        var tags = wiki.buildMiningModifierTags(item, item.type);
        if (
            (item.type === 'ship_module' || item.type === 'mining_gadget') &&
            typeof wiki.moduleDescribedPowerRows === 'function'
        ) {
            tags = wiki.moduleDescribedPowerRows(item).concat(tags);
        }
        if (!tags.length) return '';
        var inner =
            typeof wiki.renderMiningModifierTagsMarkup === 'function'
                ? wiki.renderMiningModifierTagsMarkup(tags, escapeHtml)
                : '';
        if (!inner) return '';
        return '<div class="sc-detail-modifier-tags">' + inner + '</div>';
    }

    function renderSpecSectionHtml(section, item) {
        if (
            section.title === '属性修正' &&
            (item.type === 'ship_module' || item.type === 'mining_gadget')
        ) {
            var tagsHtml = renderModifierTagsHtml(item);
            if (tagsHtml) {
                return (
                    '<section class="sc-blueprint-mission-section sc-detail-spec-section sc-detail-spec-section--modifiers">' +
                    '<h2 class="sc-blueprint-mission-section-title">' +
                    escapeHtml(section.title) +
                    '</h2>' +
                    tagsHtml +
                    '</section>'
                );
            }
        }
        return (
            '<section class="sc-blueprint-mission-section sc-detail-spec-section">' +
            '<h2 class="sc-blueprint-mission-section-title">' +
            escapeHtml(section.title) +
            '</h2>' +
            '<div class="sc-detail-field-grid">' +
            renderSpecRowsHtml(section.rows) +
            '</div></section>'
        );
    }

    function formatManufacturerLabel(item) {
        if (isCatalogEnglish()) {
            var enMfg = String((item && item.manufacturer) || '').trim();
            if (/^<=\s*PLACEHOLDER\s*=>$/i.test(enMfg) || /placeholder/i.test(enMfg)) return '—';
            return enMfg || '—';
        }
        if (typeof window.ussFormatManufacturerLabel === 'function') {
            return window.ussFormatManufacturerLabel(item);
        }
        var m = (item && (item.manufacturer_zh || item.manufacturer)) || '';
        if (/^<=\s*PLACEHOLDER\s*=>$/i.test(m) || /placeholder/i.test(m)) return '—';
        m = String(m || '').trim();
        var paren = m.match(/^(.+?)\s*[（(][^)）]*[A-Za-z][^)）]*[)）]\s*$/);
        if (paren) m = paren[1].trim();
        if (item && item.manufacturer === 'Virgil') return '维吉尔';
        return m || '—';
    }

    function renderBasics(item) {
        if (!els.basics) return;
        var rows;
        if (item.type && item.type.indexOf('armor_') === 0 && item.type !== 'armor_backpack') {
            rows = [
                { label: detailFieldLabel('制造商', 'Manufacturer'), value: formatManufacturerLabel(item) },
                { label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) },
                { label: detailFieldLabel('体积', 'Volume'), value: formatVolume(item.volume) },
            ];
        } else {
            rows = [
                { label: detailFieldLabel('类型', 'Type'), value: resolveDetailTypeLabel(item) },
                { label: detailFieldLabel('制造商', 'Manufacturer'), value: formatManufacturerLabel(item) },
            ];
            if (item.type !== 'armor_backpack') {
                rows.push({ label: detailFieldLabel('质量', 'Mass'), value: formatMass(item.mass) });
                rows.push({
                    label: detailFieldLabel('体积', 'Volume'),
                    value: formatVolume(item.volume),
                });
            }
        }
        if (item.type === 'weapon_throwable' && item.wiki_fields && window.ShipComponentWiki) {
            var wiki = window.ShipComponentWiki;
            var throwCols = wiki.getWikiTableColumns('weapon_throwable');
            (throwCols || []).forEach(function (col) {
                if (!col || col.key.indexOf('wiki_wt_') !== 0) return;
                var val = col.get(item);
                if (val) {
                    var colLabel = col.label;
                    if (isCatalogEnglish() && window.ShipComponentWiki && window.ShipComponentWiki.getWikiColumnDisplayLabel) {
                        colLabel = window.ShipComponentWiki.getWikiColumnDisplayLabel(col, col.key);
                    }
                    rows.push({ label: colLabel, value: val });
                }
            });
            if (item.size_label) {
                rows.push({ label: detailFieldLabel('尺寸', 'Size'), value: item.size_label });
            }
        } else if (item.type === 'weapon_melee' && window.ShipComponentWiki) {
            var meleeCols = window.ShipComponentWiki.getWikiTableColumns('weapon_melee');
            (meleeCols || []).forEach(function (col) {
                if (!col || col.key.indexOf('wiki_mw_') !== 0) return;
                var val = col.get(item);
                if (val) {
                    var colLabel = col.label;
                    if (isCatalogEnglish() && window.ShipComponentWiki && window.ShipComponentWiki.getWikiColumnDisplayLabel) {
                        colLabel = window.ShipComponentWiki.getWikiColumnDisplayLabel(col, col.key);
                    }
                    rows.push({ label: colLabel, value: val });
                }
            });
            if (item.size_label) {
                rows.push({ label: detailFieldLabel('尺寸', 'Size'), value: item.size_label });
            }
        }
        if (item.max_speed != null && !item.wiki_fields) {
            rows.push({ label: detailFieldLabel('最高速度', 'Max speed'), value: formatSpeed(item.max_speed) });
        }
        if (item.wiki_fields && window.ShipComponentWiki && window.ShipComponentWiki.formatComponentDurabilityDisplay) {
            var durability = window.ShipComponentWiki.formatComponentDurabilityDisplay(item);
            if (durability) rows.push({ label: detailFieldLabel('组件耐久', 'Durability'), value: durability });
        }

        els.basics.innerHTML = renderFieldGridHtml(rows);
    }

    function renderSpecRowsHtml(rows) {
        return renderFieldGridHtml(rows);
    }

    function renderSpecs(item) {
        if (!els.specs) return;
        var wiki = window.ShipComponentWiki;
        if (!wiki) {
            els.specs.hidden = true;
            els.specs.innerHTML = '';
            return;
        }
        var sections = wiki.groupWikiFieldsForDetail(item);
        if (!sections.length) {
            els.specs.hidden = true;
            els.specs.innerHTML = '';
            return;
        }
        els.specs.hidden = false;
        els.specs.innerHTML = sections
            .map(function (section) {
                return renderSpecSectionHtml(section, item);
            })
            .join('');
    }

    function renderBlueprintMissions(item) {
        if (!els.blueprint) return;
        if (window.ShipComponentBlueprints && window.ShipComponentBlueprints.mount) {
            window.ShipComponentBlueprints.mount(els.blueprint, item);
            updateNavBlueprintCraftLink(item);
            return;
        }
        els.blueprint.innerHTML = '<p class="sc-acquire-empty">蓝图模块未加载</p>';
    }

    function bindNavBlueprintCraftLink(link) {
        if (!link || link.dataset.bpNavBound === '1') return;
        link.dataset.bpNavBound = '1';
        link.addEventListener('click', function () {
            if (window.ShipComponentBlueprints && window.ShipComponentBlueprints.stashDetailReturnForCraft) {
                window.ShipComponentBlueprints.stashDetailReturnForCraft(link);
            }
        });
    }

    async function updateNavBlueprintCraftLink(item) {
        var link = document.querySelector('[data-nav-blueprint-page]');
        if (!link || !item || !window.ShipComponentBlueprints) return;
        bindNavBlueprintCraftLink(link);
        try {
            var bp = await window.ShipComponentBlueprints.fetchCraftBlueprint(item);
            if (!bp || !bp.uuid) {
                link.href = 'blueprint-crafting.html';
                return;
            }
            var href = window.ShipComponentBlueprints.buildBlueprintCraftHref(bp);
            if (href) link.href = href;
        } catch (e) {
            link.href = 'blueprint-crafting.html';
        }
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

    function renderLocations(item) {
        if (!els.locations) return;
        var locSectionTitle = document.querySelector('.sc-detail-section--locations .sc-blueprint-mission-section-title');
        if (locSectionTitle) {
            locSectionTitle.textContent = detailFieldLabel('购买地点', 'Purchase locations');
        }
        var locs = sortPurchaseLocations(item.purchase_locations || []);
        if (!locs.length) {
            els.locations.innerHTML =
                '<p class="sc-detail-empty">' +
                escapeHtml(detailFieldLabel('暂无购买地点数据', 'No purchase locations')) +
                '</p>';
            return;
        }
        var html =
            '<table class="sc-loc-table sc-detail-loc-table"><thead><tr><th class="sc-loc-th-location">' +
            escapeHtml(detailFieldLabel('地点', 'Location')) +
            '</th><th class="sc-loc-th-price">' +
            escapeHtml(detailFieldLabel('买入价', 'Buy price')) +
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
        els.locations.innerHTML = html;
    }

    function shortSourceLabel(meta) {
        if (!meta) return '—';
        if (meta.data_source === 'wiki') return 'Star Citizen Wiki';
        if (meta.data_source === 'uex') return 'UEX';
        if (isCatalogEnglish() && meta.data_source_label_en) return meta.data_source_label_en;
        if (meta.data_source_label_zh) return meta.data_source_label_zh;
        return '—';
    }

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
        if (!item) return '';
        var id =
            item.id_item != null && String(item.id_item).trim()
                ? String(item.id_item).trim()
                : item.uuid
                  ? String(item.uuid).trim()
                  : '';
        if (!id) return '';
        return absoluteAssetUrl(
            '/api/sc/components/image/' + encodeURIComponent(id) + '?layer=wiki&size=thumb'
        );
    }

    function componentImageDirectUrl(item) {
        if (!item || !item.image) return '';
        var raw = item.image.remote_url || item.image.original_url || item.image.url || '';
        return /^https?:\/\//i.test(String(raw).trim()) ? String(raw).trim() : '';
    }

    function hideDetailImage() {
        currentImageLightboxSrc = '';
        currentImageLightboxBy = '';
        detailImageLayers = [];
        if (els.imagePrev) els.imagePrev.hidden = true;
        if (els.imageNext) els.imageNext.hidden = true;
        if (els.media) els.media.hidden = true;
        if (els.imageBtn) {
            els.imageBtn.hidden = true;
            els.imageBtn.style.width = '';
            els.imageBtn.style.height = '';
        }
        if (els.image) {
            els.image.removeAttribute('src');
            els.image.alt = '';
        }
    }

    function openDetailImageLightbox() {
        if (!currentImageLightboxSrc) return;
        var lb = window.UssCommunityImageLightbox;
        if (lb && typeof lb.open === 'function') {
            lb.open(currentImageLightboxSrc, { by: currentImageLightboxBy });
            return;
        }
        window.open(currentImageLightboxSrc, '_blank', 'noopener,noreferrer');
    }

    function wireDetailImageLightbox() {
        if (!els.imageBtn || els.imageBtn.dataset.wired === '1') return;
        els.imageBtn.dataset.wired = '1';
        els.imageBtn.addEventListener('click', openDetailImageLightbox);
    }

    function showDetailImage() {
        if (els.media) els.media.hidden = false;
        if (els.imageBtn) els.imageBtn.hidden = false;
        syncHeroImageFrameSize();
    }

    function isMobileHeroLayout() {
        return window.matchMedia('(max-width: 820px)').matches;
    }

    function clearHeroImageFrameSize() {
        [els.media, els.imageBtn].forEach(function (el) {
            if (!el) return;
            el.style.width = '';
            el.style.height = '';
            el.style.minWidth = '';
            el.style.minHeight = '';
            el.style.maxWidth = '';
        });
    }

    function syncHeroImageFrameSize() {
        if (!els.media || !els.imageBtn) return;
        if (!isMobileHeroLayout() || els.media.hidden) {
            clearHeroImageFrameSize();
            return;
        }
        var inner = els.media.parentElement;
        var copy = inner ? inner.querySelector('.sc-detail-hero-copy') : null;
        if (!inner || !copy) {
            clearHeroImageFrameSize();
            return;
        }
        clearHeroImageFrameSize();
        var cs = window.getComputedStyle(inner);
        var padL = parseFloat(cs.paddingLeft) || 0;
        var padR = parseFloat(cs.paddingRight) || 0;
        var gap = parseFloat(cs.columnGap) || parseFloat(cs.gap) || 8;
        var minCopy = 116;
        var maxSquare = Math.max(88, inner.clientWidth - padL - padR - gap - minCopy);
        var n;
        for (n = 0; n < 5; n += 1) {
            var copyH = copy.getBoundingClientRect().height;
            var size = Math.round(Math.min(Math.max(copyH, 88), maxSquare));
            els.media.style.width = size + 'px';
            els.media.style.height = size + 'px';
            els.media.style.minWidth = size + 'px';
            els.media.style.minHeight = size + 'px';
            els.imageBtn.style.width = size + 'px';
            els.imageBtn.style.height = size + 'px';
        }
    }

    var heroImageResizeTimer = null;
    function scheduleHeroImageFrameSync() {
        if (heroImageResizeTimer) window.clearTimeout(heroImageResizeTimer);
        heroImageResizeTimer = window.setTimeout(function () {
            heroImageResizeTimer = null;
            syncHeroImageFrameSize();
        }, 80);
    }

    function wireHeroImageFrameSync() {
        if (window.__scDetailHeroImageFrameSyncWired) return;
        window.__scDetailHeroImageFrameSyncWired = true;
        window.addEventListener('resize', scheduleHeroImageFrameSync);
    }

    var detailImageLayers = [];
    var detailImageIndex = 0;

    function toThumbImageUrl(url) {
        var u = String(url || '').trim();
        if (!u) return '';
        if (u.indexOf('/api/sc/components/image/') < 0) return u;
        if (/[?&]size=/.test(u)) return u;
        return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'size=thumb';
    }

    function toOriginalImageUrl(url) {
        var u = String(url || '').trim();
        if (!u) return '';
        return u.replace(/([?&])size=thumb(&|$)/, function (_, sep, tail) {
            if (tail === '&') return sep;
            return '';
        }).replace(/[?&]$/, '');
    }

    function orderedImageLayers(item) {
        var user = [];
        var wiki = [];
        var list = item && Array.isArray(item.images) ? item.images : [];
        for (var i = 0; i < list.length; i += 1) {
            var row = list[i];
            var raw = row && row.url ? absoluteAssetUrl(row.url) : '';
            if (!raw) continue;
            var pack = { url: raw, by: String(row.by || '').trim(), source: row.source || '' };
            if (row.source === 'user') user.push(pack);
            else wiki.push(pack);
        }
        return user.concat(wiki);
    }

    function showDetailLayer(index) {
        if (!detailImageLayers.length) return;
        detailImageIndex = (index + detailImageLayers.length) % detailImageLayers.length;
        var layer = detailImageLayers[detailImageIndex];
        currentImageLightboxSrc = toOriginalImageUrl(layer.url);
        currentImageLightboxBy = layer.by || '';
        if (els.image) els.image.src = toThumbImageUrl(layer.url);
        if (els.imagePrev) els.imagePrev.hidden = detailImageLayers.length < 2;
        if (els.imageNext) els.imageNext.hidden = detailImageLayers.length < 2;
    }

    function pickDisplayImage(item) {
        var layers = orderedImageLayers(item);
        var userCount = 0;
        for (var i = 0; i < layers.length; i += 1) {
            if (layers[i].source === 'user') userCount += 1;
        }
        if (!layers.length) {
            return { url: '', by: '', layers: [] };
        }
        var start = userCount ? Math.floor(Math.random() * userCount) : 0;
        var pageable = userCount ? layers.filter(function (row) { return row.source === 'user'; }) : layers;
        return { url: layers[start].url, by: layers[start].by, layers: pageable, index: start };
    }

    function renderImage(item) {
        if (!els.media || !els.image) return;
        var picked = pickDisplayImage(item);
        var src = picked && picked.url;
        if (!src) {
            hideDetailImage();
            return;
        }
        detailImageLayers = picked.layers || [];
        detailImageIndex = picked.index || 0;
        var lastGoodSrc = '';
        var fallbacks = [];
        detailImageLayers.forEach(function (row, i) {
            if (i !== detailImageIndex && row.url) fallbacks.push(row.url);
        });
        currentImageLightboxSrc = toOriginalImageUrl(src);
        currentImageLightboxBy = picked.by || '';
        wireDetailImageLightbox();
        wireHeroImageFrameSync();
        wireDetailImagePager();
        els.image.loading = 'eager';
        els.image.alt = item.name_zh || item.name_en || '配件图片';
        els.image.referrerPolicy = 'no-referrer';
        els.image.onerror = function () {
            if (lastGoodSrc) {
                els.image.src = lastGoodSrc;
                currentImageLightboxSrc = lastGoodSrc;
                return;
            }
            var next = fallbacks.shift();
            if (next) {
                els.image.src = toThumbImageUrl(next);
                currentImageLightboxSrc = toOriginalImageUrl(next);
                return;
            }
            hideDetailImage();
        };
        els.image.onload = function () {
            lastGoodSrc = els.image.currentSrc || els.image.src;
            showDetailImage();
            syncHeroImageFrameSize();
            window.requestAnimationFrame(syncHeroImageFrameSize);
        };
        showDetailImage();
        showDetailLayer(detailImageIndex);
        if (els.image.complete && els.image.naturalWidth > 0) {
            showDetailImage();
            syncHeroImageFrameSize();
        }
    }

    function wireDetailImagePager() {
        if (!els.imagePrev || els.imagePrev.dataset.wired === '1') return;
        els.imagePrev.dataset.wired = '1';
        els.imagePrev.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            showDetailLayer(detailImageIndex - 1);
        });
        if (els.imageNext) {
            els.imageNext.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                showDetailLayer(detailImageIndex + 1);
            });
        }
    }

    function readAuthToken() {
        try {
            var raw = sessionStorage.getItem('ussHangzhouAuthSession') || localStorage.getItem('ussHangzhouAuthSession');
            if (!raw) return '';
            var sess = JSON.parse(raw);
            return (sess && sess.token) || '';
        } catch (e) {
            return '';
        }
    }

    function setUploadHint(text) {
        var msg = text || '';
        if (els.imageUploadHint) els.imageUploadHint.textContent = msg;
        if (els.imageUploadBtn) {
            els.imageUploadBtn.title = msg || '上传图片';
            els.imageUploadBtn.setAttribute('aria-label', msg || '上传图片');
            var pending = /等待管理员审核/.test(msg);
            els.imageUploadBtn.classList.toggle('is-pending', pending);
            if (pending) els.imageUploadBtn.title = msg;
        }
    }

    function showUploadPanel(visible) {
        if (!els.imageUpload) return;
        els.imageUpload.hidden = !visible;
    }

    async function refreshOwnSubmission(item) {
        var token = readAuthToken();
        var id = item && item.id_item != null ? String(item.id_item) : getItemId();
        if (!token || !id) return;
        try {
            var res = await fetch(apiUrl('/api/sc/components/' + encodeURIComponent(id) + '/image-submission'), {
                headers: { Authorization: 'Bearer ' + token },
            });
            var data = await res.json().catch(function () {
                return {};
            });
            if (!res.ok) return;
            var sub = data.submission;
            if (sub && sub.status === 'pending') {
                setUploadHint('已提交，等待管理员审核');
            } else if (sub && sub.status === 'rejected') {
                var why = String(sub.reject_reason || '').trim();
                setUploadHint(why ? '未录用：' + why : '未录用，可重新上传');
            }
        } catch (e) {
            /* ignore */
        }
    }

    function bindDetailImageUpload(item) {
        var token = readAuthToken();
        if (!els.imageUploadBtn || !els.imageFile) {
            showUploadPanel(false);
            return;
        }
        if (!token) {
            showUploadPanel(false);
            return;
        }
        showUploadPanel(true);
        setUploadHint('打开图片投稿');
        refreshOwnSubmission(item);
        if (els.imageUploadBtn.dataset.wired === '1') return;
        els.imageUploadBtn.dataset.wired = '1';
        mountImgDeskOverlay();
        els.imageUploadBtn.addEventListener('click', function () {
            openImgDesk();
        });
        if (els.imgDeskClose) {
            els.imgDeskClose.addEventListener('click', closeImgDesk);
        }
        if (els.imgDesk) {
            els.imgDesk.addEventListener('click', function (ev) {
                if (ev.target === els.imgDesk) closeImgDesk();
            });
        }
        if (els.imgDeskAdd) {
            els.imgDeskAdd.addEventListener('click', function () {
                uploadItemId = currentDetailItem && currentDetailItem.id_item != null ? String(currentDetailItem.id_item) : getItemId();
                els.imageFile.click();
            });
        }
        els.imageFile.addEventListener('change', function () {
            var file = els.imageFile.files && els.imageFile.files[0];
            els.imageFile.value = '';
            if (!file) return;
            submitUploadFile(file, uploadItemId);
        });
    }

    var uploadItemId = '';
    var imgDeskOpen = false;

    function mountImgDeskOverlay() {
        if (!els.imgDesk || els.imgDesk.parentNode === document.body) return;
        document.body.appendChild(els.imgDesk);
    }

    function closeImgDesk() {
        imgDeskOpen = false;
        document.body.classList.remove('sc-img-desk-open');
        if (els.imgDesk) els.imgDesk.hidden = true;
    }

    function statusLabel(status) {
        if (status === 'pending') return '待审核';
        if (status === 'approved') return '已录用';
        if (status === 'rejected') return '未录用';
        return status || '—';
    }

    function rewardCopy(reward) {
        if (!reward || !reward.fleet) return '';
        var earned = Number(reward.earned) || 0;
        var cap = Number(reward.cap) || 8;
        return '录用成功后 USS总部积分+0.5（此项已得 ' + earned + ' / 上限 ' + cap + '）。达上限仍可继续投稿。';
    }

    function rowPointsCopy(row, reward) {
        if (row.status === 'approved') {
            return reward && reward.fleet ? '已录用。符合规则时总部积分 +0.5 已入账。' : '已录用。';
        }
        if (row.status === 'pending') {
            return reward && reward.fleet ? '待审核。录用成功后才增加总部积分。' : '待审核。';
        }
        return reward && reward.fleet ? '未录用，不增加积分。' : '未录用。';
    }

    var deskPreviewCache = Object.create(null);
    var deskAllItems = [];
    var deskReward = null;
    var deskPage = 1;
    var DESK_PAGE_SIZE = 3;

    function loadDeskThumbs() {
        if (!els.imgDeskList) return;
        var tok = readAuthToken();
        els.imgDeskList.querySelectorAll('img[data-sub-id]').forEach(function (img) {
            var id = img.getAttribute('data-sub-id');
            if (deskPreviewCache[id]) {
                img.src = deskPreviewCache[id];
                return;
            }
            fetch(apiUrl('/api/sc/my-image-submissions/' + encodeURIComponent(id) + '/preview?size=thumb'), {
                headers: { Authorization: 'Bearer ' + tok },
            })
                .then(function (res) {
                    if (!res.ok) throw new Error('preview');
                    return res.blob();
                })
                .then(function (blob) {
                    var url = URL.createObjectURL(blob);
                    deskPreviewCache[id] = url;
                    img.src = url;
                })
                .catch(function () {
                    img.alt = '无法预览';
                });
        });
    }

    function renderImgDesk(data) {
        deskAllItems = (data && data.items) || [];
        deskReward = data && data.reward;
        var items = deskAllItems;
        var reward = deskReward;
        if (els.imgDeskReward) {
            var copy = rewardCopy(reward);
            els.imgDeskReward.textContent = copy;
            els.imgDeskReward.hidden = !copy;
        }
        if (!els.imgDeskList) return;
        if (!items.length) {
            if (els.imgDeskMeta) els.imgDeskMeta.textContent = '还没有投稿';
            els.imgDeskList.innerHTML = '<p class="sc-img-desk__empty">还没有上传记录。点上方按钮为当前配件提交图片，管理员审核后会出现在这里。</p>';
            if (els.imgDeskPager) {
                els.imgDeskPager.hidden = true;
                els.imgDeskPager.innerHTML = '';
            }
            return;
        }
        var pages = Math.max(1, Math.ceil(items.length / DESK_PAGE_SIZE));
        if (deskPage > pages) deskPage = pages;
        if (deskPage < 1) deskPage = 1;
        var start = (deskPage - 1) * DESK_PAGE_SIZE;
        var slice = items.slice(start, start + DESK_PAGE_SIZE);
        if (els.imgDeskMeta) {
            els.imgDeskMeta.textContent =
                '共 ' + items.length + ' 条投稿 · 第 ' + deskPage + '/' + pages + ' 页';
        }
        if (els.imgDeskPager) {
            if (items.length > DESK_PAGE_SIZE) {
                els.imgDeskPager.hidden = false;
                els.imgDeskPager.innerHTML =
                    '<button type="button" class="sc-img-desk__page" data-desk-page="-1"' +
                    (deskPage <= 1 ? ' disabled' : '') +
                    '>上一页</button>' +
                    '<button type="button" class="sc-img-desk__page" data-desk-page="1"' +
                    (deskPage >= pages ? ' disabled' : '') +
                    '>下一页</button>';
            } else {
                els.imgDeskPager.hidden = true;
                els.imgDeskPager.innerHTML = '';
            }
        }
        els.imgDeskList.innerHTML = slice
            .map(function (row) {
                var why = String(row.reject_reason || '').trim();
                var approved = row.status === 'approved';
                var actions =
                    '<div class="sc-img-desk__actions">' +
                    '<button type="button" data-replace-item="' +
                    escapeHtml(row.id_item) +
                    '"' +
                    (approved ? ' data-replace-approved="1"' : '') +
                    '>替换</button>' +
                    (approved
                        ? ''
                        : '<button type="button" data-del-id="' +
                          escapeHtml(row.id) +
                          '">删除</button>') +
                    '</div>';
                return (
                    '<article class="sc-img-desk__card" data-item-id="' +
                    escapeHtml(row.id_item || '') +
                    '">' +
                    '<img alt="" class="sc-img-desk__thumb" data-sub-id="' +
                    escapeHtml(row.id) +
                    '">' +
                    '<div>' +
                    '<p class="sc-img-desk__name">' +
                    escapeHtml(row.item_name_zh || row.item_name_en || row.id_item) +
                    '</p>' +
                    '<p class="sc-img-desk__status' +
                    (row.status === 'rejected' ? ' is-rejected' : '') +
                    '">审核状态：' +
                    escapeHtml(statusLabel(row.status)) +
                    '</p>' +
                    (why ? '<p class="sc-img-desk__reason">驳回理由：' + escapeHtml(why) + '</p>' : '') +
                    '<p class="sc-img-desk__points">' +
                    escapeHtml(rowPointsCopy(row, reward)) +
                    '</p>' +
                    actions +
                    '</div></article>'
                );
            })
            .join('');
        loadDeskThumbs();
        els.imgDeskList.querySelectorAll('.sc-img-desk__card').forEach(function (card) {
            bindCardOpenDetail(card, card.getAttribute('data-item-id'));
        });
        els.imgDeskList.querySelectorAll('[data-replace-item]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (btn.getAttribute('data-replace-approved') === '1') {
                    if (!window.confirm('替换后需要管理员重新审核，通过前仍展示当前录用图。确定替换？')) return;
                }
                uploadItemId = btn.getAttribute('data-replace-item');
                els.imageFile.click();
            });
        });
        els.imgDeskList.querySelectorAll('[data-del-id]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                if (!window.confirm('删除这条投稿？')) return;
                var tok = readAuthToken();
                fetch(apiUrl('/api/sc/my-image-submissions/' + encodeURIComponent(btn.getAttribute('data-del-id'))), {
                    method: 'DELETE',
                    headers: { Authorization: 'Bearer ' + tok },
                })
                    .then(function (res) {
                        return res.json().then(function (d) {
                            return { res: res, data: d };
                        });
                    })
                    .then(function (pack) {
                        if (!pack.res.ok) throw new Error('del');
                        return loadImgDesk();
                    })
                    .catch(function () {
                        if (els.imgDeskMeta) els.imgDeskMeta.textContent = '删除失败';
                    });
            });
        });
        if (els.imgDeskPager) {
            els.imgDeskPager.querySelectorAll('[data-desk-page]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    deskPage += Number(btn.getAttribute('data-desk-page')) || 0;
                    renderImgDesk({ items: deskAllItems, reward: deskReward });
                });
            });
        }
    }

    function loadImgDesk() {
        var tok = readAuthToken();
        if (!tok) return Promise.resolve();
        if (els.imgDeskMeta) els.imgDeskMeta.textContent = '加载中…';
        return fetch(apiUrl('/api/sc/my-image-submissions'), {
            headers: { Authorization: 'Bearer ' + tok },
        })
            .then(function (res) {
                return res.json().then(function (data) {
                    return { res: res, data: data };
                });
            })
            .then(function (pack) {
                if (!pack.res.ok) throw new Error('list');
                renderImgDesk(pack.data);
            })
            .catch(function () {
                if (els.imgDeskList) els.imgDeskList.innerHTML = '<p class="sc-img-desk__empty">加载失败，请稍后重试。</p>';
            });
    }

    function openImgDesk() {
        if (!els.imgDesk) return;
        mountImgDeskOverlay();
        imgDeskOpen = true;
        document.body.classList.add('sc-img-desk-open');
        els.imgDesk.hidden = false;
        els.imgDesk.scrollTop = 0;
        var panel = els.imgDesk.querySelector('.sc-img-desk__panel');
        if (panel) panel.scrollTop = 0;
        loadImgDesk();
    }

    function submitUploadFile(file, itemId) {
        var tok = readAuthToken();
        var id = itemId || (currentDetailItem && currentDetailItem.id_item != null ? String(currentDetailItem.id_item) : getItemId());
        if (!tok || !id) {
            setUploadHint('请先登录后再上传');
            return;
        }
        if (file.size > 6 * 1024 * 1024) {
            if (els.imgDeskMeta) els.imgDeskMeta.textContent = '图片请不超过 6MB';
            return;
        }
        if (!/^image\/(jpeg|png|webp|gif)$/i.test(file.type)) {
            if (els.imgDeskMeta) els.imgDeskMeta.textContent = '请上传 jpeg / png / webp / gif';
            return;
        }
        if (els.imageUploadBtn) els.imageUploadBtn.disabled = true;
        if (els.imgDeskMeta) els.imgDeskMeta.textContent = '正在压缩并提交…';
        compressImageFile(file, 1280, 0.8)
            .then(function (dataUrl) {
                return fetch(apiUrl('/api/sc/components/' + encodeURIComponent(id) + '/image-submission'), {
                    method: 'POST',
                    headers: {
                        Authorization: 'Bearer ' + tok,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ image: dataUrl }),
                }).then(function (res) {
                    return res.json().then(function (data) {
                        return { res: res, data: data };
                    });
                });
            })
            .then(function (pack) {
                if (els.imageUploadBtn) els.imageUploadBtn.disabled = false;
                if (!pack.res.ok) {
                    var msg =
                        window.UssApiError && pack.data && pack.data.code
                            ? window.UssApiError.formatUserError(pack.data.code)
                            : '提交失败';
                    if (els.imgDeskMeta) els.imgDeskMeta.textContent = msg;
                    setUploadHint(msg);
                    return;
                }
                setUploadHint('已提交，等待管理员审核');
                showUploadToast(pack.data && pack.data.reward);
                if (imgDeskOpen) loadImgDesk();
            })
            .catch(function () {
                if (els.imageUploadBtn) els.imageUploadBtn.disabled = false;
                if (els.imgDeskMeta) els.imgDeskMeta.textContent = '网络异常，请稍后重试';
            });
    }

    function compressImageFile(file, maxDim, quality) {
        return new Promise(function (resolve, reject) {
            var url = URL.createObjectURL(file);
            var img = new Image();
            img.onload = function () {
                URL.revokeObjectURL(url);
                var w = img.naturalWidth || 1;
                var h = img.naturalHeight || 1;
                var scale = Math.min(1, maxDim / Math.max(w, h));
                var canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(w * scale));
                canvas.height = Math.max(1, Math.round(h * scale));
                var ctx = canvas.getContext('2d');
                ctx.fillStyle = '#0a1018';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = function () {
                URL.revokeObjectURL(url);
                reject(new Error('decode'));
            };
            img.src = url;
        });
    }

    async function loadTypesCatalog() {
        try {
            var res = await fetch(apiUrl('/api/sc/components/types'));
            var data = await res.json();
            if (data.ok && data.types) detailTypes = data.types;
            if (currentDetailItem) {
                renderItem({ item: currentDetailItem, meta: currentDetailMeta }, currentDetailRequestedId);
            }
        } catch (e) {
            /* ignore */
        }
    }

    function bindCatalogUiLangWatch() {
        window.addEventListener('storage', function (e) {
            if (e.key !== UI_LANG_LS_KEY) return;
            detailUiLang = readCatalogUiLang();
            syncDetailUiLangGlobal();
            if (currentDetailItem) {
                renderItem({ item: currentDetailItem, meta: currentDetailMeta }, currentDetailRequestedId);
            }
        });
        window.addEventListener('uss-catalog-ui-lang', function () {
            detailUiLang = readCatalogUiLang();
            syncDetailUiLangGlobal();
            if (currentDetailItem) {
                renderItem({ item: currentDetailItem, meta: currentDetailMeta }, currentDetailRequestedId);
            }
        });
    }

    function renderFootnote(meta) {
        if (!els.footnote || !meta) return;
        var parts = [shortSourceLabel(meta)];
        if (meta.game_version) parts.push('游戏版本 ' + meta.game_version);
        var apiVer =
            meta.data_source === 'wiki'
                ? meta.wiki_api_version || '3.0'
                : meta.uex_api_version || '2.0';
        if (apiVer) parts.push('API v' + apiVer);
        els.footnote.textContent = parts.join(' · ');
    }

    function renderItem(data, requestedId) {
        var item = data.item;
        var meta = data.meta;
        if (!item) {
            showGate('配件不存在或已下架', true);
            return;
        }
        hideGate();
        if (els.article) els.article.classList.remove('is-hidden');

        var names = resolveDetailDisplayName(item);
        document.title = names.primary + ' · USSXC';

        if (els.typeBadge) {
            els.typeBadge.className = 'sc-type-badge sc-type-badge--' + (item.type || 'unknown');
            els.typeBadge.textContent = resolveDetailTypeLabel(item);
        }
        if (els.titleZh) els.titleZh.textContent = names.primary;
        if (els.titleEn) {
            els.titleEn.textContent = names.subtitle;
            els.titleEn.hidden = !names.subtitle;
        }
        var componentNoteId =
            item.id_item != null && String(item.id_item).trim() ? String(item.id_item).trim() : String(requestedId || '').trim();
        if (els.componentNote) {
            if (componentNoteId) {
                els.componentNote.hidden = false;
                els.componentNote.setAttribute('data-component-note', componentNoteId);
                els.componentNote.setAttribute('data-label', names.primary || '');
                els.componentNote.setAttribute('aria-label', '查看' + (names.primary || '配件') + '的留言');
            } else {
                els.componentNote.hidden = true;
                els.componentNote.removeAttribute('data-component-note');
                els.componentNote.removeAttribute('data-label');
                els.componentNote.removeAttribute('data-count');
            }
            if (window.ItemNotes && typeof window.ItemNotes.paint === 'function') {
                window.ItemNotes.paint();
            }
        }

        renderHighlights(item);
        renderBasics(item);
        renderSpecs(item);
        if (isCatalogEnglish() && window.ShipComponentWiki && item && item.wiki_fields) {
            var wiki = window.ShipComponentWiki;
            var specSections = wiki.groupWikiFieldsForDetail(item);
            var audit =
                typeof wiki.auditDetailSectionsForCatalogEnglish === 'function'
                    ? wiki.auditDetailSectionsForCatalogEnglish(specSections)
                    : [];
            if (audit.length) {
                try {
                    console.warn('[USS catalog US] detail section audit', item.type, item.id_item, audit);
                } catch (e) {
                    /* ignore */
                }
            }
        }
        var basicsTitle = document.querySelector('.sc-detail-section--basics .sc-blueprint-mission-section-title');
        if (basicsTitle) {
            basicsTitle.textContent = detailFieldLabel('基础信息', 'Basic information');
        }
        renderLocations(item);
        renderBlueprintMissions(item);
        renderFootnote(meta);
        renderImage(item);
        bindDetailImageUpload(item);
        if (window.ShipComponentWeaponLoadout && els.loadout) {
            window.ShipComponentWeaponLoadout.renderDetailPanel(item, els.loadout);
        } else if (els.loadout) {
            els.loadout.hidden = true;
            els.loadout.innerHTML = '';
        }
        syncDetailUrlId(item.id_item || item.uuid || requestedId);
        updateBackLink(item);
        updateShipNavHighlight(item);
        currentDetailItem = item;
        currentDetailMeta = meta;
        currentDetailRequestedId = String(requestedId || '');
    }

    function updateShipNavHighlight(item) {
        var panel = document.getElementById('navMegaShip');
        if (!panel || !item) return;
        var group = inferGroupFromItemType(item.type) || TYPE_GROUP[item.type] || 'component';
        panel.querySelectorAll('[data-nav-ship-group]').forEach(function (node) {
            node.classList.remove('is-current');
        });
        var link = panel.querySelector('[data-nav-ship-group="' + group + '"]');
        if (link) link.classList.add('is-current');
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
    var BP_CRAFT_RETURN_URL_KEY = 'scBlueprintCraftReturnUrl';
    var BP_CRAFT_RESTORE_FLAG_KEY = 'scBlueprintCraftRestorePending';
    var DETAIL_RETURN_SOURCE_KEY = 'scDetailReturnSource';

    function isBlueprintCraftingListPath(pathname) {
        return /\/blueprint-crafting(?:\.html)?$/i.test(String(pathname || ''));
    }

    function buildBlueprintCraftingReturnHref(searchParams) {
        var params = searchParams || new URLSearchParams(window.location.search || '');
        if (params.get('from') !== 'blueprint-crafting') return '';
        var url = new URL('blueprint-crafting.html', window.location.href);
        var sector = (params.get('from_sector') || params.get('sector') || '').trim();
        var group = (params.get('from_group') || params.get('group') || '').trim();
        var type = (params.get('from_type') || params.get('type') || '').trim();
        var q = (params.get('from_q') || params.get('q') || '').trim();
        var blueprint = (params.get('from_blueprint') || params.get('blueprint') || '').trim();
        if (sector) url.searchParams.set('sector', sector);
        if (group) url.searchParams.set('group', group);
        if (type) url.searchParams.set('type', type);
        if (q) url.searchParams.set('q', q);
        if (blueprint) url.searchParams.set('blueprint', blueprint);
        return url.pathname + url.search;
    }

    function readStoredBlueprintCraftReturnHref() {
        try {
            var stored = sessionStorage.getItem(BP_CRAFT_RETURN_URL_KEY) || '';
            if (!stored) return '';
            var saved = new URL(stored, window.location.href);
            if (!isBlueprintCraftingListPath(saved.pathname)) return '';
            return saved.pathname + saved.search;
        } catch (e) {
            return '';
        }
    }

    function resolveDetailReturnSource(searchParams) {
        var params = searchParams || new URLSearchParams(window.location.search || '');
        var from = (params.get('from') || '').trim();
        try {
            if (from === 'blueprint-crafting') {
                sessionStorage.setItem(DETAIL_RETURN_SOURCE_KEY, 'blueprint-crafting');
                var bpHref = buildBlueprintCraftingReturnHref(params);
                if (bpHref) sessionStorage.setItem(BP_CRAFT_RETURN_URL_KEY, bpHref);
                return 'blueprint-crafting';
            }
            if (from === 'list') {
                sessionStorage.setItem(DETAIL_RETURN_SOURCE_KEY, 'list');
                return 'list';
            }
            var stored = sessionStorage.getItem(DETAIL_RETURN_SOURCE_KEY);
            if (stored === 'blueprint-crafting' || stored === 'list') return stored;
        } catch (e) {
            /* ignore */
        }
        return 'list';
    }

    function isReturningFromBlueprintCrafting(searchParams) {
        return resolveDetailReturnSource(searchParams) === 'blueprint-crafting';
    }
    var LIST_RESTORE_FLAG_KEY = 'scComponentListRestorePending';
    var CATALOG_FILTER_KEYS = ['size', 'grade', 'class', 'damage_type', 'signal_type'];

    function copyCatalogFilterParams(fromParams, destUrl) {
        if (!fromParams || !destUrl || !destUrl.searchParams) return;
        CATALOG_FILTER_KEYS.forEach(function (key) {
            var v = String(fromParams.get(key) || '').trim();
            if (v) destUrl.searchParams.set(key, v);
        });
    }

    function mergeCatalogFiltersIntoHref(href, fromParamsList) {
        try {
            var u = new URL(href, window.location.href);
            (fromParamsList || []).forEach(function (sp) {
                copyCatalogFilterParams(sp, u);
            });
            return u.pathname + u.search;
        } catch (e) {
            return href;
        }
    }

    var DEFAULT_TYPE_BY_GROUP = {
        component: 'cooling',
        weapon: 'ship_weapon',
        mining: 'mining_laser',
        equipment: 'weapon_pistol',
        fps_weapon: 'weapon_pistol',
        fps_armor: 'armor_helmet',
        fps_magazine: 'magazine',
    };

    function isShipComponentsListPath(pathname) {
        return /\/ship-components(?:\.html)?$/i.test(String(pathname || ''));
    }

    function isEquipmentListPath(pathname) {
        return /\/personal-equipment(?:\.html)?$/i.test(String(pathname || ''));
    }

    function isCatalogListPath(pathname) {
        return isShipComponentsListPath(pathname) || isEquipmentListPath(pathname);
    }

    function listPagePathname() {
        try {
            var stored = sessionStorage.getItem(LIST_RETURN_PATHNAME_KEY) || '';
            if (isCatalogListPath(stored)) return stored;
        } catch (e) {
            /* ignore */
        }
        try {
            var group = new URLSearchParams(window.location.search || '').get('group') || '';
            if (group === 'fps_weapon' || group === 'fps_armor' || group === 'fps_magazine' || group === 'equipment') {
                return '/personal-equipment';
            }
        } catch (e) {
            /* ignore */
        }
        return '/ship-components';
    }

    function inferGroupFromItemType(typeKey) {
        var key = String(typeKey || '').trim();
        if (!key) return '';
        if (TYPE_GROUP[key]) return TYPE_GROUP[key];
        if (FPS_WEAPON_TYPES[key] || key.indexOf('weapon_') === 0) return 'fps_weapon';
        if (FPS_ARMOR_TYPES[key] || key.indexOf('armor_') === 0) return 'fps_armor';
        if (key === 'magazine' || key.indexOf('attachment_') === 0) return 'fps_magazine';
        if (
            key === 'cooling' ||
            key === 'power' ||
            key === 'shield' ||
            key === 'quantum' ||
            key === 'jump' ||
            key === 'radar' ||
            key === 'flight' ||
            key === 'salvage_scraper' ||
            key === 'fuel_nozzle'
        ) {
            return 'component';
        }
        return '';
    }

    function defaultListPathForGroup(group) {
        if (group === 'fps_weapon' || group === 'fps_armor' || group === 'fps_magazine') {
            return '/personal-equipment';
        }
        return '/ship-components';
    }

    function readStoredListReturnParts() {
        var group = '';
        var type = '';
        var q = '';
        var href = '';
        try {
            group = sessionStorage.getItem(LIST_RETURN_GROUP_KEY) || '';
            type = sessionStorage.getItem(LIST_RETURN_TYPE_KEY) || '';
            href = sessionStorage.getItem(LIST_RETURN_URL_KEY) || '';
            if (href) {
                var su = new URL(href, window.location.href);
                if (isCatalogListPath(su.pathname)) {
                    group = group || su.searchParams.get('group') || '';
                    type = type || su.searchParams.get('type') || '';
                    q = su.searchParams.get('q') || '';
                    href = su.pathname + su.search;
                }
            }
        } catch (e) {
            /* ignore */
        }
        return { group: group, type: type, q: q, href: href };
    }

    function buildListPageHref(group, type, q) {
        var g = String(group || '').trim();
        if (!g) return listPagePathname();
        var t = String(type || '').trim();
        var query = String(q || '').trim();
        var isFpsGroup = g === 'fps_weapon' || g === 'fps_armor' || g === 'fps_magazine' || g === 'equipment';
        var basePath = isFpsGroup ? defaultListPathForGroup(g) : listPagePathname();
        if (!isFpsGroup && !isShipComponentsListPath(basePath)) basePath = '/ship-components';
        try {
            var url = new URL(basePath, window.location.href);
            url.searchParams.set('group', g === 'equipment' ? inferGroupFromItemType(t) || 'fps_weapon' : g);
            if (t) url.searchParams.set('type', t);
            if (query) url.searchParams.set('q', query);
            else url.searchParams.delete('q');
            return url.pathname + url.search;
        } catch (e) {
            var href = basePath + '?group=' + encodeURIComponent(g);
            if (t) href += '&type=' + encodeURIComponent(t);
            if (query) href += '&q=' + encodeURIComponent(query);
            return href;
        }
    }

    function hasPendingListRestore() {
        try {
            return sessionStorage.getItem(LIST_RESTORE_FLAG_KEY) === '1';
        } catch (e) {
            return false;
        }
    }

    function safeSameOriginReturn(raw) {
        if (!raw) return '';
        try {
            var url = new URL(String(raw), window.location.href);
            if (url.origin !== window.location.origin) return '';
            if (/ship-component-detail/i.test(url.pathname)) return '';
            return url.pathname + url.search + url.hash;
        } catch (e) {
            return '';
        }
    }

    function resolveListReturnHref(item) {
        var params = new URLSearchParams(window.location.search || '');
        if (isReturningFromBlueprintCrafting(params)) {
            var bpCraftHref = buildBlueprintCraftingReturnHref(params);
            if (bpCraftHref) return bpCraftHref;
            var storedBpCraftHref = readStoredBlueprintCraftReturnHref();
            if (storedBpCraftHref) return storedBpCraftHref;
            return 'blueprint-crafting.html';
        }

        var fromHref = safeSameOriginReturn(params.get('from'));
        if (fromHref) return fromHref;
        var refHref = safeSameOriginReturn(document.referrer);
        if (refHref) {
            try {
                if (!isCatalogListPath(new URL(refHref, window.location.href).pathname)) return refHref;
            } catch (e2) {
                return refHref;
            }
        }

        var fromUrl = {
            group: (params.get('group') || params.get('from_group') || '').trim(),
            type: (params.get('type') || params.get('from_type') || '').trim(),
            q: (params.get('q') || params.get('from_q') || '').trim(),
        };
        var stored = readStoredListReturnParts();
        var storedFilterParams = null;
        if (stored.href) {
            try {
                storedFilterParams = new URL(stored.href, window.location.href).searchParams;
            } catch (e1) {
                storedFilterParams = null;
            }
        }
        function withListFilters(href) {
            return mergeCatalogFiltersIntoHref(href, [params, storedFilterParams]);
        }

        if (hasPendingListRestore() && stored.href) {
            try {
                var saved = new URL(stored.href, window.location.href);
                if (isCatalogListPath(saved.pathname)) {
                    return withListFilters(saved.pathname + saved.search);
                }
            } catch (e) {
                /* ignore */
            }
        }


        var group = fromUrl.group || stored.group || '';
        var type = fromUrl.type || stored.type || '';
        var q = fromUrl.q || stored.q || '';

        if (!group && item && item.type) group = inferGroupFromItemType(item.type);
        if (!type && item && item.type) type = item.type;

        if (group === 'equipment') group = inferGroupFromItemType(type) || 'fps_weapon';
        if (!group) group = 'component';
        if (!type) type = DEFAULT_TYPE_BY_GROUP[group] || (item && item.type) || 'cooling';

        if (!fromUrl.group && !fromUrl.type && stored.href) {
            try {
                var su = new URL(stored.href, window.location.href);
                if (isCatalogListPath(su.pathname)) {
                    su.searchParams.set('group', group);
                    su.searchParams.set('type', type);
                    if (q) su.searchParams.set('q', q);
                    else su.searchParams.delete('q');
                    return withListFilters(su.pathname + su.search);
                }
            } catch (e) {
                /* ignore */
            }
        }

        return withListFilters(buildListPageHref(group, type, q));
    }

    function referrerIsCatalogList() {
        try {
            if (window.history.length < 2) return false;
            var ref = document.referrer || '';
            if (!ref) return false;
            var saved = new URL(ref);
            if (saved.origin !== window.location.origin) return false;
            return isCatalogListPath(saved.pathname);
        } catch (e) {
            return false;
        }
    }

    function bindBackLinkRestore() {
        var link = document.getElementById('scDetailBackLink');
        if (!link || link.dataset.restoreBound === '1') return;
        link.dataset.restoreBound = '1';
        link.addEventListener('click', function (event) {
            var target = link.getAttribute('href') || '';
            var refHref = safeSameOriginReturn(document.referrer);
            if (refHref && target && refHref === target && window.history.length > 1 && !isReturningFromBlueprintCrafting()) {
                event.preventDefault();
                history.back();
                return;
            }
            if (referrerIsCatalogList() && !isReturningFromBlueprintCrafting()) {
                event.preventDefault();
                history.back();
                return;
            }
            try {
                if (isReturningFromBlueprintCrafting()) {
                    sessionStorage.setItem(BP_CRAFT_RESTORE_FLAG_KEY, '1');
                    return;
                }
                sessionStorage.setItem(LIST_RESTORE_FLAG_KEY, '1');
                if (!sessionStorage.getItem(LIST_RETURN_SCROLL_KEY)) {
                    sessionStorage.setItem(LIST_RETURN_SCROLL_KEY, '0');
                }
            } catch (e) {
                /* ignore */
            }
        });
    }

    function backLinkAriaLabel(href) {
        if (isReturningFromBlueprintCrafting()) {
            return isCatalogEnglish() ? 'Back to blueprint crafting' : '返回制造蓝图';
        }
        var path = '';
        try {
            path = new URL(href || '', window.location.href).pathname;
        } catch (e) {
            path = String(href || '');
        }
        if (/sales-terminals/i.test(path)) {
            return isCatalogEnglish() ? 'Back to terminals' : '返回终端';
        }
        if (path && !isCatalogListPath(path)) {
            return isCatalogEnglish() ? 'Go back' : '返回上一页';
        }
        return isCatalogEnglish() ? 'Back to list' : '返回列表';
    }

    function applyBackLinkState(link, item) {
        if (!link) return;
        link.href = resolveListReturnHref(item);
        link.setAttribute('aria-label', backLinkAriaLabel(link.href));
        bindBackLinkRestore();
    }

    function updateBackLink(item) {
        applyBackLinkState(document.getElementById('scDetailBackLink'), item);
    }

    function initBackLinkEarly() {
        applyBackLinkState(document.getElementById('scDetailBackLink'), null);
    }

    function detailFailureText(message) {
        var text = String(message || '');
        if (/FRP|隧道|RLY_|Worker 连接失败|没有连上/.test(text)) return '详情暂时没有连上，请再试一次。';
        return text || '加载失败';
    }

    async function load() {
        var id = getItemId();
        if (!id) {
            showGate('缺少配件 ID', true);
            return;
        }
        var lastMessage = '加载失败';
        for (var attempt = 0; attempt < 3; attempt++) {
            if (attempt) await new Promise(function (resolve) { setTimeout(resolve, attempt === 1 ? 400 : 1000); });
            try {
                var res = await fetch(apiUrl('/api/sc/components/' + encodeURIComponent(id)));
                var data = await res.json();
                if (!res.ok || !data.ok) {
                    lastMessage = (data && data.message) || '加载失败';
                    if (attempt < 2 && (res.status === 502 || res.status === 503 || res.status === 504 || (data && /^RLY_/.test(String(data.code || ''))))) continue;
                    showGate(detailFailureText(lastMessage), true);
                    return;
                }
                var item = data.item;
                var wiki = window.ShipComponentWiki;
                if (item && item.type === 'flight' && wiki) {
                    if (typeof wiki.ensureFlightBladeLocIndex === 'function') await wiki.ensureFlightBladeLocIndex();
                    if (typeof wiki.ensureFlightBladePeerIndex === 'function') await wiki.ensureFlightBladePeerIndex();
                    if (typeof wiki.applyFlightBladeLocName === 'function') wiki.applyFlightBladeLocName(item);
                }
                renderItem(data, id);
                rememberLoadedId(data.item);
                return;
            } catch (e) {
                lastMessage = (e && e.message) || lastMessage;
                if (attempt < 2) continue;
                showGate(detailFailureText(lastMessage), true);
            }
        }
    }

    function rememberLoadedId(item) {
        if (!item) return;
        var cid = item.id_item != null && item.id_item !== '' ? String(item.id_item).trim() : '';
        if (!cid && item.uuid) cid = String(item.uuid).trim();
        if (!cid) return;
        try {
            sessionStorage.setItem('scComponentDetailId', cid);
        } catch (e) {
            /* ignore */
        }
    }

    window.addEventListener('uss-weapon-loadout-change', function () {
        if (!currentDetailItem || !els.loadout || !window.ShipComponentWeaponLoadout) return;
        window.ShipComponentWeaponLoadout.refreshDetailPanel(currentDetailItem, els.loadout);
    });

  function bootDetailPage() {
        detailUiLang = readCatalogUiLang();
        syncDetailUiLangGlobal();
        bindCatalogUiLangWatch();
        initBackLinkEarly();
        bindDetailImageUpload(null);
        loadTypesCatalog();
        load();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootDetailPage);
    } else {
        bootDetailPage();
    }
})();
