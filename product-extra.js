(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    function escapeHtml(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
        });
    }

    function renderThumbs(product) {
        var wrap = document.getElementById('product-thumbs');
        var mainImg = document.getElementById('product-image');
        if (!wrap || !mainImg) return;

        var images;
        if (Array.isArray(product.galleryImgs) && product.galleryImgs.length) {
            images = product.galleryImgs.filter(Boolean).slice(0, 4);
        } else if (product.primaryImg) {
            images = [product.primaryImg];
            if (product.hoverImg && product.hoverImg !== product.primaryImg) {
                images.push(product.hoverImg);
            }
        } else {
            images = [];
        }

        wrap.innerHTML = '';
        if (images.length <= 1) {
            wrap.style.display = 'none';
            return;
        }

        images.forEach(function (src, i) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = i === 0 ? 'active' : '';
            btn.setAttribute('aria-label', 'View photo ' + (i + 1));
            btn.innerHTML = '<img src="' + escapeHtml(src) + '" alt="">';
            btn.addEventListener('click', function () {
                mainImg.style.opacity = '0.35';
                setTimeout(function () {
                    mainImg.src = src;
                    mainImg.style.opacity = '1';
                }, 90);
                wrap.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
            });
            wrap.appendChild(btn);
        });
    }

    function renderRelated(product) {
        var container = document.getElementById('related-products');
        if (!container || typeof window.HIPJONG_PRODUCTS === 'undefined') return;

        var related = window.HIPJONG_PRODUCTS.filter(function (p) {
            return p.id !== product.id && p.category === product.category;
        });

        if (related.length < 4) {
            var others = window.HIPJONG_PRODUCTS.filter(function (p) {
                return p.id !== product.id && p.category !== product.category;
            });
            related = related.concat(others);
        }

        related = related.slice(0, 4);
        if (!related.length) return;

        var html =
            '<div class="hj-related-head">' +
                '<h2>You might also like</h2>' +
                '<a href="shop.html" class="hj-related-all">View all tables &rarr;</a>' +
            '</div>' +
            '<div class="hj-related-grid">';

        related.forEach(function (p) {
            var thumbHtml = p.primaryImg
                ? '<div class="hj-related-img"><img src="' + escapeHtml(p.primaryImg) + '" alt="' + escapeHtml(p.name) + '" loading="lazy" decoding="async"></div>'
                : '<div class="hj-related-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>';

            html +=
                '<a class="hj-related-card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
                    thumbHtml +
                    '<div class="hj-related-card-body">' +
                        '<div class="hj-related-card-name">' + escapeHtml(p.name) + '</div>' +
                        '<div class="hj-related-card-price">' + escapeHtml(p.priceLabel) + '</div>' +
                    '</div>' +
                '</a>';
        });

        html += '</div>';
        container.innerHTML = html;
    }

    ready(function () {
        // Keep sticky gallery offset cleanly below existing navbar
        var syncNavHeight = function () {
            var nav = document.querySelector('header.navbar');
            if (nav) {
                document.documentElement.style.setProperty('--prod-nav-h', nav.offsetHeight + 'px');
            }
        };
        syncNavHeight();
        window.addEventListener('resize', syncNavHeight, { passive: true });

        if (typeof window.HIPJONG_PRODUCTS === 'undefined') return;
        var params = new URLSearchParams(window.location.search);
        var id = params.get('id');
        var product = window.HIPJONG_PRODUCTS.find(function (p) { return p.id === id; });
        if (!product) return;

        renderThumbs(product);
        renderRelated(product);
    });
})();
