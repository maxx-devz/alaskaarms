/* Local preview adapter verified with Stencil CLI 10.1.2; never uploads a theme. */
const fs = require('fs');
const path = require('path');
const https = require('https');
const { pathToFileURL } = require('url');
const isReadOnlyPreviewRequest = require('./webpack.preview-requests');

(async () => {
    const cliPackage = require.resolve('@bigcommerce/stencil-cli/package.json', {
        paths: [__dirname, path.dirname(process.execPath), path.join(process.env.APPDATA || '', 'npm')],
    });
    const cli = path.dirname(cliPackage);
    const { default: axios } = await import(pathToFileURL(path.join(cli, 'node_modules/axios/index.js')));
    const agent = new https.Agent({ keepAlive: true, rejectUnauthorized: true });
    axios.interceptors.request.use(config => ({ ...config, timeout: config.timeout || 45000, httpsAgent: agent }));
    axios.interceptors.response.use(response => response, async error => {
        const config = error.config;
        const transient = ['ECONNRESET', 'ETIMEDOUT', 'ECONNABORTED', 'EAI_AGAIN'].includes(error.code)
            || [502, 503, 504].includes(error.response?.status);
        if (!isReadOnlyPreviewRequest(config, publicOrigin.origin) || !transient || (config.haloReadRetries || 0) >= 2) throw error;
        config.haloReadRetries = (config.haloReadRetries || 0) + 1;
        console.log(`Retrying read-only Stencil request (${error.code || error.response.status}, ${config.haloReadRetries}/2).`);
        await new Promise(resolve => setTimeout(resolve, 1000 * config.haloReadRetries));
        return axios.request(config);
    });

    const { default: StencilStart } = await import(pathToFileURL(path.join(cli, 'lib/stencil-start.js')));
    const { default: BuildConfigManager } = await import(pathToFileURL(path.join(cli, 'lib/BuildConfigManager.js')));
    const existing = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.stencil.json'), 'utf8'));
    const publicOrigin = new URL(existing.normalStoreUrl);
    publicOrigin.protocol = 'https:';

    class StorefrontPreview extends StencilStart {
        updateStencilConfig(initial, info, port) {
            const config = super.updateStencilConfig(initial, info, port);
            // The canonical host reset data-only requests in this workspace;
            // the existing public storefront rendered the unchanged baseline.
            config.storeUrl = publicOrigin.origin;
            return config;
        }
    }
    const buildConfigManager = new BuildConfigManager({ timeout: 300000 });
    await buildConfigManager.initConfig();
    // Establish a verified connection before requesting the Stencil endpoints;
    // ordinary homepage requests succeeded when fresh endpoint connections reset.
    try {
        await axios.get(publicOrigin.origin, { timeout: 10000, haloReadRetries: 2 });
    } catch (error) {
        console.warn(`Storefront connection warm-up failed: ${error.code || error.message}`);
    }
    await new StorefrontPreview({ buildConfigManager }).run({
        port: 3003,
        channelId: Number(process.env.HALO_CHANNEL_ID || 1),
        cache: true,
        open: false,
    });
})().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
