const chatDrafts = new Map();
let activeChatId = '';
const chatClock = new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'});
const photoIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>';

function chatFilmCatalog() {
  const featured=films.map((film,index)=>({
    key:'film:'+film.id,title:film.title,meta:film.meta,poster:'media/'+film.id+'.webp',
    url:'https://www.kinopoisk.ru/'+pages[index]+'/',index
  }));
  const titles=new Set(featured.map(film=>film.title));
  const catalogEntries=Object.entries(referenceTitles).filter(([,title])=>!titles.has(title)).map(([id,title])=>({
    key:'reference:'+id,title,poster:refImage(id),reference:id,meta:referenceCatalog[id]?.year,
    url:referenceCatalog[id]?'https://www.kinopoisk.ru/'+referenceCatalog[id].path+'/':'https://www.kinopoisk.ru/index.php?kp_query='+encodeURIComponent(title)
  }));
  return [...featured,...catalogEntries];
}

function kinopoiskCardUrl(value) {
  try {
    const url=new URL(value.trim());
    if(url.protocol!=='https:'||!['kinopoisk.ru','www.kinopoisk.ru'].includes(url.hostname)||url.port||url.username||url.password)return null;
    const path=url.pathname.match(/^\/(film|series)\/\d+\/?$/)?.[0];
    return path?'https://www.kinopoisk.ru'+path.replace(/\/?$/,'/'):null;
  } catch {
    return null;
  }
}

function chatDraft() {
  if(!chatDrafts.has(activeChatId))chatDrafts.set(activeChatId,{text:'',film:null,photo:null,reading:null,error:''});
  return chatDrafts.get(activeChatId);
}

function chatFilmTile(film, extra='') {
  const poster=film.poster
    ? '<img src="'+esc(film.poster)+'" alt="" loading="lazy">'
    : '<span class="chatFilmPlaceholder">'+icon('feed')+'</span>';
  return poster+'<span><strong>'+esc(film.title)+'</strong><small>'+esc(film.meta||'Карточка Кинопоиска')+'</small></span>'+extra;
}

function chatMessageMarkup(message,index) {
  const {text,photo,film,time}=typeof message==='string'?{text:message}:message;
  const attachment=photo?'<img class="chatImage" src="'+esc(photo)+'" alt="Фото в сообщении">':'';
  const card=film?'<button type="button" class="chatFilmTile sentFilm" data-chat-card="'+index+'">'+chatFilmTile(film)+'</button>':'';
  return '<article class="chatBubble outgoing">'+attachment+card+(text?'<p>'+esc(text)+'</p>':'')+(time?'<time>'+chatClock.format(time)+'</time>':'')+'</article>';
}

async function prepareChatPhoto(file) {
  const bitmap=await createImageBitmap(file);
  try {
    const scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height));
    const frame=document.createElement('canvas');
    frame.width=Math.max(1,Math.round(bitmap.width*scale));
    frame.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=frame.getContext('2d',{alpha:false});
    context.drawImage(bitmap,0,0,frame.width,frame.height);
    return frame.toDataURL('image/jpeg',.82);
  } finally {
    bitmap.close();
  }
}

function messageFriend(id) {
  const person=friendDirectory.find(friend=>friend.id===id);
  if(!person||!data.friendIds.includes(id))return;
  activeChatId=id;
  const draft=chatDraft();
  const thread=((data.directMessages??={})[id]??=[]);
  fullPage('messages',esc(person.name),`
    <header class="chatIdentity"><span class="avatar" aria-hidden="true">${esc(person.name[0])}</span>
      <span><b>${esc(person.name)}</b><small>@${esc(person.id)}</small></span></header>
    <div class="demoMessages" role="log" aria-label="Сообщения">
      <p class="chatDate">Пример переписки</p>
      <article class="chatBubble incoming"><p>Привет! Есть что посмотреть сегодня?</p><time>19:32</time></article>
      <div id="chatOutgoing"></div>
    </div>
    <form id="messageForm">
      <div id="chatAttachments"></div><small id="chatError" role="status"></small>
      <div class="chatTools">
        <button id="chatPhotoButton" type="button">${photoIcon}<span>Фото</span></button>
        <input id="chatPhotoInput" type="file" accept="image/*" aria-label="Выбрать фото" hidden>
        <button id="openChatFilms" type="button">${icon('feed')}<span>Поделиться фильмом</span></button>
      </div>
      <div class="chatComposer"><input type="text" maxlength="400" aria-label="Сообщение" placeholder="Написать сообщение" value="${esc(draft.text)}">
        <button id="chatSend" type="submit" aria-label="Отправить сообщение">${icon('share')}</button></div>
    </form>
    <small class="chatLocal">Сообщения хранятся в этом браузере.</small>`);
  const overlay=$('overlay');
  overlay.querySelector('.sheet').classList.add('chatRoom');
  const form=$('messageForm'), list=overlay.querySelector('.demoMessages'), input=form.querySelector('input[type=text]');
  const photoInput=$('chatPhotoInput');
  const updateMessages=()=>{
    $('chatOutgoing').innerHTML=thread.map(chatMessageMarkup).join('');
    list.scrollTop=list.scrollHeight;
  };
  const updateDraft=()=>{
    if(opened!=='messages'||activeChatId!==id||$('messageForm')!==form)return;
    $('chatAttachments').innerHTML=[
      draft.photo?'<div class="chatDraftPhoto"><img src="'+esc(draft.photo)+'" alt="Фото к отправке"><button type="button" data-remove-attachment="photo" aria-label="Убрать фото">×</button></div>':'',
      draft.film?'<div class="chatFilmTile draftFilm">'+chatFilmTile(draft.film,'<button type="button" data-remove-attachment="film" aria-label="Убрать карточку фильма">×</button>')+'</div>':''
    ].join('');
    $('chatError').textContent=draft.reading?'Подготавливаем фото…':draft.error;
    $('chatSend').disabled=Boolean(draft.reading)||!input.value.trim()&&!draft.photo&&!draft.film;
  };
  updateMessages();
  updateDraft();
  input.oninput=()=>{draft.text=input.value;draft.error='';updateDraft();};
  $('chatPhotoButton').onclick=()=>photoInput.click();
  $('openChatFilms').onclick=()=>openChatFilmPicker(id);
  photoInput.onchange=async()=>{
    const file=photoInput.files[0];
    if(!file)return;
    photoInput.value='';
    draft.reading=file;
    draft.error='';
    updateDraft();
    try {
      const photo=await prepareChatPhoto(file);
      if(draft.reading===file)draft.photo=photo;
    } catch {
      if(draft.reading===file)draft.error='Фото не открылось. Попробуй JPG, PNG или WebP.';
    } finally {
      if(draft.reading===file)draft.reading=null;
      updateDraft();
    }
  };
  $('chatAttachments').onclick=event=>{
    const key=event.target.closest('[data-remove-attachment]')?.dataset.removeAttachment;
    if(key){draft[key]=null;updateDraft();}
  };
  list.onclick=event=>{
    const card=event.target.closest('[data-chat-card]');
    const film=card&&thread[Number(card.dataset.chatCard)]?.film;
    if(film)openChatFilmCard(film);
  };
  form.onsubmit=event=>{
    event.preventDefault();
    const text=input.value.trim();
    if(draft.reading||!text&&!draft.photo&&!draft.film)return;
    thread.push({text,photo:draft.photo,film:draft.film,time:Date.now()});
    if(!persist()){
      thread.pop();
      draft.error='Не хватило места в браузере. Попробуй отправить без фото.';
      updateDraft();
      return;
    }
    Object.assign(draft,{text:'',film:null,photo:null,error:''});
    input.value='';
    updateMessages();
    updateDraft();
  };
}

function openChatFilmPicker(id=activeChatId) {
  activeChatId=id;
  const films=chatFilmCatalog();
  fullPage('chatfilms','Поделиться фильмом',`
    <label class="chatFilmSearch"><span class="srOnly">Название фильма или сериала</span>
      <input id="chatFilmSearch" type="search" placeholder="Название фильма или сериала" autocomplete="off"></label>
    <details class="chatExternalPicker"><summary>Фильм из полного каталога</summary>
      <p class="quiet">Найди фильм на Кинопоиске и вставь ссылку на его карточку.</p>
      <a id="chatFullCatalog" href="https://www.kinopoisk.ru/" target="_blank" rel="noopener">Искать на Кинопоиске</a>
      <form id="chatExternalFilm">
        <input name="title" maxlength="100" required aria-label="Название для карточки" placeholder="Название фильма">
        <input name="url" type="url" required aria-label="Ссылка с Кинопоиска" placeholder="Ссылка с Кинопоиска">
        <small id="chatExternalError" role="status"></small>
        <button type="submit">Прикрепить карточку</button>
      </form></details>
    <h4 class="chatPickerHeading">Каталог прототипа</h4>
    <div id="chatFilmResults"></div>`);
  $('overlay').querySelector('.sheet').classList.add('chatPicker');
  const search=$('chatFilmSearch'),results=$('chatFilmResults'),external=$('chatExternalFilm');
  const attach=film=>{
    chatDraft().film=film;
    messageFriend(id);
  };
  const update=()=>{
    const text=search.value.trim(),query=text.toLocaleLowerCase('ru').replaceAll('ё','е');
    const found=films.filter(film=>film.title.toLocaleLowerCase('ru').replaceAll('ё','е').includes(query));
    results.innerHTML=found.map(film=>'<button type="button" class="chatFilmTile" data-pick-film="'+esc(film.key)+'">'+chatFilmTile(film)+'</button>').join('')||
      '<p class="quiet">Попробуй другое название или открой полный каталог ниже.</p>';
    $('chatFullCatalog').href='https://www.kinopoisk.ru/index.php?kp_query='+encodeURIComponent(text);
  };
  search.oninput=update;
  update();
  results.onclick=event=>{
    const key=event.target.closest('[data-pick-film]')?.dataset.pickFilm;
    const film=films.find(entry=>entry.key===key);
    if(film)attach(film);
  };
  external.onsubmit=event=>{
    event.preventDefault();
    const title=external.elements.title.value.trim();
    const url=kinopoiskCardUrl(external.elements.url.value);
    if(!url||!title){
      $('chatExternalError').textContent='Укажи название и ссылку на фильм или сериал с Кинопоиска.';
      return;
    }
    attach({title,url});
  };
}

function openChatFilmCard(film) {
  if(film.reference&&referenceCatalog[film.reference]){referenceDetail(film.reference,'messages');return;}
  if(Number.isInteger(film.index)&&films[film.index]?.title===film.title){
    openFilmCard(film.index,'messages');
    return;
  }
  fullPage('chatcard',esc(film.title),`<div class="chatLinkedCard">
    <div class="chatFilmTile">${chatFilmTile(film)}</div>
    <a class="orangePill" href="${esc(film.url)}" target="_blank" rel="noopener">Открыть на Кинопоиске</a>
  </div>`);
}
