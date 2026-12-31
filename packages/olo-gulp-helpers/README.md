# olo-gulp-helpers

This package contains helpers for Olo's gulp build pipeline, particularly around bundling for our ASP.NET sites.

`bundle(options)` and `watch(files, options)` accept `transform: (contents, filePath) => string | Promise<string>`, which rewrites each script bundle source file (absolute `filePath`) before it is source-mapped, compiled and concatenated; a thrown error or rejection fails the bundle.
