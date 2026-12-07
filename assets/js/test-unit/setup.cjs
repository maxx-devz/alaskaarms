const $ = require('jquery');
global.$ = global.jQuery = window.$ = window.jQuery = $;
global.Modernizr = window.Modernizr = { touch: false };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {} }));
$.fx.off = true;
// jsdom has no layout; expose visibility geometry for the existing jQuery tests.
HTMLElement.prototype.getClientRects = function getClientRects() {
    if (!this.isConnected) return [];
    for (let el = this; el; el = el.parentElement) {
        if (el.hidden || window.getComputedStyle(el).display === 'none') return [];
    }
    return [{ width: 100, height: 20 }];
};
