const starterFriendIds = ['anya.k', 'misha.film', 'lena.cinema'];
const ranks = [
  {name:'Первый показ', score:0, description:'Знакомство с кинотеатром и первые находки.'},
  {name:'Кинолюбитель', score:10, description:'Уже есть фильмы на вечер и любимые трейлеры.'},
  {name:'Киноман', score:20, description:'Ты регулярно находишь кино и делишься впечатлениями.'},
  {name:'Завсегдатай кинозала', score:30, description:'Ты часто возвращаешься за новыми фильмами и обсуждениями.'},
  {name:'Знаток кино', score:50, service:true, description:'Больше просмотров, оценок и отзывов, полезных другим зрителям.'},
  {name:'Кинокритик', score:75, service:true, description:'Твои отзывы помогают зрителям понять, стоит ли включать фильм.'},
  {name:'Куратор подборок', score:100, service:true, description:'К твоим рекомендациям прислушиваются, а фильмы из них смотрят.'},
  {name:'Амбассадор кино', score:150, service:true, description:'Друзья открывают новые фильмы по твоим рекомендациям.'},
  {name:'Кино – моя жизнь', score:200, service:true, description:'У кино есть постоянное место в твоей жизни, а твои отзывы помогают другим выбирать.'}
];
const levelFormat = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:1});
const formatScore = tenths => levelFormat.format(tenths / 10);
const localDate = new Intl.DateTimeFormat('sv-SE', {year:'numeric', month:'2-digit', day:'2-digit'});
const MAX_REWARDED_SAVES = 10;
const MAX_DAILY_COMMENTS = 3;
const MAX_REWARDED_COMMENTS = 6;
const MAX_REWARDED_PREVIEW_LIKES = 6;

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
  const rewardedComments = past.filter(event => event.comment);
  if (rewards[key] || rewardedComments.length >= MAX_REWARDED_COMMENTS || rewardedComments.some(event => event.comment === normalized)) return;
  if (rewardedComments.filter(event => event.day === day).length >= MAX_DAILY_COMMENTS) return;
  rewards[key] = {value:2, day, comment:normalized};
}

function creditPreviewLike(filmId) {
  const rewards = data.rewards;
  const key = 'preview-like:' + filmId;
  if (rewards[key] || Object.keys(rewards).filter(id => id.startsWith('preview-like:')).length >= MAX_REWARDED_PREVIEW_LIKES) return;
  rewards[key] = {value:1};
}

function points() {
  return Object.values(data.rewards).reduce((total, event) => total + event.value, 0);
}

function myRank(score = points()) {
  return ranks.findLast(rank => !rank.service && score >= rank.score);
}

let rankOrigin='profile';
function returnFromRank() {
  if(rankOrigin==='home')openContext('home');
  else profile();
}

function rankPage(origin = rankOrigin) {
  rankOrigin=origin;
  const score = points();
  const rank = myRank(score);
  const next = ranks[ranks.indexOf(rank) + 1];
  const toNext = Math.max(0, next.score - score);
  fullPage('rank','Мой уровень',`<section class="rankHero" aria-labelledby="rankName">
    <small class="rankKicker">Твой уровень</small>
    <h2 id="rankName">${rank.name}</h2>
    <div class="rankScore"><strong>${formatScore(score)}</strong><span>баллы</span></div>
    <div class="rankProgressHeading"><span>Следующий уровень</span><b>${next.name}</b></div>
    <progress aria-label="Прогресс до уровня ${next.name}" value="${Math.min(score,next.score)}" max="${next.score}"></progress>
    <p>${next.service ? 'Этот уровень откроется в полной версии. ' : ''}До него осталось <b>${formatScore(toNext)} б.</b></p>
  </section>
  <button class="pointsButton" data-rankrules>Как получить баллы?</button>`);
}

const rankDetails = [
  '<path d="M13 8h10l-2-3h-6z"/>',
  '<path d="M12 8q6-8 12 0zm6-3v3M25 14l3 2"/>',
  '<path d="M12 13h12m-11 0v2h4v-2m2 0v2h4v-2"/>',
  '<path d="M11 13V12a7 7 0 0 1 14 0v1m-14 0v4m14-4v4m0 0-2 3h-3"/>',
  '<path d="M12 9h12m-9-3h6v3M15 14h1m4 0h1"/>',
  '<path d="M13 13h3m4 0h3m-6 6q1-2 2 0m-2 2h2M25 23l4-4m-6 7 3 1"/>',
  '<path d="M11 9q7-9 14 0l-3 2H14zM15 24l3 3 3-3m5-9 3 3 3-3"/>',
  '<path d="M12 9h12m-8-4h4l2 4m-7 12 3 6 3-6m4-8 3-3m1 4 3 1"/>',
  '<path d="M11 9h14l-3-4h-8zM13 17q3-2 5 0 2-2 5 0m1 6h9v7h-9zm0 0-1-3 9-3 1 3z"/>'
];

function rankBadge(index) {
  return `<span class="rankBadge" aria-hidden="true"><svg viewBox="0 0 36 36">
    <path d="M8 30v-2q0-5 6-6l1-2m6 0 1 2q5 1 6 5m-16-15v3a6 6 0 0 0 12 0v-3m-9 5h.1m5.9 0h.1"/>
    ${rankDetails[index]}
  </svg></span>`;
}

function rankRulesPage() {
  const current = myRank();
  fullPage('rankrules','Баллы и уровни',`<section class="pointsStage"><h4>За что дают баллы</h4>
    <ul class="pointsList">
      <li>Сохраняй фильмы в «Буду смотреть».</li>
      <li>Ставь лайки превью, которые понравились.</li>
      <li>Обсуждай фильмы и пиши отзывы, полезные другим зрителям.</li>
      <li>Досматривай фильмы, ставь оценки и рекомендуй находки друзьям.</li>
    </ul>
    <p>Чем выше уровень, тем меньше вклад лайков и сохранений в прогресс. Больше значат просмотры и полезные отзывы.</p>
    <p class="rankGift">В концепте к итогам года предусмотрены подарки от сервиса для самых увлечённых зрителей.</p>
  </section>
  <section class="pointsStage"><h4>Все уровни</h4>
    <ol class="levelList">${ranks.map((level,index)=>`<li class="levelRow${level.service?' serviceLevel':''}"${level===current?' aria-current="step"':''}>
      ${rankBadge(index)}<div><strong>${level.name}</strong>${level===current?'<span>Твой уровень</span>':level.service?'<span>В полной версии</span>':''}
      <p>${level.description}</p></div>
    </li>`).join('')}</ol>
  </section>`);
}
