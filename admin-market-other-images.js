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

    var lightboxEl = null;

    function closeOtherImageLightbox() {
        if (!lightboxEl) return;
        lightboxEl.hidden = true;
        document.body.classList.remove('sc-user-img-review-lightbox-open');
    }

    function ensureOtherImageLightbox() {
        if (lightboxEl) return lightboxEl;
        lightboxEl = document.createElement('div');
        lightboxEl.id = 'marketOtherImgLightbox';
        lightboxEl.className = 'sc-user-img-review-lightbox';
        lightboxEl.hidden = true;
        lightboxEl.innerHTML =
            '<button type="button" class="sc-user-img-review-lightbox-close" aria-label="关闭">×</button>' +
            '<p class="sc-user-img-review-lightbox-loading" hidden>正在加载源图…</p>' +
            '<img class="sc-user-img-review-lightbox-img" alt="">';
        document.body.appendChild(lightboxEl);
        lightboxEl.addEventListener('click', function (ev) {
            if (ev.target === lightboxEl || (ev.target && ev.target.classList.contains('sc-user-img-review-lightbox-close'))) {
                closeOtherImageLightbox();
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeOtherImageLightbox();
        });
        return lightboxEl;
    }

    function openOtherImageLightbox(src, alt) {
        var box = ensureOtherImageLightbox();
        var img = box.querySelector('.sc-user-img-review-lightbox-img');
        var loading = box.querySelector('.sc-user-img-review-lightbox-loading');
        if (img) {
            img.alt = alt || '';
            if (src) {
                img.hidden = false;
                img.src = src;
            } else {
                img.removeAttribute('src');
                img.hidden = true;
            }
        }
        if (loading) loading.hidden = !!src;
        box.hidden = false;
        document.body.classList.add('sc-user-img-review-lightbox-open');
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
            var scrollTop = gridEl.scrollTop;
            showErr('');
            return fetch(apiBase() + '/api/admin/market/other-items', {
                headers: adminHeaders(token, { Accept: 'application/json' }),
            })
                .then(function (r) {
                    return r.json().catch(function () { return {}; }).then(function (data) {
                        if (!r.ok) throw new Error(hintFromRes(data, '加载失败'));
                        render(Array.isArray(data.items) ? data.items : [], scrollTop);
                    });
                })
                .catch(function (e) {
                    showErr((e && e.message) || '加载失败');
                });
        }

        function render(items, scrollTop) {
            var bust = Date.now();
            gridEl.innerHTML = items.map(function (it) {
                var id = esc(it.id);
                var thumb = publicImageUrl(it.id, bust, true);
                var full = publicImageUrl(it.id, bust, false);
                var media = it.hasImage
                    ? (
                        '<button type="button" class="mkt-other-img-card__media mkt-other-img-card__preview" title="点击查看源图" data-full-src="' + esc(full) + '" data-full-alt="' + esc(it.name_zh || it.name_en || '') + '">' +
                        '<img src="' + esc(thumb) + '" alt="" width="56" height="56" loading="lazy" decoding="async">' +
                        '</button>'
                    )
                    : '<span class="mkt-other-img-card__media mkt-other-img-card__media--empty" aria-hidden="true"></span>';
                return (
                    '<article class="mkt-other-img-card" data-id="' + id + '">' +
                    media +
                    '<div class="mkt-other-img-card__body">' +
                    '<p class="mkt-other-img-card__zh">' + esc(it.name_zh) + '</p>' +
                    '<p class="mkt-other-img-card__en">' + esc(it.name_en) + '</p>' +
                    '</div>' +
                    '<div class="mkt-other-img-card__actions">' +
                    '<input type="file" class="mkt-other-img-card__file" accept="image/*" data-id="' + id + '" tabindex="-1" aria-hidden="true">' +
                    '<button type="button" class="mkt-other-img-card__upload" data-upload="' + id + '">上传图片</button>' +
                    (it.hasImage
                        ? '<button type="button" class="btn-secondary" data-clear="' + id + '">恢复默认</button>'
                        : '') +
                    '</div>' +
                    '</article>'
                );
            }).join('');
            if (typeof scrollTop === 'number' && scrollTop > 0) {
                gridEl.scrollTop = scrollTop;
            }
            gridEl.querySelectorAll('[data-upload]').forEach(function (btn) {
                btn.addEventListener('click', function (ev) {
                    ev.preventDefault();
                    var uploadId = btn.getAttribute('data-upload');
                    if (!uploadId) return;
                    var input = gridEl.querySelector('input[type="file"][data-id="' + uploadId + '"]');
                    if (input) input.click();
                });
            });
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
            gridEl.querySelectorAll('.mkt-other-img-card__preview').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var src = btn.getAttribute('data-full-src') || '';
                    var alt = btn.getAttribute('data-full-alt') || '';
                    if (!src) return;
                    var imgEl = btn.querySelector('img');
                    if (imgEl && imgEl.style.visibility === 'hidden') return;
                    openOtherImageLightbox(src, alt);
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
