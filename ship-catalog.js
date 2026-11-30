(function () {
    'use strict';

    var grid = document.getElementById('scatGrid');
    var head = document.getElementById('scatHead');
    var search = document.getElementById('scatSearch');
    var maker = document.getElementById('scatMaker');
    var sheet = document.querySelector('.scat-sheet');
    var ships = [];
    var filter = 'all';
    var makerValue = '';
    var makerBtn = maker.querySelector('.scat-maker-btn');
    var makerMenu = maker.querySelector('.scat-maker-menu');
    var makerLabel = maker.querySelector('.scat-maker-label');
    var makerFace = maker.querySelector('.scat-maker-logo');
    var columns = 3;
    var view = 'price';
    var loaners = [];
    var rentals = [];
    var dataReady = { price: false, loaner: false, rental: false };
    var viewLoading = false;
    var nameZhMap = null;
    var sheetEl = document.getElementById('scatSheet');
    var subtabs = document.getElementById('scatSubtabs');
    var toolsEl = document.getElementById('scatTools') || document.querySelector('.scat-tools');
    var shipCatalogRoot = document.getElementById('scShipCatalog');
    var VIEW_SHEET_LABEL = {
        price: '舰船价格表',
        loaner: '借船表',
        rental: '租船表',
    };
    var LOANER_SCHEMA_MIN = 2;

    function isConceptLoanerOwner(ship) {
        return ship && (ship.concept === true || ship.flyable === false);
    }

    function normalizeLoanerPayload(data) {
        var list = (data && data.ships) || [];
        if (data && data.schema === LOANER_SCHEMA_MIN && data.policy === 'concept-only') {
            return list.filter(isConceptLoanerOwner);
        }
        return list.filter(function (ship) {
            if (!ship) return false;
            if (ship.flyable === true && ship.concept !== true) return false;
            return Array.isArray(ship.loaners) && ship.loaners.length > 0;
        });
    }

    function invalidateLoanerCacheIfStale(data) {
        if (!data || data.schema === LOANER_SCHEMA_MIN) return false;
        var poisoned = (data.ships || []).some(function (ship) {
            return ship && ship.flyable === true && ship.concept !== true;
        });
        return poisoned || data.schema !== LOANER_SCHEMA_MIN;
    }

    var VIEW_HEAD = {
        price: ['图鉴', '名称', '船厂', '＄价格', 'auec价格'],
        loaner: ['图鉴', '名称', '船厂', '借出飞船'],
        rental: ['图鉴', '名称', '船厂', '租赁价 · 地点'],
    };

    var FOCUS_ZH = {
        starter: '初学者',
        pathfinder: '探路者',
        'light fighter': '轻型战斗机',
        'medium fighter': '中型战斗机',
        'heavy fighter': '重型战斗机',
        interdiction: '拦截',
        interceptor: '拦截机',
        'light freight': '轻型货运',
        'medium freight': '中型货运',
        'heavy freight': '重型货运',
        expedition: '远征',
        touring: '旅行',
        medical: '医疗',
        mining: '采矿',
        salvage: '打捞',
        exploration: '探索',
        bomber: '轰炸机',
        stealth: '隐身',
        dropship: '空降',
        racing: '竞速',
        snub: '舰载机',
        ground: '地面载具',
        passenger: '客运',
        refueling: '加油',
        refuelling: '加油',
        repair: '维修',
        data: '数据',
        support: '支援',
        gunship: '炮艇',
        reporting: '侦察',
        luxury: '豪华',
        transport: '运输',
        'anti-air': '防空',
        'anti-vehicle': '反载具',
        'light tank': '轻型坦克',
        'heavy tank': '重型坦克',
        cargo: '货运',
        combat: '战斗',
        military: '军用',
        generalist: '多用途',
        modular: '模块',
        'multi-role': '多功能',
        boarding: '登舰',
        corvette: '护卫舰',
        frigate: '护卫舰',
        destroyer: '驱逐舰',
        battlecruiser: '战列巡洋舰',
        'gun ship': '炮艇',
        'heavy gunship': '重型炮艇',
        'heavy bomber': '重型轰炸机',
        'stealth bomber': '隐身轰炸机',
        'stealth fighter': '隐身战斗机',
        'snub fighter': '舰载战斗机',
        'snub carrier': '舰载机母舰',
        'light carrier': '轻型航母',
        'heavy mining': '重型采矿',
        'light mining': '轻型采矿',
        'medium mining': '中型采矿',
        'heavy salvage': '重型打捞',
        'light salvage': '轻型打捞',
        'medium salvage': '中型打捞',
        'heavy science': '重型科研',
        'light science': '轻型科研',
        'medium data': '中型数据',
        'heavy construction': '重型建设',
        'heavy dropship': '重型运兵',
        'heavy refueling': '重型加油',
        'light refueling': '轻型加油',
        'medium refuel': '中型加油',
        'heavy repair': '重型维修',
        'medium repair': '中型维修',
        'luxury touring': '豪华旅行',
        refinery: '精炼',
        refining: '精炼',
        recovery: '回收',
        minelayer: '布雷'
    };

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function apiUrl(path) {
        var base = (window.USS_AUTH_API_BASE || window.USS_API_BASE || '').replace(/\/$/, '');
        return (base || '') + path;
    }

    var MAKER_ZH = {
        GREY: '格雷黑市',
        VNCL: '梵杜尔',
        "Grey's Market": '格雷黑市',
        Vanduul: '梵杜尔'
    };
    var MAKER_LOGO = {
        Kruger: 'assets/makers/kruger.png',
        Banu: 'assets/makers/banu.png',
        Aopoa: 'assets/makers/aopoa.png',
        GREY: 'assets/makers/grey.png',
        VNCL: 'assets/makers/vanduul.png',
        "Grey's Market": 'assets/makers/grey.png',
        Vanduul: 'assets/makers/vanduul.png'
    };
    var ART_NEXT = ['store_large.jpeg', 'store_large.png', 'store_small.jpeg', 'store_small.png'];

    function artUrl(ship) {
        if (ship.card) return apiUrl('/api/sc/' + String(ship.card).replace(/^\//, ''));
        return ship.image || '';
    }

    function onArtError() {
        var img = this;
        var src = img.getAttribute('src') || '';
        var match = src.match(/^(.*\/)([A-Za-z0-9_]+)\.(jpe?g|png)(?:\?.*)?$/i);
        if (!match) {
            img.removeEventListener('error', onArtError);
            img.remove();
            return;
        }
        var tried = (img.getAttribute('data-tried') || '').split(',').filter(Boolean);
        var current = match[2].toLowerCase() + '.' + match[3].toLowerCase();
        if (tried.indexOf(current) < 0) tried.push(current);
        var next = '';
        for (var i = 0; i < ART_NEXT.length; i += 1) {
            if (tried.indexOf(ART_NEXT[i]) < 0) {
                next = ART_NEXT[i];
                break;
            }
        }
        if (!next) {
            img.removeEventListener('error', onArtError);
            img.remove();
            return;
        }
        tried.push(next);
        img.setAttribute('data-tried', tried.join(','));
        img.src = match[1] + next;
    }

    function bindArt() {
        var imgs = grid.querySelectorAll('.scat-art img');
        for (var i = 0; i < imgs.length; i += 1) imgs[i].addEventListener('error', onArtError);
    }

    function isGround(ship) {
        if (ship.ground) return true;
        var who = String(ship.makerEn || '');
        if (who === 'Greycat' || who === 'Tumbril') return true;
        return /\b(ptv|stv|mtc|mdc|utv|roc-ds|roc|pulse|hoverquad|dragonfly|nox|x1|ranger|mule|spartan|ballista|nova|ursa|cyclone|storm|centurion|g12a|g12r|g12)\b/i.test(ship.name || '');
    }

    function sheetTags(ship) {
        var tags = [];
        if (view === 'loaner') {
            tags.push('概念');
            return tags;
        }
        if (view === 'rental') {
            return tags;
        }
        if (ship.resident) tags.push('常驻');
        else tags.push('限时');
        if (ship.flyable) tags.push(isGround(ship) ? '可驾驶' : '可飞');
        else tags.push('概念');
        return tags;
    }

    function tagsHtml(tags) {
        var kind = { '常驻': 'is-resident', '限时': 'is-limited', '可飞': 'is-fly', '可驾驶': 'is-fly', '概念': 'is-concept' };
        return tags.map(function (tag) {
            return '<span class="' + (kind[tag] || '') + '">' + escapeHtml(tag) + '</span>';
        }).join('');
    }

    function roleText(ship) {
        var raw = String(ship.focus || '');
        var text = raw.split(/\s*\/\s*/).map(function (part) {
            var key = part.trim().toLowerCase();
            return FOCUS_ZH[key] || part.trim();
        }).filter(Boolean).join('/');
        if (!text) text = String(ship.focusZh || '').replace(/\s*\/\s*/g, '/');
        if (isGround(ship) && text && text.indexOf('载具') !== 0) text = '载具/' + text;
        return text;
    }

    function makerText(ship) {
        return MAKER_ZH[ship.makerZh] || MAKER_ZH[ship.makerCode] || MAKER_ZH[ship.makerEn] || ship.makerZh || '';
    }

    function makerLogo(ship) {
        var logo = ship.makerLogo || MAKER_LOGO[ship.makerEn] || MAKER_LOGO[ship.makerCode] || '';
        if (/kruger\.png(?:\?|$)/.test(logo)) return logo.split('?')[0] + '?v=3';
        return logo;
    }

    function makerColHtml(ship) {
        var logo = makerLogo(ship);
        return (
            '<div class="scat-maker-col">' +
            '<div class="scat-logo">' + (logo ? '<img src="' + escapeHtml(logo) + '" alt="" onerror="this.remove()">' : '') + '</div>' +
            '<div class="scat-maker"><span>' + escapeHtml(makerText(ship)) + '</span></div>' +
            '</div>'
        );
    }

    function displayNameZh(ship) {
        var zh = String(ship.nameZh || '').trim();
        if (!zh) return '';
        var maker = makerText(ship);
        var code = String(ship.makerCode || '');
        var en = String(ship.makerEn || '');
        var first = zh.split(/\s+/)[0];
        var hit = first && (
            first === code ||
            first.toLowerCase() === en.toLowerCase() ||
            (maker && (zh.indexOf(maker + ' ') === 0 || (maker.indexOf(first) === 0 && first.length >= 2 && first.length < maker.length)))
        );
        if (!hit) return zh;
        var cut = maker && zh.indexOf(maker + ' ') === 0 ? maker.length : first.length;
        var rest = zh.slice(cut).trim();
        return rest || zh;
    }

    function usdText(ship) {
        var n = Number(ship.usd);
        if (Number.isFinite(n) && n > 0) return '$ ' + (n % 1 === 0 ? String(Math.round(n)) : n.toFixed(2)) + 'USD';
        return '—';
    }

    function auecText(ship) {
        var n = Number(ship.auec);
        if (!Number.isFinite(n) || n <= 0) return '-';
        return (n / 10000).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + 'W aUEC';
    }

    function shortRentPlace(place) {
        var raw = String(place || '').trim();
        if (!raw) return '';
        var code = raw.match(/^([^\s]+-L\d+)/i);
        if (code) return code[1];
        return raw.replace(/空间站/g, '').replace(/轨道/g, '').replace(/讣闻站/g, '讣闻').trim();
    }

    function rentText(ship) {
        var min = Number(ship.rentMin);
        var max = Number(ship.rentMax);
        function fmt(n) {
            return (n / 10000).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + 'W aUEC';
        }
        if (!Number.isFinite(min) || min <= 0) return '-';
        if (Number.isFinite(max) && max > min) {
            var lo = fmt(min);
            var hi = fmt(max);
            if (lo === hi) return lo;
            return lo + '–' + hi;
        }
        return fmt(min);
    }

    function loanerDisplayLabels(ship) {
        return (ship.loaners || []).map(function (row) {
            var zh = displayNameZh(row);
            var en = String(row.name || '').trim();
            if (zh && en && zh.toLowerCase() !== en.toLowerCase()) return zh;
            return zh || en || '';
        }).filter(Boolean);
    }

    function loanerListSpans(ship) {
        var labels = loanerDisplayLabels(ship);
        if (!labels.length) return '<span class="is-loaner">—</span>';
        return labels
            .map(function (label, index) {
                return '<span class="is-loaner is-p' + (index % 4) + '">' + escapeHtml(label) + '</span>';
            })
            .join('<span class="scat-place-sep"> / </span>');
    }

    function currentRows() {
        if (view === 'loaner') return loaners;
        if (view === 'rental') return rentals;
        return ships;
    }

    function visible() {
        var q = String(search.value || '').trim().toLowerCase();
        var who = makerValue;
        return currentRows().filter(function (ship) {
            var ground = isGround(ship);
            if (who && ship.makerZh !== who && ship.makerEn !== who && makerText(ship) !== who) return false;
            if (view === 'price') {
                if (filter === 'resident' && !ship.resident) return false;
                if (filter === 'flyable' && (!ship.flyable || ground)) return false;
                if (filter === 'ground' && (!ship.flyable || !ground)) return false;
            }
            if (!q) return true;
            return (ship._q || '').indexOf(q) >= 0;
        });
    }

    function readColumns() {
        if (window.matchMedia('(max-width: 1500px)').matches) return 1;
        return 2;
    }

    function renderHead() {
        var labels = VIEW_HEAD[view] || VIEW_HEAD.price;
        var html = '';
        for (var i = 0; i < columns; i += 1) {
            html += '<div class="scat-colhead">' + labels.map(function (label) {
                return '<span>' + label + '</span>';
            }).join('') + '</div>';
        }
        head.innerHTML = html;
        if (sheet) {
            sheet.style.setProperty('--scat-cols', String(columns));
            sheet.classList.toggle('scat-sheet--cols-4', labels.length === 4);
        }
    }

    function shipBlock(ship) {
        var tags = sheetTags(ship);
        var img = artUrl(ship);
        var zh = displayNameZh(ship);
        var en = ship.name || '';
        var hasZh = zh && en && zh.toLowerCase() !== en.toLowerCase();
        var nameInner = hasZh
            ? '<span class="scat-zh">' + escapeHtml(zh) + '</span><span class="scat-en">' + escapeHtml(en) + '</span>'
            : '<span class="scat-zh">' + escapeHtml(zh || en) + '</span>';
        var nameHtml = ship.url
            ? '<a href="' + escapeHtml(ship.url) + '" target="_blank" rel="noopener">' + nameInner + '</a>'
            : nameInner;
        var placeList = (ship.places || []).map(function (place) {
            return String(place || '').replace(/空间站/g, '').replace(/轨道/g, '').replace(/讣闻站/g, '讣闻').trim();
        }).filter(Boolean);
        var places = placeList.map(function (place, index) {
            return '<span class="is-place is-p' + (index % 4) + '"' + (index > 1 ? ' hidden' : '') + '>' + escapeHtml(place) + '</span>';
        }).join('');
        return (
            '<article class="scat-ship' + (selectedIds[String(ship.id || '')] ? ' is-selected' : '') + '" data-ship-id="' + escapeHtml(String(ship.id || '')) + '">' +
            '<div class="scat-art">' + (img ? '<img src="' + escapeHtml(img) + '" alt="" loading="lazy">' : '') + '</div>' +
            '<div class="scat-name">' + nameHtml + '</div>' +
            makerColHtml(ship) +
            '<div class="scat-usd">' + escapeHtml(usdText(ship)) + '</div>' +
            '<div class="scat-auec">' + escapeHtml(auecText(ship)) + '</div>' +
            '<div class="scat-role"><span>' + escapeHtml(roleText(ship)) + '</span></div>' +
            '<div class="scat-tags">' + tagsHtml(tags) + '</div>' +
            '<div class="scat-place" data-places="' + escapeHtml(placeList.join('\n')) + '" title="' + escapeHtml(placeList.join(' / ')) + '">' + places + '</div>' +
            '</article>'
        );
    }

    function shipBlockRental(ship) {
        var img = artUrl(ship);
        var zh = displayNameZh(ship);
        var en = ship.name || '';
        var hasZh = zh && en && zh.toLowerCase() !== en.toLowerCase();
        var nameInner = hasZh
            ? '<span class="scat-zh">' + escapeHtml(zh) + '</span><span class="scat-en">' + escapeHtml(en) + '</span>'
            : '<span class="scat-zh">' + escapeHtml(zh || en) + '</span>';
        var nameHtml = ship.url
            ? '<a href="' + escapeHtml(ship.url) + '" target="_blank" rel="noopener">' + nameInner + '</a>'
            : nameInner;
        var placeFull = (ship.places || []).map(function (place) {
            return String(place || '').replace(/空间站/g, '').replace(/轨道/g, '').replace(/讣闻站/g, '讣闻').trim();
        }).filter(Boolean);
        var placeShort = placeFull.map(shortRentPlace);
        var places = placeShort.map(function (place, index) {
            return '<span class="is-place is-p' + (index % 4) + '"' + (index > 1 ? ' hidden' : '') + '>' + escapeHtml(place) + '</span>';
        }).join('');
        return (
            '<article class="scat-ship scat-ship--rental' + (selectedIds[String(ship.id || '')] ? ' is-selected' : '') + '" data-ship-id="' + escapeHtml(String(ship.id || '')) + '">' +
            '<div class="scat-art">' + (img ? '<img src="' + escapeHtml(img) + '" alt="" loading="lazy">' : '') + '</div>' +
            '<div class="scat-name">' + nameHtml + '</div>' +
            makerColHtml(ship) +
            '<div class="scat-auec">' + escapeHtml(rentText(ship)) + '</div>' +
            '<div class="scat-role"><span>' + escapeHtml(roleText(ship)) + '</span></div>' +
            '<div class="scat-place" data-places="' + escapeHtml(placeShort.join('\n')) + '" title="' + escapeHtml(placeFull.join(' / ')) + '">' + places + '</div>' +
            '</article>'
        );
    }

    function shipBlockLoaner(ship) {
        var tags = sheetTags(ship);
        var img = artUrl(ship);
        var zh = displayNameZh(ship);
        var en = ship.name || '';
        var hasZh = zh && en && zh.toLowerCase() !== en.toLowerCase();
        var nameInner = hasZh
            ? '<span class="scat-zh">' + escapeHtml(zh) + '</span><span class="scat-en">' + escapeHtml(en) + '</span>'
            : '<span class="scat-zh">' + escapeHtml(zh || en) + '</span>';
        var nameHtml = ship.url
            ? '<a href="' + escapeHtml(ship.url) + '" target="_blank" rel="noopener">' + nameInner + '</a>'
            : nameInner;
        var loanerLabels = loanerDisplayLabels(ship);
        var loanerTitle = loanerLabels.join(' / ');
        return (
            '<article class="scat-ship scat-ship--loaner' + (selectedIds[String(ship.id || '')] ? ' is-selected' : '') + '" data-ship-id="' + escapeHtml(String(ship.id || '')) + '">' +
            '<div class="scat-art">' + (img ? '<img src="' + escapeHtml(img) + '" alt="" loading="lazy">' : '') + '</div>' +
            '<div class="scat-name">' + nameHtml + '</div>' +
            makerColHtml(ship) +
            '<div class="scat-loan-cell" title="' + escapeHtml(loanerTitle) + '">' +
            '<div class="scat-place" data-places="' + escapeHtml(loanerLabels.join('\n')) + '">' + loanerListSpans(ship) + '</div>' +
            '</div>' +
            '<div class="scat-role"><span>' + escapeHtml(roleText(ship)) + '</span>' + (tags.length ? ' <span class="scat-inline-tags">' + tagsHtml(tags) + '</span>' : '') + '</div>' +
            '</article>'
        );
    }

    function blockForShip(ship) {
        if (view === 'loaner') return shipBlockLoaner(ship);
        if (view === 'rental') return shipBlockRental(ship);
        return shipBlock(ship);
    }

    var selectedIds = {};
    var placeTimer = 0;
    var placeStep = 0;

    function placeWindow() {
        return window.matchMedia('(max-width: 680px)').matches ? 2 : 3;
    }

    function placeHtml(names, start, count) {
        if (!names.length) return '';
        var total = count ? Math.min(count, names.length) : names.length;
        var html = '';
        for (var i = 0; i < total; i += 1) {
            var index = count ? (((start || 0) + i) % names.length + names.length) % names.length : i;
            if (i) html += '<span class="scat-place-sep"> / </span>';
            html += '<span class="is-place is-p' + (index % 4) + '">' + escapeHtml(names[index]) + '</span>';
        }
        return '<span class="scat-place-track">' + html + '</span>';
    }

    function rotatePlaces() {
        placeStep += 1;
        var step = placeWindow();
        var cells = grid.querySelectorAll('.scat-place.is-scrolling');
        for (var i = 0; i < cells.length; i += 1) {
            var names = cells[i]._names || [];
            if (names.length <= step) continue;
            cells[i].innerHTML = placeHtml(names, ((placeStep + i) * step) % names.length, step);
        }
    }

    function startPlaces() {
        if (placeTimer) clearInterval(placeTimer);
        placeTimer = 0;
        var cells = grid.querySelectorAll('.scat-place');
        var needs = false;
        var step = placeWindow();
        for (var i = 0; i < cells.length; i += 1) {
            var cell = cells[i];
            var raw = cell.getAttribute('data-places') || '';
            var names = raw ? raw.split('\n').filter(Boolean) : [];
            cell._names = names;
            cell.classList.add('is-scrolling');
            cell.innerHTML = placeHtml(names);
            var probe = document.createElement('span');
            probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;';
            probe.textContent = names.join(' / ');
            cell.appendChild(probe);
            var overflow = probe.offsetWidth > cell.clientWidth + 2;
            probe.remove();
            if (!overflow || names.length <= step) {
                cell.classList.remove('is-scrolling');
                continue;
            }
            cell.innerHTML = placeHtml(names, 0, step);
            needs = true;
        }
        if (!needs) return;
        placeTimer = setInterval(rotatePlaces, step === 1 ? 8000 : 2200);
    }

    function fitNameLine(selector, base, floor) {
        var nodes = grid.querySelectorAll(selector);
        for (var i = 0; i < nodes.length; i += 1) {
            var el = nodes[i];
            var size = base;
            el.style.fontSize = size + 'rem';
            var guard = 0;
            while (el.scrollWidth > el.clientWidth + 1 && size > floor && guard < 40) {
                size = Math.max(floor, size - 0.03);
                el.style.fontSize = size + 'rem';
                guard += 1;
            }
        }
    }

    function markMarquee() {
        var narrow = window.matchMedia('(max-width: 680px)').matches;
        var cells = grid.querySelectorAll('.scat-role, .scat-maker, .scat-place');
        for (var i = 0; i < cells.length; i += 1) {
            var el = cells[i];
            var span = el.classList.contains('scat-place')
                ? el.querySelector('.scat-place-track')
                : el.querySelector(':scope > span');
            el.classList.remove('is-marquee');
            if (!narrow || !span) continue;
            var extra = span.scrollWidth - el.clientWidth;
            if (extra > 2) {
                el.style.setProperty('--scat-shift', (-extra) + 'px');
                el.classList.add('is-marquee');
            }
        }
    }

    function fitWrapped(selector, base, floor) {
        var nodes = grid.querySelectorAll(selector);
        for (var i = 0; i < nodes.length; i += 1) {
            var el = nodes[i];
            var size = base;
            el.style.fontSize = size + 'rem';
            var guard = 0;
            while (el.scrollHeight > el.clientHeight + 1 && size > floor && guard < 24) {
                size = Math.max(floor, Math.round((size - 0.04) * 100) / 100);
                el.style.fontSize = size + 'rem';
                guard += 1;
            }
        }
    }

    function fitNames() {
        if (window.matchMedia('(max-width: 680px)').matches) {
            fitWrapped('.scat-zh', 0.78, 0.5);
            fitWrapped('.scat-en', 0.58, 0.42);
            return;
        }
        fitNameLine('.scat-zh', 1.35, 0.72);
        fitNameLine('.scat-en', 0.82, 0.58);
    }

    // 价格序：先左列从上到下，再右列从上到下（列优先写入行优先网格）
    function columnMajor(list, cols) {
        if (cols <= 1) return list.slice();
        var n = list.length;
        var rowCount = Math.ceil(n / cols) || 1;
        var out = [];
        for (var r = 0; r < rowCount; r += 1) {
            for (var c = 0; c < cols; c += 1) {
                var idx = c * rowCount + r;
                if (idx < n) out.push(list[idx]);
            }
        }
        return out;
    }

    function render() {
        columns = readColumns();
        renderHead();
        var rows = visible();
        var ordered = columnMajor(rows, columns);
        var empty = view === 'loaner' ? '没有符合条件的借船记录' : view === 'rental' ? '没有符合条件的租赁飞船' : '没有符合条件的飞船';
        grid.innerHTML = ordered.length ? ordered.map(blockForShip).join('') : '<p class="scat-status">' + empty + '</p>';
        bindArt();
        startPlaces();
        fitNames();
        markMarquee();
    }

    function setMaker(value, label, logo) {
        makerValue = value || '';
        makerLabel.textContent = label || '全部船厂';
        if (logo) {
            makerFace.hidden = false;
            makerFace.src = logo;
        } else {
            makerFace.hidden = true;
            makerFace.removeAttribute('src');
        }
        makerMenu.querySelectorAll('.scat-maker-item').forEach(function (item) {
            item.classList.toggle('is-on', item.getAttribute('data-value') === makerValue);
        });
    }

    function closeMaker() {
        maker.classList.remove('is-open');
        makerBtn.setAttribute('aria-expanded', 'false');
        makerMenu.hidden = true;
    }

    function indexRowSearch(ship) {
        var loanerQ = (ship.loaners || []).map(function (row) {
            return [row.name, row.nameZh, makerText(row)].join(' ');
        }).join(' ');
        ship._q = [ship.name, ship.nameZh, ship.makerZh, ship.makerEn, makerText(ship), roleText(ship), (ship.places || []).join(' '), loanerQ, (ship.loanerLabels || []).join(' ')]
            .join(' ')
            .toLowerCase();
    }

    function applyNameZhToList(list, map) {
        applyNameZh(list, map);
        list.forEach(function (ship) {
            (ship.loaners || []).forEach(function (row) {
                if (needsNameZh(row)) resolveNameZhClient(row, map);
            });
        });
    }

    function syncViewChrome() {
        if (sheetEl) sheetEl.setAttribute('aria-label', VIEW_SHEET_LABEL[view] || VIEW_SHEET_LABEL.price);
        if (toolsEl) {
            toolsEl.classList.toggle('is-loaner-view', view === 'loaner');
            toolsEl.classList.toggle('is-rental-view', view === 'rental');
        }
        if (subtabs) {
            subtabs.querySelectorAll('.scat-subtab').forEach(function (btn) {
                var on = btn.getAttribute('data-ship-view') === view;
                btn.classList.toggle('is-on', on);
                btn.setAttribute('aria-selected', on ? 'true' : 'false');
            });
        }
        if (shipCatalogRoot) shipCatalogRoot.setAttribute('data-ship-view', view);
        var title = document.getElementById('scatTitle');
        if (title && !shipCatalogRoot) title.textContent = VIEW_SHEET_LABEL[view] || '舰船表';
    }

    function setView(next, silent) {
        if (next !== 'price' && next !== 'loaner' && next !== 'rental') next = 'price';
        if (view === next && dataReady[next]) {
            if (next === 'loaner' && loaners.length && loaners.some(function (s) { return s.flyable === true && s.concept !== true; })) {
                dataReady.loaner = false;
            } else {
                syncViewChrome();
                if (nameZhMap) {
                    if (next === 'loaner') applyNameZhToList(loaners, nameZhMap);
                    else if (next === 'rental') applyNameZhToList(rentals, nameZhMap);
                    else applyNameZhToList(ships, nameZhMap);
                }
                if (!silent) render();
                return Promise.resolve();
            }
        }
        view = next;
        syncViewChrome();
        filter = 'all';
        document.querySelectorAll('.scat-filter').forEach(function (el) {
            el.classList.toggle('is-on', el.getAttribute('data-filter') === 'all');
        });
        if (dataReady[next]) {
            fillMakers();
            render();
            return Promise.resolve();
        }
        if (viewLoading) return Promise.resolve();
        viewLoading = true;
        grid.innerHTML = '<p class="scat-status">加载中…</p>';
        var path = next === 'loaner' ? '/api/ships/loaners' : next === 'rental' ? '/api/ships/rentals' : '/api/ships/catalog';
        var bust = next === 'loaner' ? '?schema=' + LOANER_SCHEMA_MIN : '';
        return fetch(apiUrl(path + bust), { cache: 'no-store' })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                if (next === 'loaner' && invalidateLoanerCacheIfStale(data) && console && console.warn) {
                    console.warn('[ship-catalog] 借船表 API 为旧版数据，已在前端过滤可飞船');
                }
                var list = next === 'loaner' ? normalizeLoanerPayload(data) : (data.ships || []);
                applyNameZhToList(list, nameZhMap);
                list.forEach(indexRowSearch);
                if (next === 'loaner') loaners = list;
                else if (next === 'rental') rentals = list;
                else ships = list;
                dataReady[next] = true;
                fillMakers();
                render();
            })
            .catch(function () {
                grid.innerHTML = '<p class="scat-status">飞船表暂时没有拉到</p>';
            })
            .finally(function () {
                viewLoading = false;
            });
    }

    function fillMakers() {
        var seen = {};
        currentRows().forEach(function (ship) {
            var label = makerText(ship);
            if (!label || seen[label]) return;
            seen[label] = makerLogo(ship);
        });
        var names = Object.keys(seen).sort(function (a, b) {
            return a.localeCompare(b, 'zh-CN');
        });
        makerMenu.innerHTML = '<button type="button" class="scat-maker-item is-on" role="option" data-value="">全部船厂</button>' + names.map(function (name) {
            var logo = seen[name];
            return '<button type="button" class="scat-maker-item" role="option" data-value="' + escapeHtml(name) + '">' +
                (logo ? '<img src="' + escapeHtml(logo) + '" alt="">' : '') +
                '<span>' + escapeHtml(name) + '</span></button>';
        }).join('');
        setMaker('', '全部船厂', '');
    }

    grid.addEventListener('click', function (event) {
        var price = event.target.closest('.scat-usd, .scat-auec, .scat-rent-cell, .scat-rent-price');
        if (!price || !grid.contains(price)) return;
        var ship = price.closest('.scat-ship');
        if (!ship) return;
        var id = ship.getAttribute('data-ship-id') || '';
        if (selectedIds[id]) {
            delete selectedIds[id];
            ship.classList.remove('is-selected');
        } else {
            selectedIds[id] = true;
            ship.classList.add('is-selected');
        }
    });
    document.getElementById('scatFilters').addEventListener('click', function (event) {
        var button = event.target.closest('[data-filter]');
        if (!button) return;
        filter = button.getAttribute('data-filter');
        document.querySelectorAll('.scat-filter').forEach(function (el) {
            el.classList.toggle('is-on', el === button);
        });
        render();
    });
    search.addEventListener('input', render);
    makerBtn.addEventListener('click', function () {
        var open = makerMenu.hidden;
        if (!open) {
            closeMaker();
            return;
        }
        maker.classList.add('is-open');
        makerBtn.setAttribute('aria-expanded', 'true');
        makerMenu.hidden = false;
    });
    makerMenu.addEventListener('click', function (event) {
        var item = event.target.closest('.scat-maker-item');
        if (!item) return;
        var img = item.querySelector('img');
        setMaker(item.getAttribute('data-value') || '', item.querySelector('span') ? item.querySelector('span').textContent : item.textContent, img ? img.getAttribute('src') : '');
        closeMaker();
        render();
    });
    document.addEventListener('click', function (event) {
        if (!maker.contains(event.target)) closeMaker();
    });
    if (subtabs) {
        subtabs.addEventListener('click', function (event) {
            var btn = event.target.closest('.scat-subtab[data-ship-view]');
            if (!btn) return;
            var next = btn.getAttribute('data-ship-view');
            setView(next);
            try {
                var url = new URL(window.location.href);
                url.searchParams.set('shipView', next);
                history.replaceState(null, '', url.pathname + url.search);
            } catch (e) {
                /* ignore */
            }
            if (window.USSShipCatalogBridge && typeof window.USSShipCatalogBridge.onViewChange === 'function') {
                window.USSShipCatalogBridge.onViewChange(next);
            }
        });
    }
    window.addEventListener('resize', function () {
        var next = readColumns();
        if (next !== columns) render();
        else {
            fitNames();
            startPlaces();
            markMarquee();
        }
    });

    function nameTokens(value) {
        return String(value || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    }

    function hasTokenSequence(hay, needle) {
        if (!needle.length || hay.length < needle.length) return false;
        var i;
        for (i = 0; i <= hay.length - needle.length; i += 1) {
            var ok = true;
            var j;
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

    function nameZhLookupCandidates(name) {
        var raw = String(name || '').trim();
        if (!raw) return [];
        var list = [raw];
        function push(part) {
            if (part && list.indexOf(part) < 0) list.push(part);
        }
        push(raw.replace(/\s+Starlifter$/i, '').trim());
        push(raw.replace(/\s+Rescue$/i, '').trim());
        push(raw.replace(/\s+Medivac$/i, '').trim());
        return list;
    }

    function tokenModelsMatch(got, model) {
        if (!model.length || !got.length) return false;
        if (hasTokenSequence(got, model)) return true;
        if (model.length > got.length && hasTokenSequence(model, got)) return true;
        return false;
    }

    function lookupNameZhDict(ship, map) {
        if (!ship || !map) return '';
        var byName = map.byName || {};
        var byMaker = map.byMakerName || {};
        var code = String((ship && ship.makerCode) || '').toUpperCase();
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
            var model = nameTokens(raw);
            if (!model.length) continue;
            var best = '';
            var bestExtra = Infinity;
            Object.keys(byName).forEach(function (key) {
                var got = nameTokens(key);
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

    function needsNameZh(ship) {
        var name = String(ship.name || '').trim();
        var zh = String(ship.nameZh || '').trim();
        if (!zh) return true;
        if (zh.toLowerCase() === name.toLowerCase()) return true;
        return /^[a-z0-9][a-z0-9\s.\-/]*$/i.test(zh);
    }

    function resolveNameZhClient(ship, map) {
        if (!ship) return;
        var got = lookupNameZhDict(ship, map);
        if (got) ship.nameZh = got;
    }

    function applyNameZh(list, map) {
        if (!map) return;
        list.forEach(function (ship) {
            if (needsNameZh(ship)) resolveNameZhClient(ship, map);
        });
    }

    function readInitialView() {
        try {
            if (shipCatalogRoot && shipCatalogRoot.getAttribute('data-ship-view')) {
                return shipCatalogRoot.getAttribute('data-ship-view');
            }
            var url = new URL(window.location.href);
            return url.searchParams.get('shipView') || 'price';
        } catch (e) {
            return 'price';
        }
    }

    window.USSShipCatalog = {
        setView: function (next, silent) {
            return setView(next, !!silent);
        },
        getView: function () {
            return view;
        },
    };

    try {
        window.dispatchEvent(new CustomEvent('uss-ship-catalog-ready'));
    } catch (e) {
        /* ignore */
    }

    Promise.all([
        fetch('/api/ships/name-zh').then(function (res) { return res.ok ? res.json() : null; }).catch(function () { return null; }),
        fetch('ship-name-zh.json?v=4').then(function (res) { return res.ok ? res.json() : null; }).catch(function () { return null; }),
    ]).then(function (parts) {
        nameZhMap = parts[0] || parts[1];
        return setView(readInitialView());
    }).catch(function () {
        renderHead();
        grid.innerHTML = '<p class="scat-status">飞船表暂时没有拉到</p>';
    });
})();