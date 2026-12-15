/* Conservative metadata matching, no audio extraction. */
(function(root){'use strict';
 const fold=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const cleanTitle=s=>String(s||'').replace(/\s*[\[(](?:official(?: music)? video|official audio|lyrics?|lyric video|visualizer|audio|mv|hd|4k)[\])]\s*/gi,' ').trim();
 const cleanArtist=s=>String(s||'').replace(/\s*-\s*Topic\s*$/i,'').replace(/\s+VEVO$/i,'').trim();
 function identity(t){let title=cleanTitle(t.title),artist=cleanArtist(t.artist);const pieces=title.split(/\s+[-–—]\s+/);if(pieces.length===2 && (!artist||fold(pieces[0])===fold(artist))) {artist=pieces[0];title=pieces[1]};return {title,artist};}
 function query(t){const x=identity(t);return `${x.title} ${x.artist}`.trim().slice(0,200)}
 function match(t,candidates){const x=identity(t);if(!fold(x.title)||!fold(x.artist))return null;const possible=candidates.filter(c=>{const y=identity(c);return fold(x.title)===fold(y.title)&&fold(x.artist)===fold(y.artist)&&(!(t.duration>0)||c.duration>0&&Math.abs(t.duration-c.duration)<=Math.max(5,t.duration*.035));});return possible.length===1?possible[0]:null;}
 function parseLink(value){try{const u=new URL(value.trim());if(u.protocol!=='https:'||u.username||u.password||!['youtube.com','www.youtube.com','music.youtube.com','m.youtube.com','youtu.be'].includes(u.hostname))return null;const list=u.searchParams.get('list');if(/^[A-Za-z0-9_-]{10,150}$/.test(list||''))return {id:list};const video=u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v');return /^[A-Za-z0-9_-]{11}$/.test(video||'')?{video}:null;}catch{return null}}
 const api={query,match,parseLink};if(typeof module==='object'&&module.exports)module.exports=api;else root.SmartMatch=api;
})(typeof globalThis==='object'?globalThis:this);
