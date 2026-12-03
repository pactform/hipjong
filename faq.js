(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        var tabs = document.querySelectorAll('.hj-faq-tab');
        var groups = document.querySelectorAll('.hj-faq-group');
        var items = document.querySelectorAll('.hj-faq-row');
        var searchInput = document.getElementById('hj-faq-search');
        var clearBtn = document.getElementById('hj-faq-clear');
        var emptyState = document.getElementById('hj-faq-empty');
        var resetBtn = document.getElementById('hj-faq-reset');
        var toggleAllBtn = document.getElementById('hj-faq-toggle-all');

        if (!groups.length) return;

        // Keep sticky filter bar & sidebar flush below the existing navbar
        var syncNavHeight = function () {
            var nav = document.querySelector('header.navbar');
            if (nav) {
                document.documentElement.style.setProperty('--faq-nav-h', nav.offsetHeight + 'px');
            }
        };
        syncNavHeight();
        window.addEventListener('resize', syncNavHeight, { passive: true });

        var activeCat = 'all';
        var query = '';

        function updateToggleAllLabel() {
            if (!toggleAllBtn) return;
            var visibleItems = Array.prototype.filter.call(items, function (item) {
                return !item.hidden && !item.closest('.hj-faq-group').hidden;
            });
            var allOpen = visibleItems.length > 0 && visibleItems.every(function (item) {
                return item.hasAttribute('open');
            });
            toggleAllBtn.textContent = allOpen ? 'Collapse all questions' : 'Expand all questions';
        }

        function applyFilters() {
            var q = query.trim().toLowerCase();
            var visibleTotal = 0;

            Array.prototype.forEach.call(groups, function (group) {
                var groupCat = group.dataset.category;
                var catMatches = (activeCat === 'all' || groupCat === activeCat);
                var groupItems = group.querySelectorAll('.hj-faq-row');
                var visibleInGroup = 0;

                Array.prototype.forEach.call(groupItems, function (item) {
                    var text = item.textContent.toLowerCase();
                    var matches = catMatches && (!q || text.indexOf(q) !== -1);
                    item.hidden = !matches;
                    if (matches) {
                        visibleInGroup++;
                        visibleTotal++;
                        if (q) item.setAttribute('open', '');
                    }
                });

                group.hidden = visibleInGroup === 0;
            });

            if (emptyState) {
                emptyState.hidden = visibleTotal > 0;
            }
            if (clearBtn) {
                clearBtn.classList.toggle('is-visible', q.length > 0);
            }
            updateToggleAllLabel();
        }

        Array.prototype.forEach.call(tabs, function (tab) {
            tab.addEventListener('click', function () {
                Array.prototype.forEach.call(tabs, function (t) {
                    t.classList.remove('is-active');
                    t.setAttribute('aria-pressed', 'false');
                });
                tab.classList.add('is-active');
                tab.setAttribute('aria-pressed', 'true');
                activeCat = tab.dataset.category || 'all';
                applyFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', function () {
                query = searchInput.value;
                applyFilters();
            });
        }

        function resetFilters() {
            query = '';
            activeCat = 'all';
            if (searchInput) searchInput.value = '';
            Array.prototype.forEach.call(tabs, function (t) {
                var isAll = t.dataset.category === 'all';
                t.classList.toggle('is-active', isAll);
                t.setAttribute('aria-pressed', isAll ? 'true' : 'false');
            });
            applyFilters();
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                query = '';
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                applyFilters();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', resetFilters);
        }

        if (toggleAllBtn) {
            toggleAllBtn.addEventListener('click', function () {
                var visibleItems = Array.prototype.filter.call(items, function (item) {
                    return !item.hidden && !item.closest('.hj-faq-group').hidden;
                });
                var allOpen = visibleItems.length > 0 && visibleItems.every(function (item) {
                    return item.hasAttribute('open');
                });
                visibleItems.forEach(function (item) {
                    if (allOpen) item.removeAttribute('open');
                    else item.setAttribute('open', '');
                });
                updateToggleAllLabel();
            });
        }

        Array.prototype.forEach.call(items, function (item) {
            item.addEventListener('toggle', updateToggleAllLabel);
        });

        updateToggleAllLabel();
    });
})();
