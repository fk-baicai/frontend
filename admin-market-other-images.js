(function (global) {
    if (typeof document === 'undefined') return;

    function apiBase() {
        return (global.USS_AUTH_API_BASE || '').replace(/\/$/, '') || 'http://127.0.0.1:3789';
    }

    function adminHeaders(token, extra) {
        if (global.UssAdminStepUp && global.UssAdminStepUp.getAuthHeaders) {
            return global.UssAdminStepUp.getAuthHeaders(token, extra);
        }
        return Object.assign({}, extra || {}, { Authorization: 'Bearer ' + token });
    }

    function esc(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function hintFromRes(data, fallback) {
        if (global.UssApiError && typeof global.UssApiError.formatUserError === 'function' && data && data.code) {
            return global.UssApiError.formatUserError(data.code);
        }
        return fallback;
    }

    function publicImageUrl(id, bust, thumb) {
        var q = [];
        if (thumb) q.push('size=thumb');
        if (bust) q.push('t=' + bust);
        return apiBase() + '/api/market/other-images/' + encodeURIComponent(id) + (q.length ? '?' + q.join('&') : '');
    }

    function mount(root, token) {
        if (!root || !token) return;
        var errEl = document.getElementById('marketOtherImgErr');
        var gridEl = document.getElementById('marketOtherImgGrid');
        if (!gridEl) return;

        function showErr(msg) {
            if (!errEl) return;
            if (!msg) {
                errEl.hidden = true;
                errEl.textContent = '';
                return;
            }
            errEl.hidden = false;
            errEl.textContent = msg;
        }

        function load() {
            showErr('');
            return fetch(apiBase() + '/api/admin/market/other-items', {
                headers: adminHeaders(token, { Accept: 'application/json' }),
            })
                .then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (data) {
                        if (!r.ok) throw new Error(hintFromRes(data, '加载失败'));
                        render(Array.isArray(data.items) ? data.items : []);
                    });
                })
                .catch(function (e) {
                    showErr((e && e.message) || '加载失败');
                });
        }

        function render(items) {
            var bust = Date.now();
            gridEl.innerHTML = items.map(function (it) {
                var id = esc(it.id);
                var img = publicImageUrl(it.id, bust, true);
                return (
                    '<article class="mkt-other-img-card" data-id="' + id + '">' +
                    '<div class="mkt-other-img-card__media">' +
                    '<img src="' + esc(img) + '" alt="" width="56" height="56" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">' +
                    '</div>' +
                    '<div class="mkt-other-img-card__body">' +
                    '<p class="mkt-other-img-card__zh">' + esc(it.name_zh) + '</p>' +
                    '<p class="mkt-other-img-card__en">' + esc(it.name_en) + '</p>' +
                    '</div>' +
                    '<div class="mkt-other-img-card__actions">' +
                    '<label class="mkt-other-img-card__upload">' +
                    '上传图片' +
                    '<input type="file" accept="image/*" data-id="' + id + '">' +
                    '</label>' +
                    (it.hasImage
                        ? '<button type="button" class="btn-secondary" data-clear="' + id + '">恢复默认</button>'
                        : '') +
                    '</div>' +
                    '</article>'
                );
            }).join('');
            gridEl.querySelectorAll('input[type="file"]').forEach(function (input) {
                input.addEventListener('change', function () {
                    var file = input.files && input.files[0];
                    var id = input.getAttribute('data-id');
                    if (!file || !id) return;
                    if (file.size > 4 * 1024 * 1024) {
                        showErr('图片不能超过 4MB');
                        input.value = '';
                        return;
                    }
                    var reader = new FileReader();
                    reader.onload = function () {
                        upload(id, String(reader.result || ''));
                    };
                    reader.readAsDataURL(file);
                });
            });
            gridEl.querySelectorAll('[data-clear]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    clearImage(btn.getAttribute('data-clear'));
                });
            });
        }

        function upload(id, dataUrl) {
            showErr('');
            fetch(apiBase() + '/api/admin/market/other-images/' + encodeURIComponent(id), {
                method: 'POST',
                headers: adminHeaders(token, { 'Content-Type': 'application/json', Accept: 'application/json' }),
                body: JSON.stringify({ image: dataUrl }),
            })
                .then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (data) {
                        if (!r.ok) throw new Error(hintFromRes(data, '保存失败'));
                        return load();
                    });
                })
                .catch(function (e) {
                    showErr((e && e.message) || '保存失败');
                });
        }

        function clearImage(id) {
            showErr('');
            fetch(apiBase() + '/api/admin/market/other-images/' + encodeURIComponent(id), {
                method: 'DELETE',
                headers: adminHeaders(token, { Accept: 'application/json' }),
            })
                .then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (data) {
                        if (!r.ok) throw new Error(hintFromRes(data, '清除失败'));
                        return load();
                    });
                })
                .catch(function (e) {
                    showErr((e && e.message) || '清除失败');
                });
        }

        load();
        return { reload: load };
    }

    global.UssMarketOtherImages = { mount: mount };
})(typeof window !== 'undefined' ? window : this);
