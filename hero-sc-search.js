(function () {
    var form = document.getElementById('heroScSearchForm');
    var input = document.getElementById('heroScSearchInput');
    var suggestMount = document.getElementById('heroScSearchSuggestMount');
    if (!form || !input) return;

    var suggest = null;
    var API_BASE = (
        (typeof window !== 'undefined' &&
            (window.USS_SC_COMPONENTS_API_BASE || window.USS_AUTH_API_BASE || window.USS_REGISTER_API_BASE)) ||
        ''
    ).replace(/\/$/, '');

    var suggestTimer = null;
    var suggestController = null;
    var suggestItems = [];
    var terminalIndex = null;
    var terminalIndexLoad = null;
    var TERMINAL_INDEX_V = '2';

    function ensureSuggest() {
        if (suggest) return suggest;
        if (!suggestMount) return null;
        suggest = document.createElement('div');
        suggest.id = 'heroScSearchSuggest';
        suggest.className = 'hero-sc-search-suggest';
        suggest.setAttribute('role', 'listbox');
        suggest.setAttribute('aria-label', '配件匹配结果');
        suggest.hidden = true;
        suggest.style.display = 'none';
        suggestMount.appendChild(suggest);
        return suggest;
    }

    function apiUrl(path) {
        return API_BASE + path;
    }

    function normKey(s) {
        return String(s || '')
            .toLowerCase()
            .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
            .trim();
    }

    function queryReady(needle) {
        if (!needle) return false;
        if (/[\u4e00-\u9fff]/.test(needle)) return true;
        return needle.length >= 2;
    }

    function itemId(item) {
        if (!item) return '';
        return String(item.id_item != null && item.id_item !== '' ? item.id_item : item.uuid || '').trim();
    }

    function shipComponentsListPath() {
        var path = window.location.pathname || '';
        if (/\/ship-components(?:\.html)?$/i.test(path)) return path.replace(/\/[^/]*$/, '/ship-components');
        if (/\.html$/i.test(path)) return path.replace(/\/[^/]*$/, '/ship-components.html');
        return '/ship-components';
    }

    function componentDetailPath() {
        var list = shipComponentsListPath();
        return list.replace(/ship-components(\.html)?$/i, function (_m, ext) {
            return 'ship-component-detail' + (ext || '');
        });
    }

    function salesTerminalsPath() {
        var path = window.location.pathname || '';
        if (/\.html$/i.test(path)) return path.replace(/\/[^/]*$/, '/sales-terminals.html');
        return '/sales-terminals';
    }

    function inferGroupFromType(typeKey) {
        var key = String(typeKey || '').trim();
        if (!key) return '';
        if (key === 'ship_weapon' || key === 'ship_turret' || key === 'ship_missile' || key === 'missile_rack') return 'weapon';
        if (key === 'mining_laser' || key === 'ship_module') return 'mining';
        if (key === 'cooling' || key === 'power' || key === 'shield' || key === 'quantum' || key === 'jump' || key === 'radar' || key === 'flight') {
            return 'component';
        }
        return '';
    }

    function componentDetailUrl(item) {
        if (!item) return componentDetailPath();
        var id = itemId(item);
        if (!id) return componentDetailPath();
        try {
            var url = new URL(componentDetailPath(), window.location.href);
            url.searchParams.set('id', id);
            if (item.type) url.searchParams.set('type', item.type);
            var group = item.group || inferGroupFromType(item.type);
            if (group) url.searchParams.set('group', group);
            return url.pathname + url.search;
        } catch (e) {
            return componentDetailPath() + '?id=' + encodeURIComponent(id);
        }
    }

    function terminalSearchUrl(item) {
        var q = String(item.name_zh || item.name_en || '').trim();
        try {
            var url = new URL(salesTerminalsPath(), window.location.href);
            if (q) url.searchParams.set('q', q);
            return url.pathname + url.search;
        } catch (e) {
            return salesTerminalsPath() + (q ? '?q=' + encodeURIComponent(q) : '');
        }
    }

    function suggestClickUrl(item) {
        if (item && (item.terminal_only || item.from_terminal)) return terminalSearchUrl(item);
        var id = itemId(item);
        if (id) return componentDetailUrl(item);
        return terminalSearchUrl(item);
    }

    function listSearchUrl(query) {
        try {
            var url = new URL(shipComponentsListPath(), window.location.href);
            if (query) url.searchParams.set('q', query);
            return url.pathname + url.search;
        } catch (e) {
            return shipComponentsListPath() + (query ? '?q=' + encodeURIComponent(query) : '');
        }
    }

    function displayItemName(item) {
        if (!item) return '—';
        var zh = String(item.name_zh || '').trim();
        var en = String(item.name_en || '').trim();
        if (zh && en && zh !== en) return zh + ' (' + en + ')';
        return zh || en || '—';
    }

    function typeLabel(item) {
        return (item && (item.type_label_zh || item.type_label)) || (item && item.type) || '';
    }

    function setSuggestOpen(open) {
        input.setAttribute('aria-expanded', open ? 'true' : 'false');
        var panel = ensureSuggest();
        if (!panel) return;
        if (open && suggestItems.length) {
            panel.hidden = false;
            panel.style.display = '';
            panel.classList.add('is-open');
        } else {
            panel.hidden = true;
            panel.style.display = 'none';
            panel.classList.remove('is-open');
            panel.innerHTML = '';
        }
    }

    function hideSuggest() {
        suggestItems = [];
        setSuggestOpen(false);
    }

    function suggestRank(item) {
        if (item && item.terminal_only) return 2;
        if (item && item.from_terminal) return 1;
        return 0;
    }

    function sortSuggestItems(items) {
        return items
            .map(function (row, idx) {
                return { row: row, idx: idx, rank: suggestRank(row) };
            })
            .sort(function (a, b) {
                if (a.rank !== b.rank) return a.rank - b.rank;
                return a.idx - b.idx;
            })
            .map(function (entry) {
                return entry.row;
            });
    }

    function mergeSuggestRows(componentRows, terminalRows) {
        var comp = (componentRows || []).slice();
        var term = terminalRows || [];
        var termIds = new Set();
        var termNames = new Set();
        term.forEach(function (row) {
            var id = itemId(row).toLowerCase();
            if (id) termIds.add(id);
            var nkEn = normKey(row.name_en);
            var nkZh = normKey(row.name_zh);
            if (nkEn) termNames.add(nkEn);
            if (nkZh) termNames.add(nkZh);
        });
        var terminalDupes = [];
        comp.forEach(function (row) {
            var id = itemId(row).toLowerCase();
            var onTerminal =
                (id && termIds.has(id)) ||
                (normKey(row.name_en) && termNames.has(normKey(row.name_en))) ||
                (normKey(row.name_zh) && termNames.has(normKey(row.name_zh)));
            row.from_terminal = false;
            if (onTerminal) {
                terminalDupes.push({
                    id_item: row.id_item,
                    uuid: row.uuid,
                    name_en: row.name_en,
                    name_zh: row.name_zh,
                    type: row.type,
                    group: row.group,
                    from_terminal: true,
                    terminal_only: false,
                });
            }
        });
        comp = comp.concat(terminalDupes);
        var seen = new Set();
        comp.forEach(function (row) {
            var id = itemId(row).toLowerCase();
            if (id) seen.add(id);
        });
        term.forEach(function (row) {
            var id = itemId(row).toLowerCase();
            if (!id || seen.has(id)) return;
            seen.add(id);
            comp.push({
                id_item: row.id_item || row.uuid,
                uuid: row.uuid,
                name_en: row.name_en,
                name_zh: row.name_zh,
                from_terminal: true,
                terminal_only: !!row.terminal_only,
            });
        });
        return sortSuggestItems(comp).slice(0, 12);
    }

    function ensureTerminalIndex() {
        if (terminalIndex) return Promise.resolve(terminalIndex);
        if (terminalIndexLoad) return terminalIndexLoad;
        terminalIndexLoad = fetch('sales-terminals-search-index.json?v=' + TERMINAL_INDEX_V, {
            headers: { Accept: 'application/json' },
        })
            .then(function (res) {
                if (!res.ok) return { items: [] };
                return res.json();
            })
            .then(function (body) {
                terminalIndex = Array.isArray(body.items) ? body.items : [];
                return terminalIndex;
            })
            .catch(function () {
                terminalIndex = [];
                return terminalIndex;
            });
        return terminalIndexLoad;
    }

    function searchTerminalIndexLocal(q, limit) {
        var needle = normKey(q);
        var max = Math.min(Math.max(Number(limit) || 16, 1), 24);
        if (!queryReady(needle)) return [];
        var rows = terminalIndex || [];
        var scored = [];
        rows.forEach(function (row) {
            var en = String(row.name_en || '').toLowerCase();
            var zh = String(row.name_zh || '').toLowerCase();
            var rank = -1;
            if (en.indexOf(needle) === 0 || zh.indexOf(needle) === 0) rank = 0;
            else if (en.indexOf(needle) >= 0 || zh.indexOf(needle) >= 0) rank = 1;
            if (rank < 0) return;
            scored.push({ row: row, rank: rank });
        });
        scored.sort(function (a, b) {
            if (a.rank !== b.rank) return a.rank - b.rank;
            return String(a.row.name_en || '').localeCompare(String(b.row.name_en || ''), 'en');
        });
        return scored.slice(0, max).map(function (entry) {
            return entry.row;
        });
    }

    async function fetchTerminalSuggest(q, signal, limit) {
        var termParams = new URLSearchParams();
        termParams.set('q', q);
        termParams.set('limit', String(limit || 16));
        try {
            var res = await fetch(apiUrl('/api/sc/sales-terminals/items/suggest?' + termParams.toString()), {
                signal: signal,
            });
            if (res.ok) {
                var data = await res.json();
                if (data && data.ok && Array.isArray(data.items) && data.items.length) {
                    return data.items;
                }
            }
        } catch (e) {
            if (e && e.name === 'AbortError') throw e;
        }
        await ensureTerminalIndex();
        return searchTerminalIndexLocal(q, limit);
    }

    function renderSuggest() {
        var panel = ensureSuggest();
        if (!panel) return;
        panel.innerHTML = '';
        if (!suggestItems.length) {
            setSuggestOpen(false);
            return;
        }
        var label = document.createElement('p');
        label.className = 'hero-sc-search-suggest-label';
        label.textContent = '匹配结果';
        panel.appendChild(label);
        suggestItems.forEach(function (item) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hero-sc-search-suggest-item';
            btn.setAttribute('role', 'option');
            var name = document.createElement('span');
            name.className = 'hero-sc-search-suggest-name';
            name.textContent = displayItemName(item);
            var meta = document.createElement('span');
            meta.className = 'hero-sc-search-suggest-meta';
            var typeText = typeLabel(item);
            if (typeText) {
                var type = document.createElement('span');
                type.className = 'hero-sc-search-suggest-type';
                type.textContent = typeText;
                meta.appendChild(type);
            }
            if (item.from_terminal) {
                var tag = document.createElement('span');
                tag.className = 'hero-sc-search-suggest-tag';
                tag.textContent = '终端';
                meta.appendChild(tag);
            }
            btn.appendChild(name);
            if (meta.childNodes.length) btn.appendChild(meta);
            btn.addEventListener('mousedown', function (e) {
                e.preventDefault();
            });
            btn.addEventListener('click', function () {
                window.location.href = suggestClickUrl(item);
            });
            panel.appendChild(btn);
        });
        setSuggestOpen(true);
    }

    async function loadSuggest() {
        var q = String(input.value || '').trim();
        if (!q) {
            hideSuggest();
            return;
        }
        if (suggestController) suggestController.abort();
        suggestController = new AbortController();
        var signal = suggestController.signal;
        try {
            var params = new URLSearchParams();
            params.set('q', q);
            params.set('limit', '12');
            var compItems = [];
            try {
                var compRes = await fetch(apiUrl('/api/sc/components/suggest?' + params.toString()), { signal: signal });
                var compData = await compRes.json();
                if (compRes.ok && compData && compData.ok) compItems = compData.items || [];
            } catch (e) {
                if (e && e.name === 'AbortError') throw e;
            }
            var termRows = await fetchTerminalSuggest(q, signal, 16);
            suggestItems = mergeSuggestRows(compItems, termRows);
            if (!suggestItems.length) {
                hideSuggest();
                return;
            }
            renderSuggest();
        } catch (e) {
            if (e && e.name === 'AbortError') return;
            hideSuggest();
        } finally {
            suggestController = null;
        }
    }

    function scheduleSuggest() {
        clearTimeout(suggestTimer);
        suggestTimer = setTimeout(loadSuggest, 180);
    }

    form.setAttribute('action', shipComponentsListPath());

    form.addEventListener('submit', function (e) {
        var q = String(input.value || '').trim();
        if (!q) {
            e.preventDefault();
            input.focus();
            return;
        }
        e.preventDefault();
        hideSuggest();
        window.location.href = listSearchUrl(q);
    });

    input.addEventListener('input', scheduleSuggest);

    input.addEventListener('focus', function () {
        if (suggestItems.length) setSuggestOpen(true);
        else if (String(input.value || '').trim()) scheduleSuggest();
    });

    input.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') hideSuggest();
    });

    document.addEventListener('mousedown', function (e) {
        if (!form.contains(e.target)) hideSuggest();
    });

    ensureTerminalIndex();
})();