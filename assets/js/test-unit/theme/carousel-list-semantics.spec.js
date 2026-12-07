const fs = require('fs');
const path = require('path');
const footer = fs.readFileSync(path.resolve(__dirname, '../../../../templates/aoc-custom/components/js/footer-scripts.html'), 'utf8');
const script = [...footer.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
    .map(match => match[1]).find(text => text.includes('function fixSlickListAccessibility()'));

describe('Existing Slick accessibility owner', () => {
    let originalObserver;
    let originalAnimationFrame;
    let callback;
    let observers;

    beforeEach(() => {
        originalObserver = global.MutationObserver;
        originalAnimationFrame = global.requestAnimationFrame;
        observers = 0;
        global.MutationObserver = class {
            constructor(handler) { callback = handler; observers += 1; }
            observe() {}
        };
        global.requestAnimationFrame = fn => fn();
    });

    afterEach(() => {
        global.MutationObserver = originalObserver;
        global.requestAnimationFrame = originalAnimationFrame;
        document.body.innerHTML = '';
    });

    const initialize = () => {
        // Execute the actual existing footer block, without introducing a
        // second implementation of its selectors or accessibility behavior.
        new Function(script)(); // eslint-disable-line no-new-func
        if (document.readyState === 'loading') document.dispatchEvent(new Event('DOMContentLoaded'));
    };

    it('repairs section carousel list items and retains an existing region name', () => {
        document.body.innerHTML = '<section class="productCarousel" role="region" aria-label="Category products"><div class="slick-list"><div class="slick-track"><li class="slick-slide"><a href="/scope-rings/">Scope rings</a></li></div></div></section>';
        initialize();
        expect(document.querySelector('section').getAttribute('role')).toBe('region');
        expect(document.querySelector('section').getAttribute('aria-label')).toBe('Category products');
        expect(document.querySelector('.slick-track').getAttribute('role')).toBe('list');
        expect(document.querySelector('li').getAttribute('role')).toBe('listitem');
        expect(observers).toBe(1);
    });

    it('preserves the original UL wrapper repair', () => {
        document.body.innerHTML = '<ul class="productGrid"><div class="slick-list"><div class="slick-track"><li class="product slick-slide">Product</li></div></div></ul>';
        initialize();
        expect(document.querySelector('ul').getAttribute('role')).toBe('presentation');
        expect(document.querySelector('.slick-list').getAttribute('role')).toBe('presentation');
        expect(document.querySelector('.slick-track').getAttribute('role')).toBe('list');
    });

    it('uses the same observer to repair asynchronously inserted section slides', () => {
        document.body.innerHTML = '<section class="productCarousel"></section>';
        initialize();
        document.querySelector('section').innerHTML = '<div class="slick-list"><div class="slick-track"><li class="slick-slide">Loaded product</li></div></div>';
        callback([{ addedNodes: [document.querySelector('.slick-list')] }]);
        expect(document.querySelector('.slick-track').getAttribute('role')).toBe('list');
        expect(document.querySelector('li').getAttribute('role')).toBe('listitem');
        expect(observers).toBe(1);
    });

    it('keeps original LI semantics through Slick row wrappers', () => {
        document.body.innerHTML = '<ul class="productGrid"><div class="slick-list"><div class="slick-track"><div class="slick-slide" role="tabpanel" tabindex="-1" aria-describedby="dot1" aria-hidden="false"><div><li class="product"><a id="product-link" href="/scope-rings/">Product</a></li></div></div></div></div></ul>';
        const link = document.querySelector('#product-link');
        initialize();
        expect(document.querySelector('.slick-track').getAttribute('role')).toBe('presentation');
        expect(document.querySelector('.slick-slide').getAttribute('role')).toBe('tabpanel');
        expect(document.querySelector('.slick-slide').getAttribute('tabindex')).toBe('-1');
        expect(document.querySelector('.slick-slide').getAttribute('aria-describedby')).toBe('dot1');
        expect(document.querySelector('li').parentElement.getAttribute('role')).toBe('list');
        expect(document.querySelector('li').getAttribute('role')).toBe('listitem');
        expect(document.querySelector('#product-link')).toBe(link);
        expect(document.querySelector('.slick-slide').getAttribute('aria-hidden')).toBe('false');
    });

    it('repairs Slick role resets without repeatedly rewriting already-correct attributes', () => {
        document.body.innerHTML = '<section class="productCarousel"><div class="slick-list"><div class="slick-track"><li class="slick-slide">Product</li></div></div></section>';
        initialize();
        const slide = document.querySelector('li');
        slide.setAttribute('role', 'tabpanel');
        callback([{type:'attributes',attributeName:'role',addedNodes:[]}]);
        expect(slide.getAttribute('role')).toBe('listitem');
        const writes = jest.spyOn(slide, 'setAttribute');
        callback([{type:'attributes',attributeName:'role',addedNodes:[]}]);
        expect(writes).not.toHaveBeenCalled();
        expect(observers).toBe(1);
    });
});
