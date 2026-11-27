'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const bundled=path.resolve(root,'corpgen-sdk');
const sibling=path.resolve(root,'..','Morgan-Agent-Blueprint.worktrees','ephemeral-p0');
const built=(dir)=>fs.existsSync(path.resolve(dir,'packages','cli','dist','index.js'));
const factory=process.argv[2]||process.env.CORPGEN_FACTORY_ROOT||(built(bundled)||!built(sibling)?bundled:sibling);
const cli=path.resolve(factory,'packages','cli','dist','index.js');
if(!fs.existsSync(cli)) throw new Error(`No built Factory at ${factory}. Build the bundled SDK first (cd corpgen-sdk; npm ci; npm run build), or pass a built checkout: npm run factory:check -- <factory-root>`);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'capstone-v3-generation-'));
try{
  const generated=path.join(tmp,'core');
  execFileSync(process.execPath,[cli,'generate',path.join(root,'capstone.blueprint.json'),generated],{stdio:'inherit'});
  for(const f of ['domain/manifest.json','domain/packs.json','src/run.cjs','vendor/flux-runtime/index.cjs','vendor/flux-runtime/index.d.ts','vendor/flux-runtime/package.json']){
    if(!fs.readFileSync(path.join(root,'core',f)).equals(fs.readFileSync(path.join(generated,f)))) throw new Error(`Generated core drift: ${f}`);
  }
  console.log('Factory parity: manifest, pack, runner and three runtime files match; operator bindings intentionally supplied by v3.');
}finally{fs.rmSync(tmp,{recursive:true});}
