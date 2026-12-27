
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
    var playlist = [];
    var videoEl = null;
    var videoAdvanceLock = 0;
    var webmOk = (function () {
        var probe = document.createElement('video');
        if (!probe.canPlayType) return false;
        return probe.canPlayType('video/webm') !== '';
    })();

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
            playSlide(videoEl, false);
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

    function pickSrc(item) {
        if (!item) return '';
        var mp4 = mobileHero ? item.mp4Mobile || item.mp4 : item.mp4;
        var webm = mobileHero ? item.webmMobile || item.webm : item.webm;
        return mp4 || webm || '';
    }

    function pickAltSrc(item, current) {
        if (!item) return '';
        var mp4 = mobileHero ? item.mp4Mobile || item.mp4 : item.mp4;
        var webm = mobileHero ? item.webmMobile || item.webm : item.webm;
        if (current && webm && current !== webm) return webm;
        if (current && mp4 && current !== mp4) return mp4;
        return '';
    }

    function ensureVideo() {
        if (videoEl) return videoEl;
        var existing =
            document.getElementById('heroBootVideo') ||
            (layer && layer.querySelector('video.hero-media__img'));
        if (existing) {
            videoEl = existing;
            slides = [existing];
            existing.addEventListener(
                'error',
                function () {
                    var alt = pickAltSrc(playlist[slideIndex] || playlist[0], existing.getAttribute('src'));
                    if (!alt) return;
                    existing.src = alt;
                    existing.load();
                    playSlide(existing, true);
                },
                { once: true }
            );
            return existing;
        }
        var video = document.createElement('video');
        video.className = 'hero-media__img is-active';
        video.setAttribute('muted', '');
        video.muted = true;
        video.defaultMuted = true;
        video.setAttribute('autoplay', '');
        video.autoplay = true;
        video.setAttribute('loop', '');
        video.loop = true;
        video.setAttribute('playsinline', 'true');
        video.setAttribute('webkit-playsinline', 'true');
        video.setAttribute('x5-playsinline', 'true');
        video.setAttribute('x5-video-player-type', 'h5');
        video.setAttribute('preload', 'auto');
        video.setAttribute('fetchpriority', 'high');
        video.setAttribute('disablepictureinpicture', '');
        video.playsInline = true;
        function restartOrNext() {
            if (!videoMode) return;
            var now = Date.now();
            if (now - videoAdvanceLock < 400) return;
            videoAdvanceLock = now;
            try {
                video.currentTime = 0;
            } catch (e) {
                /* ignore */
            }
            playSlide(video, true);
        }
        video.addEventListener('ended', restartOrNext);
        video.addEventListener('pause', function () {
            if (!videoMode || document.hidden) return;
            if (video.ended || (video.duration && video.currentTime >= video.duration - 0.08)) {
                restartOrNext();
            }
        });
        layer.appendChild(video);
        videoEl = video;
        slides = [video];
        return video;
    }

    function playIndex(idx, restart) {
        if (!playlist.length) return;
        var next = ((idx % playlist.length) + playlist.length) % playlist.length;
        var src = pickSrc(playlist[next]);
        if (!src) return;
        var video = ensureVideo();
        slideIndex = next;
        videoMode = true;
        video.loop = true;
        video.setAttribute('loop', '');
        var currentSrc = video.getAttribute('src') || video.currentSrc || '';
        var srcChanged = currentSrc !== src;
        if (srcChanged && !currentSrc) {
            video.src = src;
            video.addEventListener(
                'canplay',
                function () {
                    playSlide(video, true);
                },
                { once: true }
            );
            video.addEventListener(
                'error',
                function () {
                    var alt = pickAltSrc(playlist[next], video.getAttribute('src'));
                    if (!alt) return;
                    video.src = alt;
                    video.load();
                    playSlide(video, true);
                },
                { once: true }
            );
        }
        if (video.readyState >= 2) onFirstSlideReady();
        else {
            video.addEventListener('playing', onFirstSlideReady, { once: true });
            video.addEventListener('loadeddata', onFirstSlideReady, { once: true });
            setTimeout(onFirstSlideReady, 6000);
        }
        playSlide(video, restart && !srcChanged);
    }

    function mountVideos(list) {
        if (!list || !list.length) return false;
        playlist = list.slice(0, 2);
        function start() {
            playIndex(0, false);
            var video = videoEl;
            if (!video) return;
            function kick() {
                playSlide(video, false);
            }
            video.addEventListener('loadeddata', kick, { once: true });
            video.addEventListener('canplay', kick, { once: true });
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
        if (mobileHero && hero.clientHeight < 8) window.requestAnimationFrame(start);
        else start();
        return true;
    }

    function playlistKey(list) {
        return (list || [])
            .map(function (item) {
                return pickSrc(item);
            })
            .join('|');
    }

    function sanitizeList(list) {
        if (!Array.isArray(list)) return [];
        return list
            .filter(function (item) {
                return item && pickSrc(item).indexOf('https://media.robertsspaceindustries.com/') === 0;
            })
            .slice(0, 2);
    }

    function persistList(list, fetchedAt) {
        try {
            localStorage.setItem(
                'ussHeroVideos',
                JSON.stringify({ fetchedAt: fetchedAt || '', videos: list })
            );
        } catch (e) {
            /* ignore quota */
        }
    }

    function applyList(list, fetchedAt) {
        var next = sanitizeList(list);
        if (!next.length) return;
        var playing = videoEl && (videoEl.readyState >= 1 || videoEl.getAttribute('src'));
        if (playing) {
            playlist = next;
            if (fetchedAt) persistList(next, fetchedAt);
            if (!videoMode) {
                videoMode = true;
                slides = [videoEl];
                onFirstSlideReady();
            }
            return;
        }
        if (playlistKey(next) === playlistKey(playlist) && videoEl && videoEl.getAttribute('src')) {
            playlist = next;
            if (fetchedAt) persistList(next, fetchedAt);
            return;
        }
        mountVideos(next);
        if (fetchedAt) persistList(next, fetchedAt);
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
                applyList(list, data.fetchedAt);
            })
            .catch(function () {
                /* keep bootstrap playlist */
            });
    }

    applyList(window.USS_HERO_VIDEOS);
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
        if (reduceMotion || mobileHero || videoMode) {
            layer.style.transform = '';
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
        if (reduceMotion || mobileHero || videoMode) return;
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
