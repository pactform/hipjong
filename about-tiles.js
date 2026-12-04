/**
 * Interactive 3D Mahjong Tiles for about.html
 * - Smooth pointer-tracking 3D rotation to inspect the thick two-tone tile body
 * - Click / tap / keyboard (Enter, Space) to flip 180deg and reveal the lacquered back
 * - Respects prefers-reduced-motion and touch-only devices
 */
(function () {
    'use strict';

    const stages = document.querySelectorAll('[data-mj-tile]');
    if (!stages.length) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

    const REST_RX = 12;
    const REST_RY = -28;
    const MAX_TILT_X = 20;
    const MAX_TILT_Y = 34;

    stages.forEach((stage) => {
        const tile = stage.querySelector('.mj-tile');
        const shadow = stage.querySelector('.mj-shadow');
        const glare = stage.querySelector('.mj-glare');
        if (!tile) return;

        let flipTimer = null;

        function resetTilt() {
            stage.classList.remove('is-hovering');
            tile.style.setProperty('--rx', REST_RX + 'deg');
            tile.style.setProperty('--ry', REST_RY + 'deg');
            tile.style.setProperty('--lift', '0px');
            if (shadow) {
                shadow.style.setProperty('--sx', '12px');
                shadow.style.setProperty('--sy', '4px');
                shadow.style.setProperty('--ss', '1');
            }
            if (glare) {
                glare.style.setProperty('--mx', '28%');
                glare.style.setProperty('--my', '20%');
            }
        }

        function toggleFlip() {
            const flipped = tile.classList.toggle('is-flipped');
            tile.setAttribute('aria-pressed', flipped ? 'true' : 'false');

            tile.classList.add('is-flipping');
            clearTimeout(flipTimer);
            flipTimer = setTimeout(() => {
                tile.classList.remove('is-flipping');
            }, 720);
        }

        if (canHover.matches && !prefersReducedMotion.matches) {
            stage.addEventListener('pointerenter', (e) => {
                if (e.pointerType !== 'mouse') return;
                stage.classList.add('is-hovering');
            });

            stage.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse' || prefersReducedMotion.matches) return;
                const rect = stage.getBoundingClientRect();
                const px = (e.clientX - rect.left) / rect.width;   // 0..1
                const py = (e.clientY - rect.top) / rect.height;   // 0..1
                const nx = (px - 0.5) * 2;                         // -1..1
                const ny = (py - 0.5) * 2;                         // -1..1

                const isFlipped = tile.classList.contains('is-flipped');
                const rx = (-ny * MAX_TILT_X + 6).toFixed(2);
                const ry = ((isFlipped ? -nx : nx) * MAX_TILT_Y - 10).toFixed(2);

                tile.style.setProperty('--rx', rx + 'deg');
                tile.style.setProperty('--ry', ry + 'deg');
                tile.style.setProperty('--lift', '-10px');

                if (shadow) {
                    const sx = (-nx * 14 + 8).toFixed(1);
                    const sy = (10).toFixed(1);
                    shadow.style.setProperty('--sx', sx + 'px');
                    shadow.style.setProperty('--sy', sy + 'px');
                    shadow.style.setProperty('--ss', '0.88');
                }

                if (glare) {
                    glare.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
                    glare.style.setProperty('--my', (py * 100).toFixed(1) + '%');
                }
            });

            stage.addEventListener('pointerleave', () => {
                resetTilt();
            });
        }

        tile.addEventListener('click', () => {
            toggleFlip();
        });

        tile.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFlip();
            }
        });
    });
})();
