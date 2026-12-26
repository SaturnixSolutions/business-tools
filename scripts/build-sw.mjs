import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const root='out';
async function walk(dir){const items=await readdir(dir,{withFileTypes:true});return (await Promise.all(items.map(x=>x.isDirectory()?walk(join(dir,x.name)):join(dir,x.name)))).flat();}
const paths=(await walk(join(root,'_next/static'))).map(x=>'/'+x.slice(root.length+1).replaceAll('\\','/'));
const shell=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png',...paths];
const hash=createHash('sha256');for(const p of shell){hash.update(await readFile(join(root,p==='/'?'index.html':p.slice(1))))}
const tag=hash.digest('hex').slice(0,12);
const source=await readFile('public/sw.js','utf8');
await writeFile('out/sw.js',source.replace("'business-tools-local-v1'",JSON.stringify('business-tools-'+tag)).replace("['/', '/manifest.webmanifest','/icon-192.png','/icon-512.png']",JSON.stringify(shell)));
console.log('Offline app shell:',shell.length,'assets');
