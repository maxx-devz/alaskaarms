import $ from 'jquery';
import { Modal } from '../../theme/global/modal';
import FacetedSearch from '../../theme/common/faceted-search';
import arrowAriaLabling from '../../theme/common/carousel/utils/arrowAriaLabling';
import reorderSections from '../../theme/gordonbyte/reorder/scripts';

describe('Selective Halo upgrade', () => {
    afterEach(() => {
        document.body.innerHTML = '';
        $('body').removeClass();
    });

    it('keeps an in-page review form when its modal closes and reopens', () => {
        const $element = $('<div class="modal"><div class="modal-content"><form><input name="revtitle" value="My review"></form></div></div>').appendTo(document.body);
        const modal = new Modal($element);
        modal.onModalClose();
        expect(modal.$content.find('[name="revtitle"]').val()).toBe('My review');
        modal.onModalClose();
        expect(modal.$content.find('form').length).toBe(1);
    });

    it('still discards fetched content from an initially empty quick-view modal', () => {
        const $element = $('<div class="modal"><div class="modal-content"></div></div>').appendTo(document.body);
        const modal = new Modal($element);
        modal.$content.html('<div class="quickView">Fetched product</div>');
        modal.onModalClose();
        expect(modal.$content.children().length).toBe(0);
    });

    it('filters only the open facet modal and leaves matching sidebar rows alone', () => {
        document.body.innerHTML = '<aside><li class="navList-item" id="sidebar">Blue</li></aside><div class="modal-body"><input value="red"><li class="navList-item" id="red">Red</li><li class="navList-item" id="blue">Blue</li></div>';
        FacetedSearch.prototype.filterFacetItems({currentTarget: document.querySelector('input')});
        expect($('#sidebar').css('display')).not.toBe('none');
        expect($('#red').css('display')).not.toBe('none');
        expect($('#blue').css('display')).toBe('none');
        document.querySelector('input').value = '';
        FacetedSearch.prototype.filterFacetItems({currentTarget: document.querySelector('input')});
        expect($('#blue').css('display')).not.toBe('none');
    });

    it('keeps visible arrow names in accessible labels through repeated slide changes', () => {
        const $prev = $('<button>Previous</button>');
        const $next = $('<button>Next</button>');
        arrowAriaLabling($prev, $next, 0, 4, false, 'Go to slide [slide] of [total]');
        expect($prev.attr('aria-label')).toMatch(/^Previous: /);
        expect($next.attr('aria-label')).toMatch(/^Next: /);
        expect($prev.attr('tabindex')).toBe('-1');
        expect($next.attr('tabindex')).toBe('0');
        arrowAriaLabling($prev, $next, 3, 4, false, 'Go to slide [slide] of [total]');
        expect($prev.attr('aria-label')).toMatch(/^Previous: /);
        expect($next.attr('aria-label')).toMatch(/^Next: /);
        expect($prev.attr('tabindex')).toBe('0');
        expect($next.attr('tabindex')).toBe('-1');
    });

    it('does not abort category, search or product bootstrap when the home section container is absent', () => {
        document.body.innerHTML = '<main id="main-content"><h1>Category</h1></main>';
        expect(() => reorderSections()).not.toThrow();
        expect(document.querySelector('h1').textContent).toBe('Category');
    });

    it('retains custom section order, element identity, and existing event handlers on the homepage', () => {
        document.body.innerHTML = '<main id="main-container" data-sections="2|1"><section data-order="1"><button id="retained">First</button></section><section data-order="2">Second</section></main>';
        const original = document.querySelector('#retained');
        const clicked = jest.fn();
        original.addEventListener('click', clicked);
        reorderSections();
        expect([...document.querySelector('#main-container').children].map(el => el.dataset.order)).toEqual(['2', '1']);
        expect(document.querySelector('#retained')).toBe(original);
        original.click();
        expect(clicked).toHaveBeenCalledTimes(1);
    });
});
