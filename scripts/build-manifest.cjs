// 정적 호스팅(Cloudflare Pages)용: assets/gen 폴더를 스캔해 manifest.json을 파일로 생성한다.
const {readdirSync, writeFileSync} = require('node:fs');
const {join} = require('node:path');
const dir = join(__dirname, '..', 'prototype', 'app', 'assets', 'gen');
const names = readdirSync(dir).filter(n => /\.(jpe?g|png|webp)$/i.test(n)).sort();
writeFileSync(join(dir, 'manifest.json'), JSON.stringify(names));
console.log(`manifest.json: ${names.length}개`);
