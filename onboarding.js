// Hints follow the current screen. Launcher and playback work independently of them.
let hintsEnabled = true;
let hintRoute = '';
let hintStep = 0;
let stopLaunch;
const hintProgress = new Map();
let launchVideo;
let highlightedTarget;
const hintSteps = {
  launcher: [['Открой Кинопоиск', 'Нажми на иконку приложения или на кнопку ниже.', '#launchApp', 'Открыть Кинопоиск']],
  home: [
    ['Главное', 'Здесь всё привычно: витрина, подборки и возможность продолжить просмотр недавних фильмов.', '#homeNav'],
    ['Загляни в «Что смотреть»', 'Новый сценарий начинается здесь. Выбирай кино по коротким трейлерам, делись впечатлениями и открывай карточки фильмов.', '#feedNav', 'Открыть «Что смотреть»']
  ],
  feed: [
    ['Для вас', 'Это лента коротких трейлеров с рекомендациями по вкусу. Свайпни вверх, чтобы увидеть следующий ролик.', '#tabs [data-mode="Для вас"]'],
    ['Звук под твоим контролем', 'Ролик начинается со звуком. Динамик выключает звук, а ползунок меняет громкость.', '@ [data-sound]'],
    ['Перемотка и повтор', 'Ползунок работает и на паузе. В конце ролик можно повторить или открыть карточку фильма.', '@ [data-seek]'],
    ['Обсуди трейлер', 'Поделись впечатлением о фильме или обсуди любимый кадр с друзьями и другими зрителями.', '@ [data-act="comments"]', 'Открыть комментарии'],
    ['Узнай о сюжете', 'Нажми «Ещё», чтобы развернуть описание. Продолжить выбор можно прямо в ленте.', '@ [data-desc]'],
    ['Карточка фильма', 'Нажми на название. В карточке можно почитать о фильме, посмотреть, кто в нём играет, и добавить его в «Буду смотреть».', '@ .film [data-detail]', 'Открыть карточку'],
    ['Сохрани на вечер', 'Закладка под роликом сохраняет превью и добавляет фильм в «Буду смотреть». Закладка в карточке сохраняет только фильм.', '@ [data-act="save"]'],
    ['Что смотрят друзья', 'В этой ленте видно, кто из друзей посмотрел фильм, поставил оценку или оставил комментарий.', '#tabs [data-mode="Друзья"]', 'Открыть «Друзья»'],
    ['Что сейчас популярно', 'Здесь отдельная подборка популярных фильмов.', '#tabs [data-mode="Популярное"]', 'Открыть «Популярное»'],
    ['Открой «Моё»', 'Там можно найти отложенные фильмы, сохранённые превью и свой уровень.', '#profileNav', 'Открыть «Моё»']
  ],
  filmcard: [
    ['Сохранить только фильм', 'Закладка в карточке добавляет фильм в «Буду смотреть». Превью можно сохранить в ленте.', '.filmCard [data-card-save]'],
    ['Вернуться к ролику', 'Кнопка «Назад» вернёт туда, откуда открылась карточка.', '.filmCard [data-close]', 'Вернуться']
  ],
  comments: [
    ['Обсуждение под трейлером', 'Здесь можно написать комментарий или ответить другому зрителю.', '#commentForm input'],
    ['Статус участника', 'Уровень кинолюбителя растёт вместе с его вовлечённостью. В онлайн-кинотеатре её показывают просмотры, оценки, сохранения и участие в обсуждениях.', '.discussionList .row small'],
    ['Вернись к трейлеру', 'После обсуждения можно вернуться к ролику и открыть карточку фильма.', '.talkSheet [data-close]', 'К трейлеру']
  ],
  tickets: [
    ['Билеты в кино', 'Этот раздел сохраняет привычную афишу, график премьер, трейлеры и новости.', '#ticketsNav'],
    ['Загляни в поиск', 'Посмотри, где по-прежнему можно найти фильм, актёра или кинотеатр.', '#searchNav', 'Открыть поиск']
  ],
  search: [['Поиск', 'Поиск сохраняет привычный сценарий. Здесь можно найти фильм, актёра или кинотеатр и отфильтровать результаты.', '#searchNav']],
  profile: [
    ['Твой прогресс', 'В «Моём» можно посмотреть уровень и баллы. Здесь же по-прежнему есть «Буду смотреть», загрузки, покупки и папки.', '#profileNav'],
    ['Мой уровень', 'На экране видно, сколько баллов уже есть и сколько осталось до следующего уровня.', '[data-rank]', 'Посмотреть уровень'],
    ['Сохранённые превью', 'Здесь ролики, которые ты сохранил в ленте. Отдельный список «Буду смотреть» хранит фильмы.', '[data-folder="save"]', 'Открыть папку'],
    ['Понравившиеся превью', 'В эту папку попадают ролики, которым ты поставил лайк.', '[data-folder="like"]'],
    ['Друзья', 'В «Друзьях» можно найти знакомых в демонстрационных контактах.', '[data-friends]', 'Открыть список друзей'],
    ['Дальше — афиша', 'Две оставшиеся вкладки помогают искать фильмы и планировать поход в кино.', '#ticketsNav', 'Открыть «Билеты»']
  ],
  folder: [
    ['Превью из твоей папки', 'Нажми на ролик, чтобы открыть его в отдельной ленте. Если папка пуста, сначала отметь ролик в «Что смотреть».', '.sheetBody [data-collection]'],
    ['Вернись к своим папкам', 'Кнопка «Назад» вернёт тебя в «Моё».', '.sheet [data-close]', 'В «Моё»']
  ],
  collection: [['Лента из папки', 'Здесь можно пролистать отмеченные ролики, открыть карточку фильма или вернуться к папке.', '[data-folderback]']],
  friends: [
    ['Добавить друга из контактов', 'Попробуй найти знакомого по имени или нику.', '#findFriend'],
    ['Вернись в «Моё»', 'Из списка друзей можно вернуться в личный раздел.', '.sheet [data-close]', 'В «Моё»']
  ],
  rank: [
    ['Твой прогресс', 'Открой правила, чтобы узнать, какие действия помогают расти.', '[data-rankrules]', 'Как получить баллы'],
    ['Вернись в «Моё»', 'Дальше можно проверить папки с превью.', '.sheet [data-close]', 'В «Моё»']
  ],
  rankrules: [
    ['Как получить баллы', 'Выбирай то, что тебе ближе: сохраняй кино, смотри превью и участвуй в обсуждениях. Здесь же можно посмотреть все уровни.', '.pointsStage h4'],
    ['Вернись к прогрессу', 'На предыдущем экране снова виден твой текущий уровень.', '.sheet [data-close]', 'К моему уровню']
  ],
  finish: [['Теперь можно самостоятельно', 'Ты прошёл обзор. Скрой подсказки и попробуй прототип в своём порядке.', '#toggleHints', 'Скрыть подсказки']]
};

const guidePages = ['home','feed','comments','filmcard','profile','folder','friends','rank','rankrules','tickets','search'];

function guideComplete() {
  return guidePages.every(page => (hintProgress.get(page) || 0) >= hintSteps[page].length);
}

function advanceHint() {
  hintProgress.set(hintRoute, hintStep + 1);
}

function showFeedTabHint() {
  showExploreHint('feed', true);
}

function currentHintPage() {
  if (!$('tourLauncher').hidden) return 'launcher';
  return opened || (folderKey ? 'collection' : 'feed');
}

function highlightHintTarget(target) {
  if (target === highlightedTarget) return;
  highlightedTarget?.classList.remove('hintFocus');
  highlightedTarget = target;
  highlightedTarget?.classList.add('hintFocus');
}

function dismissExploreHint() {
  highlightHintTarget(null);
  $('exploreHint').hidden = true;
  $('guidePointer').hidden = true;
}

function hintTarget() {
  const selector = hintSteps[hintRoute]?.[hintStep]?.[2];
  if (!selector) return null;
  return selector.startsWith('@ ')
    ? reels.children[pos]?.querySelector(selector.slice(2))
    : document.querySelector(selector);
}

function positionHint(){
 const pointer=$('guidePointer'),target=hintTarget();
 if(!hintsEnabled||$('exploreHint').hidden||!target){highlightHintTarget(null);pointer.hidden=true;return;}
 const p=$('phone').getBoundingClientRect(),t=target.getBoundingClientRect();
 const sheet=target.closest('.sheetBody, .sheet'), clip=sheet?.getBoundingClientRect();
 if(t.width===0||t.height===0||(clip&&(t.bottom<=clip.top||t.top>=clip.bottom))){highlightHintTarget(null);pointer.hidden=true;return;}
 highlightHintTarget(target);
 const nav=target.closest('.nav'), launcher=target.id==='launchApp';
 let x,y,sx,sy,cx,cy;
 const hint=$('exploreHint').getBoundingClientRect();
 const sideGuide=nav&&target.id==='homeNav'&&hint.right<p.left-38;
 if(target.id==='toggleHints'){
  x=t.left+t.width/2-p.left;y=t.bottom-p.top+5;
  sx=hint.left-p.left-10;sy=hint.top-p.top+45;cx=sx-55;cy=y+14;
 }
 else if(target.matches('[data-mode="Популярное"]')){
  x=t.right-p.left+7;y=t.top+t.height/2-p.top;
  sx=p.width+15;sy=y+68;cx=p.width+31;cy=y+6;
 }
 else if(sideGuide){
  // Lead from the callout toward the lower left tab without covering the posters.
  x=t.left-p.left-5;y=t.top+t.height*.53-p.top;
  sx=hint.right+8-p.left;sy=Math.min(hint.bottom-28,t.top-25)-p.top;
  cx=x-Math.min(95,(x-sx)*.34);cy=sy;
 }
 else if(nav){x=t.left+t.width/2-p.left;y=t.top-p.top-10;sx=x+65;sy=y-100;cx=x-28;cy=y-100;}
 else if(launcher){x=t.right-p.left+12;y=t.top-p.top+t.height/2;sx=x+10;sy=y+90;cx=x+48;cy=y+45;}
 else if(t.left-p.left>p.width*.56){x=t.left-p.left-10;y=t.top+t.height/2-p.top;sx=Math.max(24,x-100);sy=y-65;cx=x-70;cy=y+25;}
 else {x=Math.min(p.width-28,t.left+t.width*.55-p.left);y=t.top-p.top-10;sx=Math.min(p.width-20,x+80);sy=y-65;cx=x-15;cy=y-65;}
 if(y<70&&target.id!=='toggleHints'&&!target.matches('[data-mode="Популярное"]')){y=t.bottom-p.top+10;sx=Math.min(p.width-22,x+80);sy=y+70;cx=x-20;cy=y+60;}
 const dx=x-cx,dy=y-cy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 pointer.style.cssText='inset:0;width:100%;height:100%;transform:none;';
 const svg=pointer.querySelector('svg');svg.setAttribute('viewBox',`0 0 ${p.width} ${p.height}`);
 svg.querySelector('path').setAttribute('d',`M${sx} ${sy} Q${cx} ${cy} ${x} ${y} M${x-ux*12-uy*6} ${y-uy*12+ux*6} L${x} ${y} L${x-ux*12+uy*6} ${y-uy*12-ux*6}`);pointer.hidden=false;
}
function showExploreHint(page, force = false) {
  if (!hintsEnabled || $('appSplash') || $('solution').hidden || (!$('tourLauncher').hidden && page !== 'launcher')) return;
  const steps = hintSteps[page];
  if (page !== 'finish' && guideComplete() && $('tourLauncher').hidden) return showExploreHint('finish', force);
  if (!steps) { dismissExploreHint(); return; }
  if (page === hintRoute && !force && !$('exploreHint').hidden) { positionHint(); return; }
  hintRoute = page;
  hintStep = hintProgress.get(page) || 0;
  if (!steps[hintStep]) { dismissExploreHint(); return; }
  const [title, body, , action] = steps[hintStep];
  const hint = $('exploreHint');
  hint.querySelector('b').textContent = title;
  hint.querySelector('p').textContent = body;
  $('nextHint').textContent = hintStep === steps.length - 1 ? 'Понятно' : 'Дальше';
  hint.hidden = false;
  const target = hintTarget();
  const tryHint = $('tryHint');
  tryHint.hidden = !action || !target || (page !== 'finish' && target.getAttribute('aria-pressed') === 'true');
  $('nextHint').hidden = !tryHint.hidden;
  tryHint.textContent = action || '';
  const rail = target?.closest('.profileFolders');
  if (rail) {
    const rect = target.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    rail.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2;
  }
  const sheet = target?.closest('.sheetBody, .sheet');
  if (sheet) {
    const rect = target.getBoundingClientRect();
    const bounds = sheet.getBoundingClientRect();
    if (rect.top < bounds.top + 15 || rect.bottom > bounds.bottom - 15) {
      sheet.scrollTop += rect.top - bounds.top - sheet.clientHeight * .4;
    }
  }
  requestAnimationFrame(positionHint);
}

function setLauncherVisible(visible) {
  $('tourLauncher').hidden = !visible;
  $('backToLauncher').hidden = visible;
  $('homeGesture').hidden = visible;
  reels.inert = visible;
  $('cards').inert = visible;
}

function prepareLaunchVideo() {
  if (launchVideo || reduced()) return;
  launchVideo = document.createElement('video');
  launchVideo.muted = true;
  launchVideo.playsInline = true;
  launchVideo.preload = 'auto';
  launchVideo.setAttribute('aria-hidden','true');
  launchVideo.src = 'media/app-opening.mp4';
}

function enterSolution() {
  prepareLaunchVideo();
  $('caseIntro').hidden = true;
  $('solution').hidden = false;
  requestAnimationFrame(() => showExploreHint(currentHintPage()));
}

function returnToLauncher() {
  stopLaunch?.();
  setLauncherVisible(true);
  closeSheet();
  hintProgress.clear();
  showExploreHint('launcher', true);
  $('launchApp').focus({preventScroll:true});
}

function openApp() {
  if ($('appSplash') || $('tourLauncher').hidden) return;
  dismissExploreHint();
  const icon = $('launchApp').querySelector('img').getBoundingClientRect();
  const viewport = $('viewport').getBoundingClientRect();
  const splash = document.createElement('div');
  splash.id = 'appSplash';
  splash.style.transformOrigin = `${icon.left - viewport.left + icon.width / 2}px ${icon.top - viewport.top + icon.height / 2}px`;
  splash.innerHTML = '<img src="media/kinopoisk.png" alt="Кинопоиск">';
  prepareLaunchVideo();
  const video = reduced() ? null : launchVideo;
  if (video) splash.append(video);
  $('viewport').append(splash);
  let fallbackTimer;
  let fadeTimer;
  let complete = false;
  const abort = () => {
    complete = true;
    clearTimeout(fallbackTimer);
    clearTimeout(fadeTimer);
    if (video) {
      video.onplaying = video.onended = video.onerror = null;
      video.pause();
    }
    splash.remove();
    stopLaunch = null;
  };
  const finish = () => {
    if (complete) return;
    complete = true;
    clearTimeout(fallbackTimer);
    setLauncherVisible(false);
    openContext('home');
    splash.classList.add('isLeaving');
    fadeTimer = setTimeout(() => {
      abort();
      showExploreHint('home', true);
      $('homeNav').focus({preventScroll:true});
    }, reduced() ? 0 : 340);
  };
  stopLaunch = abort;
  if (!video) {
    fallbackTimer = setTimeout(finish, 250);
    return;
  }
  video.onplaying = () => splash.classList.add('isPlaying');
  video.onended = finish;
  video.onerror = finish;
  video.currentTime = 0;
  // Finish on the last frame. This timeout is for an interrupted media load.
  fallbackTimer = setTimeout(finish, 15000);
  video.play().catch(finish);
}

function installOnboarding() {
  setLauncherVisible(true);
  $('enterSolution').onclick = () => {
    enterSolution();
    window.scrollTo({top:0});
    ($('tourLauncher').hidden ? $('homeGesture') : $('launchApp')).focus({preventScroll:true});
  };
  $('backToCase').onclick = () => {
    stopLaunch?.();
    $('solution').hidden = true;
    $('caseIntro').hidden = false;
    dismissExploreHint();
    playState();
    window.scrollTo({top:0});
    $('enterSolution').focus({preventScroll:true});
  };
  $('launchApp').onclick = openApp;
  $('backToLauncher').onclick = returnToLauncher;
  const gesture = $('homeGesture');
  let swipeStart;
  gesture.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    swipeStart = {id:event.pointerId, y:event.clientY};
    gesture.setPointerCapture(event.pointerId);
  };
  gesture.onpointerup = event => {
    if (swipeStart?.id === event.pointerId && swipeStart.y - event.clientY >= 24) returnToLauncher();
    swipeStart = undefined;
  };
  gesture.onpointercancel = () => { swipeStart = undefined; };
  gesture.onclick = () => { if ($('tourLauncher').hidden) returnToLauncher(); };
  $('toggleHints').onclick = () => {
    hintsEnabled = !hintsEnabled;
    $('toggleHints').textContent = hintsEnabled ? 'Скрыть подсказки' : 'Показать подсказки';
    $('toggleHints').setAttribute('aria-pressed', String(hintsEnabled));
    if (hintsEnabled) {
      hintProgress.clear();
      showExploreHint(currentHintPage(), true);
    } else dismissExploreHint();
  };
  $('solution').addEventListener('click', event => {
    if (!hintsEnabled || $('exploreHint').hidden || ['launcher','finish'].includes(hintRoute)) return;
    const target = hintTarget();
    if (!hintSteps[hintRoute]?.[hintStep]?.[3] || !(target === event.target || target?.contains(event.target))) return;
    advanceHint();
    const route = hintRoute;
    requestAnimationFrame(() => {
      if (currentHintPage() === route) showExploreHint(route, true);
    });
  }, true);
  $('tryHint').onclick = () => hintTarget()?.click();
  $('nextHint').onclick = () => {
    advanceHint();
    showExploreHint(hintRoute, true);
  };
  window.addEventListener('resize', positionHint);
  $('overlay').addEventListener('scroll', positionHint, true);
  reels.addEventListener('scroll', positionHint, {passive:true});
}
