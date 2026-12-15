'use strict';
const allowed=/^\/(tracks\/(trending|search)|resolve|playlists\/[A-Za-z0-9_-]{1,80}\/tracks)$/;
module.exports=async(req,res)=>{
 const reply=(status,data,cache='no-store')=>{res.setHeader('Cache-Control',cache);return res.status(status).json(data)};
 if(req.method!=='GET')return reply(405,{error:'GET only'});
 const q=new URL(req.url,'https://local.invalid').searchParams;const path=q.get('path')||'';if(!allowed.test(path))return reply(400,{error:'Unsupported path'});
 const url=new URL('https://api.audius.co/v1'+path);url.searchParams.set('app_name','DeniMusic');
 if(path==='/resolve'){try{const link=new URL(q.get('url'));if(link.protocol!=='https:'||!['audius.co','www.audius.co'].includes(link.hostname)||link.username||link.password||link.href.length>1800)throw Error();url.searchParams.set('url',link.href)}catch{return reply(400,{error:'Invalid Audius URL'})}}
 if(path==='/tracks/search'){const term=(q.get('query')||'').trim();if(!term||term.length>200)return reply(400,{error:'Invalid query'});url.searchParams.set('query',term);if(q.get('genre'))url.searchParams.set('genre',q.get('genre').slice(0,80))}
 if(path.startsWith('/tracks/'))url.searchParams.set('limit',String(Math.min(50,Math.max(1,Number(q.get('limit'))||40))));
 try{const r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000)});if(!r.ok)return reply(r.status===429?429:502,{error:'Upstream HTTP '+r.status});const j=await r.json();if(j.data==null)return reply(502,{error:'Invalid upstream response'});return reply(200,{data:j.data},'public, max-age=60, s-maxage=120')}catch{return reply(502,{error:'Catalog unavailable'})}
};
