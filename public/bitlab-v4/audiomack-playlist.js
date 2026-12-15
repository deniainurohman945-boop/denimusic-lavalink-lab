import {parseAudiomack} from './audiomack.js';
function canon(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')}
function credits(v){return String(v||'').normalize('NFKC').replace(/\s*-\s*topic\s*$/i,'').replace(/\s*\b(?:feat(?:uring)?|ft)\.?\s+/gi,' & ').split(/\s*(?:[&,;、，×]|\/|\band\b)\s*/i).map(canon).filter(Boolean)}
function identity(t){
 let title=String(t.title||'').normalize('NFKC').toLowerCase().trim(), artist=credits(t.artist), guests=[];
 // Only strip explicit featuring or an aside that names an already credited artist.
 title=title.replace(/[\(\[]\s*(?:feat(?:uring)?|ft)\.?\s+([^\)\]]+)[\)\]]/gi,(_,g)=>{guests.push(...credits(g));return ' '});
 title=title.replace(/\s+\b(?:feat(?:uring)?|ft)\.?\s+(.+)$/i,(_,g)=>{guests.push(...credits(g));return ' '});
 title=title.replace(/[\(\[]([^\)\]]+)[\)\]]/g,(all,g)=>{if(/^(?:official\s+(?:music\s+)?(?:video|audio)|lyrics?|visualizer)$/i.test(g.trim()))return ' ';if(artist.includes(canon(g))&&canon(g)){guests.push(canon(g));return ' '}return all});
 const all=[...new Set([...artist,...guests])].sort();
 const versions=(title.match(/\b(?:remix|rmx|sped[\s-]*up|speed[\s-]*up|slowed(?:[\s-]*down)?|nightcore|instrumental|karaoke|acoustic|live|cover|demo|edit|extended|reverb|remaster(?:ed)?|radio[\s-]*edit|mashup|acapella|a[\s-]*cappella)\b|リミックス|カラオケ|ライブ|커버|리믹스/gi)||[]).map(canon).sort();
 return {title:canon(title.replace(/\s*-\s*(?:official\s+(?:music\s+)?(?:video|audio)|lyrics?|visualizer)\s*$/i,'')),artists:all,guests:[...new Set(guests)].sort(),versions:[...new Set(versions)]}
}
function compareRecording(wanted,got){
 const a=identity(wanted),b=identity(got),same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
 if(!a.title||!b.title||!a.artists.length||!b.artists.length||!a.artists.some(v=>b.artists.includes(v)))return 'different';
 if(!same(a.versions,b.versions))return 'different';
 const ia=String(wanted.isrc||'').toUpperCase(),ib=String(got.isrc||'').toUpperCase(),valid=v=>/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(v);
 if(valid(ia)&&valid(ib)&&ia!==ib)return 'different';
 const d1=Number(wanted.duration),d2=Number(got.duration),known=d1>0&&d2>0,delta=known?Math.abs(d1-d2):null;
 if(known&&delta>30)return 'different';
 if(a.title!==b.title)return 'review';
 if(!same(a.artists,b.artists))return 'review';
 if(known&&delta>5)return 'review';
 if(valid(ia)&&ia===ib)return 'match';
 return known?'match':'review';
}
function selectRecording(item,rows,parse){
 const candidates=[],seen=new Set();
 for(const t of Array.isArray(rows)?rows.slice(0,12):[]){if(!t||t.source!=='audiomack'||typeof t.title!=='string'||typeof t.artist!=='string')continue;const v=parse(t.origin);if(!v||v.kind!=='song'||seen.has(v.origin))continue;seen.add(v.origin);const relation=compareRecording(item,t);if(relation!=='different')candidates.push({...t,origin:v.origin,relation})}
 const exact=candidates.filter(t=>t.relation==='match');
 return {state:exact.length===1?'matched':candidates.length?'review':'missing',selected:exact.length===1?exact[0]:null,candidates};
}
export {compareRecording,selectRecording};

export function createPlaylistResolver($,{json,parseLink,importMetadata,open}){
 let run=0,rows=[],active=-1;const results=$('amPlaylistResults'),progress=$('amPlaylistProgress'),cancel=$('amPlaylistCancel'),submit=$('amPlaylistForm').querySelector('button[type=submit]');
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 function render(){results.replaceChildren();rows.forEach((r,i)=>{if(!r)return;const card=node('div',undefined,'am-result');card.append(node('strong',(i+1)+'. '+r.item.title+' — '+(r.item.artist||'Artis tidak diketahui')));const label=r.state==='matched'?'Cocok berdasarkan metadata':r.state==='chosen'?'Dipilih manual':r.state==='review'?'Perlu pilih versi':r.state==='error'?'API gagal; coba ulang':r.state==='missing'?'Belum ditemukan':'Mencari…';card.append(node('p',label,'muted'));if(r.selected){card.append(node('p',r.selected.title+' · '+r.selected.artist+' · '+Math.round(r.selected.duration||0)+' detik','muted'));const b=node('button',i===active?'Buka ulang widget':'▶ Buka widget','primary');b.type='button';b.onclick=()=>play(i);card.append(b)}if(r.candidates?.length>0){const d=node('details');d.append(node('summary','Pilihan rekaman ('+r.candidates.length+')'));for(const t of r.candidates){const line=node('div',undefined,'am-choice');line.append(node('span',t.title+' — '+t.artist+' · '+Math.round(t.duration||0)+' dtk'));const b=node('button','Pilih');b.type='button';b.onclick=()=>{r.selected=t;r.state='chosen';render()};line.append(b);d.append(line)}card.append(d)}results.append(card)})}
 function play(i){const v=parseAudiomack(rows[i]?.selected?.origin);if(!v)return;active=i;$('amPlaylistNow').textContent='Widget '+(i+1)+'/'+rows.length+' · '+rows[i].selected.title+' (tekan Play di widget)';render();open(v)}
 function next(){const i=rows.findIndex((r,j)=>j>active&&r?.selected);if(i>=0)play(i);else $('amPlaylistNow').textContent='Tidak ada kandidat terpilih selanjutnya.'}
 $('amPlaylistNext').onclick=next;$('amPlaylistFirst').onclick=()=>{const i=rows.findIndex(r=>r?.selected);if(i>=0)play(i)};
 $('amPlaylistCancel').onclick=()=>{++run;submit.disabled=false;cancel.hidden=true;progress.textContent='Pencarian dibatalkan. Hasil yang selesai dipertahankan.'};
 $('amPlaylistForm').onsubmit=async e=>{e.preventDefault();const seq=++run;submit.disabled=true;cancel.hidden=false;rows=[];active=-1;results.replaceChildren();$('amPlaylistNow').textContent='';progress.textContent='Membaca metadata playlist…';try{const input=parseLink($('amPlaylistLink').value.trim());if(!['youtube','metadata'].includes(input.kind))throw Error('Gunakan link YouTube Music, Spotify atau Apple Music.');const data=await importMetadata(input);if(seq!==run)return;const items=(data.items||[]).slice(0,50);rows=items.map(item=>({item,state:'pending',selected:null,candidates:[]}));let cursor=0,done=0;const memo=new Map();const search=q=>{if(!memo.has(q))memo.set(q,json('/api/gateway',{mode:'nodelink-search',provider:'audiomack',q}));return memo.get(q)};
 function counts(){return {matched:rows.filter(r=>r.state==='matched').length,review:rows.filter(r=>r.state==='review').length,missing:rows.filter(r=>r.state==='missing').length,error:rows.filter(r=>r.state==='error').length}}
 function report(){const c=counts();progress.textContent=done+'/'+items.length+' diperiksa · '+c.matched+' cocok · '+c.review+' perlu pilih · '+c.missing+' belum ditemukan · '+c.error+' gagal API'+(data.more?' · maksimal 50 lagu':'')}
 async function worker(){while(seq===run&&cursor<items.length){const i=cursor++,item=items[i];try{const q=(String(item.title||'')+' '+String(item.artist||'').replace(/\s*-\s*Topic$/i,'')).replace(/[:/\\\x00-\x1f]/g,' ').trim().slice(0,160);if(!q)throw Error('Metadata kosong');const r=await search(q);if(seq!==run)return;rows[i]={item,...selectRecording(item,r.items,parseAudiomack)}}catch{if(seq!==run)return;rows[i]={item,state:'error',selected:null,candidates:[]}}done++;report();render()}}
 report();render();await Promise.all([worker(),worker()]);if(seq!==run)return;report();$('amPlaylistNow').textContent='Pilih kandidat yang cocok, lalu buka widget. Lagu dari widget berbeda harus dilanjutkan manual.';}catch(e){if(seq===run)progress.textContent='Gagal: '+e.message}finally{if(seq===run){submit.disabled=false;cancel.hidden=true}}};
}
