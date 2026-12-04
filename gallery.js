document.addEventListener('DOMContentLoaded', async () => {
  const path = location.pathname.split('/').filter(Boolean);
  const slug = path[0] || new URLSearchParams(location.search).get('biz') || '';
  document.body.dataset.business = slug;
  const grid = document.getElementById('album-grid');
  const index = document.getElementById('album-index');
  const detail = document.getElementById('album-detail');
  const back = document.getElementById('gallery-back');
  const detailBack = document.getElementById('detail-back');
  let albums = [];

  back.href = slug ? '/' + encodeURIComponent(slug) : '/';
  function photo(path) {
    return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(png|jpg|webp)$/.test(path || '')
      ? SUPABASE_URL + '/storage/v1/object/public/service-photos/' + path : '';
  }
  function normalise(data) {
    const saved = Array.isArray(data.albums) ? data.albums : Array.isArray(data.gallery_albums) ? data.gallery_albums : [];
    const structured = saved.map((album, position) => ({
      id: String(album.id || position),
      title: album.title || 'Untitled collection',
      date: album.date || '',
      description: album.description || '',
      layout: ['editorial','polaroid','masonry','cinematic'].includes(album.layout) ? album.layout : 'editorial',
      paths: Array.isArray(album.photo_paths) ? album.photo_paths : [],
      cover: album.cover_photo_path || (album.photo_paths || [])[0] || ''
    })).filter(album => album.paths.length);
    if (structured.length) return structured;
    const paths = Array.isArray(data.gallery_photo_paths) ? data.gallery_photo_paths : [];
    return paths.length ? [{id:'portfolio',title:'Portfolio',date:'',description:'A selection of our latest work.',paths,cover:paths[0]}] : [];
  }
  function renderIndex() {
    index.hidden = false; detail.hidden = true; grid.replaceChildren();
    if (!albums.length) {
      const empty = document.createElement('p'); empty.className = 'album-empty';
      empty.textContent = 'New portfolio collections will appear here soon.';
      grid.appendChild(empty); return;
    }
    albums.forEach(album => {
      const card = document.createElement('button'); card.type = 'button'; card.className = 'album-card';
      const cover = document.createElement('img'); cover.className = 'album-cover'; cover.alt = '';
      const coverUrl = photo(album.cover); if (coverUrl) PhotoTools.set(cover, coverUrl, {width:640,sizes:'(max-width:780px) 50vw, 33vw',lazy:false,priority:true}); card.appendChild(cover);
      if(slug==='nixphotography'){
        const alternate=album.paths.find(p=>p!==album.cover && photo(p));
        if(alternate){
          const preview=document.createElement('img'); preview.className='album-preview'; preview.alt=''; preview.setAttribute('aria-hidden','true');
          PhotoTools.set(preview,photo(alternate),{width:640,sizes:'(max-width:780px) 50vw, 33vw',lazy:true});
          const frame=document.createElement('span'); frame.className='instant-photo'; cover.replaceWith(frame); frame.append(cover,preview);
        }
      }
      const meta = document.createElement('div'); meta.className = 'album-meta'; meta.textContent = album.date; card.appendChild(meta);
      const title = document.createElement('h2'); title.textContent = album.title; card.appendChild(title);
      const description = document.createElement('p'); description.textContent = album.description; card.appendChild(description);
      const open = document.createElement('div'); open.className = 'album-open'; open.innerHTML = '<span>View the gallery (' + album.paths.length + ')</span><span aria-hidden="true">›</span>'; if(slug !== 'nixphotography') card.appendChild(open);
      let pointer=null,x=0,y=0;
      function finish(){pointer=null;card.classList.remove('touch-preview');}
      if(slug==='nixphotography' && card.querySelector('.album-preview')){
        card.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isPrimary)return;pointer=e.pointerId;x=e.clientX;y=e.clientY;card.classList.add('touch-preview');});
        card.addEventListener('pointermove',e=>{if(e.pointerId===pointer&&Math.hypot(e.clientX-x,e.clientY-y)>12)finish();});
        for(const type of ['pointerup','pointercancel','lostpointercapture'])card.addEventListener(type,e=>{if(e.pointerId===pointer)finish();});
        card.addEventListener('contextmenu',e=>{if(pointer!==null)e.preventDefault();});
      }
      card.addEventListener('click',()=>openAlbum(album)); grid.appendChild(card);
    });
  }
  function openAlbum(album, updateHistory = true) {
    if (updateHistory) history.pushState({album:album.id}, '', '#' + encodeURIComponent(album.id));
    index.hidden = true; detail.hidden = false;
    document.getElementById('album-date').textContent = album.date;
    document.getElementById('album-title').textContent = album.title;
    document.getElementById('album-description').textContent = album.description;
    const photos = document.getElementById('photo-grid'); photos.replaceChildren(); photos.dataset.layout=album.layout || 'editorial';
    const nav = document.getElementById('album-navigation');
    nav.replaceChildren();
    const at = albums.indexOf(album);
    function collectionArrow(label, symbol, target) {
      const button = document.createElement('button'); button.type='button'; button.className='collection-arrow'; button.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(symbol==='<'?'M15 6l-6 6 6 6':'M9 6l6 6-6 6')+'"/></svg>';
      button.setAttribute('aria-label',label); button.title=label; button.disabled=!target;
      if(target) button.onclick=()=>openAlbum(target);
      nav.appendChild(button);
    }
    collectionArrow('Previous collection','<',albums[at-1]);
    const book=document.createElement('a'); book.href=back.href; book.className='collection-book'; book.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px;margin-right:7px"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>Book a session'; nav.appendChild(book);
    collectionArrow('Next collection','>',albums[at+1]);
    const stable=slug==='nixphotography';
    const columns=stable?Array.from({length:matchMedia('(max-width:780px)').matches?2:3},()=>{const col=document.createElement('div');col.className='photo-column';photos.appendChild(col);return col;}):[];
    photos.classList.toggle('stable-columns',stable);
    album.paths.forEach((path, position) => { const url = photo(path); if (!url) return; const image = document.createElement('img'); image.alt = album.title + ' photo ' + (position + 1); const button=document.createElement('button'); button.type='button'; button.className='photo-view'; button.setAttribute('aria-label','View '+image.alt); button.appendChild(image); button.onclick=()=>showPhoto(album,position);
      if(stable){button.style.cssText='display:block;width:100%;margin:0 0 8px;';image.style.opacity='0';image.addEventListener('load',()=>{image.style.opacity='1';},{once:true});columns[position%columns.length].appendChild(button);}else photos.appendChild(button);
      PhotoTools.set(image,url,{width:960,sizes:'(max-width:780px) 50vw, 33vw',lazy:position >= 6,priority:position < 2}); if(image.complete&&image.naturalWidth)image.style.opacity='1';
    });
    if(stable){photos.style.cssText='display:grid;columns:auto;grid-template-columns:repeat('+columns.length+',minmax(0,1fr));gap:8px;align-items:start';}else photos.removeAttribute('style');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  const viewer=document.getElementById('photo-viewer');
  let viewedAlbum, viewedPosition;
  function showPhoto(album, position) {
    viewedAlbum=album; viewedPosition=position;
    const img=viewer.querySelector('img'); img.src=photo(album.paths[position]); img.alt=album.title+' photo '+(position+1);
    viewer.querySelector('[data-prev]').disabled=position===0;
    viewer.querySelector('[data-next]').disabled=position===album.paths.length-1;
    if(!viewer.open) viewer.showModal();
  }
  viewer.querySelector('[data-close]').onclick=()=>viewer.close();
  viewer.querySelector('[data-prev]').onclick=()=>showPhoto(viewedAlbum,viewedPosition-1);
  viewer.querySelector('[data-next]').onclick=()=>showPhoto(viewedAlbum,viewedPosition+1);
  viewer.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft' && viewedPosition>0) showPhoto(viewedAlbum,viewedPosition-1);
    if(event.key==='ArrowRight' && viewedPosition<viewedAlbum.paths.length-1) showPhoto(viewedAlbum,viewedPosition+1);
  });
  detailBack.addEventListener('click', () => { history.pushState({}, '', location.pathname); renderIndex(); window.scrollTo({top:0,behavior:'smooth'}); });
  window.addEventListener('popstate', () => { const id=decodeURIComponent(location.hash.slice(1)); const album=albums.find(item=>item.id===id); album ? openAlbum(album, false) : renderIndex(); });
  try {
    const response = await fetch(SUPABASE_URL + '/rest/v1/rpc/get_public_gallery', {method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_ANON_KEY,'Authorization':'Bearer '+SUPABASE_ANON_KEY},body:JSON.stringify({p_slug:slug})});
    if (!response.ok) throw new Error('Could not load the portfolio.');
    const data = await response.json(); if (!data) throw new Error('Could not find this portfolio.');
    document.title = (data.name || 'Portfolio') + ' — Gallery';
    document.getElementById('gallery-brand').textContent = data.name || 'Portfolio';
    albums = normalise(data); if(slug==='nixphotography'){const ambient=photo(albums.find(a=>/couple/i.test(a.title))?.cover || albums[0]?.cover);if(ambient)document.body.style.setProperty('--ambient-photo','url("'+ambient+'")');} renderIndex();
    const selected=albums.find(item=>item.id===decodeURIComponent(location.hash.slice(1))); if(selected) openAlbum(selected, false);
  } catch (error) { grid.innerHTML='<p class="album-empty">' + error.message + '</p>'; }
});