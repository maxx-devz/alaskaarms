/* Build in a fresh, credential-free stage so a running preview keeps its assets. */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = __dirname;
const work = path.resolve(root, '../upgrade-work');
const dest = path.join(work, 'artifacts');
const stage = path.join(work, `production-${new Date().toISOString().replace(/[:.]/g, '-')}`);
fs.mkdirSync(stage, { recursive: true });
fs.mkdirSync(dest, { recursive: true });

const excluded = new Set(['node_modules', 'dist', 'test-unit', '.DS_Store']);
for (const name of ['assets', 'templates', 'lang', 'meta']) {
    fs.cpSync(path.join(root, name), path.join(stage, name), {
        recursive: true,
        filter: source => !path.relative(root, source).split(path.sep).some(p => excluded.has(p)),
    });
}
for (const name of ['config.json', 'schema.json', 'schemaTranslations.json', 'package.json',
    'stencil.conf.cjs', 'webpack.common.js', 'webpack.dev.js', 'webpack.prod.js',
    'webpack.bundle.js', 'webpack.preview.js', 'webpack.preview-requests.js', 'README.md', 'CHANGELOG.md', 'Gruntfile.js']) {
    if (fs.existsSync(path.join(root, name))) fs.copyFileSync(path.join(root, name), path.join(stage, name));
}
fs.mkdirSync(path.join(stage, 'assets/dist'), { recursive: true });
fs.symlinkSync(path.join(root, 'node_modules'), path.join(stage, 'node_modules'), process.platform === 'win32' ? 'junction' : 'dir');

let cli;
try {
    cli = require.resolve('@bigcommerce/stencil-cli/package.json', {
        paths: [root, path.dirname(process.execPath), path.join(process.env.APPDATA || '', 'npm')],
    });
} catch {
    throw new Error('Stencil CLI is required. Use the verified existing global installation.');
}
const command = path.join(path.dirname(cli), 'bin/stencil-bundle.js');
const result = spawnSync(process.execPath, [command, '--dest', dest, '--name', 'halo-old-selective-halo23', '--timeout', '300'], {
    cwd: stage, stdio: 'inherit', windowsHide: true,
});
fs.writeFileSync(path.join(work, 'last-bundle-stage.json'), JSON.stringify({stage, dest, exitCode: result.status}, null, 2));
if (result.error) throw result.error;
process.exitCode = result.status === null ? 1 : result.status;
