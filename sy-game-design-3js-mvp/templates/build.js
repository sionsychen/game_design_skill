// esbuild bundler for Three.js MVP prototypes (sy-game-design-3js-mvp).
// Produces IIFE bundle.js from src/main.mjs with a try/catch wrapper
// so runtime errors surface in the #debug element instead of silently failing.

const esbuild = require('esbuild');

esbuild.buildSync({
  entryPoints: ['src/main.mjs'],
  bundle: true,
  outfile: 'bundle.js',
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: false,
  sourcemap: false,
  banner: { js: 'try {' },
  footer: {
    js: '} catch(e){ var d=document.getElementById("debug"); if(d) d.textContent="JS ERROR: "+e.message+"\\n"+e.stack; console.error(e); }'
  },
});

console.log('Built bundle.js');
