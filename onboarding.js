// Hints follow the current screen. Launcher and playback work independently of them.
let hintsEnabled = true;
let enteredSolution = false;
const mobileLayout = matchMedia('(max-width: 760px)');
let hintRoute = '';
let hintStep = 0;
let stopLaunch;
const hintProgress = new Map();
const hintHistory = [];
const guideScrollTimers = new WeakMap();
let launchVideo;
let highlightedTarget;
const hintSteps = {
  launcher: [['Открой Кинопоиск', 'Нажми на иконку приложения или на кнопку ниже.', '#launchApp', 'Открыть Кинопоиск']],
  home: [
    ['Главное', 'Как и в оригинальном приложении, на Главной есть витрина, подборки и продолжение просмотра.', '#homeNav'],
    ['Задания Кинопоиска', 'Из этого задания можно открыть свой уровень и посмотреть прогресс.', '.homeScreen .taskCard'],
    ['Загляни в «Что смотреть»', 'Новый сценарий начинается здесь. Выбирай кино по коротким трейлерам, делись впечатлениями и открывай карточки фильмов.', '#feedNav', 'Открыть «Что смотреть»']
  ],
  feed: [
    ['Для вас', 'Это лента коротких трейлеров с рекомендациями по вкусу. Свайпни вверх, чтобы увидеть следующий ролик.', '#tabs [data-mode="Для вас"]'],
    ['Звук под твоим контролем', 'Ролик начинается со звуком. Динамик выключает звук, а ползунок меняет громкость.', '@ [data-sound]'],
    ['Перемотка и повтор', 'Перемотай ролик до нужного фрагмента. В конце можно посмотреть его снова или открыть карточку фильма.', '@ [data-seek]'],
    ['Сохрани на вечер', 'Закладка под роликом сохраняет превью и добавляет фильм в «Буду смотреть». Из карточки сохраняется только фильм. Лайк добавляет ролик в «Понравившиеся превью» и помогает находить похожие.', '@ [data-act="save"]', 'Сохранить превью'],
    ['Обсуди трейлер', 'Поделись впечатлением о фильме или обсуди любимый кадр с друзьями и другими зрителями.', '@ [data-act="comments"]', 'Открыть комментарии'],
    ['Узнай о сюжете', 'Нажми «Ещё», чтобы развернуть описание. Продолжить выбор можно прямо в ленте.', '@ [data-desc] b'],
    ['Карточка фильма', 'Нажми на название. В карточке можно посмотреть трейлер целиком, прочитать сюжет, узнать, кто в ролях, и добавить фильм в «Буду смотреть».', '@ .film [data-detail]', 'Открыть карточку'],
    ['Что смотрят друзья', 'В этой ленте видно, кто из друзей посмотрел фильм, поставил оценку или оставил комментарий.', '#tabs [data-mode="Друзья"]', 'Открыть «Друзья»'],
    ['Что сейчас популярно', 'Здесь отдельная подборка популярных фильмов.', '#tabs [data-mode="Популярное"]', 'Открыть «Популярное»'],
    ['Открой «Моё»', 'Там можно найти отложенные фильмы, сохранённые превью и свой уровень.', '#profileNav', 'Открыть «Моё»']
  ],
  filmcard: [
    ['Сохрани фильм в «Буду смотреть»', 'Закладка добавляет фильм в подборку «Буду смотреть». Если хочешь отложить сам ролик, сохрани его в ленте.', '.filmCard [data-card-save]'],
    ['Вернуться к ролику', 'Кнопка «Назад» вернёт туда, откуда открылась карточка.', '.filmCard [data-close]', 'Вернуться']
  ],
  comments: [
    ['Обсуждение под трейлером', 'Здесь можно написать комментарий или ответить другому зрителю.', '#commentForm input'],
    ['Статус участника', 'Уровень кинолюбителя растёт вместе с его вовлечённостью. В онлайн-кинотеатре её показывают просмотры, оценки, сохранения и участие в обсуждениях.', '.discussionList .row small'],
    ['Вернись к трейлеру', 'После обсуждения можно вернуться к ролику и открыть карточку фильма.', '.talkSheet [data-close]', 'К трейлеру']
  ],
  tickets: [
    ['Билеты в кино', 'Как и в оригинальном приложении, здесь есть афиша, график премьер, трейлеры и новости.', null],
    ['Загляни в поиск', 'Посмотри, где по-прежнему можно найти фильм, актёра или кинотеатр.', '#searchNav', 'Открыть поиск']
  ],
  search: [['Поиск', 'Поиск сохраняет привычный сценарий. Здесь можно найти фильм, актёра или кинотеатр и отфильтровать результаты.', null]],
  profile: [
    ['Твой прогресс', 'В «Моём» можно посмотреть уровень и баллы. Здесь же по-прежнему есть «Буду смотреть», загрузки, покупки и папки.', null],
    ['Мой уровень', 'На экране видно, сколько баллов уже есть и сколько осталось до следующего уровня.', '[data-rank]', 'Посмотреть уровень'],
    ['Сохранённые превью', 'Здесь ролики, которые ты сохранил в ленте. Отдельный список «Буду смотреть» хранит фильмы.', '[data-folder="save"]', 'Открыть папку'],
    ['Понравившиеся превью', 'Лайк сохраняет ролик сюда и помогает поднять похожие видео в ленте «Для вас».', '[data-folder="like"]', 'Открыть папку'],
    ['Друзья', 'Здесь можно найти друзей и написать им о фильме.', '[data-friends]', 'Открыть список друзей'],
    ['Дальше к афише', 'Две оставшиеся вкладки помогают искать фильмы и планировать поход в кино.', '#ticketsNav', 'Открыть «Билеты»']
  ],
  folder: [
    ['Превью из твоей папки', 'Нажми на ролик, чтобы открыть его в отдельной ленте. Если папка пуста, сохрани ролик во вкладке «Что смотреть».', '.sheetBody [data-collection]'],
    ['Вернись к своим папкам', 'Кнопка «Назад» вернёт тебя в «Моё».', '.sheet [data-close]', 'В «Моё»']
  ],
  likedFolder: [
    ['Понравившиеся ролики', 'Открой ролик, чтобы посмотреть его ещё раз. Если папка пуста, поставь лайк во вкладке «Что смотреть».', '.sheetBody [data-collection]'],
    ['Вернись к своим папкам', 'Кнопка «Назад» вернёт тебя в «Моё».', '.sheet [data-close]', 'В «Моё»']
  ],
  collection: [['Лента из папки', 'Здесь можно пролистать отмеченные ролики, открыть карточку фильма или вернуться к папке.', '[data-folderback]']],
  friends: [
    ['Добавить друга из контактов', 'Найди знакомого по имени или нику. Значок сообщения справа от имени открывает переписку о кино.', '#findFriend'],
    ['Напиши другу', 'Открой переписку значком справа от имени.', '.friendList [data-message]', 'Открыть переписку'],
    ['Вернись в «Моё»', 'Из списка друзей можно вернуться в личный раздел.', '.sheet [data-close]', 'В «Моё»']
  ],
  messages: [
    ['Напиши о фильме', 'Здесь можно отправить сообщение или поделиться находкой.', '.chatComposer input'],
    ['Прикрепи фото', 'Нажми «Фото», чтобы выбрать снимок и увидеть его перед отправкой.', '#chatPhotoButton'],
    ['Поделись фильмом', 'Отправь карточку, чтобы друг сразу увидел название и мог открыть фильм.', '#openChatFilms', 'Выбрать фильм'],
    ['Карточка готова', 'Можно добавить комментарий и отправить карточку кнопкой справа.', '#chatSend'],
    ['Назад к друзьям', 'Переписку можно открыть снова из списка друзей.', '.chatRoom [data-close]', 'В «Друзья»']
  ],
  chatfilms: [
    ['Найди фильм', 'Начни вводить название или выбери фильм ниже.', '#chatFilmSearch'],
    ['Добавь карточку', 'Выбери фильм, чтобы прикрепить карточку к сообщению.', '#chatFilmResults [data-pick-film]', 'Прикрепить фильм']
  ],
  rank: [
    ['Твой прогресс', 'Открой правила, чтобы узнать, какие действия помогают расти.', '[data-rankrules]', 'Как получить баллы?'],
    ['Вернись в «Моё»', 'Дальше можно проверить папки с превью.', '.sheet [data-close]', 'В «Моё»']
  ],
  rankrules: [
    ['Как получить баллы', 'Выбирай то, что тебе ближе: сохраняй кино, смотри превью и участвуй в обсуждениях. Здесь же можно посмотреть все уровни.', '.pointsStage h4'],
    ['Вернись к прогрессу', 'На предыдущем экране снова виден твой текущий уровень.', '.sheet [data-close]', 'К моему уровню']
  ],
  resume: [['Вернись к обзору', 'Подсказки помогут пройти основные сценарии прототипа.', '#feedNav', 'Открыть «Что смотреть»']],
  finish: [['Теперь можно самостоятельно', 'Попробуй прототип в своём порядке. Подсказки для открытого раздела можно вернуть кнопкой «Показать подсказки».', '#closeHints']]
};

const guidePages = ['home','feed','comments','filmcard','profile','folder','likedFolder','friends','messages','chatfilms','rank','rankrules','tickets','search'];

function guideComplete() {
  return guidePages.every(page => (hintProgress.get(page) || 0) >= hintSteps[page].length);
}

function advanceHint() {
  hintHistory.push({page:hintRoute, step:hintStep, progress:[...hintProgress], mode, pos, folderKey, openedFolder, rankOrigin, chat:activeChatId});
  hintProgress.set(hintRoute, hintStep + 1);
}

function previousHint() {
  const step = hintHistory.pop();
  if (!step) return;
  hintProgress.clear();
  for (const [page, index] of step.progress) hintProgress.set(page, index);
  hintProgress.set(step.page, step.step);
  if (step.page === 'launcher') {
    returnToLauncher(false);
    return;
  }
  const restorePage = {
    home:() => openContext('home'),
    tickets:() => openContext('tickets'),
    search:() => openContext('search'),
    feed:closeSheet,
    profile,
    folder:() => folder(step.openedFolder),
    likedFolder:() => folder(step.openedFolder),
    comments,
    filmcard:() => openFilmCard(feeds[mode][pos]),
    friends,
    messages:() => messageFriend(step.chat),
    chatfilms:() => openChatFilmPicker(step.chat),
    rank:() => rankPage(step.rankOrigin),
    rankrules:() => { rankOrigin = step.rankOrigin; rankRulesPage(); },
    collection:closeSheet
  };
  if (feeds[step.mode]?.length && (mode !== step.mode || pos !== step.pos || folderKey !== step.folderKey)) {
    folderKey=step.folderKey;
    mode=step.mode;
    move(step.pos,false);
  }
  if (currentHintPage() !== step.page) restorePage[step.page]?.();
  showExploreHint(step.page, true);
}

function showFeedTabHint() {
  showExploreHint('feed', true);
}

function currentHintPage() {
  if (!$('tourLauncher').hidden) return 'launcher';
  if (opened === 'folder' && openedFolder === 'like') return 'likedFolder';
  return opened || (folderKey ? 'collection' : 'feed');
}

function highlightHintTarget(target) {
  if (target === highlightedTarget) return;
  highlightedTarget?.classList.remove('hintFocus');
  highlightedTarget = target;
  highlightedTarget?.classList.add('hintFocus');
}

function setGuideArrowVisible(visible) {
  $('guidePointer').classList.toggle('is-visible',visible);
}

function dismissExploreHint() {
  highlightHintTarget(null);
  $('exploreHint').hidden = true;
  setGuideArrowVisible(false);
  $('guidePointer').querySelector('[data-guide-line]').setAttribute('d','');
}

function hintTarget() {
  const selector = hintSteps[hintRoute]?.[hintStep]?.[2];
  if (!selector) return null;
  return selector.startsWith('@ ')
    ? reels.children[pos]?.querySelector(selector.slice(2))
    : document.querySelector(selector);
}

function guideClips(target) {
  const clips = [];
  const viewport = $('viewport');
  for (let parent=target.parentElement;parent;parent=parent.parentElement) {
    if (parent===viewport) { clips.push(parent); break; }
    if (parent.matches('.sheetBody, .sheet, .profileFolders, .discussionList, .reels, .reel')) clips.push(parent);
  }
  return clips;
}

function positionHint() {
  const target=hintTarget();
  const hide=()=>{
    highlightHintTarget(null);
    setGuideArrowVisible(false);
  };
  if (!hintsEnabled||$('exploreHint').hidden||!target) return hide();

  const clips=guideClips(target);
  const reelMoving=clips.includes(reels) && (reels.classList.contains('dragging') || Math.abs(reels.scrollTop-pos*reels.clientHeight)>2);
  const sheet=target.closest('.sheet');
  const entering=sheet?.getAnimations().some(animation=>animation.animationName==='sheetIn'&&animation.playState==='running');
  if (reelMoving||entering||clips.some(clip=>guideScrollTimers.has(clip))) {
    setGuideArrowVisible(false);
    return;
  }

  const targetBox=target.getBoundingClientRect();
  const clipped=clips.some(clip=>{
    const bounds=clip.getBoundingClientRect();
    return targetBox.left<bounds.left-2||targetBox.right>bounds.right+2||targetBox.top<bounds.top-2||targetBox.bottom>bounds.bottom+2;
  });
  const hit=document.elementFromPoint(targetBox.left+targetBox.width/2,targetBox.top+targetBox.height/2);
  if (!targetBox.width||!targetBox.height||clipped||getComputedStyle(target).visibility==='hidden'||(hit&&!target.contains(hit)&&!hit.contains(target))) return hide();
  highlightHintTarget(target.closest('[data-desc]')||target);
  if (target.matches('#launchApp, #feedNav, #ticketsNav, #searchNav')) {
    setGuideArrowVisible(false);
    return;
  }

  const phone=$('phone').getBoundingClientRect(), box=target.getBoundingClientRect();
  const svg=$('guidePointer').querySelector('svg');
  svg.setAttribute('viewBox',`0 0 ${phone.width} ${phone.height}`);
  svg.querySelector('[data-guide-line]').setAttribute('d',guidePath(target,box,phone));
  setGuideArrowVisible(true);
}

function guidePath(target, box, phone) {
  if (target.id==='closeHints') return closeHintPath(box,phone);
  if (target.id==='homeNav') return homeGuidePath(target,box,phone);
  if (target.matches('#commentForm input, [data-desc] b')) return leftGuidePath(box,phone);
  if (target.matches('[data-mode="Друзья"]')) return friendsGuidePath(box,phone);
  if (target.matches('[data-folder="like"]')) return likedFolderGuidePath(box,phone);
  if (target.matches('.nav button')) return bottomGuidePath(target,box,phone);
  return sideGuidePath(target,box,phone);
}

function homeGuidePath(target, box, phone) {
  const hint=$('exploreHint').getBoundingClientRect();
  if (hint.right>phone.left-24)return sideGuidePath(target,box,phone);
  const start=hint.right+8-phone.left;
  const tip=box.left-phone.left-7;
  const y=box.top+box.height*.5-phone.top;
  const fromY=Math.min(hint.bottom-25,box.top-20)-phone.top;
  const bend=start+(tip-start)*.58;
  return `M${start} ${fromY} C${bend} ${fromY} ${tip-50} ${y} ${tip} ${y}`;
}

function leftGuidePath(box, phone) {
  const x=box.left-phone.left-5;
  const y=box.top+box.height/2-phone.top;
  const start=Math.max(x-66,6-phone.left);
  const bend=(start+x)/2;
  return `M${start} ${y+21} C${bend} ${y+21} ${bend} ${y} ${x} ${y}`;
}

function bottomGuidePath(target, box, phone) {
  const center=box.left+box.width*.5-phone.left;
  const tip=phone.height+3;
  const offset=target.matches('#profileNav, #searchNav')?28:-28;
  return `M${center+offset} ${tip+29} C${center+offset*.45} ${tip+29} ${center} ${tip+14} ${center} ${tip}`;
}

function friendsGuidePath(box, phone) {
  const forYou=$('tabs').querySelector('[data-mode="Для вас"]').getBoundingClientRect();
  const from=forYou.left+forYou.width*.5-phone.left;
  const tip=box.left+box.width*.5-phone.left;
  const y=box.bottom-phone.top+6;
  return `M${from} ${y+27} Q${tip} ${y+27} ${tip} ${y}`;
}

function likedFolderGuidePath(box, phone) {
  const x=box.right-phone.left+8;
  const y=box.top+box.height*.7-phone.top;
  const room=Math.max(6,Math.min(53,document.documentElement.clientWidth-phone.right-6));
  return `M${phone.width+room} ${y+36} C${phone.width} ${y+36} ${x+32} ${y} ${x} ${y}`;
}

function closeHintPath(box, phone) {
  const tip=box.right-phone.left+5;
  const y=box.top+box.height*.5-phone.top;
  const room=Math.max(10,Math.min(43,document.documentElement.clientWidth-box.right-8));
  return `M${tip+room} ${y+19} Q${tip+19} ${y} ${tip} ${y}`;
}

function sideGuidePath(target, box, phone) {
  const right=target.matches('.talkSheet [data-close], #openChatFilms, #chatSend, [data-sound], [data-mode="Популярное"], [data-act], [data-card-save], [data-friends], .friendList [data-message]');
  const direction=right?1:-1;
  const edge=right?phone.width:0;
  const spare=right?document.documentElement.clientWidth-phone.right:phone.left;
  const takeoff=edge+direction*Math.max(6,Math.min(85,spare-6));
  let gap=7;
  if (target.matches('[data-seek]')) gap=18;
  if (target.matches('.film [data-detail]')) gap=15;
  const nearTarget=(right?box.right:box.left)-phone.left+direction*gap;
  const reach=target.matches('[data-card-save], #tabs [data-mode]')?phone.width*.6:Math.min(55,Math.max(12,phone.width*.15));
  const tip=right?Math.max(nearTarget,edge-reach):Math.min(nearTarget,edge+reach);
  const y=box.top+box.height*.5-phone.top;
  const rise=42;
  const bend=(takeoff+edge)/2;

  // Keep the last segment level so the marker always meets the intended side.
  return `M${takeoff} ${y+rise} C${bend} ${y+rise*.85} ${tip+direction*18} ${y} ${tip} ${y}`;
}

function trackGuideScroll(scroller) {
  clearTimeout(guideScrollTimers.get(scroller));
  guideScrollTimers.set(scroller,setTimeout(()=>{
    guideScrollTimers.delete(scroller);
    positionHint();
  },190));
  const target=hintTarget();
  if (target&&guideClips(target).includes(scroller)) setGuideArrowVisible(false);
}

function onGuideScroll(event) {
  trackGuideScroll(event.target);
}

function afterSheetMotion(event) {
  if (event.animationName==='sheetIn') positionHint();
}

function showExploreHint(page, force = false) {
  if (!hintsEnabled || $('appSplash') || $('solution').hidden || (!$('tourLauncher').hidden && page !== 'launcher')) return;
  const steps = hintSteps[page];
  if (page !== 'finish' && guideComplete() && $('tourLauncher').hidden) return showExploreHint('finish', force);
  if (page === hintRoute && !force && !$('exploreHint').hidden) { positionHint(); return; }
  hintRoute = page;
  hintStep = hintProgress.get(page) || 0;
  const step = steps?.[hintStep];
  if (!step) {
    dismissExploreHint();
    $('toggleHints').hidden = false;
    return;
  }
  const [title, body, , action] = step;
  const hint = $('exploreHint');
  hint.querySelector('b').textContent = title;
  hint.querySelector('p').textContent = body;
  $('nextHint').textContent = page === 'finish' ? 'Завершить обзор' : hintStep === steps.length - 1 ? 'Понятно' : 'Дальше';
  hint.hidden = false;
  $('toggleHints').hidden = true;
  const target = hintTarget();
  if (target?.closest('.atEnd') && target.closest('.film')) {
    target.closest('.reel').querySelector('[data-replay]').click();
  }
  const tryHint = $('tryHint');
  tryHint.hidden = !action || !target || (page !== 'finish' && target.getAttribute('aria-pressed') === 'true');
  $('nextHint').hidden = !tryHint.hidden;
  $('prevHint').hidden = !hintHistory.length;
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
  const startMobile = !enteredSolution && mobileLayout.matches;
  enteredSolution = true;
  if (startMobile) {
    hintsEnabled = false;
    $('toggleHints').hidden = false;
    openApp();
    return;
  }
  requestAnimationFrame(() => showExploreHint(currentHintPage()));
}

function returnToLauncher(resetGuide = true) {
  stopLaunch?.();
  setLauncherVisible(true);
  closeSheet();
  if(resetGuide){hintProgress.clear();hintHistory.length=0;}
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
  video.onplaying = () => {
    splash.classList.add('isPlaying');
    clearTimeout(fallbackTimer);
    fallbackTimer = setTimeout(finish, (video.duration || 3) * 1000 + 1000);
  };
  video.onended = finish;
  video.onerror = finish;
  video.currentTime = 0;
  // Skip the intro if the connection is too slow to start it.
  fallbackTimer = setTimeout(finish, 1400);
  video.play().catch(finish);
}

function installCoverHover() {
  const frames = document.querySelector('.caseFrames');
  const update = (hits) => {
    for (const card of frames.children) {
      card.classList.toggle('isUnderPointer', hits.includes(card));
    }
  };
  // The posters overlap. Include the tilted posters behind the centre one.
  frames.onpointermove = event => {
    if (event.pointerType === 'touch') return;
    update(document.elementsFromPoint(event.clientX, event.clientY));
  };
  frames.onpointerleave = frames.onpointercancel = () => update([]);
}

function installOnboarding() {
  installCoverHover();
  setLauncherVisible(true);
  $('enterSolution').onclick = () => {
    enterSolution();
    window.scrollTo({top:0});
    ($('tourLauncher').hidden ? $('homeGesture') : $('launchApp')).focus({preventScroll:true});
    playState();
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
  function closeExploreHints() {
    hintsEnabled = false;
    $('toggleHints').hidden = false;
    dismissExploreHint();
    $('toggleHints').focus({preventScroll:true});
  }
  $('closeHints').onclick = closeExploreHints;
  $('toggleHints').onclick = () => {
    hintsEnabled = true;
    $('toggleHints').hidden = true;
    const current = currentHintPage();
    if (guideComplete()) {
      hintProgress.clear();
      hintHistory.length = 0;
    }
    if (hintSteps[current] && hintProgress.get(current) >= hintSteps[current].length) {
      hintProgress.delete(current);
      hintHistory.length = 0;
    }
    showExploreHint(hintSteps[current] ? current : 'resume', true);
    if (!$('exploreHint').hidden) {
      $('closeHints').focus({preventScroll:true});
      if (mobileLayout.matches) $('exploreHint').scrollIntoView({block:'nearest'});
    }
  };
  $('prevHint').onclick = previousHint;
  $('solution').addEventListener('click', event => {
    if (!hintsEnabled || $('exploreHint').hidden || hintRoute === 'finish') return;
    const target = hintTarget();
    const pickedFilm=hintRoute==='chatfilms'&&target?.matches('[data-pick-film]')&&event.target.closest('[data-pick-film]');
    if (!hintSteps[hintRoute]?.[hintStep]?.[3] || !(pickedFilm||target === event.target || target?.contains(event.target))) return;
    advanceHint();
    const route = hintRoute;
    requestAnimationFrame(() => {
      if (currentHintPage() === route) showExploreHint(route, true);
    });
  }, true);
  $('tryHint').onclick = () => hintTarget()?.click();
  $('nextHint').onclick = () => {
    if (hintRoute === 'finish') {
      closeExploreHints();
      return;
    }
    advanceHint();
    showExploreHint(hintRoute, true);
  };
  window.addEventListener('resize', positionHint);
  const overlay=$('overlay');
  overlay.addEventListener('scroll',onGuideScroll,true);
  overlay.addEventListener('animationend',afterSheetMotion);
  overlay.addEventListener('animationcancel',afterSheetMotion);
  reels.addEventListener('scroll', onGuideScroll, {passive:true});
  reels.addEventListener('transitionend', event => {
    if (event.propertyName === 'grid-template-rows' && event.target.matches('.description .extra')) positionHint();
  });
}
