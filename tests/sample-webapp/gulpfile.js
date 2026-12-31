/// <binding BeforeBuild='lint:scripts' ProjectOpened='bundle:watch' />
'use strict';
/* eslint-env node */

var path = require('path');
var gulp = require('gulp');
var buildHelpers = require('olo-gulp-helpers');

var allScriptsPaths = './src/*.js';

function transform(contents, filePath) {
    return new Promise(function(resolve) {
        setImmediate(function() {
            resolve(contents.replace('__TRANSFORM_ME__', 'transformed ' + path.basename(filePath)));
        });
    });
}

gulp.task('lint:scripts', function() {
    return buildHelpers.lint({
        scripts: [allScriptsPaths]
    });
});

gulp.task('bundle', function() {
    return buildHelpers.bundle({ transform: transform });
});

gulp.task('bundle:watch', function() {
    buildHelpers.watch([allScriptsPaths], { transform: transform });
});

gulp.task('lint:scripts', function() {
    return buildHelpers.lint({
        scripts: allScriptsPaths,
        typescripts: []
    });
});
