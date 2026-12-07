const canRetry = require('../../../../webpack.preview-requests');
const origin = 'https://example.com';
const regionQuery = 'query { site { content { renderedRegionsByPageType(pageType: HOME) { regions { name html } } } } }';
const entityQuery = 'query { site { content { renderedRegionsByPageTypeAndEntityId(entityPageType: PRODUCT, entityId: 123) { regions { name html } } } } }';
const post = query => ({method:'post',url:origin+'/graphql',data:JSON.stringify({query})});

describe('Local preview retry boundaries', () => {
    it('allows normal read-only Stencil GETs', () => {
        expect(canRetry({method:'get',url:origin+'/admin/oauth/info'},origin)).toBe(true);
    });
    it('does not replay cart, account or action-bearing GETs', () => {
        for (const route of ['/cart.php','/cart.php?action=add','/login.php','/account.php','/checkout.php','/remote/v1/cart/123','/?action=remove']) {
            expect(canRetry({method:'get',url:origin+route},origin)).toBe(false);
        }
    });
    it('allows only the inspected Page Builder query shapes on the configured store', () => {
        expect(canRetry(post(regionQuery),origin)).toBe(true);
        expect(canRetry(post(entityQuery),origin)).toBe(true);
    });
    it('rejects GraphQL mutations and other product queries', () => {
        expect(canRetry(post('mutation { cart { createCart { cart { entityId } } } }'),origin)).toBe(false);
        expect(canRetry(post('query { site { products { edges { node { entityId } } } } }'),origin)).toBe(false);
    });
    it('rejects extra operations appended to a region query', () => {
        expect(canRetry(post(regionQuery+' mutation { anything }'),origin)).toBe(false);
    });
    it('rejects identical queries sent to another origin', () => {
        expect(canRetry({...post(regionQuery),url:'https://another.example/graphql'},origin)).toBe(false);
    });
    it('rejects cart/form POSTs and other write verbs', () => {
        expect(canRetry({method:'post',url:origin+'/cart.php',data:'action=add'},origin)).toBe(false);
        expect(canRetry({method:'post',url:origin+'/contact-us',data:'message=test'},origin)).toBe(false);
        expect(canRetry({method:'delete',url:origin+'/anything'},origin)).toBe(false);
    });
    it('rejects query batches and malformed bodies', () => {
        expect(canRetry({...post(regionQuery),data:[{query:regionQuery}]},origin)).toBe(false);
        expect(canRetry({...post(regionQuery),data:'{broken'},origin)).toBe(false);
        expect(canRetry({...post(regionQuery),data:{query:regionQuery,variables:{}}},origin)).toBe(false);
    });
});
