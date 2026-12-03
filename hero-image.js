
(function () {
    'use strict';

    var hero = document.getElementById('homeHero');
    var layer = document.getElementById('heroMediaLayer');
    var picker = document.getElementById('heroSlidePicker');
    if (!hero || !layer) return;

    var slides = layer.querySelectorAll('.hero-media__img');
    var cards = picker ? picker.querySelectorAll('.hero-slide-card') : [];
    var slideIndex = 0;
    var slideStart = 0;
    var progressRaf = 0;
    var SLIDE_MS = 7000;
    var videoMode = false;
    var targetX = 0;
    var targetY = 0;
    var curX = 0;
    var curY = 0;
    var active = false;
    var tickId = 0;
    var MAX_PAN_X = 10;
    var MAX_PAN_Y = 8;
    var reduceMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobileHero =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 600px)').matches;
    var ua = String((navigator && navigator.userAgent) || '');
    var isIos =
        /iP(hone|ad|od)/i.test(ua) ||
        (navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1);
    var preferMp4 = mobileHero || isIos;

    function markLive() {
        if (document.documentElement.classList.contains('hero-video-live')) return;
        document.documentElement.classList.remove('hero-video-pending');
        document.documentElement.classList.add('hero-video-live');
        try {
            window.dispatchEvent(new CustomEvent('uss:hero-live'));
        } catch (e) {
            /* ignore */
        }
    }

    function syncCards() {
        for (var i = 0; i < cards.length; i++) {
            var on = i === slideIndex;
            cards[i].classList.toggle('is-active', on);
            cards[i].setAttribute('aria-current', on ? 'true' : 'false');
        }
    }

    function setChargeProgress(idx, ratio) {
        if (!cards.length) return;
        var clamped = Math.min(1, Math.max(0, ratio));
        for (var i = 0; i < cards.length; i++) {
            var fill = cards[i].querySelector('.hero-slide-card__charge-fill');
            if (!fill) continue;
            if (i === idx) fill.style.transform = 'scaleX(' + clamped + ')';
            else fill.style.transform = 'scaleX(0)';
        }
    }

    function pauseSlide(el) {
        if (!el || el.tagName !== 'VIDEO') return;
        try {
            el.pause();
        } catch (e) {
            /* ignore */
        }
    }

    function playSlide(el, restart) {
        if (!el || el.tagName !== 'VIDEO') return;
        try {
            el.muted = true;
            el.defaultMuted = true;
            el.playsInline = true;
            if (restart && el.readyState >= 1) {
                try {
                    el.currentTime = 0;
                } catch (err) {
                    /* iOS throws if metadata is not ready */
                }
            }
            var p = el.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) {
            /* ignore */
        }
    }

    function showSlide(nextIdx, resetTimer) {
        if (!slides.length) return;
        var idx = ((nextIdx % slides.length) + slides.length) % slides.length;
        if (idx === slideIndex && resetTimer !== true) return;
        pauseSlide(slides[slideIndex]);
        slides[slideIndex].classList.remove('is-active');
        slideIndex = idx;
        slides[slideIndex].classList.add('is-active');
        playSlide(slides[slideIndex], true);
        syncCards();
        if (resetTimer !== false) {
            slideStart = performance.now();
            setChargeProgress(slideIndex, 0);
        }
    }

    function nextSlide() {
        showSlide(slideIndex + 1);
    }

    function progressLoop(now) {
        if (!slideStart) slideStart = now;
        var elapsed = now - slideStart;
        var pct = elapsed / SLIDE_MS;
        if (pct >= 1) {
            nextSlide();
            slideStart = now;
            pct = 0;
        }
        setChargeProgress(slideIndex, pct);
        progressRaf = window.requestAnimationFrame(progressLoop);
    }

    function startSlideshow() {
        if (videoMode) {
            playSlide(slides[slideIndex], false);
            setChargeProgress(slideIndex, reduceMotion ? 1 : 0);
            return;
        }
        if (progressRaf || slides.length < 2 || reduceMotion) {
            setChargeProgress(slideIndex, reduceMotion ? 1 : 0);
            return;
        }
        slideStart = performance.now();
        setChargeProgress(slideIndex, 0);
        progressRaf = window.requestAnimationFrame(progressLoop);
    }

    function onFirstSlideReady() {
        markLive();
        syncCards();
        startSlideshow();
    }

    function buildVideo(item, idx, useMobile) {
        var video = document.createElement('video');
        video.className = 'hero-media__img' + (idx === 0 ? ' is-active' : '');
        video.setAttribute('muted', '');
        video.muted = true;
        video.defaultMuted = true;
        video.setAttribute('autoplay', '');
        video.autoplay = idx === 0;
        video.setAttribute('playsinline', 'true');
        video.setAttribute('webkit-playsinline', 'true');
        video.setAttribute('x5-playsinline', 'true');
        video.setAttribute('x5-video-player-type', 'h5');
        video.setAttribute('preload', idx === 0 ? 'auto' : 'metadata');
        video.setAttribute('disablepictureinpicture', '');
        video.playsInline = true;
        var mp4 = useMobile ? item.mp4Mobile || item.mp4 : item.mp4;
        var webm = useMobile ? item.webmMobile || item.webm : item.webm;
        if (preferMp4) {
            if (mp4) video.src = mp4;
        } else {
            if (webm) {
                var webmSrc = document.createElement('source');
                webmSrc.src = webm;
                webmSrc.type = 'video/webm';
                video.appendChild(webmSrc);
            }
            if (mp4) {
                var mp4Src = document.createElement('source');
                mp4Src.src = mp4;
                mp4Src.type = 'video/mp4';
                video.appendChild(mp4Src);
            }
        }
        video.addEventListener('ended', function () {
            if (!videoMode) return;
            if (slides.length < 2) {
                playSlide(video, true);
                return;
            }
            nextSlide();
        });
        return video;
    }

    function stopImageTimer() {
        if (!progressRaf) return;
        window.cancelAnimationFrame(progressRaf);
        progressRaf = 0;
    }

    function activateVideos(nodes) {
        stopImageTimer();
        slides = nodes;
        slideIndex = 0;
        videoMode = true;
        cards = picker ? picker.querySelectorAll('.hero-slide-card') : [];
        onFirstSlideReady();
    }

    function mountVideos(list) {
        if (!list || !list.length) return false;
        var useMobile = mobileHero;
        var nodes = [];
        for (var i = 0; i < list.length; i++) {
            nodes.push(buildVideo(list[i], i, useMobile));
        }
        function appendNodes() {
            for (var k = 0; k < nodes.length; k++) {
                if (!nodes[k].parentNode) layer.appendChild(nodes[k]);
            }
        }
        if (mobileHero && hero.clientHeight < 8) {
            window.requestAnimationFrame(function () {
                appendNodes();
                afterMount(nodes);
            });
        } else {
            appendNodes();
            afterMount(nodes);
        }
        return true;
    }

    function afterMount(nodes) {
        var ready = nodes[0];
        if (!ready) return false;
        activateVideos(nodes);
        playSlide(ready, false);
        function kick() {
            playSlide(ready, false);
        }
        ready.addEventListener('loadeddata', kick, { once: true });
        ready.addEventListener('canplay', kick, { once: true });
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'visible') kick();
        });
        document.addEventListener(
            'touchstart',
            function () {
                kick();
            },
            { once: true, passive: true }
        );
    }

    function loadRsiVideos() {
        var api = (window.USS_API_BASE || '') + '/api/rsi/hero-videos';
        return fetch(api, { credentials: 'same-origin' })
            .then(function (res) {
                return res.ok ? res.json() : null;
            })
            .then(function (data) {
                var list = data && Array.isArray(data.videos) ? data.videos : [];
                if (!list.length) return;
                mountVideos(list.slice(0, 2));
            })
            .catch(function () {
                /* hero stays on solid background until videos load */
            });
    }

    loadRsiVideos();

    if (picker) {
        picker.addEventListener('click', function (ev) {
            var btn = ev.target.closest('.hero-slide-card');
            if (!btn) return;
            var idx = Number(btn.getAttribute('data-slide'));
            if (!Number.isFinite(idx)) return;
            showSlide(idx);
            slideStart = performance.now();
        });
    }

    function panPx() {
        return {
            x: curX * MAX_PAN_X,
            y: curY * MAX_PAN_Y,
        };
    }

    function applyTransform() {
        if (reduceMotion || mobileHero) {
            layer.style.transform = 'translate3d(0, 0, 0)';
            return;
        }
        var p = panPx();
        layer.style.transform =
            'translate3d(' + p.x.toFixed(2) + 'px, ' + p.y.toFixed(2) + 'px, 0)';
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
        if (reduceMotion || mobileHero) return;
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
})();
