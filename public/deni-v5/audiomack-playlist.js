import {parseAudiomack} from './audiomack.js';
function canon(v){return String(v||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')}
function credits(v){return String(v||'').normalize('NFKC').replace(/\s*-\s*topic\s*$/i,'').replace(/(?:VEVO|\s+Official|\s+Music Channel)$/i,'').replace(/\s*\b(?:feat(?:uring)?|ft)\.?\s+/gi,' & ').split(/\s*(?:[&,;、，×]|\/|\band\b)\s*/i).map(canon).filter(Boolean)}
function removeNoise(v){return String(v||'').normalize('NFKC').replace(/【/g,'[').replace(/】/g,']').replace(/[\[(]\s*(?:official\s+(?:(?:music|lyric)\s+)?(?:video|audio)|music\s+video|lyrics?|visualizer|mv|prod(?:uced)?\s*(?:by)?\.?\s+[^)\]]+)\s*[\])]/gi,' ').replace(/\s*(?:official\s+(?:(?:music|lyric)\s+)?(?:video|audio)|music\s+video|lyrics?\s+video|visualizer)\s*$/gi,' ').replace(/\s+/g,' ').trim()}
function cleanItem(item){
 const channel=String(item.artist||'').replace(/\s*-\s*Topic$/i,'').replace(/(?:VEVO|\s+Official|\s+Music Channel)$/i,'').trim();
 let title=removeNoise(item.title),artist=channel;
 title=title.replace(/^\[[^\]]{1,100}\]\s*["“”「『]([^"“”」』]+)["“”」』]/u,'$1');
 const sep=title.match(/\s+(?:[-–—|]|\/)\s+/);
 if(sep){const left=title.slice(0,sep.index).trim(),right=title.slice(sep.index+sep[0].length).trim(),cc=credits(channel);
 const l=credits(left),r=credits(right),share=(a,b)=>a.some(x=>b.includes(x));
 if(share(l,cc)){title=right;artist=left}
 else if(share(r,cc)){title=left;artist=right}
 else if(left.length<=90&&right.length<=200&&/^[\p{L}\p{N}]/u.test(left)&&!/\b(?:remix|sped\s*up|instrumental|live|acoustic|cover)\b/i.test(right)){return {...item,title:right,artist:left.replace(/^.+\(([^()]+)\)$/,'$1'),inferred:true}}
 }
 return {...item,title:title.replace(/^["“”「『]|["“”」』]$/g,'').trim(),artist};
}
function identity(t){
 let title=removeNoise(t.title).toLowerCase(),artist=credits(t.artist),guests=[];
 title=title.replace(/[\(\[]\s*(?:feat(?:uring)?|ft|with)\.?\s+([^\)\]]+)[\)\]]/gi,(_,g)=>{guests.push(...credits(g));return ' '});
 title=title.replace(/\s+\b(?:feat(?:uring)?|ft|with)\.?\s+(.+)$/i,(_,g)=>{guests.push(...credits(g));return ' '});
 title=title.replace(/[\(\[]([^\)\]]+)[\)\]]/g,(all,g)=>{if(artist.includes(canon(g))&&canon(g)){guests.push(canon(g));return ' '}return all});
 const all=[...new Set([...artist,...guests])].sort();
 const versions=(title.match(/\b(?:remix|rmx|sped[\s-]*up|speed[\s-]*up|slowed(?:[\s-]*down)?|nightcore|instrumental|karaoke|acoustic|live|cover|demo|edit|extended|reverb|remaster(?:ed)?|radio[\s-]*edit|mashup|acapella|a[\s-]*cappella)\b|リミックス|カラオケ|ライブ|커버|리믹스/gi)||[]).map(canon).sort();
 return {title:canon(title),artists:all,versions:[...new Set(versions)]};
}
function compareRecording(wanted,got){
 const a=identity(wanted),b=identity(got),same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
 if(!a.title||!b.title||!a.artists.length||!b.artists.length||!a.artists.some(v=>b.artists.includes(v)))return 'different';
 if(!same(a.versions,b.versions))return 'different';
 const ia=String(wanted.isrc||'').toUpperCase(),ib=String(got.isrc||'').toUpperCase(),valid=v=>/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(v);
 if(valid(ia)&&valid(ib)&&ia!==ib)return 'different';
 const d1=Number(wanted.duration),d2=Number(got.duration),known=d1>0&&d2>0,delta=known?Math.abs(d1-d2):null;
 if(known&&delta>30)return 'different';
 if(a.title!==b.title)return 'different';
 if(!same(a.artists,b.artists)||wanted.inferred)return 'review';
 if(known&&delta>5)return 'review';
 if(valid(ia)&&ia===ib)return 'match';
 return known?'match':'review';
}
function selectRecording(item,rows,parse){
 const candidates=[],seen=new Set(),wanted=cleanItem(item);
 for(const t of Array.isArray(rows)?rows.slice(0,36):[]){if(!t||t.source!=='audiomack'||typeof t.title!=='string'||typeof t.artist!=='string')continue;const v=parse(t.origin);if(!v||v.kind!=='song'||seen.has(v.origin))continue;seen.add(v.origin);const relation=compareRecording(wanted,t);if(relation!=='different')candidates.push({...t,origin:v.origin,relation})}
 const exact=candidates.filter(t=>t.relation==='match');
 return {state:exact.length===1?'matched':candidates.length?'review':'missing',selected:exact.length===1?exact[0]:null,candidates};
}
function queryVariants(title,artist){
 const core=String(title||'').replace(/\s*[\[(]\s*(?:feat(?:uring)?|ft|with)\.?\s+[^)\]]+[\])]/gi,' ').replace(/\s+\b(?:feat(?:uring)?|ft|with)\.?\s+.*$/i,' ').trim();
 const primary=String(artist||'').split(/\s*(?:[&,;、，×]|\/|\bfeat\.?\s+|\bft\.?\s+|\band\b)\s*/i)[0].trim();
 const sanitise=s=>s.replace(/[:/\\\x00-\x1f]/g,' ').replace(/\s+/g,' ').trim().slice(0,160);
 const simple=core.replace(/[\p{P}\p{S}]+/gu,' ').trim();
 const artistSimple=primary.replace(/[\p{P}\p{S}]+/gu,' ').trim();
 return [...new Set([sanitise(core+' '+primary),sanitise(simple+' '+artistSimple),sanitise(core)].filter(Boolean))].slice(0,3)
}
function queriesFor(item){const {title,artist}=cleanItem(item);return queryVariants(title,artist)}
export {compareRecording,selectRecording};

export function createPlaylistResolver($,{json,parseLink,importMetadata,open}){
 let run=0,rows=[],active=-1,busy=false,manualBusy=false;const results=$('amPlaylistResults'),progress=$('amPlaylistProgress'),cancel=$('amPlaylistCancel'),submit=$('amPlaylistForm').querySelector('button[type=submit]');
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 function render(){results.replaceChildren();$('amReport').disabled=!rows.some(r=>r&&r.state!=='pending');rows.forEach((r,i)=>{if(!r)return;const card=node('div',undefined,'am-result');card.append(node('strong',(i+1)+'. '+r.item.title+' — '+(r.item.artist||'Artis tidak diketahui')));const label=r.state==='matched'?'Cocok berdasarkan metadata':r.state==='chosen'?'Dipilih manual':r.state==='review'?'Perlu pilih versi':r.state==='error'?'API gagal; coba ulang':r.state==='missing'?'Belum ditemukan':'Mencari…';card.append(node('p',label,'muted'));if(r.attempts?.length){const d=node('details');d.append(node('summary','Detail pencarian'));for(const a of r.attempts)d.append(node('p',a.q+' · '+(a.error?'API gagal':a.count+' hasil'),'muted'));card.append(d)}if(r.selected){card.append(node('p',r.selected.title+' · '+r.selected.artist+' · '+Math.round(r.selected.duration||0)+' detik','muted'));const b=node('button',i===active?'Buka ulang widget':'▶ Buka widget','primary');b.type='button';b.onclick=()=>play(i);card.append(b)}if(r.candidates?.length>0){const d=node('details');d.append(node('summary','Pilihan rekaman ('+r.candidates.length+')'));for(const t of r.candidates){const line=node('div',undefined,'am-choice');line.append(node('span',t.title+' — '+t.artist+' · '+Math.round(t.duration||0)+' dtk'));const b=node('button','Pilih');b.type='button';b.onclick=()=>{r.selected=t;r.state='chosen';render()};line.append(b);d.append(line)}card.append(d)}if(!busy&&!manualBusy&&r.state!=='pending'){const d=node('details');d.append(node('summary','Cari manual atau masukkan link Audiomack'));const q=node('input');q.type='text';q.maxLength=160;q.value=queriesFor(r.item)[0]||'';q.setAttribute('aria-label','Kata kunci lagu '+(i+1));const b=node('button','Cari ulang');b.type='button';b.onclick=()=>manualSearch(i,q.value);const link=node('input');link.type='url';link.placeholder='https://audiomack.com/artis/song/judul';link.maxLength=1024;link.setAttribute('aria-label','Link Audiomack lagu '+(i+1));const add=node('button','Gunakan link pilihan saya');add.type='button';add.onclick=()=>{const v=parseAudiomack(link.value);if(!v||v.kind!=='song'){progress.textContent='Masukkan link lagu Audiomack yang valid.';return}r.selected={title:r.item.title,artist:r.item.artist,origin:v.origin,duration:0,source:'audiomack',relation:'user-link'};r.state='chosen';render()};d.append(q,b,link,add);card.append(d)}if(r.other?.length){const d=node('details');d.append(node('summary','Hasil lain — belum terverifikasi ('+r.other.length+')'));for(const t of r.other){const line=node('div',undefined,'am-choice');line.append(node('span',t.title+' — '+t.artist+' · '+Math.round(t.duration||0)+' dtk'));const b=node('button','Pilih manual');b.type='button';b.onclick=()=>{r.selected=t;r.state='chosen';render()};line.append(b);d.append(line)}card.append(d)}results.append(card)})}

 function otherRows(all,selected){const excluded=new Set(selected.map(t=>t.origin)),seen=new Set();return all.flatMap(t=>{if(!t||t.source!=='audiomack'||typeof t.title!=='string'||typeof t.artist!=='string')return [];const v=parseAudiomack(t.origin);if(!v||v.kind!=='song'||excluded.has(v.origin)||seen.has(v.origin))return [];seen.add(v.origin);return [{...t,origin:v.origin,relation:'unverified'}]}).slice(0,12)}
 async function manualSearch(i,raw){if(busy||manualBusy)return;const q=String(raw||'').replace(/[:/\\\x00-\x1f]/g,' ').trim().slice(0,160);if(!q)return;const seq=run,r=rows[i];manualBusy=true;submit.disabled=true;progress.textContent='Mencari ulang: '+q;render();try{const data=await json('/api/gateway',{mode:'nodelink-search',provider:'audiomack',q});if(seq!==run)return;if(!Array.isArray(data.items))throw Error('Respons tidak valid');const all=[...(r.candidates||[]),...(r.other||[]),...data.items];const m=selectRecording(r.item,all,parseAudiomack);rows[i]={...r,...m,other:otherRows(all,m.candidates),attempts:[...(r.attempts||[]),{q,count:data.items.length}]};if(r.state==='chosen'){rows[i].selected=r.selected;rows[i].state='chosen'}progress.textContent='Pencarian ulang selesai. Periksa pilihan rekaman.'}catch(e){if(seq===run)progress.textContent='Pencarian ulang gagal: '+e.message}finally{if(seq===run){manualBusy=false;submit.disabled=false;render()}}}
 $('amReport').onclick=()=>{const body={version:'4.6.2',sourceCount:rows.length,rows:rows.map(r=>({original:r.item,normalized:cleanItem(r.item),state:r.state,selected:r.selected,attempts:r.attempts||[],candidates:r.candidates||[],other:r.other||[]}))};const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));const a=node('a');a.href=url;a.download='denimusic-audiomack-report.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)};
 function play(i){const v=parseAudiomack(rows[i]?.selected?.origin);if(!v)return;active=i;$('amPlaylistNow').textContent='Widget '+(i+1)+'/'+rows.length+' · '+rows[i].selected.title+' (tekan Play di widget)';render();open(v)}
 function next(){const i=rows.findIndex((r,j)=>j>active&&r?.selected);if(i>=0)play(i);else $('amPlaylistNow').textContent='Tidak ada kandidat terpilih selanjutnya.'}
 $('amPlaylistNext').onclick=next;$('amPlaylistFirst').onclick=()=>{const i=rows.findIndex(r=>r?.selected);if(i>=0)play(i)};
 $('amPlaylistCancel').onclick=()=>{++run;busy=false;submit.disabled=false;cancel.hidden=true;progress.textContent='Pencarian dibatalkan. Hasil yang selesai dipertahankan.';render()};
 $('amPlaylistForm').onsubmit=async e=>{e.preventDefault();if(manualBusy)return;const seq=++run;busy=true;submit.disabled=true;cancel.hidden=false;rows=[];active=-1;results.replaceChildren();$('amPlaylistNow').textContent='';progress.textContent='Membaca metadata playlist…';try{const input=parseLink($('amPlaylistLink').value.trim());if(!['youtube','metadata'].includes(input.kind))throw Error('Gunakan link YouTube Music, Spotify atau Apple Music.');const data=await importMetadata(input);if(seq!==run)return;const items=(data.items||[]).slice(0,50);rows=items.map(item=>({item,state:'pending',selected:null,candidates:[]}));let cursor=0,done=0;const memo=new Map();const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));const search=q=>{if(!memo.has(q)){const p=(async()=>{try{return await json('/api/gateway',{mode:'nodelink-search',provider:'audiomack',q})}catch{await wait(1200);if(seq!==run)throw Error('Cancelled');return json('/api/gateway',{mode:'nodelink-search',provider:'audiomack',q})}})();memo.set(q,p);p.catch(()=>{if(memo.get(q)===p)memo.delete(q)})}return memo.get(q)};
 function counts(){return {matched:rows.filter(r=>r.state==='matched').length,review:rows.filter(r=>r.state==='review').length,missing:rows.filter(r=>r.state==='missing').length,error:rows.filter(r=>r.state==='error').length}}
 function report(){const c=counts();progress.textContent=done+'/'+items.length+' diperiksa · '+c.matched+' cocok · '+c.review+' perlu pilih · '+c.missing+' belum ditemukan · '+c.error+' gagal API'+(data.more?' · maksimal 50 lagu':'')}
 async function worker(){while(seq===run&&cursor<items.length){const i=cursor++,item=items[i];const all=[],attempts=[];let result={state:'missing',selected:null,candidates:[]};for(const q of queriesFor(item)){if(seq!==run)return;try{const r=await search(q);if(seq!==run)return;if(!Array.isArray(r.items))throw Error('Invalid API response');all.push(...r.items);attempts.push({q,count:r.items.length});result=selectRecording(item,all,parseAudiomack);if(result.state==='matched')break}catch{if(seq!==run)return;attempts.push({q,error:true})}await wait(250)}if(seq!==run)return;if(result.state==='missing'&&attempts.some(a=>a.error))result.state='error';rows[i]={item,...result,attempts,other:otherRows(all,result.candidates)};done++;report();render();await wait(200)}}
 report();render();await worker();if(seq!==run)return;report();$('amPlaylistNow').textContent='Pilih kandidat yang cocok, lalu buka widget. Lagu dari widget berbeda harus dilanjutkan manual.';}catch(e){if(seq===run)progress.textContent='Gagal: '+e.message}finally{if(seq===run){busy=false;submit.disabled=false;cancel.hidden=true;render()}}};
}
