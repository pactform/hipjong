(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        var grid = document.querySelector('.collections-grid');
        var chips = document.querySelectorAll('.filter-chip');
        var sortSelect = document.getElementById('shop-sort');
        var resultCountEl = document.getElementById('shop-result-count');
        if (!grid || !chips.length || typeof window.HIPJONG_PRODUCTS === 'undefined') return;

        // Keep sticky toolbar flush beneath the existing navbar without modifying navbar
        var syncNavHeight = function () {
            var nav = document.querySelector('header.navbar');
            if (nav) {
                document.documentElement.style.setProperty('--shop-nav-h', nav.offsetHeight + 'px');
            }
        };
        syncNavHeight();
        window.addEventListener('resize', syncNavHeight, { passive: true });

        var chipToCategories = {
            'mahjong tables': ['mahjong tables'],
            'pool tables': ['billiard tables'],
            'poker tables': ['poker tables'],
            'roulette tables': ['roulette tables'],
            'foosball table': ['foosball tables']
        };
        var namedCategories = [
            'mahjong tables', 'billiard tables', 'poker tables',
            'roulette tables', 'foosball tables'
        ];

        function matchesCategory(productCat, chipLabel) {
            var cardCat = (productCat || '').toLowerCase();
            if (chipLabel === 'all tables') return true;
            if (chipLabel === 'other tables') return namedCategories.indexOf(cardCat) === -1;
            if (chipToCategories[chipLabel]) return chipToCategories[chipLabel].indexOf(cardCat) !== -1;
            return cardCat === chipLabel;
        }

        function displayCategory(rawCat) {
            if (!rawCat) return '';
            return rawCat.toLowerCase() === 'billiard tables' ? 'Pool Tables' : rawCat;
        }

        // Populate subtle counts on each filter chip
        Array.prototype.forEach.call(chips, function (chip) {
            var baseLabel = chip.dataset.filterLabel || chip.textContent.trim();
            chip.dataset.filterLabel = baseLabel;
            var labelLower = baseLabel.toLowerCase();
            var count = window.HIPJONG_PRODUCTS.filter(function (p) {
                return matchesCategory(p.category, labelLower);
            }).length;

            var existingCount = chip.querySelector('.chip-count');
            if (existingCount) {
                existingCount.textContent = count;
            } else {
                var span = document.createElement('span');
                span.className = 'chip-count';
                span.textContent = count;
                chip.appendChild(span);
            }
        });

        var currentFilterLabel = 'all tables';
        var currentSort = sortSelect ? sortSelect.value : 'featured';

        function buildCard(product) {
            var card = document.createElement('article');
            card.className = 'collection-card reveal-scale active';
            card.dataset.category = (product.category || '').toLowerCase();

            var hasOwnPhoto = Boolean(product.primaryImg);
            var images = [];

            if (hasOwnPhoto) {
                if (Array.isArray(product.galleryImgs) && product.galleryImgs.length) {
                    images = product.galleryImgs.filter(Boolean).slice(0, 4);
                } else {
                    images = [product.primaryImg];
                    if (product.hoverImg && product.hoverImg !== product.primaryImg) {
                        images.push(product.hoverImg);
                    }
                }
            }

            var imageHtml = '';
            var dotsHtml = '';

            if (images.length > 0) {
                images.forEach(function (src, i) {
                    imageHtml += '<img src="' + src + '" alt="' + product.name + (i === 0 ? '' : ' - view ' + (i + 1)) + '" class="card-photo' + (i === 0 ? ' is-active' : '') + '" loading="lazy" decoding="async">';
                });
                if (images.length > 1) {
                    dotsHtml = '<div class="card-dots" aria-hidden="true">';
                    images.forEach(function (_, i) {
                        dotsHtml += '<span class="card-dot' + (i === 0 ? ' is-active' : '') + '"></span>';
                    });
                    dotsHtml += '</div>';
                }
            } else {
                imageHtml = '<div class="card-photo photo-placeholder is-active" aria-hidden="true"><span>Photo Coming Soon</span></div>';
            }

            var productUrl = 'product.html?id=' + encodeURIComponent(product.id);
            var catLabel = displayCategory(product.category);

            card.innerHTML =
                '<a href="' + productUrl + '" class="card-image-wrapper" aria-label="View ' + product.name + '">' +
                    imageHtml +
                    dotsHtml +
                '</a>' +
                '<div class="card-info">' +
                    '<div class="card-info-top">' +
                        '<a href="' + productUrl + '" class="card-title-link">' +
                            '<h3>' + product.name + '</h3>' +
                        '</a>' +
                        '<span class="card-price">' + product.priceLabel + '</span>' +
                    '</div>' +
                    '<div class="card-info-bottom">' +
                        '<span class="card-category">' + catLabel + '</span>' +
                    '</div>' +
                '</div>';

            card.style.opacity = 1;
            card.style.transform = 'scale(1)';

            // Smooth hover preview & cycling across real product photos
            if (images.length > 1) {
                var photos = card.querySelectorAll('.card-photo');
                var dots = card.querySelectorAll('.card-dot');
                var activeIdx = 0;
                var hoverTimer = null;

                var setPhoto = function (nextIdx) {
                    photos[activeIdx].classList.remove('is-active');
                    if (dots[activeIdx]) dots[activeIdx].classList.remove('is-active');
                    activeIdx = nextIdx;
                    photos[activeIdx].classList.add('is-active');
                    if (dots[activeIdx]) dots[activeIdx].classList.add('is-active');
                };

                card.addEventListener('mouseenter', function () {
                    setPhoto(1 % photos.length);
                    hoverTimer = setInterval(function () {
                        setPhoto((activeIdx + 1) % photos.length);
                    }, 2200);
                });

                card.addEventListener('mouseleave', function () {
                    if (hoverTimer) {
                        clearInterval(hoverTimer);
                        hoverTimer = null;
                    }
                    setPhoto(0);
                });
            }

            return card;
        }

        function getSortedProducts(list, sortKey) {
            var copy = list.slice();
            if (sortKey === 'price-asc') {
                copy.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
            } else if (sortKey === 'price-desc') {
                copy.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
            } else if (sortKey === 'name-asc') {
                copy.sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
            }
            return copy;
        }

        function renderGrid() {
            var filtered = window.HIPJONG_PRODUCTS.filter(function (product) {
                return matchesCategory(product.category, currentFilterLabel);
            });
            var sorted = getSortedProducts(filtered, currentSort);

            grid.innerHTML = '';
            var frag = document.createDocumentFragment();
            sorted.forEach(function (product) {
                frag.appendChild(buildCard(product));
            });
            grid.appendChild(frag);

            if (resultCountEl) {
                var n = sorted.length;
                resultCountEl.textContent = n + (n === 1 ? ' piece' : ' pieces');
            }
        }

        Array.prototype.forEach.call(chips, function (chip) {
            chip.addEventListener('click', function () {
                Array.prototype.forEach.call(chips, function (c) {
                    c.classList.remove('is-active');
                    c.setAttribute('aria-pressed', 'false');
                });
                chip.classList.add('is-active');
                chip.setAttribute('aria-pressed', 'true');
                currentFilterLabel = (chip.dataset.filterLabel || chip.textContent).trim().toLowerCase();
                renderGrid();
            });
        });

        if (sortSelect) {
            sortSelect.addEventListener('change', function () {
                currentSort = sortSelect.value;
                renderGrid();
            });
        }

        // Initial category from URL (?cat=...)
        var catMap = {
            mahjong: 'mahjong tables',
            poker: 'poker tables',
            billiard: 'pool tables',
            pool: 'pool tables',
            roulette: 'roulette tables',
            foosball: 'foosball table',
            other: 'other tables'
        };
        var catParam = new URLSearchParams(window.location.search).get('cat');
        var targetLabel = catParam ? catMap[catParam.toLowerCase()] : null;

        var active = null;
        if (targetLabel) {
            active = Array.prototype.filter.call(chips, function (c) {
                return (c.dataset.filterLabel || c.textContent).trim().toLowerCase() === targetLabel;
            })[0];
        }
        active = active || document.querySelector('.filter-chip.is-active') || chips[0];

        Array.prototype.forEach.call(chips, function (c) {
            c.classList.remove('is-active');
            c.setAttribute('aria-pressed', 'false');
        });
        active.classList.add('is-active');
        active.setAttribute('aria-pressed', 'true');
        currentFilterLabel = (active.dataset.filterLabel || active.textContent).trim().toLowerCase();
        renderGrid();

        /* Floating back-to-top icon button for long catalog browsing */
        if (!document.querySelector('.hj-back-top')) {
            var topBtn = document.createElement('button');
            topBtn.type = 'button';
            topBtn.className = 'hj-back-top';
            topBtn.setAttribute('aria-label', 'Back to top');
            topBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
            topBtn.addEventListener('click', function () {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            document.body.appendChild(topBtn);

            var toggleTopBtn = function () {
                topBtn.classList.toggle('is-visible', window.scrollY > 600);
            };
            window.addEventListener('scroll', toggleTopBtn, { passive: true });
            toggleTopBtn();
        }
    });
})();
