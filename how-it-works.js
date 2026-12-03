(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function pickSign() {
        return Math.random() < 0.5 ? -1 : 1;
    }

    // Generate a unique, randomized 3D Mahjong entrance preset per tile on every load
    function assignRandomEntrance(step, tile, index, presetName) {
        var dir = pickSign();
        var cfg;

        switch (presetName) {
            case 'toss':
                cfg = {
                    x: rand(45, 95) * dir,
                    y: rand(-85, -45),
                    z: rand(60, 120),
                    rx: rand(120, 240) * pickSign(),
                    ry: rand(220, 380) * dir,
                    rz: rand(18, 42) * dir,
                    scale: rand(0.68, 0.85),
                    dur: rand(0.95, 1.25)
                };
                break;
            case 'drop':
                cfg = {
                    x: rand(-28, 28),
                    y: rand(-110, -70),
                    z: rand(90, 150),
                    rx: rand(-85, -45),
                    ry: rand(-45, 45),
                    rz: rand(-30, 30),
                    scale: rand(1.12, 1.28),
                    dur: rand(0.85, 1.1)
                };
                break;
            case 'spin-deal':
                cfg = {
                    x: rand(65, 120) * dir,
                    y: rand(-20, 20),
                    z: rand(20, 60),
                    rx: rand(-25, 35),
                    ry: rand(420, 620) * dir,
                    rz: rand(-18, 18),
                    scale: rand(0.75, 0.9),
                    dur: rand(1.05, 1.35)
                };
                break;
            case 'tumble':
                cfg = {
                    x: rand(-40, 40),
                    y: rand(55, 95) * pickSign(),
                    z: rand(30, 80),
                    rx: rand(310, 460) * pickSign(),
                    ry: rand(-140, 140),
                    rz: rand(20, 48) * dir,
                    scale: rand(0.7, 0.85),
                    dur: rand(1.0, 1.3)
                };
                break;
            case 'slide-flip':
                cfg = {
                    x: rand(-30, 30),
                    y: rand(60, 95),
                    z: rand(-40, 20),
                    rx: rand(-25, 25),
                    ry: 180 * dir + rand(-25, 25),
                    rz: rand(-16, 16),
                    scale: rand(0.82, 0.94),
                    dur: rand(0.9, 1.15)
                };
                break;
            default: // 'corkscrew'
                cfg = {
                    x: rand(-55, 55),
                    y: rand(-50, 50),
                    z: rand(-150, -90),
                    rx: rand(160, 280) * pickSign(),
                    ry: rand(260, 440) * dir,
                    rz: rand(35, 75) * dir,
                    scale: rand(0.5, 0.68),
                    dur: rand(1.05, 1.35)
                };
                break;
        }

        var delay = Math.round(index * 45 + rand(0, 140));
        step.style.setProperty('--ent-delay', delay + 'ms');
        step.style.setProperty('--ent-dur', cfg.dur.toFixed(2) + 's');
        tile.style.setProperty('--ent-x', cfg.x.toFixed(1) + 'px');
        tile.style.setProperty('--ent-y', cfg.y.toFixed(1) + 'px');
        tile.style.setProperty('--ent-z', cfg.z.toFixed(1) + 'px');
        tile.style.setProperty('--ent-rx', cfg.rx.toFixed(1) + 'deg');
        tile.style.setProperty('--ent-ry', cfg.ry.toFixed(1) + 'deg');
        tile.style.setProperty('--ent-rz', cfg.rz.toFixed(1) + 'deg');
        tile.style.setProperty('--ent-scale', cfg.scale.toFixed(2));

        return { totalMs: Math.round(cfg.dur * 1000) + delay + 80 };
    }

    ready(function () {
        var steps = document.querySelectorAll('.hiw-step');
        if (!steps.length) return;

        var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Shuffle the 6 entrance archetypes so all 5 tiles get varied, unpredictable moves each load
        var presets = ['toss', 'drop', 'spin-deal', 'tumble', 'slide-flip', 'corkscrew'];
        for (var i = presets.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = presets[i];
            presets[i] = presets[j];
            presets[j] = tmp;
        }

        // 1. Randomized scroll-triggered 3D Mahjong tile entrance
        if (reducedMotion || !('IntersectionObserver' in window)) {
            steps.forEach(function (step) { step.classList.add('is-dealt'); });
        } else {
            var timings = new WeakMap();

            steps.forEach(function (step, index) {
                var tile = step.querySelector('.hiw-tile-3d');
                if (tile) {
                    timings.set(step, assignRandomEntrance(step, tile, index, presets[index % presets.length]));
                }
            });

            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var step = entry.target;
                    var info = timings.get(step) || { totalMs: 1200 };

                    step.classList.add('is-dealing');
                    // Trigger on next frame so the starting randomized transform is committed first
                    requestAnimationFrame(function () {
                        requestAnimationFrame(function () {
                            step.classList.add('is-dealt');
                        });
                    });

                    setTimeout(function () {
                        step.classList.remove('is-dealing');
                    }, info.totalMs);

                    observer.unobserve(step);
                });
            }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });

            steps.forEach(function (step) { observer.observe(step); });
        }

        // 2. Interactive click-to-flip 360° + subtle pointer-driven 3D tilt
        steps.forEach(function (step) {
            var stage = step.querySelector('.hiw-tile-stage');
            var tile = step.querySelector('.hiw-tile-3d');
            if (!stage || !tile) return;

            stage.addEventListener('click', function () {
                if (reducedMotion || stage.classList.contains('is-spinning')) return;
                stage.classList.add('is-spinning');
                setTimeout(function () {
                    stage.classList.remove('is-spinning');
                }, 920);
            });

            if (!reducedMotion) {
                step.addEventListener('mousemove', function (e) {
                    if (stage.classList.contains('is-spinning') || step.classList.contains('is-dealing')) return;
                    var rect = stage.getBoundingClientRect();
                    var cx = rect.left + rect.width / 2;
                    var cy = rect.top + rect.height / 2;
                    var dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 140));
                    var dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 140));

                    stage.style.setProperty('--tilt-x', (12 - dy * 14).toFixed(1) + 'deg');
                    stage.style.setProperty('--tilt-y', (-22 + dx * 20).toFixed(1) + 'deg');
                });

                step.addEventListener('mouseleave', function () {
                    stage.style.setProperty('--tilt-x', '12deg');
                    stage.style.setProperty('--tilt-y', '-22deg');
                });
            }
        });
    });
})();
