# Customized Halo One

This is the customized AOC Halo theme. The local merge uses Halo 2.3 as a reference and preserves the existing theme identity, settings, templates, integrations, and accessibility handlers. It is a selective upgrade; deferred layout and inventory changes are documented in the workspace upgrade report.

Verified local tooling: Node.js 24.21.0, npm 11.19.0, and global Stencil CLI 10.1.2. Use npm throughout. The lockfile records the dependency tree; use `npm ci` for subsequent clean installs. Existing `config.stencil.json` and `secrets.stencil.json` supply the local storefront and token. Keep both private, and do not reinitialize an already configured checkout.

```powershell
npm ci
npm start                 # local preview on port 3003; renderer 3004, BrowserSync UI 3001
npm test                  # existing suites and targeted upgrade regressions
npm run buildDev          # development JavaScript
npm run build             # production JavaScript; stop the preview before changing its assets
npm run bundle            # isolated production build and local Stencil ZIP
```

`npm run bundle` creates a fresh stage under `../upgrade-work/production-*` and writes the ZIP under `../upgrade-work/artifacts`. It excludes local credentials, cached contexts, development assets, and test fixtures from the stage. It reuses this theme's installed dependencies through a local link, without putting them in the ZIP. This keeps production compilation separate from preview assets. It never uploads or activates a theme. Inspect the verification report and ZIP before accepting a build for production.

The supplied export lacked Jest configuration. The added harness uses matching Jest 27 packages, transforms Stencil Utils, clears mock histories, and supplies jsdom visibility geometry. The card-expiry fixture now uses a future year. These are test infrastructure changes; they do not change storefront validation.

The standard CLI preview reached its local ports but canonical renderer requests failed with connection resets/timeouts. `npm start` uses the existing public storefront origin for rendering, enforces normal TLS verification, and retries transient read-only requests twice with a 45-second request timeout. This includes normal GETs and only the two exact Page Builder rendered-region GraphQL query shapes inspected in CLI 10.1.2. Cart/account/action GETs, other GraphQL operations, and all form/cart writes are excluded. Tests cover these retry boundaries. The adapter must be revalidated after CLI changes. `npm run start:standard` retains the original CLI path for diagnosis. The existing token may emit a read-only Channels permission warning; its Sites fallback is retained. No warning is hidden and no global CLI files are patched.

## Inherited Stencil API notes

The remaining API documentation originated in Cornerstone; the actual theme is Halo with AOC customizations.
![tests](https://github.com/bigcommerce/cornerstone/workflows/Theme%20Bundling%20Test/badge.svg?branch=master)

Stencil's Cornerstone theme is the building block for BigCommerce theme developers to get started quickly developing premium quality themes on the BigCommerce platform.

### Stencil Utils
[Stencil-utils](https://github.com/bigcommerce/stencil-utils) is our supporting library for our events and remote interactions.

## JS API
When writing theme JavaScript (JS) there is an API in place for running JS on a per page basis. To properly write JS for your theme, the following page types are available to you:

* "pages/account/addresses"
* "pages/account/add-address"
* "pages/account/add-return"
* "pages/account/add-wishlist"
* "pages/account/recent-items"
* "pages/account/download-item"
* "pages/account/edit"
* "pages/account/return-saved"
* "pages/account/returns"
* "pages/account/payment-methods"
* "pages/auth/login"
* "pages/auth/account-created"
* "pages/auth/create-account"
* "pages/auth/new-password"
* "pages/blog"
* "pages/blog-post"
* "pages/brand"
* "pages/brands"
* "pages/cart"
* "pages/category"
* "pages/compare"
* "pages/errors"
* "pages/gift-certificate/purchase"
* "pages/gift-certificate/balance"
* "pages/gift-certificate/redeem"
* "global"
* "pages/home"
* "pages/order-complete"
* "pages/page"
* "pages/product"
* "pages/search"
* "pages/sitemap"
* "pages/subscribed"
* "pages/account/wishlist-details"
* "pages/account/wishlists"

These page types will correspond to the pages within your theme. Each one of these page types map to an ES6 module that extends the base `PageManager` abstract class.

```javascript
    export default class Auth extends PageManager {
        constructor() {
            // Set up code goes here; attach to internals and use internals as you would 'this'
        }
    }
```

### JS Template Context Injection
Occasionally you may need to use dynamic data from the template context within your client-side theme application code.

Two helpers are provided to help achieve this.

The inject helper allows you to compose a JSON object with a subset of the template context to be sent to the browser.

```
{{inject "stringBasedKey" contextValue}}
```

To retrieve the parsable JSON object, just call `{{jsContext}}` after all of the `{{@inject}}` calls.

For example, to setup the product name in your client-side app, you can do the following if you're in the context of a product:

```html
{{inject "myProductName" product.title}}

<script>
// Note the lack of quotes around the jsContext handlebars helper, it becomes a string automatically.
var jsContext = JSON.parse({{jsContext}}); // jsContext would output "{\"myProductName\": \"Sample Product\"}" which can feed directly into your JavaScript

console.log(jsContext.myProductName); // Will output: Sample Product
</script>
```

You can compose your JSON object across multiple pages to create a different set of client-side data depending on the currently loaded template context.

The stencil theme makes the jsContext available on both the active page scoped and global PageManager objects as `this.context`.

## Polyfilling via Feature Detection
Cornerstone implements [this strategy](https://philipwalton.com/articles/loading-polyfills-only-when-needed/) for polyfilling.

In `templates/components/common/polyfill-script.html` there is a simple feature detection script which can be extended to detect any recent JS features you intend to use in your theme code.

If any one of the conditions is not met, an additional blocking JS bundle configured in `assets/js/polyfills.js` will be loaded to polyfill modern JS features before the main bundle executes. 

This intentionally prioritizes the experience of the 90%+ of shoppers who are on modern browsers in terms of performance, while maintaining compatibility (at the expense of additional JS download+parse for the polyfills) for users on legacy browsers.

## Static assets
Some static assets in the Stencil theme are handled with Grunt if required. This
means you have some dependencies on grunt and npm. To get started:

Install the pinned local dependencies with:

```
npm ci
```

The current package-lock.json was generated with Node 24 and npm 11. Preserve the lockfile. Use `npm install` only when intentionally changing dependencies or reconciling the manifest; use `npm ci` when the manifest and lockfile already agree.

The original Grunt task configuration directory is absent from this export. JavaScript builds use Webpack directly. Restore and review the task configuration before using Grunt to regenerate the icon sprite; do not install a separate global Grunt as part of the theme upgrade.


### Icons
Icons are delivered via a single SVG sprite, which is embedded on the page in
`templates/layout/base.html`. It is generated via a grunt task `grunt svgstore`.

The task takes individual SVG files for each icon in `assets/icons` and bundles
them together, to be inlined on the top of the theme, via an ajax call managed
by svg-injector. Each icon can then be called in a similar way to an inline image via:

```
<svg><use xlink:href="#icon-svgFileName" /></svg>
```

The ID of the SVG icon you are calling is based on the filename of the icon you want,
with `icon-` prepended. e.g. `xlink:href="#icon-facebook"`.

Simply add your new icon SVG file to the icons folder, and run `grunt svgstore`,
or just `grunt`.

#### License

(The MIT License)
Copyright (C) 2015-present BigCommerce Inc.
All rights reserved.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
