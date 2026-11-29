const discussants = [
  ['dasha.frame', 'Киноман'], ['kostya.kino', 'Любитель кино'], ['nika.v', 'Рецензент'],
  ['pavel.mov', 'Знаток кино'], ['lesya.k', 'Киноман'], ['mitya.cut', 'Любитель кино']
];

function discussion(film) {
  const offset = films.indexOf(film);
  const seeded = catalog[film.id].replies.map((body, i) => {
    const [who, level] = discussants[(i + offset) % discussants.length];
    return {who, level, body, vote: 'sample' + i};
  });
  const own = (data.comments[film.id] || []).map((c, i) => ({...c, vote: i + 1}));
  return [{who: film.person, level: film.level, body: film.comment, vote: 0}, ...seeded, ...own];
}

function filmCardBody({title, titleArtwork, cover, trailer, facts, summary, description, original, saveButton,
  castLabel='Актёры', related=''}) {
  const series=original.includes('/series/');
  const about=series?'О сериале':'О фильме';
  const meta=[facts.year,facts.time,facts.age].filter(Boolean).map(esc).join(' · ');
  const category=[facts.country,facts.genre].filter(Boolean).map(esc).join(' · ');
  const rows=items=>items.filter(([,value])=>value).map(([label,value])=>`<dt>${label}</dt><dd>${esc(value)}</dd>`).join('');
  const details=rows([['Год',facts.year],['Страна',facts.country],['Жанры',facts.genre],['Длительность',facts.time],['Возраст',facts.age]]);
  const crew=rows([['Режиссёр',facts.director],['Оператор',facts.camera],['Музыка',facts.composer]]);
  const image=`<img src="${esc(cover)}" alt="">`;
  const hero=trailer?`<div class="widePlayer">
    <video playsinline muted autoplay preload="metadata" poster="${esc(cover)}" src="${esc(trailer)}" aria-label="Трейлер: ${esc(title)}"></video>
    <button class="expandHit" aria-label="Поставить трейлер на паузу"><span aria-hidden="true">Ⅱ</span></button>
    <div class="wideButtons"><button data-expand title="На весь экран" aria-label="На весь экран">⛶</button>
    <div class="volumeControl cardVolume"><button class="sound" data-card-sound aria-label="Включить звук"></button><label class="slider"><span>Громкость</span><input type="range" min="0" max="100" value="0" aria-label="Громкость трейлера"></label></div></div>
    <div class="wideLine"><i></i></div></div>`:`<div class="officialFilmCover">${image}</div>`;
  return `${hero}<div class="cardBody">
    <h2>${titleArtwork?`<img class="leftyTitle" src="${esc(titleArtwork)}" alt="${esc(title)}">`:esc(title)}</h2>
    <div class="cardMeta">${facts.score?`<b>${esc(facts.score)}</b>　`:''}${meta}<br>${category}</div>
    ${summary?`<p>${esc(summary)}</p>`:''}
    <div class="cardActions"><a class="watchLink" href="${original}" target="_blank" rel="noopener">Открыть на Кинопоиске</a>
    ${saveButton}</div>
    <div class="cardTabs"><button aria-pressed="true" data-section="about">${about}</button>${related?'<button aria-pressed="false" data-section="other">Смотрите также</button>':''}</div>
    <section data-pane="about">
    <h4>Описание</h4><p>${esc(description)}</p>
    <div class="castHeader"><h4>${esc(castLabel)}</h4><button data-allcast aria-expanded="false" aria-label="Все актёры">Все</button></div>
    <div class="castRail"></div>
    ${details?`<h4>Детали</h4><dl>${details}</dl>`:''}
    ${facts.score?`<h4>Рейтинг Кинопоиска</h4><div class="scorePanel"><b>${esc(facts.score)}</b><small>По данным Кинопоиска</small></div>`:''}
    ${crew?`<h4>Съёмочная группа</h4><dl class="crewRows">${crew}</dl>`:''}
    ${trailer?`<h4>Трейлеры и тизеры</h4><button class="trailerTile" data-expand>${image}<b>▶ Смотреть трейлер</b></button>`:''}
    </section>${related?`<section data-pane="other" hidden>${related}</section>`:''}</div>`;
}

function installCardDetails(root, cast, castLink) {
  const rail=root.querySelector('.castRail');
  const all=root.querySelector('[data-allcast]');
  function showCast(expanded) {
    rail.classList.toggle('allCast',expanded);
    all.ariaExpanded=String(expanded);
    all.textContent=expanded?'Свернуть':'Все';
    all.ariaLabel=expanded?'Свернуть список актёров':'Все актёры';
    rail.innerHTML=(expanded?cast:cast.slice(0,6)).map(actor=>{
      const packed=actorPortraits[actor.name];
      const source=packed?packed[0]:actor.photo;
      const tile=packed?` class="portraitTile" style="--portrait-x:-${packed[1]*100}%;--portrait-y:-${packed[2]*100}%"`:'';
      const fallback=packed?actor.photo:actor.fallback;
      const image=source?`<img${tile} src="${esc(source)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"${fallback?` data-fallback="${esc(fallback)}"`:''}>`:'';
      const portrait=`<span class="actorPortrait" aria-hidden="true">${esc(actor.name[0])}${image}</span>`;
      return `<div class="actorRow">${portrait}<div><b>${esc(actor.name)}</b>${actor.role?`<small>${esc(actor.role)}</small>`:''}</div></div>`;
    }).join('')+(expanded&&castLink?`<a class="castSource" href="${castLink}" target="_blank" rel="noopener">Полный состав на Кинопоиске</a>`:'');
  }
  rail.addEventListener('error',event=>{
    const image=event.target;
    if(image.tagName!=='IMG')return;
    const fallback=image.dataset.fallback;
    if(fallback){
      delete image.dataset.fallback;
      image.classList.remove('portraitTile');
      image.src=fallback;
    }else image.hidden=true;
  },true);
  all.hidden=cast.length<=6&&!castLink;
  showCast(false);
  all.onclick=()=>showCast(all.ariaExpanded!=='true');
  root.querySelectorAll('[data-section]').forEach(tab=>tab.onclick=()=>{
    root.querySelectorAll('[data-section]').forEach(b=>b.ariaPressed=String(b===tab));
    root.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==tab.dataset.section);
  });
}

let cardOrigin='feed';
function openFilmCard(n,origin='feed') {
  cardOrigin=origin;
  const f=films[n], facts=catalog[f.id];
  const original='https://www.kinopoisk.ru/'+pages[n]+'/';
  const cover='media/wide/'+f.id+'.webp';
  const related={wick:'ballerina',ballerina:'wick',mando:'wed',centaur:'money',drama:'disobedient',disobedient:'drama',illusion:'money',lefty:'silk',money:'wick',opp:'lefty',silk:'lefty',wed:'frank',frank:'back',mk:'wick',back:'wed'};
  const other=films.find(film=>film.id===related[f.id]);
  const body=filmCardBody({
    title:f.title,titleArtwork:f.id==='lefty'?'media/lefty-cast/title.webp':'',
    cover,trailer:'media/wide/'+f.id+'.mp4',facts,summary:f.desc,description:f.detail||details[n],original,
    saveButton:'<button class="cardSave" data-card-save></button>',
    related:`<button class="relatedFilm"><img src="media/${other.id}.webp" alt=""><b>${esc(other.title)}</b></button>`
  });
  fullPage('filmcard', f.title, body);
  const root=$('overlay').querySelector('.sheet');
  root.classList.add('filmCard');
  const back=root.querySelector('[data-close]');
  back.ariaLabel=origin==='feed'?'Назад к превью':'Назад к коллекции';
  back.focus({preventScroll:true});
  installCardDetails(root,filmCast[f.id],original.replace('/series/','/film/')+'cast/');
  const video = root.querySelector('video'), box = root.querySelector('.widePlayer');
  const sound = root.querySelector('[data-card-sound]'), range = root.querySelector('input');
  function syncVolume() {
    sound.innerHTML = soundIcon(!video.muted && video.volume > 0);
    sound.ariaLabel = video.muted ? 'Включить звук' : 'Выключить звук';
    range.value = video.muted ? 0 : Math.round(100*video.volume);
  }
  video.muted = true;
  video.volume = volume || .65;
  video.onvolumechange = syncVolume;
  syncVolume();
  sound.onclick = () => { if (!video.volume) video.volume=.65; video.muted=!video.muted; syncVolume(); };
  range.oninput = () => { video.volume=range.value/100; video.muted=video.volume===0; syncVolume(); };
  const play = () => video.play().catch(()=>{});
  const hit=box.querySelector('.expandHit');
  function setPlayButton(){hit.querySelector('span').textContent=video.paused?'▶':'Ⅱ';hit.ariaLabel=video.paused?'Продолжить трейлер':'Поставить трейлер на паузу';}
  video.onplay=video.onpause=setPlayButton;
  let controlTimer;
  function showControls(){box.classList.add('showControls');clearTimeout(controlTimer);controlTimer=setTimeout(()=>box.classList.remove('showControls'),2300);}
  hit.onclick=()=>{
    if(matchMedia('(hover:none)').matches&&!box.classList.contains('showControls')){showControls();return}
    if(video.paused)play();else video.pause();showControls();
  };
  setPlayButton();if(matchMedia('(hover:none)').matches)showControls();play();
  video.ontimeupdate = () => { root.querySelector('.wideLine i').style.transform='scaleX('+(video.currentTime/video.duration||0)+')'; };
  function closeCinema() {
    if (document.fullscreenElement === box) document.exitFullscreen().catch(()=>{});
    box.classList.remove('cinema');
    video.controls = false;
    box.querySelector('.exitCinema')?.remove();
    requestAnimationFrame(positionHint);
  }
  async function expand() {
    if (box.classList.contains('cinema')) return;
    box.classList.add('cinema');
    requestAnimationFrame(positionHint);
    video.controls = true;
    if (video.ended) video.currentTime=0;
    play();
    const exit=document.createElement('button');
    exit.className='exitCinema';exit.textContent='×';exit.ariaLabel='Закрыть полный экран';
    exit.onclick=closeCinema;box.append(exit);
    try {
      if(box.requestFullscreen) await box.requestFullscreen();
      else if(video.webkitEnterFullscreen){video.onwebkitendfullscreen=closeCinema; video.webkitEnterFullscreen();}
    } catch { /* Embedded browsers use the expanded in-page player. */ }
  }
  box.onfullscreenchange = () => { if(!document.fullscreenElement) closeCinema(); };
  root.querySelectorAll('[data-expand]').forEach(b=>b.onclick=expand);
  const save = root.querySelector('[data-card-save]');
  function syncSave() {save.ariaPressed=String(!!data.save[f.id]);save.innerHTML=icon('save')+(data.save[f.id]?'В «Буду смотреть»':'Буду смотреть');}
  syncSave();
  save.onclick=()=>{
    const saved=!data.save[f.id];
    setFilmSaved(f.id,saved);persist();syncSave();render();
    note(saved?'Сохранено: фильм в «Буду смотреть». Превью можно сохранить отдельно в ленте.':'Фильм убран из «Буду смотреть»');
  };
  root.querySelector('.relatedFilm').onclick=()=>selectFilm(other.id);
}

function returnFromFilm() {
  if(cardOrigin==='messages'){messageFriend(activeChatId);return}
  if(cardOrigin==='profile'){profile();return}
  if(cardOrigin in sectionNames){openContext(cardOrigin);return}
  if(['save','like'].includes(cardOrigin)){allFilms(cardOrigin);return}
  if (folderKey && !collectionItems(folderKey).includes(feeds[mode][pos])) {
    const k=folderKey;
    setMode(lastFeed);
    folder(k);
    return;
  }
  closeSheet();
  reels.children[pos]?.querySelector('[data-detail]')?.focus({preventScroll:true});
}
