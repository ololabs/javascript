const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const builtPath = './Content/bundles/';

describe('manifest', () => {
    const manifest = require('../rev-manifest.json');
    it('parses', () => {
        assert.ok(manifest);
        const mainBundle = manifest['main.js'];
        assert.ok(mainBundle);
        assert.ok(mainBundle.match(/main-[\w]+\.js/i), mainBundle);
    });
    it('maps to real file', () => {
        const mainBundle = manifest['main.js'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        assert.ok(builtBundle);
    });
    it('evaluates built javascript', () => {
        const mainBundle = manifest['main.js'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        const context = {
            testResult: ''
        };
        vm.runInContext(builtBundle, vm.createContext(context));

        assert.equal(context.testResult, 'it works!');
    });
});

describe('webpack', () => {
    it('evaluates built javascript', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['webpack-app.js'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        const context = {
            testResult: ''
        };
        vm.runInContext(builtBundle, vm.createContext(context));

        assert.equal(context.testResult, 'is object result: true');
    });
});

describe('typescript', () => {
    it('evaluates built javascript', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['typescript-app.js'];
        assert.ok(mainBundle);
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        const context = {
            testResult: ''
        };
        vm.runInContext(builtBundle, vm.createContext(context));

        assert.equal(context.testResult, 'is object result: true');
    });
});

describe('styles', () => {
    it('parses sass files', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['main.css'];
        assert.ok(mainBundle);
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        assert.ok(
            builtBundle.includes(
                `body{font-family:"Courier New",Courier,monospace;color:#639}` // we are checking the hex value because the sass compiler does not preserve color names
            )
        );
        assert.ok(
            !builtBundle.includes('\uFEFF'), // BOM
            'No BOM characters should be in the bundle.'
        );
    });
    it('resolves partials relative to the entry file', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['main.css'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        assert.ok(
            builtBundle.includes(`.partial-import{color:#123456}`),
            builtBundle
        );
    });
});

describe('transform', () => {
    it('rewrites sources before they are bundled', () => {
        const manifest = require('../rev-manifest.json');
        const bundle = manifest['transformed.js'];
        assert.ok(bundle);
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, bundle),
            'UTF8'
        );
        const context = {
            testResult: ''
        };
        vm.runInContext(builtBundle, vm.createContext(context));

        assert.equal(context.testResult, 'transformed transform-app.js');
    });
    it('maps the transformed source', () => {
        const manifest = require('../rev-manifest.json');
        const map = JSON.parse(
            fs.readFileSync(
                path.resolve(builtPath, manifest['transformed.js'] + '.map'),
                'UTF8'
            )
        );
        assert.deepEqual(map.sources, ['transform-app.js']);
        assert.ok(
            map.sourcesContent[0].includes(`'transformed transform-app.js'`),
            map.sourcesContent[0]
        );
    });
});

describe('scripts', () => {
    it('parses included files', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['babel-included.js'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        assert.ok(builtBundle.includes(`"use strict"`), builtBundle);
        assert.ok(builtBundle.includes(`var foo=function(){};`), builtBundle);
    });
    it('skips excluded files', () => {
        const manifest = require('../rev-manifest.json');
        const mainBundle = manifest['babel-excluded.js'];
        const builtBundle = fs.readFileSync(
            path.resolve(builtPath, mainBundle),
            'UTF8'
        );
        assert.equal(builtBundle.includes(`"use strict"`), false, builtBundle);
        assert.ok(builtBundle.includes(`const foo=()=>{};`), builtBundle);
    });
});
