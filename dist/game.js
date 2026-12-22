const $=id=>document.getElementById(id)
const icons={
 play:'M4 1h3v2h3v2h3v2h2v2h-2v2h-3v2H7v2H4z',
 team:'M5 1h5v5H5zM3 7h9v2h2v6H1V9h2zM12 2h3v4h-3zM0 2h3v4H0z',
 gear:'M6 0h4v2h2V1h2v3h-1v2h3v4h-3v2h1v3h-2v-1h-2v2H6v-2H4v1H2v-3h1v-2H0V6h3V4H2V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
 mute:'M0 6h3V4h2V2h2v12H5v-2H3v-2H0zM9 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2H9V9h2V7H9z',
 music:'M5 3h4V2h6v10h-1v1h-4v-3h3V5H9v1H7v8H6v1H2v-3h1v-1h2z',
 full:'M1 1h6v2H3v4H1zM9 1h6v6h-2V3H9zM1 9h2v4h4v2H1zM13 9h2v6H9v-2h4z',
 pin:'M5 0h6v1h2v2h1v6h-2v2h-2v3H9v2H7v-2H6v-3H4V9H2V3h1V1h2zM6 4v4h4V4z',
 bars:'M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z',
 restart:'M2 1h2v2h8v2h2v8H4v-2h8V5H5v2H2z'
}
function icon(k){return '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const letters=[
[99,99,99,54,28,28,28],[62,119,99,99,99,119,62],[62,119,96,96,96,119,62],[28,54,99,99,127,99,99],[99,119,127,107,99,99,99],[126,103,99,103,126,96,96]]
let path=''
letters.forEach((rows,i)=>rows.forEach((v,y)=>{for(let x=0;x<7;x++)if(v&(64>>x))path+='M'+(1+i*8+x+(i>1?3:0))+' '+(y+1)+'h1v1h-1z'}))
$('logo').innerHTML='<path fill="#181638" stroke="#181638" stroke-width="1" d="'+path+'"/><path fill="#fff5df" d="'+path+'"/>'
const key='yo.winter.v2'
let data={history:[],wins:[],snow:true,volume:32,track:0,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches}
try{Object.assign(data,JSON.parse(localStorage.getItem(key)))}catch{}
const current=()=>data.history.at(-1)
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{$('start').title='Сохранение только до закрытия страницы'}}
let ctx,master,timer,tick=0,playing=false,activeTrack
const tracks=['По сюжету','Снежный свет','По паркету','Гирлянда','Плейлист Миши Соловьёва','Зимний свинг']
const playlistMode=4
const mix=[
 ['FEDUK','Навсегда зима','forever-winter'],
 ['София Ротару','Белая зима','white-winter'],
 ['PIZZA','Заново','again'],
 ['FEDUK','Хлопья летят наверх','snowflakes']
]
if(!tracks[data.track])data.track=0
if(!Number.isInteger(data.song)||!mix[data.song])data.song=0
const player=new Audio()
player.preload='none'
let sourceIndex=-1,requestId=0,playerStatus='',failed=0
function updatePlayer(){
 $('sound').innerHTML=icon(playing?'music':'mute')
 $('sound').title=playing?'Выключить музыку':'Включить музыку'
 $('sound').setAttribute('aria-label',$('sound').title)
 const toggle=$('musicToggle')
 if(toggle)toggle.textContent=$('sound').title
 if(!$('mix'))return
 $('mix').hidden=data.track!==playlistMode
 $('mixTitle').textContent=mix[data.song][1]
 $('mixArtist').textContent=mix[data.song][0]+'  ·  '+(data.song+1)+' / '+mix.length
 $('mixStatus').textContent=playerStatus||(!playing?'Пауза':'')
 $('mixPlay').innerHTML=playing?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zm6 0h4v12H9z"/></svg>':icon('play')
 $('mixPlay').setAttribute('aria-label',playing?'Пауза':'Воспроизвести')
 $('mix').classList.toggle('on',playing)
 $('mixSong').selectedIndex=data.song
}
function setLevel(){
 if(master)master.gain.value=data.volume/100
 if(location.protocol==='file:')player.volume=data.volume/100
}
function startSong(){
 const token=++requestId
 if(sourceIndex!==data.song||player.error){
  sourceIndex=data.song
  player.src='music/'+mix[sourceIndex][2]+'.mp3'
 }
 playerStatus='Загрузка…'
 updatePlayer()
 player.play().then(()=>{
  if(token!==requestId)return
  playerStatus='';failed=0;updatePlayer()
 }).catch(err=>{
  if(token!==requestId)return
  if(err.name==='NotAllowedError'){stopMix('Нажми «Воспроизвести»');return}
  skipBroken()
 })
}
function stopMix(message){
 setPlaying(false);playerStatus=message;updatePlayer()
}
function skipBroken(){
 if(++failed>=mix.length){stopMix('Музыка недоступна. Попробуй ещё раз.');return}
 chooseSong(data.song+1,true)
}
function chooseSong(index,automatic=false){
 if(!automatic){failed=0;ctx?.resume()}
 data.song=(index+mix.length)%mix.length
 save()
 if(!playing)setPlaying(true)
 else startSong()
}
player.onended=()=>{if(player.ended&&playing&&data.track===playlistMode)chooseSong(data.song+1,true)}
player.onerror=()=>{
 if(player.error&&playing&&data.track===playlistMode)skipBroken()
}
player.ontimeupdate=()=>{
 if(!$('mixTime')||data.track!==playlistMode)return
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const length=player.duration
 $('mixTime').textContent=Number.isFinite(length)?stamp(player.currentTime)+' / '+stamp(length):''
 $('mixSeek').value=length?player.currentTime/length*1000:0
}
const songs=[
 {tempo:420,base:[50,47,43,45,50,54,55,45],arp:[0,7,14,16,7,14,16,14],lead:[78,76,74,73,71,74,76,81,78,81,83,78,79,78,76,73]},
 {tempo:228,base:[40,45,43,47,40,45,48,47],arp:[0,12,7,15,12,7,19,10],lead:[71,74,76,79,78,74,71,69,67,71,74,76,78,79,83,78]},
 {tempo:520,base:[48,43,45,41,48,40,41,43],arp:[0,7,12,19,12,7,14,19],lead:[76,79,74,71,72,76,69,72,79,76,71,67,69,72,74,0]}
]
function note(n,duration,volume,type='sine',t=ctx.currentTime){
 if(!n)return
 const osc=ctx.createOscillator(),amp=ctx.createGain()
 osc.type=type;osc.frequency.value=440*2**((n-69)/12)
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(volume,t+.03);amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(amp).connect(master);osc.start(t);osc.stop(t+duration+.05)
}
function music(){
 if(!playing)return
 if(data.track===playlistMode){
  if(activeTrack!=='mix'){clearInterval(timer);activeTrack='mix';startSong()}
  return
 }
 if(activeTrack==='mix'){requestId++;player.pause()}
 const bg=$('home').hidden?scenes[current().id].bg:0
 const id=data.track-1>=0?data.track-1:bg===7?2:[5,6,8].includes(bg)?1:0
 if(activeTrack===id)return
 clearInterval(timer);activeTrack=id;tick=0
 if(data.track===5){swing();return}
 const song=songs[id]
 function beat(){
 const i=tick%8,bass=song.base[Math.floor(tick/8)%8]
 if(!i)note(bass-12,2.4,.11)
 if(id!==1||i%3!==1)note(bass+song.arp[i],id===1?.43:1.9,.095,id===1?'triangle':'sine')
 if(tick%4===0&&tick%128<96)note(song.lead[tick/4%16],id===1?.76:2.7,.07)
 if(id===1&&i%4===2)note(43,.18,.1)
 tick++
 }
 beat();timer=setInterval(beat,song.tempo)
}
function setPlaying(on){
 if(!ctx){
  ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination)
  if(location.protocol!=='file:')ctx.createMediaElementSource(player).connect(master)
  setLevel()
 }
 playing=on;playerStatus=''
 if(on){failed=0;ctx.resume();music()}
 else{requestId++;player.pause();clearInterval(timer);activeTrack=null;ctx.suspend()}
 updatePlayer()
}
$('sound').onclick=()=>setPlaying(!playing)
if(!document.fullscreenEnabled)$('full').hidden=true

// An eight-bar swing arrangement. Each bar lists walking bass, piano voicing and swung eighth notes.
function swing(){
 const bars=[
  [[36,40,43,44],[52,57,62,67],[76,0,79,81,0,79,76,74]],
  [[45,43,42,40],[55,61,64,69],[73,76,0,81,79,76,73,0]],
  [[38,41,45,44],[53,60,64,69],[74,77,81,84,0,81,77,0]],
  [[43,41,40,38],[53,59,64,69],[79,0,76,74,71,74,0,75]],
  [[36,38,40,43],[52,59,62,67],[76,79,0,83,81,79,76,0]],
  [[41,45,48,46],[52,57,60,67],[77,0,81,84,86,84,81,0]],
  [[38,41,43,35],[53,59,62,69],[74,77,81,0,79,77,74,71]],
  [[36,40,43,35],[52,57,62,67],[72,0,0,0,0,67,69,71]]
 ]
 const beat=60/146
 let next=ctx.currentTime+.02
 const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.15),ctx.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=1;i<samples.length;i++)samples[i]=(Math.random()-.5)*(1-i/samples.length)**3
 function schedule(){
  if(next<ctx.currentTime)next=ctx.currentTime+.01
  while(next<ctx.currentTime+.14){
   const b=Math.floor(tick/8)%8,i=tick%8,[bass,chord,tune]=bars[b],t=next
   if(i%2===0){
    note(bass[i/2],.43,.22,'triangle',t)
    const brush=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter()
    brush.buffer=noise;filter.type='highpass';filter.frequency.value=5500
    gain.gain.value=i%4?.13:.055
    brush.connect(filter).connect(gain).connect(master);brush.start(t)
   }
   if((b%2?[1,4,7]:[0,3,6]).includes(i))chord.forEach((n,j)=>note(n,.38,.064,'triangle',t+j*.008))
   const n=tune[i]
   if(n){
    note(n,.47,.135,'sine',t)
    note(n+12,.13,.04,'triangle',t)
    if(tick%128>=64)note(n-12,.32,.068,'triangle',t)
   }
   next+=beat*(i%2?1/3:2/3);tick++
  }
 }
 schedule();timer=setInterval(schedule,55)
}
function mixPanel(){
 const box=document.createElement('section')
 box.id='mix'
 box.innerHTML='<header><div class="record" aria-hidden="true"></div><div aria-live="polite"><small id="mixArtist"></small><strong id="mixTitle"></strong></div></header>'+
 '<div class="mixControls"><button id="prevSong" aria-label="Предыдущий трек"><svg viewBox="0 0 16 16"><path d="M2 2h2v12H2zM14 2v12L5 8z"/></svg></button><button id="mixPlay" class="pink"></button><button id="nextSong" aria-label="Следующий трек"><svg viewBox="0 0 16 16"><path d="M12 2h2v12h-2zM2 2v12l9-6z"/></svg></button></div>'+
 '<input id="mixSeek" aria-label="Перемотка" type="range" min="0" max="1000" value="0"><div class="mixInfo"><span id="mixStatus" role="status"></span><span id="mixTime"></span></div>'+
 '<select aria-label="Выбрать песню" id="mixSong">'+mix.map(([artist,title])=>'<option>'+artist+' — '+title+'</option>').join('')+'</select>'
 article.querySelector('label').after(box)
 $('prevSong').onclick=()=>chooseSong(data.song-1)
 $('nextSong').onclick=()=>chooseSong(data.song+1)
 $('mixPlay').onclick=()=>setPlaying(!playing)
 $('mixSong').onchange=e=>chooseSong(e.target.selectedIndex)
 $('mixSeek').oninput=e=>{
  if(Number.isFinite(player.duration))player.currentTime=e.target.value*player.duration/1000
 }
 player.ontimeupdate()
 updatePlayer()
}

$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{popup('Полный экран','Используй F11 в браузере.')}}
const canvas=$('flakes'),pen=canvas.getContext('2d')
let particles=Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()*3+1])
function resize(){canvas.width=innerWidth;canvas.height=innerHeight}
resize();window.addEventListener('resize',resize)
let prev=0
function drawFlakes(t){
 requestAnimationFrame(drawFlakes)
 if(t-prev<32)return
 prev=t;pen.clearRect(0,0,innerWidth,innerHeight)
 if(!data.snow||($('home').hidden&&![0,4,8].includes(scenes[current().id].bg)))return
 for(let p of particles){
 p[1]=(p[1]+p[2]*.00052)%1;p[0]=(p[0]+.00028)%1
 pen.fillStyle='#fff';pen.globalAlpha=p[2]*.19;pen.fillRect(Math.floor(p[0]*innerWidth+9*Math.sin(t/1600+p[1]*6)),Math.floor(p[1]*innerHeight),Math.round(p[2]),Math.round(p[2]))
 }}
requestAnimationFrame(drawFlakes)
const modal=$('modal'),article=modal.querySelector('article')
function popup(title,html){
 modal.querySelector('h2').textContent=title;article.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('close').onclick=()=>modal.close()
function btn(text,fn,target=article){
 const el=document.createElement('button');el.textContent=text;el.onclick=fn;target.append(el);return el
}
function roster(){
 popup('Глазами Ильи','<div class="grid"></div>')
 bios.forEach((bio,i)=>{
 const b=btn(names[i],()=>{popup(names[i],'<div class="profile"><img src="assets/'+i+'.webp"><p>'+bio+'</p></div>');btn('‹ Все персонажи',roster)},article.firstChild)
 b.insertAdjacentHTML('afterbegin','<div><img src="assets/'+i+'.webp"></div>')
 })
}
$('team').onclick=roster
const challenges={
 pack:['Сумка фотографа',4,'Собери камеру, карту памяти и аккумулятор.','Тимон пересчитал всё дважды. Костя тоже на месте.'],
 bin:['Где пластинка?',3,'Нажимай на обрезки в корзине, пока не найдёшь синий футляр.','Есть! Коробочка закрыта. Теперь главное — не положить её обратно.'],
 volley:['Точная подача',2,'Когда мяч над розовой зоной, нажми «Подать». Нужно два попадания.','Два удара. Матвей записал ещё и твоё победное «ЙЕС!».'],
 beats:['Бит на двоих',5,'Повтори рисунок Матвея на трёх клавишах. Подсказка останется на экране.','Попали в бит! Ваня по привычке хлопнул на секунду позже.'],
 pairs:['Парные рисунки',1,'Открывай по две карточки. Найди три пары для окон.','Все пары на месте. Слон на коньках украсит сразу два окна.'],
 puzzle:['Ёлка по частям',0,'Нажми на два фрагмента, чтобы поменять их местами и собрать плакат.','Ёлка на месте! Осталось всего 199 слайдов.']
}
const tasks={bag:[0,'pack'],comment:[1,'bin'],call:[2,'bin'],serve:[4,'volley'],monitor:[0,'beats'],idea:[6,'pairs'],wall:[0,'puzzle']}
function taskFor(s){
 const t=tasks[s.id]
 return t&&s.pos===t[0]?t[1]:null
}
const art=i=>'assets/art'+i+'.webp'
function decorate(bg,s){
 const w=$('world'),i=bg===1?[4,1,5,3,2][+scenes[s.id].place[5]-1]:bg===2?(s.hero===1?0:2):null
 if(w.dataset.art===String(i)&&w.childElementCount)return
 w.dataset.art=i
 w.innerHTML=i==null?'':'<div class="wallart" style="--art:url('+art(i)+');--pos:'+(i===0?'center':'bottom')+'"></div>'
}
function showStickers(s){
 const items=Object.keys(s.stickers||{}).filter(k=>s.stickers[k])
 article.insertAdjacentHTML('beforeend','<b>Наклейки за мини-игры · '+items.length+'/2</b><div class="prizes"></div><b>Мои решения</b>')
 const list=article.querySelector('.prizes')
 for(const k of items)list.append(sticker(challenges[k][1],challenges[k][0]))
}
function sticker(i,label){
 const el=document.createElement('span')
 el.className='prize art'+i
 el.style.backgroundImage='url('+art(i)+')'
 el.setAttribute('role','img');el.setAttribute('aria-label',label);el.title=label
 return el
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function playTask(id,next){
 const box=$('arcade'),[title,prize,hint,win]=challenges[id]
 box.innerHTML='<header><b>YO CAMP　✦　'+names[current().hero]+'</b><h2 id="miniTitle">'+title+'</h2><p>'+hint+'</p></header><section class="board '+id+'"></section><div class="miniText" role="status"></div><div class="miniButtons"></div>'
 const board=box.querySelector('.board'),status=board.nextElementSibling,buttons=status.nextElementSibling
 let done=false,closed=false
 const cleanup=[]
 const say=msg=>status.textContent=msg
 const sound=n=>{if(playing&&ctx)note(n,.5,.25)}
 const leave=()=>{if(closed)return;closed=true;cleanup.forEach(fn=>fn());box.close();next(done)}
 box.oncancel=e=>{e.preventDefault();leave()}
 btn('Пропустить',leave,buttons)
 const finish=()=>{
 if(done||closed)return
 done=true;cleanup.forEach(fn=>fn());sound(84)
 board.inert=true
 say(win)
 buttons.replaceChildren(sticker(prize,title))
 const b=btn('Продолжить',leave,buttons);b.className='pink';b.focus({preventScroll:true})
 }
 box.showModal()
 const add=(cls,html,parent=board)=>{
 const e=document.createElement('div');e.className=cls;e.innerHTML=html;parent.append(e);return e
 }
 if(id==='pack'){
 const icons=[
 '<path fill="#90dbff" d="M2 5h4V3h8v2h4v11H2z"/><circle fill="#344574" cx="10" cy="10" r="4"/><circle fill="#fff" cx="9" cy="9" r="1"/>',
 '<path fill="#ffd47e" d="M4 2h12v4l-3 3v8H7V9L4 6z"/><path fill="#f46a95" d="M7 9h6v4H7z"/>',
 '<path fill="#788dcc" d="M4 2h9l3 3v13H4z"/><path fill="#ff7794" d="M5 10h10v6H5z"/><path stroke="#ffe199" stroke-width="2" d="M7 3v4m3-4v4m3-3v3"/>',
 '<path fill="#e781a0" d="M2 9h5V5h6v4h5v7H2z"/><path fill="#ffe59e" d="M3 9h14v2H3z"/>',
 '<path fill="#ffde99" d="M7 2h6v3h3v13H4V5h3z"/><path fill="#57d2bb" d="M6 9h8v7H6z"/><path fill="#fff" d="M8 3h4v2H8z"/>',
 '<path fill="#ff9589" d="M5 2h9v10h4v5H3v-5h2z"/><path fill="#fff6e3" d="M4 2h11v4H4zM4 13h4v3H4z"/>'
 ]
 const labels=['Камера','Фонарик','Карта памяти','Шапка','Аккумулятор','Носок']
 let count=0
 add('bagPic','<strong>0 / 3</strong>')
 const grid=add('itemGrid','')
 for(const i of shuffle([0,1,2,3,4,5])){
 const b=btn('',()=>{
 if(i%2){say(['На случай затмения? Снимаем днём.','На голове у Кости уже одна.','Ваня, забери своё!'][(i-1)/2]);return}
 b.disabled=true;b.className='taken';sound(67+count*3)
 board.querySelector('strong').textContent=++count+' / 3'
 say(labels[i]+' в сумке.')
 if(count===3)finish()
 },grid)
 b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+icons[i]+'</svg>'+labels[i]
 }
 say('Тимон держит сумку. С тебя техника.')
 }
 if(id==='bin'){
 const basket=add('basket','')
 const spots=shuffle([0,1,2,3,4,5,6,7,8]),goal=spots[0]
 const pieces=['Втулка','Чек','Фантик','Газета','Звезда','Бумага','Лента','Салфетка','Пакет']
 const quips=['Телескоп без линз.','Твикс за 110. Чей бы это?','Чуть-чуть пахнет мандарином.','Вчерашние новости.','Снежинка Платона?','Слайд 199.','Мишура. Два метра.','Салфетка. Вроде чистая.','В пакете что-то синее!']
 let count=0
 function place(b,k){b.style.left=(k%3*32+2)+'%';b.style.top=(Math.floor(k/3)*31+3)+'%'}
 const found=btn('',finish,basket);found.className='case';place(found,goal);found.hidden=true;found.setAttribute('aria-label','Забрать синий футляр')
 for(let i=0;i<9;i++){
 const index=i===8?0:i+1,k=spots[index]
 const el=btn('',()=>{
 el.hidden=true;count++;sound(52+count)
 if(i===8)found.hidden=false
 say(found.hidden?quips[i]+' Убрано '+count+'/12.':'В пакете что-то синее! Нажми на футляр.')
 },basket)
 el.className='scrap scrap'+i;el.style.setProperty('--tilt',((i*37)%65-32)+'deg')
 el.setAttribute('aria-label',pieces[i]);place(el,k)
 }
 const cover=['Бумага','Фантик','Газета']
 let below=basket.lastChild
 for(let j=2;j>=0;j--){
 const under=below;under.disabled=true;under.style.opacity='1'
 const lid=btn('',()=>{lid.hidden=true;under.disabled=false;count++;sound(58+j);say(['Ещё один слой. Тут что, лазанья?','Фантик. Платон, это твой?','Вот и пакет! Загляни внутрь.'][j])},basket)
 lid.className='scrap scrap'+[5,2,3][j];lid.style.setProperty('--tilt',[24,-20,12][j]+'deg')
 lid.setAttribute('aria-label',cover[j]);place(lid,goal);below=lid
 }
 say('Тимон следит за счётом.')
 }
 if(id==='volley'){
 let hits=0,tries=0
 const lane=add('court','<span class="zone"></span><span class="ball"></span>')
 const ball=lane.lastChild
 let start=performance.now()
 let frame,position=0
 function tick(now){
 position=50-43*Math.cos((now-start)*Math.PI/2100)
 ball.style.left=position+'%'
 frame=requestAnimationFrame(tick)
 }
 tick(start);cleanup.push(()=>cancelAnimationFrame(frame))
 const serve=btn(data.motion?'Подать':'Подвинуть мяч',()=>{
 if(!data.motion&&position<40){position+=16;ball.style.left=position+'%';if(position>=40)serve.textContent='Подать';return}
 if(Math.abs(position-50)<=Math.min(32,18+tries*4)){
 hits++;sound(72);tries=0
 if(hits===2)return finish()
 say('1 / 2 · Чисто! Ещё одну.');start=performance.now();position=7;ball.style.left='7%'
 if(!data.motion)serve.textContent='Подвинуть мяч'
 }else{tries++;sound(48);say('Чуть мимо! Расширим зону. '+hits+' / 2')}
 lane.firstChild.style.width=Math.min(64,36+tries*8)+'%'
 },board)
 serve.className='pink'
 if(!data.motion){cancelAnimationFrame(frame);box.querySelector('p').textContent='Подвинь мяч в розовую зону и подай два раза.'}
 say('0 / 2 · Матвей включил запись.')
 }
 if(id==='beats'){
 const seq=shuffle([0,1,2,1,0]),labels=['Бум','Хлоп','Цок']
 const track=add('sequence',''),keys=add('keys','')
 let index=0
 for(const i of seq)add('pad p'+i,labels[i],track)
 labels.forEach((label,i)=>{
 const b=btn(label,()=>{
 sound([48,67,81][i])
 if(i!==seq[index])return say('Чуть сбились. Сейчас «'+labels[seq[index]]+'».')
 track.children[index++].classList.add('played')
 if(index===seq.length)return finish()
 say(index+' / 5 · Дальше «'+labels[seq[index]]+'».')
 },keys);b.className='p'+i
 })
 say('Начни с «'+labels[seq[0]]+'».')
 }
 if(id==='pairs'){
 let first,miss,count=0
 for(const i of shuffle([1,1,3,3,5,5])){
 const b=btn('?',()=>{
 if(b===first)return
 if(miss){for(const m of miss){m.classList.remove('flipped');m.textContent='?'}miss=null}
 b.classList.add('flipped');b.replaceChildren(sticker(i,['','Каток','','Шар','','Часы'][i]))
 if(!first){first=b;return}
 if(first.dataset.piece===String(i)){
 first.disabled=b.disabled=true;count++;sound(69+count*3)
 if(count===3)return finish()
 say(count+' / 3 · Есть пара!')
 }else{miss=[first,b];say('Разные! Открой следующую карточку.')}
 first=null
 },board)
 b.dataset.piece=i
 }
 say('0 / 3 · Саша перемешала карточки.')
 }
 if(id==='puzzle'){
 const pieces=shuffle([0,1,2,3])
 if(pieces.every((p,i)=>p===i))pieces.reverse()
 let selected=null
 const draw=()=>pieces.forEach((p,i)=>{
 const b=board.children[i];b.style.backgroundPosition=(p%2*100)+'% '+(Math.floor(p/2)*100)+'%'
 b.dataset.piece=p;b.setAttribute('aria-label','Фрагмент '+(i+1))
 b.setAttribute('aria-pressed',String(i===selected))
 })
 pieces.forEach((_,i)=>btn('',()=>{
 if(selected===null){selected=i;say('Теперь выбери второй фрагмент.')}
 else{
 ;[pieces[i],pieces[selected]]=[pieces[selected],pieces[i]]
 selected=null;sound(72);say('Верхушка должна быть сверху!')
 }
 draw();if(pieces.every((p,k)=>p===k))finish()
 },board))
 draw();say('Саша ждёт, когда можно будет листать.')
 }
}

function postcard(i){
 const f=current().flags
 const credit=[
 'Матвей, начинай. Я рядом.', 'Ангарск, у нас тут дуэт!', 'Раз, два… Теперь вместе!',
 'Два — один в пользу Тимона!', 'На этой фотке я тоже есть.', 'До встречи в 8:50!',
 'Двести первое окно — наше.', 'Наш дом помещается на ладони.', 'Вот сколько света в одном окне.'
 ][i]
 const frames=[
 [0,1,24,i>=6?credit:'Видишь окно на втором этаже?'],
 [f.tube?8:5,0,22,i<3?credit:'Слышишь? Это наш трек.'],
 [6,3,20,i>=3&&i<6?credit:'Кость, поставь таймер. И к нам!'],
 [7,current().hero,i<3?22:i<6?20:f.relay1?25:24,'Тебе тут место оставили.']
 ]
 if(i===7)frames[0][2]=25
 if(i===8)frames[0][0]=6
 if(i>2&&i<6)frames[2][3]+=' '+(f.caption0?'Здесь ты точно не потеряешься.':'Ищем ещё одного в команду.')
 popup('YO CAMP','<div class="postcard"></div><div class="strip"></div>')
 const card=article.firstChild,bar=article.lastChild
 function paint(n){
 const [bg,a,b,caption]=frames[n]
 card.style.backgroundImage='url(assets/bg'+bg+'.webp)'
 card.innerHTML='<span>ЗИМНИЙ СЕЗОН　✦　0'+(n+1)+' / 04</span>'+[a,b].map(id=>'<img alt="'+names[id]+'" src="assets/'+id+'.webp" class="'+(id===20?'kid':'')+'">').join('')+'<strong>'+caption+'</strong>'
 bar.replaceChildren()
 if(n>0)btn('‹ Назад',()=>paint(n-1),bar)
 btn(n===3?'Итоги ▸':'Дальше ▸',()=>n===3?result(i):paint(n+1),bar)
 }
 paint(0)
}

function settings(){
 popup('Настройки','<label>Музыка <select id="mode">'+tracks.map((t,i)=>'<option '+(data.track===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Громкость <input type="range" value="'+data.volume+'"></label><label><input type="checkbox" '+(data.snow?'checked':'')+'> Снег</label><label><input type="checkbox" '+(data.motion?'checked':'')+'> Анимация героев</label>')
 const [volume,weather,motion]=article.querySelectorAll('input')
 $('mode').onchange=e=>{data.track=e.target.selectedIndex;save();setPlaying(true)}
 volume.oninput=()=>{data.volume=+volume.value;setLevel();save()}
 weather.onchange=()=>{data.snow=weather.checked;save()}
 motion.onchange=()=>{data.motion=motion.checked;document.body.classList.toggle('still',!data.motion);save()}
 btn('',()=>setPlaying(!playing)).id='musicToggle'
 mixPanel()
 article.insertAdjacentHTML('beforeend','<p>Коснись реплики или нажми пробел, чтобы продолжить. Цифры 1–3 выбирают ответ. Стрелка влево возвращает на шаг, Esc открывает меню. Прогресс хранится в этом браузере.</p><b>Открыто финалов · '+data.wins.length+'/9</b>'+heroes.map((h,j)=>'<p>'+names[h.id]+' · '+endings.slice(3*j,3*j+3).map((n,i)=>data.wins.includes(i+3*j)?n:'закрыто').join(' / ')+'</p>').join(''))
}
$('options').onclick=settings
$('pause').onclick=()=>{
 popup('Пауза','');btn('Продолжить',()=>modal.close());btn('Персонажи',roster);btn('Настройки',settings);btn('Главное меню',home)
}
function home(){
 modal.close();$('home').hidden=false;$('game').hidden=$('pause').hidden=true
 $('world').style.cssText='';$('world').replaceChildren()
 $('fresh').hidden=!current();$('start').innerHTML=icon('play')+(current()?'Продолжить':'Начать игру')
 music()
}
function initial(h){return {id:h.start,hero:h.id,pos:0,rel:Array(names.length).fill(0),flags:{}}}
function begin(h){
 modal.close();data.history=[initial(h)];render()
}
function choose(){
 popup('За кого играем?','<p>Один сезон, три истории. Вместе снимаем минутную открытку для тех, кто впервые едет в YO CAMP.</p><div class="heroes"></div>')
 const group=article.lastChild
 for(const h of heroes){
 const el=btn('',()=>{
 if(current()&&!(current().id.startsWith('ep')&&current().pos===scenes[current().id].lines.length-1)){
 popup('Начать заново?','<p>Текущее прохождение будет заменено. Открытые финалы останутся.</p>');btn('Играть за героя · '+names[h.id],()=>begin(h));btn('Назад',choose)
 }else begin(h)
 },group)
 el.innerHTML='<div><img src="assets/'+h.id+'.webp" alt=""></div><section><strong>'+names[h.id]+'</strong><b>'+h.title+'</b><small>'+h.tag+'</small></section>'
 }
}
$('start').onclick=()=>current()?render():choose()
$('fresh').onclick=choose
function advance(s,opt){
 let n={...s,rel:[...s.rel],flags:{...s.flags}},scene=scenes[n.id]
 delete n.decision
 if(!opt&&n.pos+1<scene.lines.length){n.pos++;return n}
 if(opt){
 n.rel[opt.friend]+=opt.points;n.flags[opt.to]=true;n.decision=opt.text
 n.id=opt.to
 }else if(typeof scene.exit==='string')n.id=scene.exit
 else if(typeof scene.exit==='function')n.id=scene.exit(s)
 else return null
 delete n.resumeAt
 const day=scenes[n.id].place[5]
 if(day!==scene.place[5]){
  n.resumeAt=n.id
  n.id='team'+s.hero+'d'+day
 }
 n.pos=0;return n
}
function go(opt,reward){
 const n=advance(current(),opt)
 if(n){if(reward)n.stickers={...n.stickers,...reward};data.history.push(n);render()}
}
$('back').onclick=()=>{if(data.history.length>1){data.history.pop();render()}}
$('diary').onclick=()=>{
 const s=current(),sc=scenes[s.id]
 popup('Дневник · '+names[s.hero],'<p>'+sc.place+'<br>'+sc.goal+'</p><b>Отношения</b><p>'+(s.rel.map((v,i)=>v&&i!==s.hero?names[i]+' '+(v>0?'+':'')+v:'').filter(Boolean).join(' · ')||'Пока без изменений')+'</p>')
 showStickers(s);const list=data.history.filter(s=>s.decision)
 if(!list.length)article.insertAdjacentHTML('beforeend','<p>Первый выбор ещё впереди.</p>')
 list.forEach(s=>btn('↶ '+s.decision,()=>{data.history.length=data.history.indexOf(s);modal.close();render()}))
 if(list.length)article.insertAdjacentHTML('beforeend','<p>Нажми на решение, чтобы вернуться к нему и переиграть всё, что было дальше.</p>')
}
function result(i){
 popup(endings[i],'<b>Открыто финалов · '+data.wins.length+' из 9</b><p>Теперь ты знаешь, как выглядел этот сезон глазами героя. А какое окно в «Звёздном» будет твоим?</p><a class="promo" href="https://yocamp.ru/winterteens" target="_blank" rel="noopener noreferrer">Хочу в YO CAMP ↗</a>')
 btn('Посмотреть открытку',()=>postcard(i));btn('Другая история',choose);btn('Вернуться к выбору',()=>$('diary').click());btn('Главное меню',home)
}
function render(){
 $('home').hidden=true;$('game').hidden=$('pause').hidden=false
 const s=current(),{bg,place,goal,lines,exit}=scenes[s.id],[who,text,laugh]=storyLine(s)
 $('world').style.backgroundImage='url(assets/bg'+bg+'.webp)'
 decorate(bg,s);$('place').innerHTML='<b>'+place+'</b><span>'+goal+'</span>'
 let partner=who!==s.hero&&who>=0?who:lines.slice(0,s.pos).reverse().find(([id])=>id>=0&&id!==s.hero)?.[0]
 const ids=partner==null?[s.hero]:[s.hero,partner]
 const actors=$('actors')
 if(actors.dataset.ids!==ids.join()){
 actors.replaceChildren();actors.dataset.ids=ids.join()
 ids.forEach((id,i)=>{const a=new Image();a.src='assets/'+id+'.webp';a.alt=names[id];a.style.left=(ids.length===1?50:i?73:27)+'%';a.classList.toggle('junior',id===20);actors.append(a)})
 }
 Array.from(actors.children).forEach((a,i)=>{
 a.classList.toggle('dim',who>=0&&ids[i]!==who)
 a.classList.remove('laugh')
 if(laugh&&who===ids[i]){void a.offsetWidth;a.classList.add('laugh')}
 })
 $('speaker').textContent=who===-1?names[s.hero]+' · про себя':names[who]
 $('line').textContent=text
 $('back').disabled=data.history.length===1
 const last=s.pos===lines.length-1,choices=$('choices')
 choices.replaceChildren();$('next').hidden=last&&Array.isArray(exit)
 if($('next').hidden)exit.forEach((o,i)=>btn((i+1)+' · '+o.text,()=>go(o),choices))
 const done=last&&!exit
 $('next').textContent=done?'Открытка ▸':'Далее ▸'
 if(done){
 const i=+s.id.slice(2)
 if(!data.wins.includes(i))data.wins.push(i)
 $('next').onclick=()=>postcard(i)
 }else{
 const challenge=taskFor(s)
 if(challenge)$('next').textContent='Играть'
 $('next').onclick=()=>challenge?playTask(challenge,won=>go(null,{[challenge]:won})):go()
 }
 $('panel').scrollTop=0;music();save()
}
document.body.classList.toggle('still',!data.motion)
$('actors').onclick=()=>$('line').click()

$('line').onclick=()=>{if(!$('next').hidden)$('next').click()}
window.addEventListener('keydown',e=>{
 if(modal.open||$('arcade').open||e.repeat)return
 if($('game').hidden)return
 if(e.key==='Escape')$('pause').click()
 if(e.key==='ArrowLeft')$('back').click()
 if(e.key===' '||(e.key==='Enter'&&!e.target.matches('button:focus-visible'))){e.preventDefault();$('line').click()}
 if(['1','2','3'].includes(e.key))$('choices').children[+e.key-1]?.click()
})
home()
