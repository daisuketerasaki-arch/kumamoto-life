function build(rows){
const seen=new Set(),out=[];
for(const r of rows){
if(r[14]!=='確認済')continue;
if(![0,1,2,3,4,5,7,8,9,12,13,16].every(i=>r[i])||!/^([pec])\d+$/.test(r[0])||!['お出かけ・遊び','イベント','友達・仲間'].includes(r[2])||r[17]!=='自作アイコン')throw Error('項目 '+r[0]);
for(const key of [r[0],(r[1]+r[4]+(r[10]||'')).normalize('NFKC').replace(/\s/g,'').toLowerCase()]){if(seen.has(key))throw Error('重複');seen.add(key)}
for(const x of [r[9],r[15]].filter(Boolean))if(!/^https:\/\/(kumamoto-guide\.jp|www\.(city\.kumamoto\.jp|kumamoto-jo-hall\.jp|camk\.jp|suizenji\.or\.jp))\//.test(x))throw Error('根拠');
if(r[2]==='イベント'&&(!r[10]||!r[11]||r[11]<r[10]))throw Error('開催期間');
for(const d of r.slice(10,14).filter(Boolean))if(new Date(d).toISOString().slice(0,10)!==d)throw Error('日付');
out.push([...r.slice(0,14),r[15]])}
if(!out.length)throw Error('空');
return JSON.stringify(out).replaceAll('<','\\u003c')
}
import fs from 'node:fs'
import assert from 'node:assert/strict'
// Run outside the repository with a private JSON array of Sheets rows A2:U, without header.
// node publish.mjs /private/rows.json /path/to/index.html /private/preview.html
const [source,current,target]=process.argv.slice(2)
const page=fs.readFileSync(current,'utf8'),marker=/<script id="records" type="application\/json">([\s\S]*?)<\/script>/
const previous=JSON.parse(page.match(marker)[1])
const rows=JSON.parse(fs.readFileSync(source,'utf8')),next=JSON.parse(build(rows))
assert.throws(()=>build([]))
const first=rows.find(r=>r[14]==='確認済')
assert.throws(()=>build([first,first]))
assert.throws(()=>build([first.map((x,i)=>i===9?'invalid':x)]))
const ids=new Map(previous.map(r=>[r[0],r]))
for(const r of next){
 const old=ids.get(r[0])
 if(!old||JSON.stringify(old)!==JSON.stringify(r))console.log(old?'changed':'added',r[0])
 if(old&&JSON.stringify(old.slice(0,12))!==JSON.stringify(r.slice(0,12)))assert(r[13]>=old[13])
 ids.delete(r[0])
}
if(ids.size)throw Error('Review removals separately: '+Array.from(ids.keys()).join(','))
const preview=page.replace(marker,(_,old)=>_.replace(old,()=>build(rows)))
assert.deepEqual(JSON.parse(preview.match(marker)[1]),next)
// Reject legacy templates and changes outside the public records.
assert.equal(preview.replace(marker,''),page.replace(marker,''))
for(const value of ['<title>くまポート｜熊本のお出かけ・イベント・暮らし情報</title>', 'KUMAPORT', 'brand/horizontal.png','brand/og.png','brand/favicon.svg','brand/icon.png','#07512C','application/ld+json','熊本での毎日を、もっと楽しく。']){
 assert(preview.replace(marker,'').replace(/<\/?span>/g,'').includes(value),'Missing brand element: '+value)
}
fs.writeFileSync(target,preview,{flag:'wx'})
console.log('Validated',next.length)
