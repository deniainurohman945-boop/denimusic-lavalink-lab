'use strict';
const {createHash,timingSafeEqual}=require('node:crypto');
const env=process.env, base='https://api.soundcloud.com';
let token=null,pending=null,used=0,windowStart=Date.now();
const configured=()=>env.SOUNDCLOUD_ENABLE==='1'&&!!env.SOUNDCLOUD_CLIENT_ID&&!!env.SOUNDCLOUD_CLIENT_SECRET&&(env.SOUNDCLOUD_LAB_KEY||'').length>=32;
const fail=(status,message)=>Object.assign(new Error(message),{status});
const urn=v=>typeof v==='string'&&/^soundcloud:tracks:\d{1,20}$/.test(v);
function safe(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port?u:null}catch{return null}}
function origin(v){const u=safe(v);return u&&['soundcloud.com','www.soundcloud.com'].includes(u.hostname)?u.href:''}
function media(v){const u=safe(v);return u&&(u.hostname.endsWith('.sndcdn.com')||u.hostname.endsWith('.media-streaming.soundcloud.cloud'))&&u.pathname.endsWith('.m3u8')?u.href:''}
function track(t){const link=origin(t?.permalink_url),creator=origin(t?.user?.permalink_url);return t?.access==='playable'&&t.sharing==='public'&&t.streamable!==false&&urn(t.urn)&&link&&creator&&t.title&&t.user?.username?{id:t.urn,title:String(t.title).slice(0,250),artist:String(t.metadata_artist||t.user.username).slice(0,200),uploader:String(t.user.username).slice(0,200),creator,origin:link,duration:Math.max(0,Number(t.duration)||0)/1000,access:'playable'}:null}
async function auth(){
 if(token&&token.until>Date.now())return token.value;
 if(!pending)pending=(async()=>{
 const refresh=token?.refresh;
 const form=new URLSearchParams(refresh?{grant_type:'refresh_token',refresh_token:refresh,client_id:env.SOUNDCLOUD_CLIENT_ID,client_secret:env.SOUNDCLOUD_CLIENT_SECRET}:{grant_type:'client_credentials'});
 const r=await fetch('https://secure.soundcloud.com/oauth/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(env.SOUNDCLOUD_CLIENT_ID+':'+env.SOUNDCLOUD_CLIENT_SECRET).toString('base64'),Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},body:form,redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!r.ok){token=null;throw fail(r.status===429?429:502,'Otorisasi SoundCloud gagal; periksa aplikasi atau kuota')}
 const j=await r.json();if(typeof j.access_token!=='string'||!j.access_token)throw fail(502,'Token tidak valid');
 token={value:j.access_token,refresh:typeof j.refresh_token==='string'?j.refresh_token:null,until:Date.now()+Math.max(1,(Number(j.expires_in)||3600)-60)*1000};return token.value;
 })().finally(()=>pending=null);
 return pending;
}
async function get(path){const u=new URL(path,base);if(u.origin!==base||u.username||u.password)throw fail(502,'URL API tidak valid');const r=await fetch(u.href,{headers:{Authorization:'OAuth '+await auth(),Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(8000)});if(r.status===401)token=null;if(r.status===429)throw fail(429,'Kuota SoundCloud tercapai');return r}
async function json(path){const r=await get(path);if(!r.ok)throw fail(r.status===403||r.status===404?404:502,'Track atau API tidak tersedia');return r.json()}
async function search(q){if(typeof q!=='string'||!q.trim()||q.length>160)throw fail(400,'Judul pencarian tidak valid');const j=await json('/tracks?'+new URLSearchParams({q:q.trim(),access:'playable',limit:'10',linked_partitioning:'true'}));const list=Array.isArray(j)?j:j.collection;if(!Array.isArray(list))throw fail(502,'Respons katalog tidak valid');return list.slice(0,10).map(track).filter(Boolean)}
async function prepare(id){
 if(!urn(id))throw fail(400,'ID SoundCloud tidak valid');
 const path='/tracks/'+encodeURIComponent(id),t=track(await json(path));if(!t||t.id!==id)throw fail(403,'Track diblokir, preview saja, atau tidak publik');
 const s=await json(path+'/streams');
 for(const [quality,value] of [[160,s.hls_aac_160_url],[96,s.hls_aac_96_url]]){
 let stream=media(value);const u=safe(value);
 if(!stream&&u&&u.origin===base&&/^\/tracks\/[^/]+\/streams\/[A-Za-z0-9_-]+(?:\/hls)?\/?$/.test(u.pathname)){
 const r=await get(u.href);if([301,302,303,307,308].includes(r.status))stream=media(r.headers.get('location'));else if(r.ok&&r.headers.get('content-type')?.includes('json')){const j=await r.json();stream=media(j.url)}
 }
 if(stream)return {track:t,stream,quality,format:'aac-hls'};
 }
 throw fail(422,'Tidak ada HLS AAC penuh yang diizinkan; preview tidak digunakan')
}
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');const reply=(s,j)=>res.status(s).json(j);
 if(req.method==='GET')return reply(200,{revision:'4.3-stream-lab',configured:configured(),format:'aac-hls',scope:'private-test'});
 if(req.method!=='POST')return reply(405,{error:'POST only'});
 if(!configured())return reply(503,{error:'SoundCloud belum diaktifkan'});
 const digest=x=>createHash('sha256').update(x).digest();const key=req.headers.authorization;
 if(typeof key!=='string'||key.length>512||!timingSafeEqual(digest(key),digest('Bearer '+env.SOUNDCLOUD_LAB_KEY)))return reply(401,{error:'Kode akses lab salah'});
 if(Date.now()-windowStart>=60000){windowStart=Date.now();used=0}if(++used>12)return reply(429,{error:'Batas pengujian tercapai'});
 try{const b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(b?.action==='search')return reply(200,{tracks:await search(b.q)});if(b?.action==='prepare')return reply(200,await prepare(b.id));return reply(400,{error:'Aksi tidak valid'})}catch(e){return reply(e.status||502,{error:e.status?e.message:'SoundCloud tidak merespons'})}
};
