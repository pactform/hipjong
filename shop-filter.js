(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(function () {
        var grid = document.querySelector('.collections-grid');
        var chips = document.querySelectorAll('.filter-chip');
        if (!grid || !chips.length || typeof window.HIPJONG_PRODUCTS === 'undefined') return;

        // 1. Kosongkan grid HTML statis dan buat ulang dari Data
        grid.innerHTML = ''; 

        window.HIPJONG_PRODUCTS.forEach(function(product) {
            var card = document.createElement('div');
            card.className = 'collection-card reveal-scale';
            card.dataset.category = product.category.toLowerCase();

            // Produk dianggap "punya foto sendiri" kalau primaryImg diisi.
            // Produk yang belum punya foto cukup dikosongkan primaryImg-nya
            // di product-data.js (primaryImg: "") - otomatis full placeholder di sini.
            var hasOwnPhoto = Boolean(product.primaryImg);
            var TOTAL_SLOTS = 4;
            var imageHtml;

            if (hasOwnPhoto) {
                var images;
                if (Array.isArray(product.galleryImgs) && product.galleryImgs.length) {
                    images = product.galleryImgs.slice(0, TOTAL_SLOTS);
                } else {
                    images = [product.primaryImg];
                    if (product.hoverImg && product.hoverImg !== product.primaryImg) {
                        images.push(product.hoverImg);
                    }
                }

                imageHtml = '';
                images.forEach(function (src, i) {
                    imageHtml += '<img src="' + src + '" alt="' + product.name + (i === 0 ? '' : ' - view ' + (i + 1)) + '" class="card-photo' + (i === 0 ? ' is-active' : '') + '" loading="lazy" decoding="async">';
                });
                for (var i = images.length; i < TOTAL_SLOTS; i++) {
                    imageHtml += '<div class="card-photo photo-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>';
                }
            } else {
                imageHtml =
                    '<div class="card-photo photo-placeholder is-active" aria-hidden="true"><span>Photo Coming Soon</span></div>' +
                    '<div class="card-photo photo-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>' +
                    '<div class="card-photo photo-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>' +
                    '<div class="card-photo photo-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>';
            }

            card.innerHTML = 
                '<a href="product.html?id=' + encodeURIComponent(product.id) + '" class="card-image-wrapper" aria-label="View ' + product.name + '">' +
                    imageHtml +
                '</a>' +
                '<div class="card-info">' +
                    '<a href="product.html?id=' + encodeURIComponent(product.id) + '" class="card-text">' +
                        '<h3>' + product.name + '</h3>' +
                        '<span class="card-price">' + product.priceLabel + '</span>' +
                    '</a>' +
                    '<a href="product.html?id=' + encodeURIComponent(product.id) + '" class="card-arrow-btn ' + product.arrowColor + '" aria-label="View ' + product.name + '">&rarr;</a>' +
                '</div>';
            
            grid.appendChild(card);
            card.classList.add('active');
            card.style.opacity = 1;
            card.style.transform = 'scale(1)';
        });

        var cards = grid.querySelectorAll('.collection-card');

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

        function applyFilter(chip) {
            var label = chip.textContent.trim().toLowerCase();

            Array.prototype.forEach.call(cards, function (card) {
                var cardCat = card.dataset.category;
                var show;
                if (label === 'all tables') {
                    show = true;
                } else if (label === 'other tables') {
                    show = namedCategories.indexOf(cardCat) === -1;
                } else if (chipToCategories[label]) {
                    show = chipToCategories[label].indexOf(cardCat) !== -1;
                } else {
                    show = cardCat === label;
                }
                card.style.display = show ? '' : 'none';
            });
        }

        Array.prototype.forEach.call(chips, function (chip) {
            chip.addEventListener('click', function () {
                // Pindahkan class is-active
                Array.prototype.forEach.call(chips, function (c) { c.classList.remove('is-active'); });
                chip.classList.add('is-active');
                
                applyFilter(chip);
            });
        });

        // Terapkan filter awal — cek dulu apakah datang dari link kategori (?cat=...)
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
                return c.textContent.trim().toLowerCase() === targetLabel;
            })[0];
        }
        active = active || document.querySelector('.filter-chip.is-active') || chips[0];

        Array.prototype.forEach.call(chips, function (c) { c.classList.remove('is-active'); });
        active.classList.add('is-active');
        applyFilter(active);

        /* Floating back-to-top icon button for long catalog browsing */
        if (!document.querySelector('.hj-back-top')) {
            var topBtn = document.createElement('button');
            topBtn.type = 'button';
            topBtn.className = 'hj-back-top';
            topBtn.setAttribute('aria-label', 'Back to top');
            topBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>';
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