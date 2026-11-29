const starterFriendIds = ['anya.k', 'misha.film', 'lena.cinema'];
const ranks = [
  {name:'Первый показ', score:0},
  {name:'Кинолюбитель', score:10, saves:2, comments:1},
  {name:'Киноман', score:25, saves:5, comments:4, friends:1},
  {name:'Знаток кино', score:100, watches:6, reviews:2},
  {name:'Кино — моя жизнь', score:250, watches:20, reviews:5}
];
const levelFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:1});
const formatScore = tenths => levelFormat.format(tenths / 10);
const localDate = new Intl.DateTimeFormat('sv-SE', {year:'numeric', month:'2-digit', day:'2-digit'});
const MAX_REWARDED_SAVES = 10;
const MAX_DAILY_COMMENTS = 3;

function creditSave(filmId) {
  const rewards = data.rewards;
  const key = 'save:' + filmId;
  if (rewards[key] || Object.keys(rewards).filter(id => id.startsWith('save:')).length >= MAX_REWARDED_SAVES) return;
  const first = !rewards['first-save'];
  rewards['first-save'] ??= {value:5};
  rewards[key] = {value:first ? 0 : 1};
}

function creditComment(filmId, body) {
  const words = body.normalize('NFKC').toLocaleLowerCase('ru').match(/[\p{L}\p{N}]+/gu) ?? [];
  if (!words.length) return;
  const rewards = data.rewards;
  rewards['first-comment'] ??= {value:3};
  const normalized = words.join(' ');
  if (normalized.length < 30 || words.length < 5 || new Set(words).size < 4) return;
  const key = 'comment:' + filmId;
  const day = localDate.format(new Date());
  const past = Object.values(rewards);
  if (rewards[key] || past.some(event => event.comment === normalized)) return;
  if (past.filter(event => event.day === day).length >= MAX_DAILY_COMMENTS) return;
  rewards[key] = {value:2, day, comment:normalized};
}

function points() {
  return Object.values(data.rewards).reduce((total, event) => total + event.value, 0);
}

function rankStats() {
  const keys = Object.keys(data.rewards);
  return {
    score:points(),
    saves:keys.filter(id => id.startsWith('save:')).length,
    comments:keys.filter(id => id.startsWith('comment:')).length,
    friends:new Set(data.friendIds.filter(id => !starterFriendIds.includes(id))).size,
    watches:0,
    reviews:0
  };
}

const requirements = {
  score:'Баллы', saves:'Разные сохранённые фильмы за всё время', comments:'Содержательные комментарии к разным фильмам',
  friends:'Добавленные друзья', watches:'Досмотренные фильмы', reviews:'Отзывы с 3 полезными отметками'
};
const inService = rank => Boolean(rank.watches);

function myRank(stats = rankStats()) {
  return ranks.findLast(rank => !inService(rank) && Object.keys(requirements).every(key => stats[key] >= (rank[key] ?? 0)));
}

function rankPage() {
  const stats = rankStats();
  const rank = myRank(stats);
  const next = ranks[ranks.indexOf(rank) + 1];
  const nextInPrototype = !inService(next);
  const firstActions = [
    ['first-save','Первое сохранение фильма',5],
    ['first-comment','Первый комментарий под трейлером',3]
  ];
  const metric = (key, value) => key === 'score' ? formatScore(value) : value;
  const checklist = Object.entries(requirements).filter(([key]) => next[key] > 0);
  fullPage('rank','Мой уровень',`<div class="rankHero">
    <small>ТВОЙ УРОВЕНЬ</small><h2>${rank.name}</h2>
    <strong>${formatScore(stats.score)} б.</strong><p>${nextInPrototype ? `Следующий уровень: ${next.name}` : 'Все уровни прототипа открыты'}</p>
  </div>
  ${nextInPrototype ? `<h4>Что осталось до нового уровня</h4><ul class="rankCheck">${checklist.map(([key,label])=>`<li class="${stats[key]>=next[key]?'done':''}"><span>${label}</span><b>${metric(key,stats[key])} из ${metric(key,next[key])}</b></li>`).join('')}</ul>` : '<p class="rankIntro">Следующие уровни появятся после подключения истории просмотров и отзывов.</p>'}
  <h4>Первые достижения</h4><div class="rankRules">
  ${firstActions.map(([id,label,value])=>`<div class="awardRow"><span>${label}<small>${data.rewards[id]?'Получено':'Один раз'}</small></span><b>+${formatScore(value)}</b></div>`).join('')}</div>
  <button class="pointsButton" data-rankrules>За что можно получать баллы</button>
  <h4>Все уровни</h4>
  ${ranks.map(level=>`<div class="levelRow rankLevel"${level===rank?' aria-current="step"':''}>
    <strong>${level.name}</strong><b>${level.score ? `от ${formatScore(level.score)} б.` : 'Старт'}</b>
    <small>${inService(level)?'После подключения к сервису · ':''}${Object.entries(requirements).filter(([key])=>key!=='score'&&level[key]).map(([key,label])=>`${label.toLowerCase()}: ${level[key]}`).join(' · ')||'Открывается сразу'}</small>
  </div>`).join('')}`);
}

function rankRulesPage() {
  fullPage('rankrules','За что дают баллы',`<p class="rankIntro">У уровня два условия: нужное число баллов и действия из списка на экране «Мой уровень».</p>
  <section class="pointsStage"><small>РАБОТАЕТ В ПРОТОТИПЕ</small><h4>Сохраняй и обсуждай</h4>
    <ul class="pointsList">
      <li><strong>+0,5</strong> за первое сохранение. Затем <strong>+0,1</strong> за каждый новый фильм, всего до 10 фильмов с баллами.</li>
      <li><strong>+0,3</strong> за первый комментарий. Ещё <strong>+0,2</strong> за первый содержательный комментарий к каждому фильму, до трёх в день. Нужно от 30 символов, пяти слов и четырёх разных слов.</li>
      <li>Для «Киномана» добавь одного друга через «Моё». Добавление не даёт баллов, а три примера, которые уже есть в списке, не засчитываются.</li>
    </ul>
    <p>Баллы за фильм начисляются один раз. Удаление и повторное сохранение, одинаковые комментарии и лайки баллов не дают. При превышении лимита новые комментарии публикуются без начисления.</p>
  </section>
  <section class="pointsStage"><small>ПОСЛЕ ПОДКЛЮЧЕНИЯ К СЕРВИСУ</small><h4>Смотри и помогай другим выбирать</h4>
    <ul class="pointsList">
      <li><strong>+1</strong> за первый подтверждённый просмотр от 90% фильма. Повторный просмотр и трейлеры не засчитываются.</li>
      <li><strong>+1</strong> за отзыв после просмотра, если его отметили полезным три разных зрителя. Награда один раз на фильм. Свои голоса, повторы и подозрительный обмен отметками не учитываются.</li>
      <li>В полном сервисе друг должен принять запрос. Количество друзей сверх порога уровень не повышает.</li>
    </ul>
  </section>
  <p class="quiet">Сохранения из примера и действия до добавления новых правил в счётчик фильмов не входят. Уже полученные баллы сохраняются. Просмотры и полезные отметки требуют подтверждения от сервиса, поэтому два последних уровня пока закрыты.</p>`);
}
