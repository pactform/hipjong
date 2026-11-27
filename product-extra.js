(function () {
    'use strict';

    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    function injectStyle() {
        if (document.getElementById('hj-product-extra-style')) return;
        var css = ''
            + '#product-thumbs{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:.75rem;}'
            + '#product-thumbs button{width:68px;height:54px;padding:4px;border-radius:0;'
            + 'overflow:hidden;cursor:pointer;background:var(--cream,#F8F6F0);'
            + 'border:1.5px solid #E8E4DC;transition:border-color .2s ease;}'
            + '#product-thumbs button.active{border-color:var(--brand-green,#204C39);}'
            + '#product-thumbs button:hover:not(:disabled){border-color:var(--brand-green,#204C39);}'
            + '#product-thumbs img{width:100%;height:100%;object-fit:contain;display:block;mix-blend-mode:multiply;}'
            + '#product-thumbs button.thumb-placeholder{cursor:default;display:flex;padding:0;'
            + 'align-items:center;justify-content:center;'
            + 'background:repeating-linear-gradient(45deg,#EDE9E0,#EDE9E0 6px,#E4DFD4 6px,#E4DFD4 12px);'
            + 'border:1px dashed #B9B2A4;}'
            + '#product-thumbs button.thumb-placeholder span{font-size:.55rem;font-weight:500;'
            + 'color:#7A7365;text-align:center;line-height:1.2;padding:0 .2rem;}'
            + '#related-products{margin-top:clamp(3rem,6vw,5rem);}'
            + '#related-products h2{font-family:var(--font-display,inherit);'
            + 'font-size:clamp(1.3rem,2.4vw,1.7rem);font-weight:500;'
            + 'color:var(--text-dark,#221A15);margin-bottom:1.25rem;}'
            + '.hj-related-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));'
            + 'gap:1.25rem;}'
            + '.hj-related-card{display:block;text-decoration:none;color:inherit;'
            + 'border:1px solid var(--border-color,#D6D2CA);border-radius:0;overflow:hidden;background:var(--white,#fff);}'
            + '.hj-related-img{width:100%;aspect-ratio:4/3;background:var(--cream,#F8F6F0);'
            + 'padding:.65rem;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #EFECE6;}'
            + '.hj-related-img img{width:100%;height:100%;object-fit:contain;background:transparent;'
            + 'mix-blend-mode:multiply;display:block;}'
            + '.hj-related-placeholder{width:100%;aspect-ratio:4/3;display:flex;'
            + 'align-items:center;justify-content:center;'
            + 'background:repeating-linear-gradient(45deg,#EDE9E0,#EDE9E0 8px,#E4DFD4 8px,#E4DFD4 16px);'
            + 'border-bottom:1px dashed #B9B2A4;}'
            + '.hj-related-placeholder span{font-size:.75rem;font-weight:500;color:#7A7365;}'
            + '.hj-related-card-body{padding:.85rem 1rem;}'
            + '.hj-related-card-name{font-family:var(--font-display,inherit);font-weight:500;'
            + 'font-size:.95rem;color:var(--text-dark,#221A15);}'
            + '.hj-related-card-price{font-size:.85rem;color:var(--brand-red,#AF3E2B);margin-top:.2rem;}';
        var styleEl = document.createElement('style');
        styleEl.id = 'hj-product-extra-style';
        styleEl.textContent = css;
        document.head.appendChild(styleEl);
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
            images = product.galleryImgs.slice(0, 4);
        } else if (product.primaryImg) {
            images = [product.primaryImg];
            if (product.hoverImg && product.hoverImg !== product.primaryImg) {
                images.push(product.hoverImg);
            }
        } else {
            images = [];
        }

        var TOTAL_SLOTS = 4;

        wrap.innerHTML = '';
        images.forEach(function (src, i) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'active-check' + (i === 0 ? ' active' : '');
            btn.setAttribute('aria-label', 'View photo ' + (i + 1));
            btn.innerHTML = '<img src="' + escapeHtml(src) + '" alt="">';
            btn.addEventListener('click', function () {
                mainImg.src = src;
                wrap.querySelectorAll('button').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
            });
            wrap.appendChild(btn);
        });

        for (var i = images.length; i < TOTAL_SLOTS; i++) {
            var placeholder = document.createElement('button');
            placeholder.type = 'button';
            placeholder.className = 'thumb-placeholder';
            placeholder.disabled = true;
            placeholder.setAttribute('aria-hidden', 'true');
            placeholder.innerHTML = '<span>Coming Soon</span>';
            wrap.appendChild(placeholder);
        }
    }

    function renderRelated(product) {
        var container = document.getElementById('related-products');
        if (!container || typeof window.HIPJONG_PRODUCTS === 'undefined') return;


        var related = window.HIPJONG_PRODUCTS.filter(function (p) {
            return p.id !== product.id && p.category === product.category;
        });

        if (!related.length) {
            related = window.HIPJONG_PRODUCTS.filter(function (p) { return p.id !== product.id; });
        }
        

        related = related.slice(0, 3);


        var isRouletteIncluded = related.some(function(p) { return p.id === "5"; });
        var rouletteTable = null;
        if (product.id !== "5" && !isRouletteIncluded) {
            rouletteTable = window.HIPJONG_PRODUCTS.find(function (p) { return p.id === "5"; });
        }

        if (!related.length && !rouletteTable) return;


        var html = '<h2>You might also like</h2><div class="hj-related-grid">';
        related.forEach(function (p) {
            var thumbHtml = p.primaryImg
                ? '<div class="hj-related-img"><img src="' + escapeHtml(p.primaryImg) + '" alt="' + escapeHtml(p.name) + '"></div>'
                : '<div class="hj-related-placeholder" aria-hidden="true"><span>Photo Coming Soon</span></div>';
            html += '<a class="hj-related-card" href="product.html?id=' + encodeURIComponent(p.id) + '">'
                + thumbHtml
                + '<div class="hj-related-card-body">'
                + '<div class="hj-related-card-name">' + escapeHtml(p.name) + '</div>'
                + '<div class="hj-related-card-price">' + escapeHtml(p.priceLabel) + '</div>'
                + '</div></a>';
        });
        html += '</div>';


        if (rouletteTable) {
            html += '<h3 style="font-family: var(--font-display, inherit); font-size: 1.1rem; font-weight: 500; color: var(--text-muted, #595552); margin: 2.5rem 0 1.25rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color, #D6D2CA);">Or try something different</h3>';
            html += '<div class="hj-related-grid">';
            html += '<a class="hj-related-card" style="border-color: var(--brand-green, #204C39); border-width: 2px;" href="product.html?id=' + encodeURIComponent(rouletteTable.id) + '">'
                + '<div class="hj-related-img"><img src="' + escapeHtml(rouletteTable.primaryImg) + '" alt="' + escapeHtml(rouletteTable.name) + '"></div>'
                + '<div class="hj-related-card-body">'
                + '<div class="hj-related-card-name">' + escapeHtml(rouletteTable.name) + '</div>'
                + '<div class="hj-related-card-price">' + escapeHtml(rouletteTable.priceLabel) + '</div>'
                + '</div></a>';
            html += '</div>';
        }

        container.innerHTML = html;
    }

    ready(function () {
        if (typeof window.HIPJONG_PRODUCTS === 'undefined') return;
        var params = new URLSearchParams(window.location.search);
        var id = params.get('id');
        var product = window.HIPJONG_PRODUCTS.find(function (p) { return p.id === id; });
        if (!product) return;

        injectStyle();
        renderThumbs(product);
        renderRelated(product);
    });
})();