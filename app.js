'use strict';
const $=id=>document.getElementById(id);
const films=[
 {id:'wick',title:'Джон Уик 4',meta:'Боевик · 2 ч 49 мин · 18+',desc:'Одна последняя дуэль за свободу. Ночной Париж и неон большого города.',friend:'Аня оценила на 9',initial:'А',badge:'★',person:'anya.k',level:'Знаток боевиков',comment:'Пересмотрела сцену на лестнице. Вот это хореография!'},
 {id:'lefty',title:'Левша',meta:'Приключения · Детектив · 12+',desc:'Дворянин и изобретатель раскрывают заговор в Петербурге XIX века.',friend:'Миша посмотрел и оценил на 8',initial:'М',badge:'✓',person:'misha.film',level:'Киноман',comment:'Мне понравилось, как собрали атмосферу старого Петербурга.'},
 {id:'money',title:'Грязные деньги',meta:'Боевик · 1 ч 38 мин · 18+',desc:'Один остров, два спеца и миллиард, который нужно украсть.',friend:'Лена прокомментировала',initial:'Л',badge:'…',person:'lena.cinema',level:'Любитель кино',comment:'Оставлю на вечер. Кто уже посмотрел?'}
,
{"id": "opp", "title": "Оппенгеймер", "meta": "Биографическая драма · 2023", "desc": "Учёный собирает команду для эксперимента, который изменит мир.", "detail": "Нолан перемежает подготовку первого испытания с допросами, на которых Оппенгеймеру предстоит объяснить свои решения.", "person": "noir.club", "level": "Киноман", "comment": "Хочется рассмотреть каждый кадр на большом экране."},
{"id": "silk", "title": "Красный шёлк", "meta": "Детектив · 2025", "desc": "Опасный груз отправляется через всю страну в пассажирском поезде.", "detail": "В тесных купе у каждого своя легенда. Бывшему царскому агенту придётся разобраться, кому можно доверять.", "person": "vika.mov", "level": "Киноман", "comment": "Люблю детективы, где все подозреваемые в одном вагоне."},
{"id": "wed", "title": "Уэнздей", "meta": "Сериал · Фэнтези · 2022", "desc": "Уэнздей Аддамс переводят в академию «Невермор».", "detail": "Соседка обожает яркие цвета, одноклассники хранят секреты, а за оградой школы происходят странные нападения. Для Уэнздей это отличный повод начать расследование.", "person": "anya.k", "level": "Киноман", "comment": "Соседки по комнате подобраны идеально.", "friend": "Аня поставила лайк", "initial": "А", "badge": "♥"},
{"id": "frank", "title": "Франкенштейн", "meta": "Готическая драма · 2025", "desc": "Виктор Франкенштейн возвращает к жизни тело, собранное в лаборатории.", "detail": "Существо учится чувствовать и ищет встречи с создателем. Гильермо дель Торо даёт обоим возможность рассказать свою версию истории.", "person": "filmroom", "level": "Киноман", "comment": "Больше всего зацепила работа со светом."},
{"id": "mk", "title": "Мортал Комбат 2", "meta": "Фэнтези · Боевик", "desc": "Джонни Кейдж попадает на турнир, где исход боя решает судьбу Земли.", "detail": "У актёра за плечами множество экранных побед. В поединке с воинами Внешнего мира второго дубля уже не будет.", "person": "max.kino", "level": "Киноман", "comment": "Смотрю ради сцен турнира."},
{"id": "back", "title": "Закулисье реальности", "meta": "Хоррор · 2026", "desc": "За стеной мебельного магазина обнаруживается лабиринт пустых комнат.", "detail": "Жёлтые коридоры тянутся дальше, чем позволяет план здания. Даже знакомый гул ламп начинает звучать как предупреждение.", "person": "vera.k", "level": "Киноман", "comment": "Жутко даже от простого коридора."}
];
films.push(...extraFilms);
const feeds={'Для вас':[0,10,4,9,8],'Друзья':[1,2,14,5,11],'Популярное':[3,13,6,12,7]};
const mainModes=Object.keys(feeds);
const defaultRecommendations=[...feeds['Для вас']];
const tasteTags=film=>(film.meta+' '+(catalog[film.id]?.genre||'')).toLowerCase().match(/боевик|драм[аы]|детектив|фэнтези|хоррор|триллер|комеди[яи]|фантастик[аи]|приключени[яй]/g)||[];
function updateRecommendations(){
 const weights=new Map();
 for(const film of films){
  if(!data.previewPreferences?.[film.id])continue;
  for(const tag of new Set(tasteTags(film)))weights.set(tag,(weights.get(tag)||0)+1);
 }
 const score=index=>[...new Set(tasteTags(films[index]))].reduce((sum,tag)=>sum+(weights.get(tag)||0),0);
 const ordered=[...defaultRecommendations].sort((a,b)=>score(b)-score(a));
 if(ordered.some((index,i)=>index!==feeds['Для вас'][i])){
  feeds['Для вас']=ordered;
  if(feedMode==='Для вас')feedMode='';
 }
}
const details=['Уик ищет выход из-под власти Правления кланов. Путь к последнему поединку ведёт его через Осаку, Берлин и Париж.','В столице Российской империи встречаются люди из совершенно разных миров. Им приходится работать вместе, ведь разгадка кроется в деталях крошечного механизма.','Чтобы добраться до чужого состояния, участникам операции приходится играть сразу несколько ролей. Чем ближе добыча, тем труднее придерживаться плана.'];
const pages=['film/1267348','film/6553075','film/5437609','film/4664634','film/5364350','series/4365427','film/464475','film/4876869','film/5452841','film/5437088','film/1047492','film/6530127','film/5189350','film/915178','film/5235968'];
const folderNames={save:'Сохранённые превью',like:'Понравившиеся превью'};
let folderKey='',openedFolder='save',lastFeed='Для вас',volume=.65;
const selected=k=>films.map((f,i)=>data[k][f.id]?i:-1).filter(i=>i>=0);
const collectionItems=k=>selected(k==='save'?'reelSave':k);
const icons={star:'<path d="m12 2 3 6.5 7 .8-5.2 4.9 1.4 7.1-6.2-3.5-6.2 3.5 1.4-7.1L2 9.3l7-.8z"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 21h16"/>',bag:'<path d="M3 8h18l-2 13H5zM8 8V4h8v4"/>',like:'<path d="M20.5 4.8a5.1 5.1 0 0 0-7.2 0L12 6.2l-1.3-1.4a5.1 5.1 0 0 0-7.2 7.3L12 21l8.5-8.9a5.1 5.1 0 0 0 0-7.3Z"/>',comments:'<path d="M21 11.5a8.5 8.5 0 0 1-9 8.5 10 10 0 0 1-4-.8L3 21l1.3-4.8A8.5 8.5 0 1 1 21 11.5Z"/>',share:'<path d="m21 3-6 18-4.5-8.5L3 9l18-6ZM10.5 12.5 21 3"/>',save:'<path d="M6 3h12v18l-6-4-6 4V3Z"/>',feed:'<rect x="3" y="4" width="18" height="16" rx="4"/><path d="m10 9 5 3-5 3Z"/>',profile:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',check:'<path d="m4 12 5 5 11-11"/>'};
const backIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>';
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
const actions={like:'Нравится',comments:'Комментарии',share:'Поделиться',save:'Сохранить превью'};
function blank(){return {like:{},save:{},comments:{},votes:{},rewards:{}}}
let data=blank();data.friendIds=[...starterFriendIds];try{
 const stored=localStorage.getItem('kinolenta-v1');
 if(stored)Object.assign(data,JSON.parse(stored));
 else {data.like={silk:true,wed:true,money:true};localStorage.setItem('kinolenta-v1',JSON.stringify(data))}
}catch{}
// Old versions saved both items together. Keep those existing reels on upgrade.
data.reelSave ??= {...data.save};
data.viewerFilmSaves ??= Object.fromEntries(Object.keys(data.rewards)
 .filter(key=>key.startsWith('save:')&&data.save[key.slice(5)]).map(key=>[key.slice(5),true]));
data.previewPreferences ??= {};
let mode='Для вас',pos=0,paused=false,opened='',auto=false,noticeTimer;
const current=()=>films[feeds[mode][pos]];
const persist=()=>{if(auto)return true;try{localStorage.setItem('kinolenta-v1',JSON.stringify(data));return true}catch{return false}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reels=$('reels');
let muted=false, frame, dragged=false, feedMode='', requestId=0, scrubbed=null;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundIcon=on=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(on?'<path d="M15 8q5 4 0 8m3-11q7 7 0 14"/>':'<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';
function note(s){$('notice').classList.toggle('savedToast',s.startsWith('Сохранено:'));clearTimeout(noticeTimer);$('notice').textContent=s;noticeTimer=setTimeout(()=>$('notice').replaceChildren(),2600)}
function nav() {
 const route = opened === 'filmcard' ? cardOrigin : opened==='contextcard'?referenceCardOrigin : ['referencecollection','person','article','filters'].includes(opened)?contextOrigin:opened;
 const page = route in sectionNames ? route : profilePages.includes(route) || ['save','like'].includes(route) || folderKey ? 'profile' : 'feed';
 for (const key of ['home','feed','tickets','profile','search']) {
  const button = $(key + 'Nav');
  button.classList.toggle('on', key === page);
  button.setAttribute('aria-current', key === page ? 'page' : 'false');
 }
}
function makeReel(n){
 const f=films[n],el=document.createElement('article');el.className='reel';
 // Keep a sequel number with its name and a one-letter preposition with its word.
 const reelTitle=esc(f.title.replace(/ (\d+)$/u,'\u00a0$1').replace(/(^| )([А-ЯЁа-яё]) (?=\S)/gu,'$1$2\u00a0'));
 const social=f.friend?'<div class="friend"><span class="avatar '+(f.badge==='✓'?'watched':'')+'">'+f.initial+'<sub>'+f.badge+'</sub></span>'+f.friend+'</div>':'';
 el.innerHTML=`<video muted playsinline preload="metadata" poster="media/${f.id}.webp" src="media/${f.id}.mp4" aria-label="Трейлер: ${f.title}"></video><div class="reelshade"></div>
 <button class="reelplay" data-play aria-label="Приостановить трейлер"></button>
 <div class="volumeControl"><button class="sound" data-sound></button><label class="slider"><span>Громкость</span><input data-volume type="range" min="0" max="100" aria-label="Громкость видео" value="65"></label></div>
 <div class="actions"></div><div class="film">${social}<h2><button data-detail aria-label="Открыть карточку: ${f.title}"><span>${reelTitle}</span></button></h2><div class="metadata">${f.meta}</div><button class="description" data-desc aria-expanded="false">${f.desc} <span class="extra"><span>${f.detail||details[n]}</span></span><b>Ещё</b></button></div>
 <div class="ending" hidden style="--cover:url(media/${f.id}.webp)"><strong>${reelTitle}</strong><button class="endDetail" data-detail>О фильме</button><button data-replay><span class="replayClock" aria-hidden="true"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" pathLength="100"/></svg>↻</span>Смотреть превью снова</button></div>
 <div class="timeline"><i></i><input type="range" data-seek min="0" max="1000" value="0" aria-label="Перемотать превью"></div>`;
 const video=el.querySelector('video'),timeline=el.querySelector('.timeline'),bar=timeline.querySelector('i'),ending=el.querySelector('.ending');
 function progress(){
  const played = video.currentTime / video.duration || 0;
  bar.style.transform = 'scaleX(' + played + ')';
  timeline.style.setProperty('--played', played * 100 + '%');
  if(video!==scrubbed)timeline.querySelector('[data-seek]').value = Math.round(1000 * played);
  const done=video.ended;
  const changed=ending.hidden===done;
  ending.hidden=!done;el.classList.toggle('atEnd',done);
  if(changed&&el===reels.children[pos])requestAnimationFrame(positionHint);
 }
 video.onloadedmetadata=video.ontimeupdate=progress;
 video.onended=()=>{progress();playState()};
 ending.querySelector('circle').addEventListener('animationend',()=>{if(el===reels.children[pos]&&!opened&&!document.hidden&&!paused&&video.ended){video.currentTime=0;progress();playState()}});
 return el
}
function playState(){
 const epoch=++requestId;
 Array.from(reels.children).forEach((el,i)=>{
  const video=el.querySelector('video'),button=el.querySelector('[data-play]'),sound=el.querySelector('[data-sound]');
  sound.innerHTML=soundIcon(!muted);el.querySelector('[data-volume]').value=muted?0:Math.round(volume*100);video.volume=volume;sound.ariaLabel=muted?'Включить звук':'Выключить звук';video.muted=muted||video===scrubbed;
  if(i===pos)syncDock();
  const active=i===pos&&!paused&&$('tourLauncher').hidden&&(!opened||opened==='comments')&&!document.hidden&&!$('info').open&&!$('brief').open&&!$('solution').hidden;
  button.classList.toggle('hasPlay',i===pos&&paused);button.ariaLabel=paused?'Продолжить трейлер':'Приостановить трейлер';
  el.classList.toggle('repeatReady',active&&video.ended&&!opened);
  if(!active){video.pause();return}if(video.ended)return;
  video.play().catch(e=>{if(epoch===requestId&&e.name!=='AbortError'){paused=true;button.classList.add('hasPlay');button.ariaLabel='Запустить трейлер'}})
 })
}
let lastReel=null, arrivedAt=0, leftReels=new Set();
function rememberReel(){
 const reel=reels.children[pos];
 if(!reel||reel===lastReel)return;
 const now=performance.now();
 if(now-arrivedAt>=1000)for(const previous of leftReels)if(previous!==lastReel&&previous.isConnected)previous.querySelector('video').currentTime=0;
 if(lastReel?.isConnected)leftReels.add(lastReel);
 leftReels=new Set([...leftReels].filter(e=>e!==reel&&e.isConnected));
 lastReel=reel;arrivedAt=now;hideDock();
}
function render(){
 if(mode!==feedMode){feedMode=mode;reels.replaceChildren(...feeds[mode].map(makeReel))}
 rememberReel();
 $('tabs').innerHTML=mainModes.map(k=>'<button aria-pressed="'+(mode===k)+'" class="'+(mode===k?'on':'')+'" data-mode="'+k+'">'+k+'</button>').join('');
 Array.from(reels.children).forEach((el,i)=>{const f=films[feeds[mode][i]];
 el.querySelector('.actions').innerHTML=Object.entries(actions).map(([k,v])=>{const toggle=k==='like'||k==='save';const active=toggle&&!!data[k==='save'?'reelSave':k][f.id];return '<button class="'+(active?'on':'')+'" data-act="'+k+'" aria-label="'+v+'" title="'+v+'" '+(toggle?'aria-pressed="'+active+'"':'')+'>'+icon(k)+(k==='comments'?'<small>'+threadsFor(f).length+'</small>':'')+'</button>'}).join('')});
 if(folderKey){$('tabs').innerHTML='<button data-folderback>‹ К папке</button>';$('viewport').querySelector('.appname').textContent=folderNames[folderKey]}else $('viewport').querySelector('.appname').textContent='Что смотреть';
 nav();playState();requestAnimationFrame(positionHint);
}
function closeSheet(){hideDock();dismissExploreHint();opened='';$('overlay').hidden=true;$('overlay').innerHTML='';$('overlay').classList.remove('full');nav();playState();requestAnimationFrame(()=>{if(!opened)showExploreHint(currentHintPage())})}
function move(n,smooth=true){
 if(opened)closeSheet();
 else {
  hideDock();
  requestAnimationFrame(()=>{if(!opened)showExploreHint(currentHintPage())});
 }
 const target=(n+feeds[mode].length)%feeds[mode].length,changed=feedMode!==mode;
 const top=target*reels.clientHeight;
 if(Math.abs(reels.scrollTop-top)>2)trackGuideScroll(reels);
 if(changed||!smooth||reduced()){pos=target;paused=false;render();reels.scrollTop=top}
 else reels.scrollTo({top,behavior:'smooth'})
}
function setMode(m){if(m==='Для вас')updateRecommendations();folderKey='';lastFeed=m;mode=m;move(0,false)}
function setFilmSaved(filmId, saved) {
 data.save[filmId]=saved;
 data.viewerFilmSaves[filmId]=saved;
 if(saved)creditSave(filmId);
}
function toggle(k){
 const f=current(),store=k==='save'?data.reelSave:data.like;
 store[f.id]=!store[f.id];
 if(k==='save'&&store[f.id])setFilmSaved(f.id,true);
 if(k==='like'){
  data.previewPreferences[f.id]=store[f.id];
  if(store[f.id])creditPreviewLike(f.id);
 }
 persist();
 if(folderKey===k&&!store[f.id]){
  feeds[mode]=collectionItems(k);feedMode='';
  if(!feeds[mode].length){setMode(lastFeed);folder(k);return}
  move(Math.min(pos,feeds[mode].length-1),false);
  note(k==='like'?'Отметка снята':data.save[f.id]?'Превью убрано, фильм остался в «Буду смотреть»':'Превью убрано из сохранённых');
  return;
 }
 render();
 reels.children[pos].querySelector('[data-act="'+k+'"]').classList.add('pulse');
 if(k==='like'){note(store[f.id]?'В «Понравившихся превью». Похожие ролики поднимутся в ленте «Для вас».':'Отметка снята');return}
 if(!store[f.id]){note('Превью убрано из сохранённых');return}
 note('Сохранено: превью в «Сохранённые превью», фильм в «Буду смотреть».');
 const go=document.createElement('button');go.textContent='Открыть';go.onclick=()=>{folder('save');$('notice').replaceChildren()};$('notice').append(go);
}
function sheet(kind,title,body){hideDock();dismissExploreHint();$('overlay').classList.remove('full');opened=kind;$('overlay').hidden=false;$('overlay').innerHTML='<section class="sheet" role="dialog" aria-label="'+title+'"><header><h3>'+title+'</h3><button aria-label="Закрыть" data-close>×</button></header>'+body+'</section>';nav();playState();requestAnimationFrame(()=>{if(opened===kind)showExploreHint(currentHintPage())})}
function fullPage(kind, title, content, back = true) {
 sheet(kind, title, back ? '<div class="sheetBody">'+content+'</div>' : content);
 const overlay = $('overlay'), root = overlay.querySelector('.sheet');
 overlay.classList.add('full');
 root.scrollTop = 0;
 const button = overlay.querySelector('[data-close]');
 if (back) {
   root.classList.add('withBack');
   button.innerHTML=backIcon;
   button.ariaLabel='Назад';
 }
 else button.parentElement.remove();
}
function tile(k,n,fromShelf=false){const f=films[n];const action=fromShelf?'data-filmpage':'data-collection';return '<button class="posterTile" '+action+'="'+k+'" data-id="'+f.id+'"><img loading="lazy" alt="" src="media/'+f.id+'.webp"><span>'+f.title+'</span></button>'}
function shelf(k,title){
 const ids=selected(k),extras=k==='save'?Object.keys(data.contextSaves||{}).filter(id=>data.contextSaves[id]).map(referencePoster).join(''):'';return '<section class="shelf"><header><h4>'+title+'</h4><button data-allfilms="'+k+'" aria-label="Все фильмы в списке '+title+'">Все</button></header><div class="posterRail">'+(ids.map(n=>tile(k,n,true)).join('')+extras||'<p class="quiet">Здесь появятся фильмы, которые ты отметишь в ленте.</p>')+'</div></section>'
}
function folderTiles() {
 const previewFolders=Object.entries(folderNames).map(([key,title]) => `<button class="profileFolder" data-folder="${key}">
  <span class="folderCover">${icon(key)}</span>
  <b>${title}</b><small>${collectionItems(key).length}</small>
 </button>`).join('');
 return previewFolders+originalFolders();
}
function libraryPanel(kind, title, symbol, description, action) {
 return `<section class="librarySection"><h4>${title}</h4><div class="libraryPanel">
  ${icon(symbol)}<p>${description}</p><button data-library="${kind}">${action}</button></div></section>`;
}
function profile() {
 const rank = myRank();
 fullPage('profile','Моё',`<h2>Моё</h2>
   <section class="profileActivity" aria-label="Активность">
    <button class="profileLink" data-rank>${icon('star')}<span><b>Мой уровень</b><small>${rank.name} · ${formatScore(points())} б.</small></span></button>
    <button class="profileLink" data-friends>${icon('profile')}<span><b>Друзья</b><small>${data.friendIds.length} в списке</small></span></button>
   </section>
   ${shelf('save','Буду смотреть')}
   ${libraryPanel('downloads','Загрузки','download','Загружайте фильмы и сериалы, чтобы смотреть их без интернета','Выбрать, что загрузить')}
   ${libraryPanel('purchases','Покупки','bag','Арендуйте или покупайте эксклюзивные фильмы и сериалы','Выбрать из коллекции')}
   <section class="librarySection"><header><h4>Папки</h4><button data-folders>Все</button></header><div class="profileFolders">${folderTiles()}</div></section>
   ${shelf('like','Понравившиеся фильмы')}
 `,false);
 $('overlay').querySelector('.sheet').classList.add('profilePage');
}
function libraryInfo(key) {
 const downloads = key === 'downloads';
 fullPage(key,downloads?'Загрузки':'Покупки',`<p class="quiet">${downloads?'В приложении здесь хранятся фильмы для офлайн-просмотра. В этой версии доступны превью.':'Купленные и арендованные фильмы появятся здесь после подключения аккаунта Кинопоиска.'}</p>
  <a class="watchLink" href="https://hd.kinopoisk.ru/" target="_blank" rel="noopener">Открыть онлайн-кинотеатр</a>`);
}
function allFilms(k){
 fullPage('allfilms',k==='save'?'Буду смотреть':'Понравившиеся фильмы','<div class="squareGrid">'+selected(k).map(n=>tile(k,n,true)).join('')+(k==='save'?Object.keys(data.contextSaves||{}).filter(id=>data.contextSaves[id]).map(referencePoster).join(''):'')+'</div>');
}
function folder(k){
 openedFolder=k;
 const ids=collectionItems(k);fullPage('folder',folderNames[k],ids.length?'<div class="squareGrid">'+ids.map(n=>tile(k,n)).join('')+'</div>':'<p class="quiet">Папка пока пуста. '+(k==='like'?'Поставь лайк ролику во вкладке «Что смотреть».':'Сохрани ролик во вкладке «Что смотреть».')+'</p>')
}
function openCollection(k,id){
 if(!folderKey)lastFeed=mode;
 folderKey=k;mode=folderNames[k];feeds[mode]=collectionItems(k);feedMode='';
 const idx=feeds[mode].findIndex(n=>films[n].id===id);if(idx<0){setMode(lastFeed);folder(k);return}
 move(idx,false)
}
function share(){const f=current(),url=new URL(location.href);url.hash=f.id;sheet('share','Поделиться','<p>'+f.title+'</p><input readonly aria-label="Ссылка на превью" value="'+esc(url.href)+'"><p><button id="copy" class="sharebtn">Скопировать ссылку</button></p>');$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url.href);note('Ссылка скопирована');closeSheet()}catch{$('overlay').querySelector('input').select();note('Выделена ссылка для копирования')}}}
function selectFilm(id){
 const n=films.findIndex(f=>f.id===id),dest=mainModes.find(k=>feeds[k].includes(n));
 if(!dest)return;enterSolution();setLauncherVisible(false);folderKey='';mode=lastFeed=dest;move(feeds[dest].indexOf(n),false)
}
for (const key of Object.keys(sectionNames)) $(key + 'Nav').onclick = () => openContext(key);
$('tabs').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){setMode(b.dataset.mode);showFeedTabHint(b.dataset.mode);}else if(e.target.closest('[data-folderback]'))folder(folderKey)};
reels.onclick=e=>{
 if(dragged)return;const el=e.target.closest('.reel');if(!el||el!==reels.children[pos])return;
 const k=e.target.closest('[data-act]')?.dataset.act;
 if(k==='comments')comments();else if(k==='share')share();else if(k)toggle(k);
 else if(e.target.closest('[data-detail]'))openFilmCard(feeds[mode][pos]);
 else if(e.target.closest('[data-desc]')){const d=e.target.closest('[data-desc]'),expand=d.ariaExpanded!=='true';d.ariaExpanded=String(expand);d.querySelector('b').textContent=expand?'Скрыть':'Ещё'}
 else if(e.target.closest('[data-replay]')){el.querySelector('video').currentTime=0;paused=false;playState()}
 else if(e.target.closest('[data-sound]')){muted=!muted;if(!volume)volume=.65;playState()}
 else if(e.target.closest('[data-play]')){paused=!paused;playState()}
};
function startScrub(seek){
 if(!seek||seek.closest('.reel')!==reels.children[pos])return;
 scrubbed=seek.closest('.reel').querySelector('video');
 scrubbed.muted=true;
}
const seekKey=key=>['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(key);
reels.addEventListener('pointerdown',event=>startScrub(event.target.closest('[data-seek]')));
reels.addEventListener('keydown',event=>{
 if(seekKey(event.key))startScrub(event.target.closest('[data-seek]'));
});
reels.addEventListener('keyup',event=>{
 if(event.target.matches('[data-seek]')&&seekKey(event.key))finishScrub();
});
function finishScrub(){
 if(!scrubbed)return;
 scrubbed.muted=muted;
 scrubbed=null;
}
window.addEventListener('pointerup',finishScrub);
window.addEventListener('pointercancel',finishScrub);
window.addEventListener('blur',finishScrub);
reels.addEventListener('input',e=>{
 if(e.target.matches('[data-seek]')){
  const reel=e.target.closest('.reel');
  if(reel!==reels.children[pos])return;
  const video=reel.querySelector('video');
  if(Number.isFinite(video.duration)&&video.duration>0){
   const ended=video.ended;
   video.currentTime=video.duration*Number(e.target.value)/1000;
   if(ended&&!paused)playState();
  }
  return;
 }
 if(!e.target.matches('[data-volume]'))return;
 volume=Number(e.target.value)/100;muted=volume===0;playState()
});
$('overlay').onclick=e=>{
 const b=e.target.closest('button');if(!b){if(e.target===$('overlay'))closeSheet();return}
 if(b.hasAttribute('data-close')){if(opened==='rankrules'){rankPage();return}else if(opened==='contextcard')returnFromReference();else if(['referencecollection','person','article','filters'].includes(opened)){openContext(contextOrigin);return}else if(opened==='rank')returnFromRank();else if(opened==='messages')friends();else if(['chatfilms','chatcard'].includes(opened))messageFriend(activeChatId);else if(opened==='filmcard')returnFromFilm();else if(profilePages.includes(opened)&&opened!=='profile')profile();else closeSheet()}
 else if(b.dataset.filmpage)openFilmCard(films.findIndex(f=>f.id===b.dataset.id),['allfilms','search','home','referencecollection'].includes(opened)?b.dataset.filmpage:'profile');
 else if(b.dataset.allfilms)allFilms(b.dataset.allfilms);
 else if(b.dataset.folder)folder(b.dataset.folder);
 else if(b.hasAttribute('data-folders'))fullPage('folders','Папки','<div class="folderTiles">'+folderTiles()+'</div>');
 else if(b.dataset.library)libraryInfo(b.dataset.library);
 else if(b.dataset.collection)openCollection(b.dataset.collection,b.dataset.id);
 else if(b.hasAttribute('data-friends'))friends();
 else if(b.hasAttribute('data-rank'))rankPage(opened==='home'?'home':'profile');
 else if(b.hasAttribute('data-rankrules'))rankRulesPage();
 else if(b.dataset.friendfilm)selectFilm(b.dataset.friendfilm);
 else if(b.dataset.message)messageFriend(b.dataset.message);

};
$('profileNav').onclick=profile;$('feedNav').onclick=()=>{if(folderKey)setMode(lastFeed);else {if(mode==='Для вас')updateRecommendations();closeSheet();render()}showExploreHint('feed')};
reels.addEventListener('scroll',()=>{
 cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
 const idx=Math.min(reels.children.length-1,Math.max(0,Math.round(reels.scrollTop/reels.clientHeight)));
 if(idx!==pos){pos=idx;paused=false;render()}
 })
},{passive:true});
let drag=null;
reels.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('[data-seek]')||e.target.closest('[data-act],.volumeControl,[data-desc],[data-detail],.ending'))return;
 drag={y:e.clientY,top:reels.scrollTop,start:pos,time:performance.now()};dragged=false
});
reels.addEventListener('pointermove',e=>{
 if(!drag)return;
 const d=drag.y-e.clientY;if(Math.abs(d)<5&&!dragged)return;
 if(!dragged){dragged=true;reels.setPointerCapture(e.pointerId);reels.classList.add('dragging')}
 reels.scrollTop=drag.top+d
});
function finishDrag(e){
 if(!drag)return;const last=drag;drag=null;
 if(!dragged)return;const d=last.y-e.clientY;
 const threshold=performance.now()-last.time<400?25:reels.clientHeight*.16;
 const target=Math.min(reels.children.length-1,Math.max(0,last.start+(Math.abs(d)>threshold?Math.sign(d):0)));
 reels.classList.remove('dragging');trackGuideScroll(reels);reels.scrollTo({top:target*reels.clientHeight,behavior:reduced()?'instant':'smooth'});setTimeout(()=>dragged=false,0)
}
window.addEventListener('pointerup',finishDrag);window.addEventListener('pointercancel',finishDrag);
$('overlay').addEventListener('click',e=>{const b=e.target.closest('[data-unsave]');if(b){setFilmSaved(b.dataset.unsave,false);persist();render();profile()}});
for (const action of document.querySelectorAll('[data-case-target]')) {
  action.onclick = () => {
    action.closest('dialog').close();
    $(action.dataset.caseTarget).click();
  };
}
for(const [button,dialog] of [['openBrief','brief'],['about','info']]){
 $(button).onclick=()=>{$(dialog).showModal();$(dialog).querySelector('.caseDialogBody').scrollTop=0;playState()};
 $(dialog).addEventListener('close',playState);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('info').open||$('brief').open)return;if($('solution').hidden||!$('tourLauncher').hidden)return;if(!$('volumeDock').hidden){hideDock();return}const cinema=document.querySelector('.widePlayer.cinema');if(cinema){cinema.querySelector('.exitCinema')?.click();return}if(opened==='contextcard')returnFromReference();else if(opened==='rankrules')rankPage();else if(opened==='rank')returnFromRank();else if(opened==='messages')friends();else if(['chatfilms','chatcard'].includes(opened))messageFriend(activeChatId);else if(opened==='filmcard')returnFromFilm();else if(profilePages.includes(opened)&&opened!=='profile')profile();else closeSheet();return}if(opened||$('info').open||auto||$('solution').hidden||!$('tourLauncher').hidden||e.target.matches('input,textarea,button'))return;if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(pos+(e.key==='ArrowDown'?1:-1))}});document.addEventListener('visibilitychange',playState);window.addEventListener('resize',()=>{reels.scrollTop=pos*reels.clientHeight});window.addEventListener('hashchange',()=>selectFilm(location.hash.slice(1)));function updateClock(){$('clock').textContent=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'}).format(new Date());}
updateBattery();updateClock();setInterval(updateClock,30000);installVolumeDock();installOnboarding();installReferenceActions();updateRecommendations();render();if(location.hash)selectFilm(location.hash.slice(1));
