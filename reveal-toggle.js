/* =========================================================
   reveal-toggle.js
   Additive script — loaded AFTER script.js so it never edits,
   overrides, or removes any existing behaviour or file.

   What it does:
   Every element already using the site's .reveal / .reveal-left
   / .reveal-right / .reveal-scale system (used for both text
   and photos across the site) currently only fades IN once,
   the first time it scrolls into view, and then stays visible
   forever.

   This script keeps observing those same elements for the
   whole life of the page, so the "active" class (which is what
   style.css uses to show/hide them) gets toggled every time an
   element enters OR leaves the viewport, each with a short
   pause instead of happening instantly:
     - scrolls into view    -> waits ENTER_DELAY, then fades in
       (active added)
     - scrolls out of view  -> waits EXIT_DELAY, then fades out
       (active removed)
     - either timer is cancelled if the element crosses back
       before it fires, so a quick back-and-forth scroll
       doesn't cause flicker

   No HTML structure, classes, or other stylesheets/scripts are
   changed — this only toggles the same "active" class the site
   already relies on.
========================================================= */
(function () {
    'use strict';

    if (!('IntersectionObserver' in window)) return;

    // How long (ms) an element must stay IN view before it fades in.
    var ENTER_DELAY = 30;

    var prefersReducedMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setup() {
        var targets = document.querySelectorAll(
            '.reveal, .reveal-left, .reveal-right, .reveal-scale'
        );
        if (!targets.length) return;

        // Respect reduced-motion users: just show everything, no toggling.
        if (prefersReducedMotion) {
            targets.forEach(function (el) { el.classList.add('active'); });
            return;
        }

        // Immediately reveal elements already visible in the initial viewport
        targets.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && r.bottom > 0) {
                el.classList.add('active');
            }
        });

        var pendingTimers = new WeakMap();

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var el = entry.target;
                var timer = pendingTimers.get(el);

                if (timer) {
                    clearTimeout(timer);
                    pendingTimers.delete(el);
                }

                if (entry.isIntersecting) {
                    timer = window.setTimeout(function () {
                        el.classList.add('active');
                        pendingTimers.delete(el);
                        observer.unobserve(el);
                    }, ENTER_DELAY);
                    pendingTimers.set(el, timer);
                }
            });
        }, {
            root: null,
            rootMargin: '0px 0px -2% 0px',
            threshold: 0.04
        });

        targets.forEach(function (el) {
            if (!el.classList.contains('active')) {
                observer.observe(el);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setup);
    } else {
        setup();
    }
})();
