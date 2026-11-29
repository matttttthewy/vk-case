const sectionNames={home:'Главное',tickets:'Билеты',search:'Поиск'};
const profilePages=['profile','folder','friends','messages','chatfilms','chatcard','rank','rankrules','allfilms','folders','downloads','purchases'];
let contextOrigin='home', referenceCardOrigin='home', searchQuery='', searchFocused=false;
const searchFilters={type:'Все',genre:'любые',country:'любая',year:'любой',rating:6,sort:'Рейтингу',hide:false};
const referenceImageNames={home:'home-feature',dedmobile:'dedmobile-poster',covenant:'covenant-poster',meg:'meg-poster',joe:'joe-poster',mutiny:'mutiny-art',dracula:'dracula-art',major:'major-art',master:'master-art','hunger-ballad':'hunger-ballad-art',heart:'continue-heart',hb:'continue-hb'};
const refImage=id=>id==='lefty'?'media/lefty.webp':'media/reference/'+(referenceImageNames[id]||id)+'.webp';
function localReferenceFilm(id) {
 return films.find(film=>film.title===referenceTitles[id]);
}
function referenceIsSaved(id) {
 const film=localReferenceFilm(id);
 return film?Boolean(data.viewerFilmSaves[film.id]&&data.save[film.id]):Boolean(data.contextSaves?.[id]);
}
function savedBadge() {
 return '<b class="posterSaveBadge" aria-label="В списке «Буду смотреть»">'+icon('save')+'</b>';
}
function referencePoster(id) {
 return `<button class="referencePoster" data-reference="${id}"><img loading="lazy" src="${refImage(id)}" alt="">${referenceIsSaved(id)?savedBadge():''}<span>${referenceTitles[id]}</span></button>`;
}
function homeSavedPosters() {
 const titles=new Set(Object.values(referenceTitles));
 return Object.keys(referenceTitles).filter(referenceIsSaved).map(referencePoster).join('')+
  films.filter(film=>data.viewerFilmSaves[film.id]&&data.save[film.id]&&!titles.has(film.title)).map(film=>
    `<button class="referencePoster" data-filmpage="home" data-id="${film.id}"><img loading="lazy" src="media/${film.id}.webp" alt="">${savedBadge()}<span>${film.title}</span></button>`).join('');
}
function referenceShelf(key) {
 const [title,ids]=referenceShelves[key];
 const posters=key==='wanted'?homeSavedPosters():ids.map(referencePoster).join('');
 return `<section class="referenceShelf"><header><h4>${title}</h4>${posters?'<button data-refcollection="'+key+'">Все</button>':''}</header>
  ${posters?'<div class="referenceRail">'+posters+'</div>':'<p class="quiet">Здесь появятся фильмы, которые ты добавишь в «Буду смотреть».</p>'}</section>`;
}
function peopleShelf(title,people){return `<section class="referenceShelf"><header><h4>${title}</h4><button data-people="all">Все</button></header><div class="referenceRail peopleRail">${people.map(([id,name])=>`<div class="personTile"><button data-person="${id}"><img loading="lazy" src="${refImage(id)}" alt=""><span>${name}</span></button><button class="personHeart" data-personlike="${id}" aria-label="Любимый актёр: ${name}" aria-pressed="${!!data.people?.[id]}">${data.people?.[id]?'♥':'♡'}</button></div>`).join('')}</div></section>`;}
function contextHeader(){return `<div class="contextBrand"><img src="media/kinopoisk.png" alt="Кинопоиск"><button aria-label="Уведомления" data-context-notice>♧<i></i></button><button class="contextAvatar" data-profile aria-label="Мой профиль">М</button></div><div class="homeCategories">${['Моё кино','Детям','Спорт','Каналы','Магазин'].map((x,i)=>`<button ${i?'':'class="active"'} data-homecategory="${x}">${x}</button>`).join('')}</div>`;}
function homeScreen(){return `${contextHeader()}<section class="referenceHero homeHero"><img width="740" height="610" fetchpriority="high" src="${refImage('home')}" alt="Кадр из сериала «Вор в загоне»"><h2>Вор в загоне</h2><p>Психолог ищет общий язык с будущим тестем, главой ОПГ. Комедия с Денисом Власенко и Владимиром Вдовиченковым</p><div class="heroActions"><button class="orangePill" data-contextwatch>▶ Смотреть</button><button class="roundButton" data-herosave="home" aria-label="Буду смотреть" aria-pressed="${!!data.contextSaves?.home}">${icon('save')}</button><button class="roundButton" data-notinterested aria-label="Не интересно">⊖</button></div><div class="heroDots" aria-hidden="true"><i></i>${'<b></b>'.repeat(9)}</div></section>
${referenceShelf('english')}<section class="referenceShelf"><h4>Витрины стримингов</h4><div class="streamRail">${['Амедиатека','START','Okko'].map(x=>`<button data-stream="${x}">${x}</button>`).join('')}</div></section>${referenceShelf('wanted')}
<section class="referenceShelf"><h4>Задания Кинопоиска</h4><button class="taskCard" data-rank><span>◈</span><div><b>Твой следующий киношаг</b><small>Открой свой уровень киномана</small></div></button></section>
${['series','hits','moscow','weekend','food'].map(referenceShelf).join('')}
<section class="referenceShelf"><h4>Продолжить просмотр</h4><div class="referenceRail continueRail">${[['inspector','Инспектор Гаврилов','Далее: 3 сезон, 3 серия'],['heart','Твоё сердце будет разбито','2 ч 8 мин'],['hb','ХБ','1 сезон, 1 серия']].map(([id,t,d])=>`<button data-reference="${id}"><img src="${refImage('continue-'+id)}" loading="lazy" alt=""><b>${t}</b><small>${d}</small></button>`).join('')}</div></section>${referenceShelf('foryou')}`;}
function ticketsScreen(){return `<h2 class="largePageTitle">Билеты в кино</h2><section class="referenceHero"><img src="${refImage('tickets-hero')}" alt="Голодные игры: Рассвет Жатвы"><p>Новый приквел культовой антиутопии с Джозефом Задой и Рэйфом Файнсом. Билеты — на Кинопоиске!</p><div class="heroActions"><button class="orangePill" data-reference="hunger">Купить билеты</button><button class="roundButton" data-herosave="hunger" aria-label="Буду смотреть" aria-pressed="${!!data.contextSaves?.hunger}">${icon('save')}</button><button class="roundButton" data-notinterested aria-label="Не интересно">⊖</button></div><small>Кешбэк баллами Плюса при оплате картой Пэй</small></section>${referenceShelf('cinema')}<button class="cinemasButton" data-cinemas>☷ Кинотеатры</button><button class="ticketBanner" data-reference="hunger"><img src="${refImage('tickets-banner')}" alt="Голодные игры: Рассвет Жатвы — купить билет"></button>${referenceShelf('premieres')}<section class="referenceShelf"><header><h4>Новые трейлеры</h4><button data-trailers>Все</button></header><button class="newTrailer" data-trailers><img src="${refImage('godzilla')}" alt=""><b>Годзилла: Минус ноль</b><small>2026, фантастика</small></button></section><section class="referenceShelf"><h4>Новости и статьи</h4><div class="newsList">${referenceNews.map((title,i)=>`<button data-article="${i}"><img src="${refImage('news'+i)}" loading="lazy" alt=""><span>${title}<small>${i<2?'Сегодня':i<8?'Вчера':'26 ноября'}</small></span></button>`).join('')}</div><a class="readMore" href="https://www.kinopoisk.ru/media/" target="_blank" rel="noopener">Читать ещё</a></section>`;}
function searchSuggestions(){return `<section class="referenceShelf"><header><h4>Советуем посмотреть</h4><button data-refcollection="foryou">Все</button></header><div class="referenceRail suggestionRail">${[['popular','Популярные фильмы и сериалы'],['anticipated','Рейтинг ожидаемых фильмов'],['top10','Топ-10 в онлайн-кинотеатре']].map(([id,t])=>`<button data-refcollection="${id==='anticipated'?'premieres':'foryou'}"><img src="${refImage(id)}" alt=""><span>${t}</span></button>`).join('')}</div></section>${referenceShelf('cinema')}<section class="referenceShelf"><h4>Категории</h4><div class="searchCategories">${['Фильмы','Онлайн-кинотеатр','Жанры','Страны','Годы','Критика','Сериалы','Сборы','Премии','Направления'].map(x=>`<button data-searchcategory="${x}">${x}</button>`).join('')}</div></section>${peopleShelf('Популярные персоны',referencePeople.slice(0,4))}${peopleShelf('Родились сегодня',referencePeople.slice(4))}`;}
function searchScreen(){return `<form class="contextSearch" role="search"><label><span aria-hidden="true">⌕</span><input aria-label="Фильмы, персоны, кинотеатры" type="search" placeholder="Фильмы, персоны, кинотеатры" value="${esc(searchQuery)}" autocomplete="off"></label><button type="button" data-filter aria-label="Фильтры поиска">☷</button><button type="reset" class="cancelSearch" hidden>Отменить</button></form><div class="searchResults" aria-live="polite"></div>`;}
function openContext(key){
 contextOrigin=key;fullPage(key,sectionNames[key],key==='home'?homeScreen():key==='tickets'?ticketsScreen():searchScreen(),false);
 const root=$('overlay').querySelector('.sheet');root.classList.add('contextScreen',key+'Screen');
 if(key==='search'){
  const form=root.querySelector('form'),input=form.querySelector('input'),results=root.querySelector('.searchResults');
  const update=()=>{
   searchQuery=input.value;const q=searchQuery.trim().toLocaleLowerCase('ru');
   form.classList.toggle('searching',searchFocused||!!q);form.querySelector('.cancelSearch').hidden=!(searchFocused||q);form.querySelector('[data-filter]').hidden=searchFocused||!!q;
   if(!q&&!searchFocused){results.innerHTML=searchSuggestions();return;}
   const real=films.filter(f=>(f.title+' '+f.meta).toLocaleLowerCase('ru').includes(q));
   const refs=Object.entries(referenceTitles).filter(([id,t])=>t.toLocaleLowerCase('ru').includes(q)&&!real.some(f=>f.title===t));
   const people=q?referencePeople.filter(([id,n])=>n.toLocaleLowerCase('ru').includes(q)):[];
   results.innerHTML=(q?'':'<p class="searchHistoryTitle">Недавние фильмы</p>')+(q?real:films.slice(0,4)).map(f=>`<button class="listfilm" data-filmpage="search" data-id="${f.id}"><img src="media/${f.id}.webp" alt=""><span><b>${f.title}</b><small>${f.meta}</small><em>▶ Смотреть</em></span></button>`).join('')+(q?refs:[]).map(([id,t])=>`<button class="listfilm" data-reference="${id}"><img src="${refImage(id)}" alt=""><span>${t}</span></button>`).join('')+people.map(([id,t])=>`<button class="listfilm" data-person="${id}"><img src="${refImage(id)}" alt=""><span>${t}</span></button>`).join('');
   if(!results.innerHTML)results.innerHTML='<p class="quiet">Ничего не найдено. Попробуй другое название.</p>';
  };input.onfocus=()=>{searchFocused=true;update();};input.oninput=update;form.onsubmit=e=>{e.preventDefault();input.blur();};form.onreset=e=>{e.preventDefault();searchQuery='';input.value='';searchFocused=false;input.blur();update();};update();
 }
 requestAnimationFrame(()=>showExploreHint(key));
}
function originalFolders(){return [['star','Оценки и просмотры'],['like','Любимые фильмы'],['profile','Персоны'],['save','Избранное'],['save','Смотреть в кино']].map(([symbol,t],i)=>`<button class="profileFolder" data-originalfolder="${i}"><span class="folderCover">${icon(symbol)}</span><b>${t}${i>1?' <small>▣</small>':''}</b></button>`).join('');}
function returnFromReference() {
 if(referenceCardOrigin==='messages'){messageFriend(activeChatId);return;}
 if(referenceCardOrigin==='profile'){profile();return;}
 openContext(referenceCardOrigin);
}
function referenceDetail(id, origin=opened) {
 const name=referenceTitles[id];
 if(!name)return;
 referenceCardOrigin=origin in sectionNames||origin==='messages'||origin==='profile'?origin:contextOrigin;
 const film=localReferenceFilm(id);
 if(film){openFilmCard(films.indexOf(film),referenceCardOrigin);return;}
 const facts=referenceCatalog[id];
 if(!facts)return;
 const original='https://www.kinopoisk.ru/'+facts.path+'/';
 const series=facts.path.startsWith('series/');
 const kinopoiskFilmPage='https://www.kinopoisk.ru/film/'+facts.path.split('/')[1]+'/';
 const detailRows=[['Год',facts.year],['Страна',facts.country],['Жанры',facts.genre],['Длительность',facts.time],['Возраст',facts.age]];
 const crew=[['Режиссёр',facts.director],['Оператор',facts.camera],['Музыка',facts.composer]];
 const rows=items=>items.filter(([,value])=>value).map(([key,value])=>'<dt>'+key+'</dt><dd>'+esc(value)+'</dd>').join('');
 const cast=(facts.cast||[]).map(name=>`<div class="actorRow"><span class="avatar" aria-hidden="true">${esc(name[0])}</span><b>${esc(name)}</b></div>`).join('');
 fullPage('contextcard',name,`<div class="officialFilmCover"><img src="${refImage(id)}" alt=""></div>
 <div class="cardBody">
   <h2>${esc(name)}</h2>
   <div class="cardMeta">${facts.score?'<b>'+facts.score+'</b>　':''}${[facts.year,facts.time,facts.age].filter(Boolean).map(esc).join(' · ')}
     <br>${[facts.country,facts.genre].filter(Boolean).map(esc).join(' · ')}</div>
   <p>${esc(facts.description)}</p>
   <a class="watchLink" href="${original}" target="_blank" rel="noopener">Открыть на Кинопоиске</a>
   <button class="cardSave" type="button" data-reference-save="${id}" aria-pressed="${referenceIsSaved(id)}">${icon('save')}${referenceIsSaved(id)?'В «Буду смотреть»':'Буду смотреть'}</button>
   <h4>${series?'О сериале':'О фильме'}</h4><dl>${rows(detailRows)}</dl>
   ${facts.score?'<h4>Рейтинг Кинопоиска</h4><div class="scorePanel"><b>'+facts.score+'</b><small>По данным Кинопоиска</small></div>':''}
   ${cast?'<h4>Актёры</h4><div class="castRail officialCast">'+cast+'</div><a class="castSource" href="'+kinopoiskFilmPage+'cast/" target="_blank" rel="noopener">Весь состав на Кинопоиске</a>':''}
   ${rows(crew)?'<h4>Съёмочная группа</h4><dl class="crewRows">'+rows(crew)+'</dl>':''}
   <h4>Трейлеры и материалы</h4>
   <a class="castSource" href="${kinopoiskFilmPage}video/" target="_blank" rel="noopener">Трейлеры на Кинопоиске</a>
 </div>`);
 $('overlay').querySelector('.sheet').classList.add('filmCard','officialFilmCard');
}
function toggleReferenceSave(id, button) {
 const saved=!referenceIsSaved(id);
 const film=localReferenceFilm(id);
 if(film)setFilmSaved(film.id,saved);
 else {
  (data.contextSaves??={})[id]=saved;
  if(saved)creditSave('showcase:'+id);
 }
 persist();
 button.setAttribute('aria-pressed',String(saved));
 if(button.hasAttribute('data-reference-save'))button.innerHTML=icon('save')+(saved?'В «Буду смотреть»':'Буду смотреть');
 note(saved?'Сохранено в «Буду смотреть»':'Фильм убран из «Буду смотреть»');
}
function filteredFilms(){
 return films.filter(f=>{const facts=catalog[f.id],series=pages[films.indexOf(f)].startsWith('series/');return (searchFilters.genre==='любые'||facts.genre.includes(searchFilters.genre))&&(searchFilters.country==='любая'||facts.country.includes(searchFilters.country))&&(searchFilters.year==='любой'||facts.year.includes(searchFilters.year))&&Number(facts.score)>=searchFilters.rating&&(searchFilters.type==='Все'||(searchFilters.type==='Сериалы')===series)&&(!searchFilters.hide||!data.watched?.[f.id]);}).sort((a,b)=>searchFilters.sort==='Дате'?Number(catalog[b.id].year.slice(0,4))-Number(catalog[a.id].year.slice(0,4)):searchFilters.sort==='Рейтингу'?Number(catalog[b.id].score)-Number(catalog[a.id].score):films.indexOf(a)-films.indexOf(b));
}
function filterPage(){
 contextOrigin='search';fullPage('filters','Поиск лучших фильмов',`<button class="resetFilters">Сбросить</button><label class="filterLabel">Показывать</label><div class="segmented" data-filtergroup="type">${['Все','Фильмы','Сериалы'].map(x=>`<button aria-pressed="${searchFilters.type===x}" data-value="${x}">${x}</button>`).join('')}</div><div class="filterBlock">${[['genre','Жанры',['любые','драма','боевик','детектив','фэнтези','комедия']],['country','Страна',['любая','Россия','США','Великобритания']],['year','Год',['любой','2026','2025','2023','2022']]].map(([k,t,opts])=>`<label>${t}<select data-filterselect="${k}" aria-label="${t}">${opts.map(x=>`<option ${searchFilters[k]===x?'selected':''}>${x}</option>`).join('')}</select></label>`).join('')}</div><label class="filterBlock ratingFilter">Рейтинг <span id="ratingValue">от ${searchFilters.rating}</span><input type="range" min="0" max="10" step=".1" value="${searchFilters.rating}" aria-label="Минимальный рейтинг"></label><label class="filterLabel">Сортировать по</label><div class="segmented" data-filtergroup="sort">${['Рейтингу','Популярности','Дате'].map(x=>`<button aria-pressed="${searchFilters.sort===x}" data-value="${x}">${x}</button>`).join('')}</div><label class="filterBlock hideWatched">Скрывать просмотренное<input type="checkbox" ${searchFilters.hide?'checked':''}></label><button class="orangePill showFiltered">Показать</button>`);
 const root=$('overlay').querySelector('.sheet');root.classList.add('filterPage');root.querySelectorAll('[data-filtergroup]').forEach(g=>g.onclick=e=>{const b=e.target.closest('[data-value]');if(!b)return;searchFilters[g.dataset.filtergroup]=b.dataset.value;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});root.querySelectorAll('select').forEach(s=>s.onchange=()=>searchFilters[s.dataset.filterselect]=s.value);root.querySelector('input[type=range]').oninput=e=>{searchFilters.rating=+e.target.value;$('ratingValue').textContent='от '+e.target.value;};root.querySelector('input[type=checkbox]').onchange=e=>searchFilters.hide=e.target.checked;
 root.querySelector('.resetFilters').onclick=()=>{Object.assign(searchFilters,{type:'Все',genre:'любые',country:'любая',year:'любой',rating:6,sort:'Рейтингу',hide:false});filterPage();};
 root.querySelector('.showFiltered').onclick=()=>{
  const q=new URLSearchParams({m_act:'find',level:'7',from:'forma',result:'adv',rating_from:String(searchFilters.rating)});
  fullPage('referencecollection','Результаты поиска',`<p class="quiet">Результаты по выбранным фильтрам. Поиск работает по 15 фильмам и сериалам этого кейса.</p><div class="referenceGrid">${filteredFilms().map(f=>`<button class="posterTile" data-filmpage="search" data-id="${f.id}"><img src="media/${f.id}.webp" alt=""><span>${f.title}</span></button>`).join('')||'<p>В демокаталоге нет подходящих фильмов.</p>'}</div><a class="readMore" href="https://www.kinopoisk.ru/index.php?${q}" target="_blank" rel="noopener">Полный поиск на Кинопоиске</a>`);
 };
}
function installReferenceActions(){
 $('overlay').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.reference)referenceDetail(b.dataset.reference);
  else if(b.dataset.refcollection){const [title,ids]=referenceShelves[b.dataset.refcollection];fullPage('referencecollection',title,'<div class="referenceGrid">'+(b.dataset.refcollection==='wanted'?homeSavedPosters():ids.map(referencePoster).join(''))+'</div>');}
  else if(b.hasAttribute('data-profile'))profile();
  else if(b.hasAttribute('data-filter'))filterPage();
  else if(b.dataset.searchcategory){if(['Фильмы','Сериалы'].includes(b.dataset.searchcategory))searchFilters.type=b.dataset.searchcategory;filterPage();}
  else if(b.dataset.personlike){data.people??={};data.people[b.dataset.personlike]=!data.people[b.dataset.personlike];persist();b.textContent=data.people[b.dataset.personlike]?'♥':'♡';b.setAttribute('aria-pressed',String(data.people[b.dataset.personlike]));}
  else if(b.dataset.person){const [id,name]=referencePeople.find(x=>x[0]===b.dataset.person);fullPage('person',name,`<div class="referenceDetail"><img src="${refImage(id)}" alt=""><h2>${name}</h2><a class="readMore" href="https://www.kinopoisk.ru/index.php?kp_query=${encodeURIComponent(name)}" target="_blank" rel="noopener">Фильмография на Кинопоиске</a></div>`);}
  else if(b.hasAttribute('data-people'))fullPage('referencecollection','Персоны',peopleShelf('Популярные персоны',referencePeople));
  else if(b.dataset.article!==undefined){const i=+b.dataset.article;fullPage('article','Новости и статьи',`<img class="articleImage" src="${refImage('news'+i)}" alt=""><h2>${referenceNews[i]}</h2><p class="quiet">Материал на витрине исходного приложения. Читать статьи можно в медиа Кинопоиска.</p><a class="readMore" href="https://www.kinopoisk.ru/media/" target="_blank" rel="noopener">Открыть медиа Кинопоиска</a>`);}
  else if(b.dataset.referenceSave||b.dataset.herosave)toggleReferenceSave(b.dataset.referenceSave||b.dataset.herosave,b);
  else if(b.hasAttribute('data-originalfolder')){const i=+b.dataset.originalfolder;if(i===1){allFilms('like');return;}if(i===2){contextOrigin='search';fullPage('referencecollection','Любимые персоны',peopleShelf('Персоны',referencePeople.filter(([id])=>data.people?.[id])));return;}fullPage('folders',['Оценки и просмотры','','','Избранное','Смотреть в кино'][i],'<p class="quiet">Папка пока пуста. Твои сохранённые ролики находятся в папке «Сохранённые превью».</p>');}
  else if(b.hasAttribute('data-trailers')||b.hasAttribute('data-returnfeed')){$('feedNav').click();}
  else if(b.hasAttribute('data-contextwatch'))referenceDetail('home','home');
  else if(b.hasAttribute('data-cinemas'))fullPage('referencecollection','Кинотеатры','<p class="quiet">Выбор кинотеатра и покупка билетов доступны в исходном сервисе.</p><a class="readMore" target="_blank" rel="noopener" href="https://www.kinopoisk.ru/afisha/">Открыть афишу Кинопоиска</a>');
  else if(b.hasAttribute('data-notinterested')){b.closest('.referenceHero').hidden=true;note('Скрыли рекомендацию');}
  else if(b.dataset.homecategory){if(b.dataset.homecategory==='Моё кино')return;fullPage('referencecollection',b.dataset.homecategory,'<p class="quiet">Эта витрина сохранена как часть привычной навигации. Новый сценарий кейса находится в «Что смотреть».</p><button class="orangePill" data-returnfeed>Перейти в ленту</button>');}
  else if(b.dataset.stream)fullPage('referencecollection',b.dataset.stream,referenceShelf('series'));
  else if(b.hasAttribute('data-context-notice'))note('Новых уведомлений нет');
 });
}
function updateBattery(){if(!navigator.getBattery)return;navigator.getBattery().then(battery=>{const indicator=$('battery');const showLevel=()=>{const percent=Math.min(100,Math.max(0,Math.round(battery.level*100)));indicator.querySelector('b').textContent=percent;indicator.style.setProperty('--charge',percent+'%');indicator.classList.toggle('charging',battery.charging);indicator.setAttribute('aria-label','Заряд батареи '+percent+'%');};showLevel();battery.addEventListener('levelchange',showLevel);battery.addEventListener('chargingchange',showLevel);}).catch(()=>{});}
