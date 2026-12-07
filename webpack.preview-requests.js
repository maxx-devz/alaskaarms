// Only the two inspected CLI rendered-region query shapes may replay a POST.
module.exports = function isReadOnlyPreviewRequest(config, storefrontOrigin) {
    if (!config) return false;
    let url;
    try { url = new URL(config.url, config.baseURL || storefrontOrigin); } catch { return false; }
    const method = (config.method || 'get').toLowerCase();
    if (method === 'get') {
        const accountOrCart = /\/(?:cart|checkout|login|account)\.php(?:\/|$)/i.test(url.pathname)
            || /\/remote\/v\d+\/cart(?:\/|$)/i.test(url.pathname);
        return !accountOrCart && !url.searchParams.has('action');
    }
    if (method !== 'post' || url.origin !== storefrontOrigin || url.pathname !== '/graphql') return false;
    let body;
    try { body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data; } catch { return false; }
    if (!body || Array.isArray(body) || Object.keys(body).length !== 1 || typeof body.query !== 'string') return false;
    const query = body.query.replace(/\s+/g, ' ').trim();
    return /^query \{ site \{ content \{ renderedRegionsByPageType\(pageType: [A-Z_]+\) \{ regions \{ name html \} \} \} \} \}$/.test(query)
        || /^query \{ site \{ content \{ renderedRegionsByPageTypeAndEntityId\(entityPageType: [A-Z_]+, entityId: \d+\) \{ regions \{ name html \} \} \} \} \}$/.test(query);
};
