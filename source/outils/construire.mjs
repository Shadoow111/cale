// Assemble l'appli dans dist/
import {buildSync} from 'esbuild';import fs from 'fs';
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist/img',{recursive:true});
buildSync({entryPoints:['app/js/main.js'],bundle:true,minify:!process.env.LISIBLE,outfile:'dist/app.js',format:'iife',target:'chrome90',loader:{'.txt':'text'},legalComments:'none'});
buildSync({entryPoints:['app/css/app.css'],bundle:true,minify:!process.env.LISIBLE,outfile:'dist/app.css',loader:{'.woff2':'file'},assetNames:'f/[hash]',target:'chrome90'});
for(const f of fs.readdirSync('dist/f'))if(fs.statSync('dist/f/'+f).size<200)console.log('police vide',f);
fs.copyFileSync('app/index.html','dist/index.html');fs.cpSync('app/img','dist/img',{recursive:true});fs.copyFileSync('app/clio.glb','dist/clio.glb');
console.log(fs.readdirSync('dist'),(fs.statSync('dist/app.js').size/1024|0)+' Ko js',(fs.statSync('dist/clio.glb').size/1048576).toFixed(1)+' Mo glb');
