'use strict';
const fs=require('node:fs'),path=require('node:path');
const source=process.argv[2]||path.resolve(__dirname,'..','..','Morgan-D-CFO','src','mission','mission-control.html');
const html=fs.readFileSync(source,'utf8');
const styles=[...html.matchAll(/<style>([\s\S]*?)<\/style>/g)];
if(styles.length!==1||!styles[0][1].includes('.trust-center-grid')||!styles[0][1].includes('.auth-overlay'))throw Error('Unrecognised Mission Control shell');
fs.writeFileSync(path.resolve(__dirname,'..','public','mission-shell.css'),styles[0][1].trim()+'\n');
