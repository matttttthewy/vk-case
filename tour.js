const guideSteps = [
  {title:'Привет, я Матвей', body:'Я покажу, как можно развить Кинопоиск на примере iPhone. Идея простая: помочь зрителю быстрее найти кино на вечер.', run:() => { $('tourLauncher').hidden=false; }, target:'.launcherApp'},
  {title:'Знакомая навигация', body:'Главное, билеты и поиск дают контекст. Откроем «Что смотреть» — здесь начинается новый сценарий.', run:() => { openContext('home'); }, target:'#homeNav'},
  {title:'Выбор за несколько свайпов', body:'В «Что смотреть» короткие превью занимают весь экран. Свайп вверх открывает следующий фильм.', run:() => { setMode('Для вас'); }, target:'.reelplay'},
  {title:'Звук и перемотка', body:'Свайп переводит нас на новый трейлер. Динамик управляет звуком, а полоса внизу позволяет вернуться к нужному моменту.', run:() => move(1), target:'[data-sound]'},
  {title:'Фильм крупным планом', body:'Нажми на название, чтобы открыть карточку. Трейлер запускается без звука. Его можно поставить на паузу или развернуть на весь экран.', run:() => openFilmCard(feeds[mode][pos]), target:'.widePlayer'},
  {title:'Как советуют друзья', body:'В ленте «Друзья» видно, кто уже посмотрел фильм или поделился впечатлением. Это ещё один способ найти кино.', run:() => setMode('Друзья'), target:'.friend'},
  {title:'Обсуждение прямо в ленте', body:'Открой комментарии, чтобы ответить на реплику или поставить лайк. Превью продолжится за панелью.', run:comments, target:'.talkSheet h3'},
  {title:'Фильм на вечер', body:'Закладка добавляет фильм в «Буду смотреть». В «Моём» можно открыть карточку фильма или перейти к сохранённым превью из папки.', run:() => { closeSheet(); data.save[current().id]=false; toggle('save'); profile(); }, target:'.profilePage .shelf'},
  {title:'Как растёт уровень', body:'В профиле видны условия и история первых достижений. Баллы за комментарии ограничены, а основной прогресс предусмотрен за подтверждённые просмотры.', run:rankPage, target:'.rankHero'},
  {title:'Кино, которым хочется делиться', body:'Зритель может выбрать фильм в привычной ленте коротких видео, сохранить его на вечер, обсудить с друзьями и видеть свой прогресс.', run:() => { setMode('Для вас'); }, target:null}
];
const guideIds = ['guideCount','guideTitle','guideBody','guidePause','guideNext','guideVoice','guideExit'];
let tourIndex = 0, tourTimer, tourRunning = true, voiceOn = false, snapshot, utterance;

function stopNarration() {
  if (!utterance) return;
  utterance.onend = utterance.onerror = null;
  window.speechSynthesis.cancel();
  utterance = null;
}
function highlightTour(target, animate = true) {
  const pointer = $('guidePointer');
  pointer.hidden = true;
  if (!target) return;
  const reel = reels.children[pos];
  const item = reel?.querySelector(target) || $('phone').querySelector(target);
  if (!item) return;
  const rect = item.getBoundingClientRect(), phone = $('phone').getBoundingClientRect();
  pointer.hidden = false;
  pointer.style.left = Math.round((rect.left + rect.width / 2) - phone.left - 73) + 'px';
  pointer.style.top = Math.round((rect.top + rect.height / 2) - phone.top - 114) + 'px';
  pointer.classList.toggle('wideTarget', rect.width > 100);
  if (animate && !reduced()) {
    pointer.animate([{opacity:0, translate:'32px -14px'}, {opacity:1, translate:'0 0'}], {duration:330, easing:'ease-out'});
  }
}
function scheduleTour() {
  clearTimeout(tourTimer);
  stopNarration();
  if (!tourRunning) return;
  const step = guideSteps[tourIndex];
  if(auto)playState();
  const readingTime = Math.max(4300, 1350 + step.body.split(' ').length * 275);
  tourTimer = setTimeout(advanceTour, readingTime);
  if (!voiceOn) return;
  const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('ru'));
  if (!voice) {
    voiceOn = false;
    $('guideVoice').ariaPressed = 'false';
    $('guideVoice').textContent = 'Озвучка недоступна';
    return;
  }
  utterance = new SpeechSynthesisUtterance(step.body);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 1.06;
  clearTimeout(tourTimer);
  tourTimer = setTimeout(advanceTour, 21000);
  utterance.onend = utterance.onerror = () => {
    utterance = null;
    playState();
    clearTimeout(tourTimer);
    tourTimer = setTimeout(advanceTour, 550);
  };
  for(const video of $('phone').querySelectorAll('video'))video.volume=Math.min(volume,.08);
  window.speechSynthesis.speak(utterance);
}
function endDemo() {
  if (!auto) return;
  stopNarration();
  clearTimeout(tourTimer);
  $('guide').hidden = $('guidePointer').hidden = $('tourLauncher').hidden = true;
  const overlay = $('overlay');
  Object.assign(overlay, {hidden:!snapshot.panel, className:snapshot.overlayClass});
  overlay.replaceChildren(...(snapshot.panel ? [snapshot.panel] : []));
  ({data, mode, pos, folderKey, lastFeed, muted, volume, paused, feedMode, opened, cardOrigin, lastReel, arrivedAt, leftReels} = snapshot);
  reels.replaceChildren(...snapshot.reels);
  $('viewport').inert = false;
  $('volumeDock').inert = false;
  document.body.classList.remove('touring');
  auto = false;
  $('tourLauncher').hidden=snapshot.launcherHidden;
  render();
  reels.scrollTop = pos * reels.clientHeight;
  if (snapshot.cardPlaying) snapshot.panel?.querySelector('video')?.play().catch(() => {});
  $('notice').replaceChildren();
  $('demo').innerHTML = '<span>▶</span> Смотреть превью';
  $('demo').focus({preventScroll:true});
  snapshot = null;
}
function showTourStep() {
  const step = guideSteps[tourIndex];
  $('tourLauncher').hidden = true;
  step.run();
  const [count,title,body] = guideIds.map($);
  count.textContent = (tourIndex + 1) + ' / ' + guideSteps.length;
  title.textContent = step.title;
  body.textContent = step.body;
  $('guideNext').textContent = tourIndex === guideSteps.length - 1 ? 'К прототипу' : 'Дальше';
  highlightTour(step.target);
  if (tourIndex===3) setTimeout(() => {
    if (auto && tourIndex===3) highlightTour(step.target,false);
  }, 450);
  scheduleTour();
}
function advanceTour() {
  if (!auto) return;
  if (tourIndex === guideSteps.length - 1) { endDemo(); return; }
  tourIndex += 1;
  showTourStep();
}
function demo() {
  if (auto) { endDemo(); return; }
  const overlay = $('overlay'), panel = overlay.firstElementChild;
  const cardVideo = opened === 'filmcard' ? panel.querySelector('video') : null;
  snapshot = {data, mode, pos, folderKey, lastFeed, muted, volume, paused, feedMode, opened, cardOrigin,
    lastReel, arrivedAt, leftReels, reels:Array.from(reels.children), panel, overlayClass:overlay.className, launcherHidden:$('tourLauncher').hidden, cardPlaying:cardVideo?.paused===false};
  cardVideo?.pause();
  data = structuredClone(data);
  auto = true;
  tourIndex = 0;
  tourRunning = true;
  voiceOn = false;
  muted = false;
  dismissExploreHint();
  feedMode = '';
  setMode('Для вас');
  document.body.classList.add('touring');
  $('viewport').inert = true;
  $('volumeDock').inert = true;
  $('guidePause').textContent = 'Пауза';
  $('guideSound').ariaPressed = 'true';
  $('guideVoice').ariaPressed = 'false';
  $('guideVoice').textContent = 'Включить озвучку';
  $('guideVoice').hidden = !window.speechSynthesis;
  $('demo').textContent = 'Остановить показ';
  $('guide').hidden = false;
  $('phone').scrollIntoView({block:'center', behavior:reduced()?'instant':'smooth'});
  showTourStep();
  $('guideExit').focus({preventScroll:true});
}
function installTour() {
  $('guideSound').onclick = () => {
    muted = !muted;
    $('guideSound').ariaPressed = String(!muted);
    playState();
    const card=$('overlay').querySelector('video');
    if(card){card.muted=muted;card.volume=volume;}
  };
  $('guideNext').onclick = advanceTour;
  $('guideExit').onclick = endDemo;
  $('guidePause').onclick = () => {
    tourRunning = !tourRunning;
    $('guidePause').textContent = tourRunning ? 'Пауза' : 'Продолжить';
    scheduleTour();
  };
  $('guideVoice').onclick = () => {
    voiceOn = !voiceOn;
    $('guideVoice').ariaPressed = String(voiceOn);
    $('guideVoice').textContent = voiceOn ? 'Выключить озвучку' : 'Включить озвучку';
    scheduleTour();
  };
  window.addEventListener('resize', () => { if (auto) highlightTour(guideSteps[tourIndex].target, false); });
}
