const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const els=new Map(), make=()=>({value:'',children:[],style:{setProperty(){}},dataset:{},classList:{add(){},remove(){},toggle(){}},nodes:new Map(),clientHeight:600,scrollTop:0,replaceChildren(...args){this.children=args},focus(){},isConnected:true,querySelectorAll(){return []},getAttribute(){return null},hasAttribute(){return false},closest(){return null},remove(){},append(){},querySelector(k){if(!this.nodes.has(k))this.nodes.set(k,make());return this.nodes.get(k)},play(){return Promise.resolve()},pause(){},click(){},scrollTo({top}){this.scrollTop=top},scrollIntoView(){},addEventListener(){},setAttribute(){},animate(){},getBoundingClientRect(){return {left:0,top:0,width:40,height:40}},parentElement:{remove(){}}});
const doc={body:make(),getElementById(k){if(k==='appSplash')return null;if(!els.has(k))els.set(k,make());return els.get(k)},querySelectorAll(){return []},querySelector:make,createElement:make,addEventListener(){}};
vm.runInNewContext(['catalog.js','cast.js','social.js','extra-films.js','actor-portraits.js','film-card.js','volume.js','reference-data.js','reference-catalog.js','context.js','levels.js','onboarding.js','chat.js','app.js'].map(file=>fs.readFileSync((fs.existsSync('dist/index.html')?'dist/':'')+file,'utf8')).join('\n')+`
assert.equal(films.length,15);assert.equal(new Set(mainModes.flatMap(k=>feeds[k])).size,15);for(const k of mainModes)assert.equal(feeds[k].length,5);
for(const f of films){selectFilm(f.id);assert.equal(current().id,f.id)}
setMode('Друзья');assert.equal(current().id,'lefty');profile();assert.match($('overlay').innerHTML,/Понравившиеся фильмы/);friends();assert.match($('overlay').innerHTML,/misha.film/);rankPage();assert.match($('overlay').innerHTML,/Прогресс до уровня Кинолюбитель/);
selectFilm('wick');toggle('save');selectFilm('opp');toggle('save');openCollection('save','opp');assert.equal(current().id,'opp');toggle('save');assert(!feeds[mode].includes(3));assert.equal(data.save.opp,true);assert.equal(data.reelSave.opp,false);setMode('Популярное');toggle('save');assert.equal(data.save.opp,true);assert.equal(data.reelSave.opp,true);
setFilmSaved('centaur',true);assert.equal(data.save.centaur,true);assert(!data.reelSave.centaur);
selectFilm('centaur');toggle('save');assert.equal(data.reelSave.centaur,true);setFilmSaved('centaur',false);assert.equal(data.reelSave.centaur,true);assert.equal(data.save.centaur,false);
for (const [n,f] of films.entries()){
 selectFilm(f.id);const index=pos,tab=mode;openFilmCard(n);
 const html=$('overlay').innerHTML;
 assert(html.includes('media/wide/'+f.id+'.mp4'));assert(filmCast[f.id].length>=6);assert(html.includes('playsinline muted autoplay'));assert(html.includes(f.title));assert.equal(discussion(f).length,4);
 returnFromFilm();assert.equal(mode,tab);assert.equal(pos,index);assert.equal(current().id,f.id);assert.equal(opened,'');
 comments();for(const c of threadsFor(f))assert($('overlay').innerHTML.includes(c.body));closeSheet();
}
profile();assert($('overlay').innerHTML.includes('data-filmpage'));openFilmCard(8,'profile');returnFromFilm();assert.equal(opened,'profile');folder('save');assert($('overlay').innerHTML.includes('data-collection'));closeSheet();
for(const n of feeds['Друзья']){const f=films[n];assert(f.friend);if(f.friend.includes('прокомментировал'))assert(threadsFor(f).some(c=>c.who===f.person));}
messageFriend('misha.film');
const messageForm=$('messageForm');messageForm.querySelector('input[type=text]').value='Обсудим фильм?';
messageForm.onsubmit({preventDefault(){}});assert.equal(data.directMessages['misha.film'][0].text,'Обсудим фильм?');
const topic=films[14];(data.comments[topic.id]??=[]).push({who:'Вы',level:'Киноман',body:'Спасибо',parent:'0',to:topic.person});assert(threadsFor(topic).some(c=>c.parent==='0'&&c.body==='Спасибо'));
setMode('Для вас');const first=reels.children[0].querySelector('video');first.currentTime=8;move(1,false);performance.t+=500;move(0,false);assert.equal(first.currentTime,8);
move(1,false);performance.t+=1001;move(0,false);assert.equal(first.currentTime,0);
selectFilm('centaur');comments();let panel=$('overlay').querySelector('.sheet');const form=$('commentForm');panel.onclick({target:{closest(q){return q==='[data-answer]'?{dataset:{answer:'0'}}:null}}});form.querySelector('input').value='Проверка ответа';form.onsubmit({preventDefault(){}});assert.equal(data.comments.centaur.at(-1).parent,'0');assert.equal(data.comments.centaur.at(-1).to,'misha.film');
const vote={dataset:{vote:'0'},querySelector:()=>({})};panel=$('overlay').querySelector('.sheet');panel.onclick({target:{closest(q){return q==='[data-vote]'?vote:null}},stopPropagation(){}});assert.equal(data.votes.centaur0,true);
friends();$('peopleResults').onclick({target:{closest(){return {dataset:{addPerson:'dasha.frame'}}}}});assert(data.friendIds.includes('dasha.frame'));closeSheet();
const score=points();setMode('Для вас');toggle('like');assert.equal(points(),score+1);toggle('like');toggle('like');assert.equal(points(),score+1);
data.previewPreferences={back:true};updateRecommendations();assert.equal(films[feeds['Для вас'][0]].id,'back');
data.previewPreferences={};updateRecommendations();assert.equal(films[feeds['Для вас'][0]].id,'wick');
const old=JSON.stringify(data.rewards);creditSave('opp');creditSave('opp');assert.equal(JSON.stringify(data.rewards),old);
data.rewards={};creditComment('wick','Хороший фильм!');assert.equal(points(),3);
creditComment('wick','Очень понравилось, как герои ведут разговор в начале фильма.');assert.equal(points(),5);
creditComment('lefty','Очень понравилось, как герои ведут разговор в начале фильма!');assert.equal(points(),5);
creditComment('lefty','Хорошо видно, что создатели с вниманием отнеслись к Петербургу.');assert.equal(points(),7);
creditComment('opp','В большом зале музыка трогает сильнее, чем при просмотре дома.');assert.equal(points(),9);
creditComment('back','Полезный обзор, пойду посмотрю этот фильм на выходных.');assert.equal(points(),9);
creditSave('wick');creditSave('wick');assert.equal(points(),14);assert.equal(myRank().name,'Кинолюбитель');creditSave('lefty');assert.equal(points(),15);assert.equal(myRank().name,'Кинолюбитель');
for (const id of ['opp','wed','mando','money','frank','silk','mk','back','centaur']) creditSave(id);assert.equal(Object.keys(data.rewards).filter(id=>id.startsWith('save:')).length,10);assert.equal(points(),23);
assert.equal(myRank(19).name,'Кинолюбитель');assert.equal(myRank(23).name,'Киноман');assert.equal(myRank(30).name,'Завсегдатай кинозала');assert.equal(myRank(200).name,'Завсегдатай кинозала');
openContext('home');assert.match($('overlay').innerHTML,/Витрины стримингов/);assert.match($('overlay').innerHTML,/home-feature.webp/);
for(const name of ['english','wanted','series','hits','moscow','weekend','food','foryou'])assert(referenceShelves[name][1].length>=4);
rankPage('home');returnFromRank();assert.equal(opened,'home');
openContext('tickets');assert.match($('overlay').innerHTML,/Смотрите в кино/);
openContext('search');assert.match($('overlay').innerHTML,/Фильмы, персоны, кинотеатры/);
setMode('Для вас');const reel = reels.children[0];assert.doesNotMatch(reel.querySelector('[data-sound]').innerHTML,/span|включить/i);assert.doesNotMatch(reel.innerHTML,/aria-hidden="true">›/);

// Landing, guided route progress, and hints can be disabled and restarted.
$('tourLauncher').hidden=false;enterSolution();assert.equal($('solution').hidden,false);assert.equal($('caseIntro').hidden,true);
showExploreHint('launcher');assert.equal(hintRoute,'launcher');assert.equal($('exploreHint').hidden,false);
$('tourLauncher').hidden=true;openContext('home');showExploreHint('home');assert.equal(hintRoute,'home');
$('nextHint').onclick();assert.equal(hintStep,1);
$('nextHint').onclick();assert.equal(hintStep,2);
$('prevHint').onclick();assert.equal(hintStep,1);
advanceHint();advanceHint();closeSheet();showExploreHint('feed');
$('prevHint').onclick();assert.equal(opened,'home');assert.equal(hintStep,1);
closeSheet();showExploreHint('feed');assert.equal(hintRoute,'feed');
$('closeHints').onclick();assert.equal(hintsEnabled,false);assert.equal($('exploreHint').hidden,true);assert.equal($('toggleHints').hidden,false);
showExploreHint('home');assert.equal($('exploreHint').hidden,true);
$('toggleHints').onclick();assert.equal(hintsEnabled,true);assert.equal($('toggleHints').hidden,true);assert.equal(hintRoute,'feed');assert.equal(hintStep,0);
assert.match(folderTiles(),/^<button class="profileFolder" data-folder="save".*?data-folder="like".*?data-originalfolder="0"/s);
rankPage();assert.match($('overlay').innerHTML,/Как получить баллы/);
assert.match($('overlay').innerHTML,/<progress[^>]+value="23" max="30"/);
rankRulesPage();assert.equal(opened,'rankrules');assert.match($('overlay').innerHTML,/Знаток кино/);assert.match($('overlay').innerHTML,/Куратор подборок/);assert.match($('overlay').innerHTML,/Кинокритик/);assert.equal(ranks.length,9);
// Completing a section keeps its guide available in that section.
closeSheet();
hintProgress.set('feed',hintSteps.feed.length);
showExploreHint('feed',true);
assert.equal($('exploreHint').hidden,true);
assert.equal($('toggleHints').hidden,false);
$('toggleHints').onclick();
assert.equal(hintRoute,'feed');
assert.equal(hintStep,0);

// Completing the full guide allows a fresh start on a different tab.
for (const page of guidePages) hintProgress.set(page,hintSteps[page].length);
openContext('search');
showExploreHint('search',true);
assert.equal(hintRoute,'finish');
assert.equal($('nextHint').hidden,false);
assert.equal($('nextHint').textContent,'Завершить обзор');
$('nextHint').onclick();
assert.equal(hintsEnabled,false);
assert.equal($('toggleHints').hidden,false);
openContext('tickets');
showExploreHint('tickets',true);
assert.equal($('exploreHint').hidden,true);
assert.equal($('toggleHints').hidden,false);
$('toggleHints').onclick();
assert.equal(hintRoute,'tickets');
assert.equal(hintStep,0);
assert.equal(guideComplete(),false);
for(const [key,[,ids]] of Object.entries(referenceShelves)){
 const html=referenceShelf(key);if(key!=='wanted')assert(html.includes('<img'));
 for(const id of ids)assert(referenceCatalog[id]?.path,id);
}
referenceDetail('major','home');assert.match($('overlay').querySelector('.sheet').querySelector('.castRail').innerHTML,/Павел Прилучный/);assert($('overlay').innerHTML.includes('https://www.kinopoisk.ru/series/820638/'));returnFromReference();assert.equal(opened,'home');
for(const [id,title] of Object.entries(referenceTitles)){
 const facts=referenceCatalog[id];
 assert(facts?.description?.length>=60,title);
 assert(facts.cast?.length,title);
 referenceDetail(id,'search');
 const overlay=$('overlay'),html=overlay.innerHTML;
 assert(html.includes('<h4>Описание</h4>'));
 assert.match(html,/data-allcast/);
 assert.match(overlay.querySelector('.sheet').querySelector('.castRail').innerHTML,/actorRow/);
 if(!localReferenceFilm(id))assert.doesNotMatch(html,/<video|Трейлеры и тизеры/);
 if(opened==='contextcard')returnFromReference();else returnFromFilm();
 assert.equal(opened,'search');
}
for (const selector of ['[data-desc] b','#commentForm input']) {
 const target={matches:selectors=>selectors.split(', ').includes(selector)};
 const box={left:820,top:700,width:selector.startsWith('#')?290:25,height:40};
 const [startX,,ctrl1,,ctrl2,,tipX,tipY]=guidePath(target,box,{left:786,top:80}).match(/-?[0-9.]+/g).map(Number);
 assert(startX<ctrl1&&ctrl1<=ctrl2&&ctrl2<tipX);
 assert.equal(tipX+786,box.left-5);
 assert.equal(tipY+80,box.top+box.height/2);
}
const chatTarget={matches:selectors=>selectors.split(', ').includes('.friendList [data-message]')};
const chatBox={left:1096,right:1136,top:350,width:40,height:40};
const phoneBox={left:786,right:1164,top:80,width:378};
document.documentElement={clientWidth:1363};
const [chatStart,,chatCurve,,chatApproach,,chatTip,chatY]=guidePath(chatTarget,chatBox,phoneBox).match(/-?[0-9.]+/g).map(Number);
assert(chatStart>phoneBox.width&&chatStart>chatCurve&&chatCurve>chatApproach&&chatApproach>chatTip);
assert.equal(chatTip+phoneBox.left,chatBox.right+7);
assert.equal(chatY+phoneBox.top,chatBox.top+chatBox.height/2);
referenceDetail('hunger','tickets');
const castRail=$('overlay').querySelector('.sheet').querySelector('.castRail');
assert.equal((castRail.innerHTML.match(/class="portraitTile"/g)||[]).length,6);
$('overlay').querySelector('.sheet').querySelector('[data-allcast]').onclick();
assert.equal((castRail.innerHTML.match(/class="portraitTile"/g)||[]).length,referenceCatalog.hunger.cast.length);
returnFromReference();
assert(chatFilmCatalog().some(entry=>entry.title==='Мастер и Маргарита'));

delete data.contextSaves;
assert.equal(referenceIsSaved('major'),false);
toggleReferenceSave('major',$('testSaveButton'));assert.equal(referenceIsSaved('major'),true);assert.match(homeSavedPosters(),/Мажор/);
toggleReferenceSave('major',$('testSaveButton'));assert.equal(referenceIsSaved('major'),false);assert.doesNotMatch(homeSavedPosters(),/Мажор/);
openChatFilmPicker('misha.film');
assert.doesNotMatch($('overlay').innerHTML,/chatExternalPicker|Ссылка с Кинопоиска/);
assert.equal(hintSteps.chatfilms.length,2);
const filmSearch=$('chatFilmSearch'),filmResults=$('chatFilmResults');
filmSearch.value='мастер и маргарита';filmSearch.oninput();
assert.match(filmResults.innerHTML,/Мастер и Маргарита/);
const picked=chatFilmCatalog().find(entry=>entry.title==='Мастер и Маргарита');
filmResults.onclick({target:{closest(){return {dataset:{pickFilm:picked.key}}}}});
assert.equal(opened,'messages');
$('messageForm').onsubmit({preventDefault(){}});
assert.equal(data.directMessages['misha.film'].at(-1).film.title,'Мастер и Маргарита');
openChatFilmCard(data.directMessages['misha.film'].at(-1).film);
assert.equal(opened,'contextcard');returnFromReference();assert.equal(opened,'messages');

openFilmCard(1,'home');returnFromFilm();assert.equal(opened,'home');openFilmCard(0,'tickets');returnFromFilm();assert.equal(opened,'tickets');
$('backToCase').onclick();assert.equal($('solution').hidden,true);assert.equal($('caseIntro').hidden,false);

// A first visit on mobile starts the app with optional hints.
enteredSolution=false;
mobileLayout.matches=true;
hintsEnabled=true;
setLauncherVisible(true);
enterSolution();
assert.equal(hintsEnabled,false);
assert.equal($('toggleHints').hidden,false);
assert.equal(typeof stopLaunch,'function');
stopLaunch();
$('toggleHints').onclick();
assert.equal(hintsEnabled,true);
assert.equal(hintRoute,'launcher');
$('backToCase').onclick();
enterSolution();
assert.equal(hintsEnabled,true);

`,{document:doc,matchMedia:query=>({matches:query==='(prefers-reduced-motion: reduce)'}),window:{addEventListener(){},scrollTo(){}},location:{hash:''},navigator:{},localStorage:{getItem(){},setItem(){}},performance:{t:5000,now(){return this.t}},structuredClone,URL,requestAnimationFrame(){},cancelAnimationFrame(){},setInterval(){},clearTimeout(){},setTimeout(){},assert});
console.log('PASS: 15 films, card round trips, comments/replies/votes, friends, saves, reward anti-duplication, landing and hint state transitions. DOM is stubbed; this does not validate browser layout.');
