const friendDirectory = [
  {id:'anya.k',name:'Аня'}, {id:'misha.film',name:'Миша'}, {id:'lena.cinema',name:'Лена'},
  {id:'dasha.frame',name:'Даша'}, {id:'kostya.kino',name:'Костя'}, {id:'nika.v',name:'Ника'},
  {id:'pavel.mov',name:'Павел'}, {id:'lesya.k',name:'Леся'}, {id:'mitya.cut',name:'Митя'}
];
const conversations = {
  wick:['После этого трейлера хочется пересмотреть сцену на лестнице в Париже.','Я пересматривал её ради Донни Йена. Первый раз следил только за Уиком и пропустил половину движений.'],
  lefty:['Кто-нибудь успел разглядеть механическую блоху?','Я вернулась на пару секунд назад. Она гораздо меньше, чем я представляла по книге.'],
  money:['Ищу боевик на вечер вдвоём. Тут больше драк или хитрых планов?','Меня зацепила именно команда. Джейк Джилленхол и Генри Кавилл так по-разному держатся в кадре, что мне уже интересно, как их героям удастся договориться.'],
  opp:['Мне нравился Киллиан Мерфи в «Острых козырьках». Здесь от его героя совсем другое ощущение.','Да! Даже когда он молчит за столом, продолжаешь смотреть на него.'],
  silk:['Люблю детективы в поездах. Пока все в одном вагоне, можно самому присматриваться к пассажирам.','Я тоже пытаюсь вычислить подозреваемого по трейлеру. Сохраню, а после фильма проверю свою версию.'],
  wed:['Начала смотреть из-за Уэнздей, а теперь жду каждую сцену с Энид.','У меня так же. Их комната за один кадр рассказывает про обеих больше, чем длинное знакомство.'],
  frank:['Я ждала хоррор, а после трейлера больше переживаю за существо.','У меня похожее чувство было после «Формы воды». Дель Торо умеет очень быстро перевести внимание на того, кого все боятся.'],
  mk:['Давно хотел увидеть Карла Урбана в роли Джонни Кейджа. Оставляю на выходные.','Возьму брата. Мы ещё на одной приставке играли и всё время спорили, кого выбирать.'],
  back:['Страшнее всего тот момент, когда коридор выглядит совершенно обычным.','Даже без звука не по себе. Включил наушники, и гул ламп сделал эту комнату ещё более пустой.']
};

function threadsFor(f) {
  const rows = discussion(f);
  rows[0].body = conversations[f.id][0];
  rows[0].likes = 18 + films.indexOf(f)*3;
  rows.forEach((row,i)=> {
    if(i && typeof row.vote === 'string')row.likes=[0,9,4,2][i]||0;
  });
  rows.splice(1,0,{who:'sasha.kadr',level:'Киноман',body:conversations[f.id][1],vote:'thread0',parent:'0',likes:6});
  return rows;
}

function comments() {
  const f=current(),items=threadsFor(f);
  let parent=null, replyTo='';
  const byId=new Map(items.map(c=>[String(c.vote),c]));
  function item(c) {
    const id=String(c.vote), active=!!data.votes[f.id+id];
    return `<article class="row ${c.parent!=null?'replyRow':''}"><span class="avatar">${esc(c.who[0].toUpperCase())}</span><div class="content"><b>${esc(c.who)}</b><small>${esc(c.who==='Вы'?myRank().name:c.level)}</small><p>${c.to?'<b class="mention">@'+esc(c.to)+'</b> ':''}${esc(c.body)}</p><button data-answer="${esc(id)}">Ответить</button></div><button data-vote="${esc(id)}" aria-label="Нравится комментарий" aria-pressed="${active}">${icon('like')}<span>${(c.likes||0)+Number(active)}</span></button></article>`;
  }
  const html=items.filter(c=>c.parent==null).map(c=>item(c)+items.filter(r=>String(r.parent)===String(c.vote)).map(item).join('')).join('');
  sheet('comments','Комментарии','<div class="discussionList">'+html+'</div><form id="commentForm"><div class="replyTarget" hidden><span></span><button type="button" aria-label="Отменить ответ">×</button></div><input maxlength="400" required aria-label="Текст сообщения" placeholder="Добавить комментарий…"><button type="submit" aria-label="Отправить комментарий">'+icon('share')+'</button></form>');
  const panel=$('overlay').querySelector('.sheet'),form=$('commentForm'),input=form.querySelector('input'),target=form.querySelector('.replyTarget');
  panel.classList.add('talkSheet');
  panel.querySelector('[data-close]').textContent='Скрыть';
  panel.querySelector('[data-close]').ariaLabel='Скрыть комментарии';
  target.querySelector('button').onclick=()=>{parent=null;replyTo='';target.hidden=true;input.placeholder='Добавить комментарий…';input.focus();};
  panel.onclick=e=>{
    const answer=e.target.closest('[data-answer]'),vote=e.target.closest('[data-vote]');
    if(answer){const c=byId.get(answer.dataset.answer);parent=String(c.parent??c.vote);replyTo=c.who;target.hidden=false;target.querySelector('span').textContent='Ответ для '+replyTo;input.placeholder='Написать ответ…';input.focus();}
    if(vote){e.stopPropagation();const key=f.id+vote.dataset.vote;data.votes[key]=!data.votes[key];persist();vote.ariaPressed=String(data.votes[key]);vote.querySelector('span').textContent=(byId.get(vote.dataset.vote).likes||0)+Number(data.votes[key]);}
  };
  form.onsubmit=e=>{
    e.preventDefault();const body=input.value.trim();if(!body)return;
    creditComment(f.id,body);
    (data.comments[f.id]??=[]).push({who:'Вы',level:myRank().name,body,...(parent===null?{}:{parent,to:replyTo})});
    persist();render();comments();
    const key=data.comments[f.id].length;
    $('overlay').querySelector('[data-answer="'+key+'"]')?.scrollIntoView({block:'nearest'});
  };
}

function friends() {
  const list=data.friendIds, entries=friendDirectory.filter(p=>list.includes(p.id));
  fullPage('friends','Друзья','<div class="friendList">'+entries.map(p=>friendRow(p,false)).join('')+'</div><h4>Добавить друга из контактов</h4><p class="quiet">В концепте здесь можно добавить друзей из ВКонтакте. Для пробы доступны демо-контакты.</p><input id="findFriend" type="search" aria-label="Поиск по контактам" placeholder="Имя или ник"><div id="peopleResults"></div>');
  const results=$('peopleResults'),input=$('findFriend');
  const friendList=$('overlay').querySelector('.friendList');
  function update(){const query=input.value.trim().toLocaleLowerCase();results.innerHTML=friendDirectory.filter(p=>!list.includes(p.id)&&(p.name+' '+p.id).toLocaleLowerCase().includes(query)).map(p=>friendRow(p,true)).join('')||'<p class="quiet">Совпадений нет</p>';}
  input.oninput=update;update();
  results.onclick=e=>{
    const button=e.target.closest('[data-add-person]');
    if(!button||list.includes(button.dataset.addPerson))return;
    list.push(button.dataset.addPerson);
    persist();
    friendList.innerHTML=friendDirectory.filter(person=>list.includes(person.id)).map(person=>friendRow(person,false)).join('');
    input.focus({preventScroll:true});
    update();
    note('Друг добавлен');
  };
}
function friendRow(person, add) {
  const name=esc(person.name), id=esc(person.id);
  const action=add
    ? `<button data-add-person="${id}" aria-label="Добавить ${name}">Добавить</button>`
    : `<button class="friendMessage" data-message="${id}" aria-label="Сообщение для ${name}">${icon('comments')}</button>`;
  return `<div class="friendEntry"><span class="avatar">${name[0]}</span><div><b>${name}</b><small>@${id}</small></div>${action}</div>`;
}

function messageFriend(id) {
  const person=friendDirectory.find(friend=>friend.id===id);
  if(!person||!data.friendIds.includes(id))return;
  const thread=((data.directMessages??={})[id]??=[]);
  fullPage('messages',esc(person.name),`<p class="quiet">Демонстрационная переписка. Сообщения остаются в этом браузере.</p>
    <div class="demoMessages" aria-live="polite"></div>
    <form id="messageForm"><input required maxlength="400" aria-label="Сообщение" placeholder="Написать о фильме"><button type="submit" aria-label="Отправить сообщение">${icon('share')}</button></form>`);
  const form=$('messageForm'), list=$('overlay').querySelector('.demoMessages'), input=form.querySelector('input');
  const update=()=>{list.innerHTML=thread.map(body=>`<p>${esc(body)}</p>`).join('');};
  update();
  form.onsubmit=event=>{
    event.preventDefault();
    const body=input.value.trim();
    if(!body)return;
    thread.push(body);
    input.value='';
    persist();
    update();
    list.lastElementChild?.scrollIntoView({block:'nearest'});
  };
}
