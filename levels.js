const starterFriendIds = ['anya.k', 'misha.film', 'lena.cinema'];
const ranks = [
  {name:'Первый показ', score:0, description:'Знакомство с кинотеатром и первые находки.'},
  {name:'Кинолюбитель', score:10, description:'Уже есть фильмы на вечер и любимые трейлеры.'},
  {name:'Киноман', score:20, description:'Ты регулярно находишь кино и делишься впечатлениями.'},
  {name:'Завсегдатай кинозала', score:30, description:'Ты часто возвращаешься за новыми фильмами и обсуждениями.'},
  {name:'Знаток кино', score:50, service:true, description:'Больше просмотров, оценок и отзывов, полезных другим зрителям.'},
  {name:'Куратор подборок', score:100, service:true, description:'К твоим рекомендациям прислушиваются, а фильмы из них смотрят.'},
  {name:'Кино — моя жизнь', score:200, service:true, description:'У кино есть постоянное место в твоей жизни, а твои отзывы помогают другим выбирать.'}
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

function rankPage() {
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
  <button class="pointsButton" data-rankrules>Как получить баллы</button>`);
}

function rankRulesPage() {
  const current = myRank();
  fullPage('rankrules','Баллы и уровни',`<p class="rankIntro">Баллы растут вместе с твоим интересом к кино. Можно копить их в своём темпе и заниматься тем, что нравится.</p>
  <section class="pointsStage"><h4>За что дают баллы</h4>
    <ul class="pointsList">
      <li><b>Сохранения.</b> Баллы дают за первые 10 фильмов, которые ты добавишь в «Буду смотреть».</li>
      <li><b>Превью.</b> Отмечай понравившиеся ролики. Засчитываются первые шесть лайков к разным роликам.</li>
      <li><b>Обсуждения.</b> Баллы приносит первый комментарий. Дальше учитываются до шести развёрнутых комментариев к разным фильмам, максимум три в день. Расскажи, какой момент зацепил и почему.</li>
    </ul>
    <p>За одно и то же действие баллы начисляются один раз.</p>
  </section>
  <section class="pointsStage"><h4>В полной версии</h4>
    <p>Баллы также можно будет получать за досмотренные фильмы, оценки и рекомендации друзьям. Когда зрители отмечают отзыв полезным, он тоже помогает расти. На высоких уровнях учитываются отзывы, которые понравились сразу нескольким людям.</p>
  </section>
  <section class="pointsStage"><h4>Все уровни</h4>
    <ol class="levelList">${ranks.map(level=>`<li class="levelRow${level.service?' serviceLevel':''}"${level===current?' aria-current="step"':''}>
      <strong>${level.name}</strong>${level===current?'<span>Твой уровень</span>':level.service?'<span>В полной версии</span>':''}
      <p>${level.description}</p>
    </li>`).join('')}</ol>
  </section>`);
}
