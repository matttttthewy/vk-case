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

let cardOrigin='feed';
function openFilmCard(n,origin='feed') {
  cardOrigin=origin;
  const f = films[n], facts = catalog[f.id];
  const original = 'https://www.kinopoisk.ru/' + pages[n] + '/';
  const poster = 'media/wide/' + f.id + '.webp';
  const crew = [['Режиссёр',facts.director],['Оператор',facts.camera],['Музыка',facts.composer]].filter(([,name])=>name);
  const year = [facts.year, facts.time, facts.age].filter(Boolean).join(' · ');
  const related = {wick:'ballerina', ballerina:'wick', mando:'wed', centaur:'money', drama:'disobedient', disobedient:'drama', illusion:'money', lefty:'silk', money:'wick', opp:'lefty', silk:'lefty', wed:'frank', frank:'back', mk:'wick', back:'wed'};
  const other = films.find(other => other.id === related[f.id]);
  const body = `<div class="widePlayer">
    <video playsinline muted autoplay preload="metadata" poster="${poster}" src="media/wide/${f.id}.mp4" aria-label="Трейлер фильма ${f.title}"></video>
    <button class="expandHit" aria-label="Поставить трейлер на паузу"><span aria-hidden="true">Ⅱ</span></button>
    <div class="wideButtons"><button data-expand title="На весь экран" aria-label="На весь экран">⛶</button>
    <div class="volumeControl cardVolume"><button class="sound" data-card-sound aria-label="Включить звук"></button><label class="slider"><span>Громкость</span><input type="range" min="0" max="100" value="0" aria-label="Громкость трейлера"></label></div></div>
    <div class="wideLine"><i></i></div></div>
    <div class="cardBody"><h2>${f.id==="lefty"?'<img class="leftyTitle" src="media/lefty-cast/title.webp" alt="Левша">':f.title}</h2><div class="cardMeta"><b>${facts.score}</b>　${year}<br>${facts.country} · ${facts.genre}</div>
    <p>${f.desc}</p><a class="watchLink" href="${original}" target="_blank" rel="noopener">Открыть на Кинопоиске</a>
    <button class="cardSave" data-card-save></button>
    <div class="cardTabs"><button aria-pressed="true" data-section="about">${pages[n].startsWith('series/')?'О сериале':'О фильме'}</button><button aria-pressed="false" data-section="other">Смотрите также</button></div>
    <section data-pane="about"><h4>Трейлеры и тизеры</h4><button class="trailerTile" data-expand><img src="${poster}" alt=""><b>▶ Смотреть трейлер</b></button>
    <h4>Описание</h4><p>${f.detail || details[n]}</p>
    <h4>Детали</h4><dl><dt>Год</dt><dd>${facts.year}</dd><dt>Страна</dt><dd>${facts.country}</dd><dt>Жанр</dt><dd>${facts.genre}</dd></dl>
    <h4>Рейтинг Кинопоиска</h4><div class="scorePanel"><b>${facts.score}</b><small>По данным Кинопоиска · ноябрь 2026</small></div>
    <div class="castHeader"><h4>Актёры</h4><button data-allcast aria-expanded="false" aria-label="Все актёры">Все</button></div><div class="castRail"></div>
    <h4>Съёмочная группа</h4><dl class="crewRows">${crew.map(([role,name])=>'<dt>'+role+'</dt><dd>'+name+'</dd>').join('')}</dl></section>
    <section data-pane="other" hidden><button class="relatedFilm"><img src="media/${other.id}.webp" alt=""><b>${other.title}</b></button></section></div>`;
  fullPage('filmcard', f.title, body);
  const root = $('overlay').querySelector('.sheet');
  root.classList.add('filmCard');
  const back = root.querySelector('[data-close]');
  back.ariaLabel = origin==='feed'?'Назад к превью':'Назад к коллекции';
  back.focus({preventScroll:true});
  const cast=filmCast[f.id], rail=root.querySelector('.castRail'), all=root.querySelector('[data-allcast]');
  function showCast(expanded){
    rail.classList.toggle('allCast',expanded);all.ariaExpanded=String(expanded);all.textContent=expanded?'Свернуть':'Все';all.ariaLabel=expanded?'Свернуть список актёров':'Все актёры';
    rail.innerHTML=(expanded?cast:cast.slice(0,6)).map(actor=>'<div class="actorRow">'+(actor.photo?'<img src="'+esc(actor.photo)+'" alt="" loading="lazy" referrerpolicy="no-referrer">':'')+'<div><b>'+esc(actor.name)+'</b><small>'+esc(actor.role||'')+'</small></div></div>').join('')+(expanded?'<a class="castSource" href="'+original.replace('/series/','/film/')+'cast/" target="_blank" rel="noopener">Полный состав на Кинопоиске</a>':'');
  }
  rail.addEventListener('error',e=>{
    if(e.target.tagName!=='IMG')return;
    const image=e.target, actor=cast.find(a=>a.photo===image.getAttribute('src'));
    if(actor?.fallback){image.src=actor.fallback;return}
    image.hidden=true;
  },true);
  showCast(false);all.onclick=()=>showCast(all.ariaExpanded!=='true');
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
  }
  async function expand() {
    if (box.classList.contains('cinema')) return;
    box.classList.add('cinema');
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
  root.querySelectorAll('[data-section]').forEach(tab=>tab.onclick=()=>{
    root.querySelectorAll('[data-section]').forEach(b=>b.ariaPressed=String(b===tab));
    root.querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==tab.dataset.section);
  });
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
