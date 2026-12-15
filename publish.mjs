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
// node publish.mjs rows.json index.html preview.html wide.json points.json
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

const reg=id=>new RegExp('(<script id="'+id+'" type="application/json">)([\\s\\S]*?)(</script>)')
const allowed=new Set(["aoyagi.ne.jp", "batangyutan-shimotori.com", "hayashi-sangyo.jp", "kagomachi.com", "keika-raumen.co.jp", "kokutei.co.jp", "monaka-kumamoto.jp", "nagasakijiro.jp", "obanzai-mohey-shimotori.com", "okada-coffee.com", "restaurantguru.jp", "service.suganoya.com", "store.starbucks.co.jp", "uo-tarashi.com", "www.crossroadfukuoka.jp", "www.horinoen.com", "www.kourantei.com", "www.motsunabe-tashu.com", "www.s-swiss.com", "www.sumibiyakiyatsuda.com", "www.vill.minamiaso.lg.jp", "yotteba.co.jp","www.asocity-kanko.jp","kumamoto.guide","kurokawaonsen.or.jp","www.kurokawaonsen.or.jp","kikuchikeikoku.com","www.t-island.jp","www.fukuokatower.co.jp","uminaka-park.jp","www.city.itoshima.lg.jp","mifuneyamarakuen.jp","www.asobo-saga.jp","www.at-nagasaki.jp","faq.huistenbosch.co.jp","www.umikirara.jp","www.visit-oita.jp","www.kanko-miyazaki.jp","www.senganen.jp","kirishimajingu.or.jp","www.kagoshima-kankou.com","www.hanakoen.com","www.jrkumamotocity.com","kiyashiki.com","www.jrhakatacity.com","www.greenland.co.jp","agannasse-spa.jp","www.yulax.info","sakuranobaba-johsaien.jp","sakuramachi-kumamoto.jp","kumamoto-guide.jp","www.city.kumamoto.jp","sports.kumamoto.guide","www.kumamoto-waterworks.jp","www.library.city.kumamoto.jp","www.fukuoka-art-museum.jp","www.pref.miyazaki.lg.jp","ivv-jva.com","www.arita-toukiichi.or.jp","amakusa-triathlon.jp","npb.jp","www.jvcmusic.co.jp","www.sumo.or.jp"])
const json=a=>JSON.stringify(a).replaceAll('<','\\u003c')
const read=k=>JSON.parse(fs.readFileSync(process.argv[k],'utf8'))
const wr=read(5).filter(r=>r[15]==='確認済'),geo=read(6),all=new Set(next.map(r=>r[0])),places=new Set()
const day=s=>assert(/^\d{8}$/.test(s)&&new Date(s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6)).toISOString().slice(0,10).replaceAll('-','')===s,'date '+s)
const loc=(x,y,u)=>assert(!x&&!y||(+x>=30&&+x<36&&+y>=128&&+y<133&&/^https:\/\//.test(u)))
for(const r of wr){
 assert(/^w\d+$/.test(r[0])&&!all.has(r[0]));all.add(r[0])
 if(r[5].includes('評'))assert(r[5].includes('酒')&&r[10]?.startsWith('https://restaurantguru.jp/'))
 const k=[r[1],r[3],r[8]].join('').normalize('NFKC').replace(/\s/g,'')
 assert(!places.has(k));places.add(k)
 assert(r[1]&&r[3]&&r[6]&&r[9]&&/^(熊本|佐賀|福岡|大分|長崎|宮崎|鹿児島)県$/.test(r[2]))
 assert(/^(\*|[1-9ABC]+)$/.test(r[4])&&/^[恋家独車景夜湯体食買動便新育雨内外有無日泊駐禁聖年友習初勤駅飯茶酒評]+$/.test(r[5]))
 for(const u of r.slice(9,11).filter(Boolean))assert(u.startsWith('https://')&&allowed.has(new URL(u).hostname))
 if(r[8])for(const range of r[8].split(',')){const parts=range.split('-');parts.forEach(day);assert(parts.length<=2&&parts[0]<=parts.at(-1))}
 loc(r[11],r[12],r[13]);for(let j of [14,16])day(r[j].replaceAll('-',''))
}
assert(new Set(wr.map(r=>r[2])).size===7)
assert(geo[0][0]==='起点');for(const p of geo)loc(p[1],p[2],p[3])
const w=wr.map(r=>[...r.slice(0,13),r[14],r[16]].map(x=>x??''))
const oldWide=JSON.parse(page.match(reg('wide'))[2]);for(let r of oldWide)assert(all.has(r[0]),'review removal '+r[0])
const render=(s,id,a)=>s.replace(reg(id),(_,before,old,end)=>before+json(a)+end)
const preview=render(render(render(page,'records',next),'wide',w),'points',geo.map(p=>p.slice(0,3)))
const template=s=>['records','wide','points'].reduce((a,id)=>a.replace(reg(id),''),s)
assert.equal(template(preview),template(page))
assert.deepEqual(JSON.parse(preview.match(marker)[1]),next)
assert.deepEqual(JSON.parse(preview.match(reg('wide'))[2]),w)
for(const s of ['くまポート｜熊本のお出かけ・イベント・暮らし情報','KUMAPORT','brand/horizontal.png','brand/favicon.svg','brand/icon.png','brand/og.png','#07512C','application/ld+json','熊本での毎日を、もっと楽しく。','assets/journey.webp','kumamoto-life:stars','月別特集','matchMonth','直線距離'])assert(template(page).replace(/<\/?span>/g,'').includes(s),s)
fs.writeFileSync(target,preview,{flag:'wx'})
console.log('Validated',next.length,w.length)

