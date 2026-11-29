/* Hindsight Casino. Fake money, real luck. Sprites and palette come from Hindsight Terminal (terminal/pack).
   Structure: utils → state/economy → sound → avatar + home scene → stream chat → casino games → sports → views → boot. */
'use strict';
const $=id=>document.getElementById(id);
const R=Math.random;
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>{const s=n<0?'-':'';n=Math.abs(n);if(n>=1e9)return s+'$'+(n/1e9).toFixed(2)+'B';if(n>=1e6)return s+'$'+(n/1e6).toFixed(2)+'M';return s+'$'+n.toLocaleString('en-US',{maximumFractionDigits:n<100?2:0,minimumFractionDigits:0})};
const fx=(n,d=2)=>Number(n).toFixed(d);
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='html')e.innerHTML=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}for(const c of kids.flat(Infinity)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c))}return e}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let toastT;function toast(msg,ms=1600){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms)}
function modal(content,{closable=true}={}){const m=$('modal');m.replaceChildren(h('div',{class:'box'},content));m.hidden=false;m.onclick=e=>{if(e.target===m&&closable)closeModal()}}
function closeModal(){$('modal').hidden=true;$('modal').replaceChildren()}
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- State ---------- */
const HOMES=[
  {id:0,name:'Park Bench',price:0,img:'home_bench',w:52,h:30,desc:'A bench. The pigeons know your name.'},
  {id:1,name:'Shopfront Flat',price:2500,img:'home_flat',w:96,h:36,desc:'Above a chippy. The window glows at night.'},
  {id:2,name:'Woods Lodge',price:20000,img:'home_lodge',w:160,h:120,desc:'Timber, stone, a chimney and no neighbours.'},
  {id:3,name:'Gower St Mansion',price:150000,img:'home_mansion',w:256,h:240,desc:'Columns. Statues. A door you need two hands for.'},
  {id:4,name:'The Big White House',price:2000000,img:'home_whitehouse',w:160,h:120,desc:'You bought it. They let you keep the flag.'},
];
const TIERS=[{at:0,name:'Broke'},{at:5000,name:'Chain'},{at:25000,name:'Shades'},{at:100000,name:'Top Hat'},{at:1000000,name:'Crown'},{at:10000000,name:'Whale'}];
const SAVE='hindsight-casino-v1';
const fresh=()=>({bank:1000,debt:0,home:0,xp:0,bets:0,wins:0,losses:0,wagered:0,biggest:0,peak:1000,streak:0,best:0,worst:0,live:false,followers:12,viewers:0,subs:0,donos:0,sound:true,tiltCount:0,hist:[],crashHist:[],lastGame:'dice',busts:0,born:Date.now()});
let S=fresh();
try{const j=localStorage.getItem(SAVE);if(j)S=Object.assign(fresh(),JSON.parse(j))}catch(e){}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
const homeVal=()=>HOMES[S.home].price;
const net=()=>S.bank+homeVal()-S.debt;
const tier=()=>{let t=0;for(let i=0;i<TIERS.length;i++)if(net()>=TIERS[i].at)t=i;return t};
const level=()=>Math.floor(Math.sqrt(S.xp/500))+1;

/* ---------- Economy ---------- */
let bankEl,netEl;
function renderHud(delta){bankEl.textContent=fmt(S.bank);netEl.textContent='NW '+fmt(net());if(delta>0){bankEl.classList.remove('pop');void bankEl.offsetWidth;bankEl.classList.add('pop')}else if(delta<0){bankEl.classList.remove('drop');void bankEl.offsetWidth;bankEl.classList.add('drop')}drawMini()}
function canBet(a){a=+a;if(!(a>0))return toast('ENTER A BET'),false;if(a>S.bank+1e-9)return toast('NOT ENOUGH CASH'),snd.err(),false;return true}
// Takes the stake. Returns false if it can't.
function stake(a){a=Math.round(+a*100)/100;if(!canBet(a))return false;S.bank=Math.round((S.bank-a)*100)/100;S.bets++;S.wagered+=a;S.xp+=a;renderHud(-a);Chat.onBet(a);snd.chip();save();return true}
// Pays out. win = total returned (0 for a loss). stakeAmt = what was risked.
function settle(win,stakeAmt,game,note){win=Math.round(win*100)/100;const profit=win-stakeAmt;S.bank=Math.round((S.bank+win)*100)/100;
  if(profit>0){S.wins++;S.streak=S.streak>0?S.streak+1:1;S.best=Math.max(S.best,S.streak);if(profit>S.biggest)S.biggest=profit;S.tiltCount=0}
  else if(profit<0){S.losses++;S.streak=S.streak<0?S.streak-1:-1;S.worst=Math.min(S.worst,S.streak);S.tiltCount++}
  S.peak=Math.max(S.peak,S.bank);S.hist.unshift({g:game,s:stakeAmt,w:win,n:note||'',t:Date.now()});S.hist.length=Math.min(S.hist.length,60);
  renderHud(profit);Chat.onResult(profit,stakeAmt,game,note);
  if(profit>0){snd.win(profit/Math.max(1,stakeAmt));vib(profit>stakeAmt*5?[40,30,40,30,120]:30)}else if(profit<0){snd.lose();vib(60)}
  if(profit>=Math.max(500,stakeAmt*10))bigWin(profit,game);
  if(S.bank<1&&S.bank+1e-9<1)onBust();
  save();return profit}
function bigWin(p,g){const m=h('div',{},h('div',{class:'bigwin'},'BIG WIN'),h('h2',{},'+'+fmt(p)),h('p',{class:'muted'},g.toUpperCase()+' · the chat is losing it'),h('button',{class:'gold big',onclick:closeModal},'KEEP GOING'));modal(m);setTimeout(()=>{if(!$('modal').hidden&&$('modal').querySelector('.bigwin'))closeModal()},2600)}
function onBust(){S.busts++;Chat.burst('bust');vib([80,40,80,40,200]);snd.bust();document.body.classList.add('flash');setTimeout(()=>document.body.classList.remove('flash'),600);
  const canSell=S.home>0;const box=h('div',{},h('h2',{class:'red'},'BUSTED'),h('p',{},"Bank's empty. Every gambler has a story about this exact moment."),
  h('div',{class:'stack'},
    h('button',{class:'gold big',onclick:()=>{loan();closeModal()}},'SEE THE LOAN SHARK · +$500'),
    canSell?h('button',{class:'big',onclick:()=>{sellHome();closeModal()}},'SELL THE '+HOMES[S.home].name.toUpperCase()+' · +'+fmt(Math.floor(homeVal()*.6))):null,
    h('button',{class:'red big',onclick:()=>{reset();closeModal()}},'START OVER')));modal(box,{closable:false});scheduleRender()}
function loan(){S.bank+=500;S.debt+=600;renderHud(500);Chat.burst('loan');toast('TONY: $500 NOW, $600 FRIDAY');save()}
function repay(){const a=Math.min(S.debt,S.bank);if(a<=0)return;S.bank-=a;S.debt-=a;renderHud(-a);toast(S.debt>0?'PAID '+fmt(a)+' · STILL OWE '+fmt(S.debt):'DEBT CLEARED');Chat.sys(S.debt>0?'paid Tony '+fmt(a):'is debt free. Tony sends his regards.');save();scheduleRender()}
function sellHome(){const v=Math.floor(homeVal()*.6);Chat.burst('sellhome');S.bank+=v;S.home=0;renderHud(v);save();scheduleRender()}
function buyHome(i){const hm=HOMES[i];if(S.debt>0)return toast('TONY SAYS: PAY ME FIRST'),snd.err();if(S.bank<hm.price)return toast('NEED '+fmt(hm.price-S.bank)+' MORE'),snd.err();S.bank-=hm.price;S.home=i;renderHud(-hm.price);snd.fanfare();vib([30,30,30,30,30,30,200]);Chat.burst('buyhome');toast('BOUGHT: '+hm.name.toUpperCase(),2400);save();scheduleRender()}
function reset(){const live=S.live;S=fresh();S.live=false;save();renderHud(0);Chat.stop();if(live)toggleLive(false);go('lobby');toast('NEW LIFE. $1,000. GOOD LUCK.')}

/* ---------- Sound (chip-tune beeps, WebAudio) ---------- */
const snd=(()=>{let ctx;const ac=()=>{if(!S.sound)return null;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(e){return null}};
  function tone(f,t=.08,type='square',vol=.06,when=0){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,c.currentTime+when);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+when+t);o.connect(g).connect(c.destination);o.start(c.currentTime+when);o.stop(c.currentTime+when+t+.02)}
  return{click:()=>tone(880,.04),chip:()=>{tone(1200,.04);tone(1600,.04,'square',.05,.05)},tick:()=>tone(1500,.02,'square',.03),
    win:m=>{const n=m>5?8:m>2?5:3;for(let i=0;i<n;i++)tone(440*Math.pow(1.1892,i*2),.09,'square',.06,i*.07)},
    lose:()=>{tone(300,.12,'sawtooth',.05);tone(200,.18,'sawtooth',.05,.1)},err:()=>tone(120,.15,'sawtooth',.05),
    bust:()=>{for(let i=0;i<6;i++)tone(400-i*50,.15,'sawtooth',.06,i*.12)},
    fanfare:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.14,'square',.06,i*.11))},
    coin:()=>{tone(988,.05);tone(1319,.12,'square',.06,.05)},boom:()=>{tone(80,.4,'sawtooth',.1);tone(60,.5,'square',.08,.05)}}})();

/* ---------- Avatar + scene ---------- */
const IMG={};function img(n){if(!IMG[n]){const i=new Image();i.src='art/'+n+'.png';IMG[n]=i}return IMG[n]}
['char_idle','char_ko','char_cower','char_punch','fruit_machine','tree','tower','stadium','arena','deed','ticket','applause','bed'].forEach(img);HOMES.forEach(x=>img(x.img));
// Still portraits: art/chars.png is a 6x3 grid (columns = wealth tier Broke..Whale, rows = neutral / winning / losing)
// on flat magenta. Sliced and keyed on load. If the file is missing, the Hindsight Terminal strip is used instead.
const Portrait={ready:false,cells:[],cw:0,ch:0};
(function loadPortraits(){const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height);const p=d.data;
  for(let i=0;i<p.length;i+=4){if(p[i]>200&&p[i+1]<80&&p[i+2]>200)p[i+3]=0}x.putImageData(d,0,0);Portrait.cw=c.width/6;Portrait.ch=c.height/3;
  for(let r=0;r<3;r++)for(let col=0;col<6;col++){const cc=document.createElement('canvas');cc.width=Portrait.cw;cc.height=Portrait.ch;cc.getContext('2d').drawImage(c,col*Portrait.cw,r*Portrait.ch,Portrait.cw,Portrait.ch,0,0,Portrait.cw,Portrait.ch);Portrait.cells[r*6+col]=cc}
  Portrait.ready=true;drawMini()}catch(e){}};im.src='art/chars.png'})();
const mood=()=>S.bank<1||S.streak<=-3?2:S.streak>=2?1:0;
// Outfit overlays for the fallback strip, in sprite pixel space (frame 32x48; head rows 10-15, x 13-20).
function outfit(ctx,t,fr,ox,oy){const px=(x,y,c,w=1,hh=1)=>{ctx.fillStyle=c;ctx.fillRect(ox+x,oy+y,w,hh)};
  if(t>=1){px(13,17,'#f2c14e',7,1);px(15,18,'#ffe08a',3,1);px(16,19,'#f2c14e',1,1)}
  if(t>=2){px(13,12,'#111',8,2);px(14,12,'#58d6c9',2,1);px(18,12,'#58d6c9',2,1)}
  if(t>=3&&t<4){px(12,9,'#111',10,1);px(13,4,'#111',8,5);px(13,8,'#b0303a',8,1)}
  if(t>=4){px(13,8,'#f2c14e',8,2);for(const x of[13,15,17,19])px(x,6,'#f2c14e',1,2);px(14,5,'#ef5d75',1,1);px(16,5,'#58d6c9',1,1);px(18,5,'#ef5d75',1,1);if(t>=5&&fr%2===0){px(11,6,'#ffe08a',1,1);px(23,10,'#ffe08a',1,1);px(10,20,'#ffe08a',1,1)}}}
let animT=0;
// Draws the character into a w x h box at x,y. Still portrait when the sheet exists, else the strip + overlays.
function drawChar(ctx,x,y,w,hh,fr){ctx.imageSmoothingEnabled=false;
  if(Portrait.ready){const t=Math.min(5,tier()),cell=Portrait.cells[mood()*6+t];if(cell){const sc=Math.min(w/Portrait.cw,hh/Portrait.ch);const dw=Portrait.cw*sc,dh=Portrait.ch*sc;ctx.drawImage(cell,x+(w-dw)/2,y+hh-dh,dw,dh);return}}
  const ko=S.bank<1,m=mood();const sheet=ko?img('char_ko'):m===2?img('char_cower'):m===1?img('char_punch'):img('char_idle');const frames=ko?1:m===2?3:m===1?5:4;
  if(sheet.complete&&sheet.naturalWidth){const sc=Math.min(w/32,hh/48);ctx.save();ctx.translate(x+(w-32*sc)/2,y+hh-48*sc);ctx.scale(sc,sc);ctx.drawImage(sheet,((fr||0)%frames)*32,0,32,48,0,0,32,48);if(!ko)outfit(ctx,tier(),fr||0,0,0);ctx.restore()}}
function drawMini(){const c=$('miniav');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);drawChar(ctx,0,0,c.width,c.height,Math.floor(animT/8))}
setInterval(()=>{animT++;if(animT%8===0)drawMini()},100);
// Home scene: sky by time of day, the house you own, you standing in front of it.
const scene={t:0,bob:0};
function drawScene(c){if(!c||!c.isConnected)return;const W=c.width,H=c.height,ctx=c.getContext('2d');const hr=new Date().getHours();const night=hr<6||hr>=20,dusk=!night&&(hr<8||hr>=17);
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,night?'#07060c':dusk?'#3a2440':'#5b8fc9');sky.addColorStop(1,night?'#1a1530':dusk?'#f2a03c':'#a9d0f0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  if(night){ctx.fillStyle='#fff';for(let i=0;i<40;i++){const sx=(i*73)%W,sy=(i*37)%(H*.6);if((animT+i)%40<36)ctx.fillRect(sx,sy,1,1)}ctx.fillStyle='#ece5cc';ctx.fillRect(W-40,16,12,12)}
  ctx.fillStyle=night?'#0f1a0c':'#3f7a34';ctx.fillRect(0,H-40,W,40);ctx.fillStyle=night?'#2a2440':'#8a7a5a';ctx.fillRect(0,H-20,W,20);
  const hm=HOMES[S.home],hi=img(hm.img);ctx.imageSmoothingEnabled=false;
  let sc=Math.min((W*.55)/hm.w,(H*.7)/hm.h);if(S.home===0)sc=Math.min(sc,2);const hw=hm.w*sc,hh=hm.h*sc;const hx=W/2-hw/2,hy=H-40-hh+(S.home===0?6:0);
  const tr=img('tree');if(tr.complete&&tr.naturalWidth){ctx.drawImage(tr,0,0,48,90,8,H-40-90*.8,48*.8,90*.8);ctx.drawImage(tr,0,0,48,90,W-50,H-40-90,48,90)}
  if(hi.complete&&hi.naturalWidth)ctx.drawImage(hi,0,0,hm.w,hm.h,hx,hy,hw,hh);
  if(S.home>=3){const tw=img('tower');if(tw.complete&&tw.naturalWidth)ctx.drawImage(tw,0,0,40,100,hx-44,H-40-100,40,100)}
  scene.t++;const bob=Math.sin(scene.t/14)*2;const ch=H*.5,cw=ch*.7;drawChar(ctx,W*.68-cw/2,H-20-ch+bob,cw,ch,Math.floor(scene.t/6));
  if(S.live){ctx.fillStyle='#b0303a';ctx.fillRect(6,6,54,14);ctx.fillStyle='#fff';ctx.font='8px "Press Start 2P",monospace';ctx.fillText('LIVE',14,17);ctx.fillRect(8,9,4,4)}
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,H-14,W,14);ctx.fillStyle='#ece5cc';ctx.font='8px "Press Start 2P",monospace';ctx.fillText(hm.name.toUpperCase()+'  ·  '+TIERS[tier()].name.toUpperCase()+'  ·  LV '+level(),6,H-4)}

/* ---------- Stream chat ---------- */
const NAMES=['xX_degen_Xx','mom_said_no','RedOrBlack','crashkid99','TonyTheShark','HenOfWallSt','1xBetty','chickenlord','plinko_pete','MinesweeperMike','bbq_bankroll','doordash_dan','ninety_nine_x','gm_gamba','sleepless_sal','loan_me_5','the_oracle_lol','VARhater','eggs_benedict','wheel_of_pain','keno_karen','holdmybeer','yolo_yusuf','limbo_lenny','broke_again_','hotstreakharry','LeicesterFan2016','mod_bot_3000','turbo_tilt','pigeon_wayne','Gower_St_Ghost','seine_quay_sam','rio_rooster','tokyo_arcade','ElliottWave','sandwichtime','big_wen','auntie_odds','dividend_dave','fomo_fiona','neon_nelly','pixelpunter','bust_a_move','casinoRoyaleWithCheese','stakeholder_stan','grandma_gamba'];
const EMO=['KEKW','POG','W','L','LULW','OMEGALUL','monkaS','Sadge','EZ','Pepega','COPIUM','GIGACHAD','PepeLaugh','catJAM','🐔','💀','🚀','🔥','🍀','💸'];
const em=()=>h('span',{class:'e'},pick(EMO));
const T={
  idle:['do mines','first time here, is this guy good?','go all in trust me','what site is this','my uncle owns the casino he says play red','bro has been up and down 4 times tonight','W stream','chat is cooked tonight','its not gambling if you win','99x incoming','he\'s gonna lose it all watch','this is better than my job','can we get a crash please','max bet or leave','how do i buy a house','the fruit machine sprite is from the terminal game btw','gm chat','math says stop. heart says bet.','is this real money','no, it\'s fake. everything here is fake.','you ever just lose $4k on dice and feel nothing','L + ratio + bust','plinko hits different at 3am','mods ban the guy saying red','if he hits this i\'m subscribing','touch grass streamer','the house always wins. the house is a bench.','POV: rent money','i have never seen a man lose this gracefully','what tier is the crown','big bets make big stories','stop listening to chat!!','listen to chat!!','someone donate so he can play','HIT THE HORSES','he said one more bet 40 minutes ago','variance is a social construct','statistically he\'s due. (he is not due)','bro the chain looks clean','buy the lodge PLEASE'],
  betSmall:['tiny bet lol','coward bet','scared money dont make money','$BET? thats a coffee','go bigger','ok ok fine','micro gamba'],
  betMid:['oh here we go','$BET bet 👀','LETS GO','ok hes serious','locked in','pray for him','sending it'],
  betBig:['BIG BET ALERT','HOLY $BET','HE IS ALL IN','my hands are sweating and its not even my money','NO WAY','THIS IS IT CHAT','GAMBA GAMBA GAMBA','if this misses the stream is over','DO IT','MAXXXXXXX','insane'],
  winSmall:['ez','W','tiny W','+$PROFIT nice','ok ok','again','let him cook','profit is profit'],
  winMid:['LETS GOOOO','W STREAMER','+$PROFIT!!!','HE HIT','PAY THE RENT','the arc is beginning','ok that was clean','SKILL','chat was right','NOW CASH OUT','never doubt the goat'],
  winBig:['HOLY','NO WAYYYYYYYY','+$PROFIT HOLY','I WAS HERE','CLIP IT','BIGGEST WIN OF THE STREAM','HE DID IT','RICH','BUY THE HOUSE','MY GUY','HISTORY','CASH OUT NOW LEAVE THE SITE','WHALE ALERT','I called it. check the vod.','GG','UNREAL'],
  loseSmall:['L','rip','Sadge','unlucky','rigged','classic','ok next','minus $LOST','it happens'],
  loseMid:['OOF','L STREAMER','-$LOST pain','told you','chat told you','rigged site','that hurt','tilt incoming','its over','rent','gambling awareness month','ok stop'],
  loseBig:['NOOOOOOOO','-$LOST DOWN THE DRAIN','HE LOST IT ALL','I CANT WATCH','brutal','end stream','this is the worst thing ive ever seen','tony is on the way','someone check on him','the bench awaits','F','F','F in chat','we are so back (we are not back)','rigged rigged rigged','VAR check that'],
  bust:['BUSTED','ITS OVER','F','F','F','the park bench arc','mom pick me up im scared','bro has $0','loan shark time','I TOLD HIM','pigeons incoming','gambling is a disease (goes to bet)','he will be back','unsub','sub for support','L','L','L','L'],
  loan:['TONY!!!!','not the loan shark','$600 friday or kneecaps','this is how it starts','borrow money to gamble, classic','TONY ARC','he owes tony now','pay him back bro','never pay him back bro'],
  buyhome:['HOUSE BOUGHT','HOMEOWNER','FROM THE BENCH TO THIS','W life','house tour when','is that the white house','property is the real gamble','he did it chat','mortgage free gamba','the pigeons are devastated'],
  sellhome:['he SOLD the house','pain','down bad','thats the gambling addiction speaking','selling the house to play dice is insane','someone stop him','rock bottom has a basement'],
  cashoutEarly:['CASHED AT $MULT LMAO','coward','paper hands','it went to $CRASH btw','so close','scared','ok at least you won','smart tbh','lol','1.2x andy'],
  cashoutLate:['GREEDY','it was right there','$MULT and you didnt take it','greed kills','gg','why','WHY DIDNT YOU CASH','pain','lol','you had it'],
  tilt:['hes tilting','TILT','ok log off','step away','go for a walk bro','you are chasing','chasing losses speedrun','deep breaths','this is the part of the vod where it gets bad','no more bets please','its a fake casino relax'],
  streak:['ON FIRE','STREAK','$N IN A ROW','hes heating up','hot hand','the dice are warm','unreal run','DONT STOP','ok now stop','clip it'],
  live:['hi!','yo','first','gamba time','lets gooo','whats the bankroll','hello from brazil','hello from tokyo','what are we playing','DICE DICE DICE','mines pls','sports?'],
  sports:['refs are blind','VAR','my parlay is cooked','the keeper is a fraud','told you about the injury','i had the other side','dagger','GOAL','WHAT A HIT','she\'s going','scenes','decision robbery','horse named after his ex lol'],
};
const DONOS=['go all in on red','buy the house pls','mines 24 mines trust','for the loan shark','stop playing crash','$ for the bench fund','from a fellow degen','play 1 more','pay tony','in memory of your bankroll','this is for the pigeons','max bet plinko high','max bet dice 98','put it on the hens','you remind me of my son'];
const Chat=(()=>{let el,box,viewersEl,hypeEl,timer,hype=0,users={},lastMsg=0,sportsMode=false,q=[];
  const user=n=>{if(!users[n]){const hue=(n.length*47+n.charCodeAt(0)*13)%360;users[n]={c:'hsl('+hue+',70%,70%)',b:R()<.06?'mod':R()<.1?'vip':R()<.3?'sub':''}}return users[n]};
  function say(name,parts,cls){if(!el)return;const u=user(name);const m=h('div',{class:'m'+(cls?' '+cls:'')});if(u.b)m.append(h('span',{class:'b '+u.b},u.b.toUpperCase()));m.append(h('span',{class:'u',style:'color:'+u.c},name+': '));for(const p of parts)m.append(p.nodeType?p:document.createTextNode(p));push(m)}
  function push(m){if(!el)return;const atBottom=el.scrollTop+el.clientHeight>el.scrollHeight-40;el.append(m);while(el.children.length>140)el.firstChild.remove();if(atBottom)el.scrollTop=el.scrollHeight}
  const sub=(s,v)=>s.replace('$BET',fmt(v.bet||0)).replace('$PROFIT',fmt(v.profit||0)).replace('$LOST',fmt(v.lost||0)).replace('$MULT',fx(v.mult||0)+'x').replace('$CRASH',fx(v.crash||0)+'x').replace('$N',v.n||0);
  function line(pool,v={}){const s=sub(pick(T[pool]||T.idle),v);const parts=[s];const r=R();if(r<.25)parts.push(' ',em());if(r<.08)parts.push(em(),em());if(R()<.1&&s.length<12)return[em(),em(),em()];return parts}
  function burst(pool,v={},n){if(!S.live)return;n=n||ri(3,6+Math.floor(hype*6));for(let i=0;i<n;i++)q.push({pool,v,at:Date.now()+i*ri(80,350)});if(pool.startsWith('win')||pool==='buyhome'||pool==='streak')bump(pool==='winBig'?.6:.3);if(pool.startsWith('lose')||pool==='bust')bump(pool==='bust'?.7:.25);if(pool==='betBig')bump(.4)}
  function bump(x){hype=clamp(hype+x,0,1)}
  function tick(){if(!S.live)return;const now=Date.now();
    // Viewers drift toward a target driven by followers and hype
    const target=S.followers*.4+hype*hype*500+S.viewers*.01;S.viewers=Math.max(1,Math.round(S.viewers+(target-S.viewers)*.03+(R()-.5)*Math.sqrt(S.viewers+1)));
    if(hype>.5&&R()<.004){S.followers+=ri(5,40)}hype=Math.max(0,hype-.006);
    viewersEl.textContent='● '+S.viewers.toLocaleString();hypeEl.style.width=(hype*100)+'%';
    while(q.length&&q[0].at<=now){const m=q.shift();say(pick(NAMES),line(m.pool,m.v))}
    // Ambient chat: rate scales with viewers and hype
    const rate=.015+Math.min(.5,S.viewers/400)+hype*.5;if(R()<rate){if(sportsMode&&R()<.4)say(pick(NAMES),line('sports'));else if(S.tiltCount>=4&&R()<.3)say(pick(NAMES),line('tilt'));else if(S.debt>0&&R()<.12)say(pick(NAMES),['pay tony ',em()]);else say(pick(NAMES),line('idle'))}
    if(R()<.0025+hype*.006+(S.donoGoal?.004:0)){const amt=pick([1,2,5,5,10,20,50,100].concat(S.donoGoal?[50,100]:[]));const d=h('div',{class:'m dono'},h('b',{},pick(NAMES)+' donated '+fmt(amt)+': '),S.donoGoal&&R()<.5?'for the '+S.donoGoal.what.toLowerCase():pick(DONOS));push(d);S.bank+=amt;S.donos+=amt;renderHud(amt);snd.coin();window.LifeDono&&LifeDono(amt)}
    if(R()<.0012+hype*.003){S.subs++;S.followers+=1;push(h('div',{class:'m sys'},pick(NAMES)+' just subscribed'+(R()<.3?' for '+ri(2,24)+' months':'')+'!'));S.bank+=5;window.LifeDono&&LifeDono(5)}
    if(R()<.0006){const n=ri(20,400);S.viewers+=n;S.followers+=Math.floor(n*.1);push(h('div',{class:'m sys'},pick(NAMES)+' is raiding with '+n+' viewers!'));burst('live',{},8);bump(.3)}
    if(now-lastMsg>4000&&R()<.02){say(pick(NAMES),[em(),em()])}
    if(S.viewers%100===0&&S.viewers>0&&R()<.3)push(h('div',{class:'m sys'},S.viewers+' viewers! '+pick(['stream is popping','welcome new chatters','say hi'])));
  }
  return{
    init(){el=$('chat');viewersEl=$('viewers');hypeEl=$('hypebar');box=$('chatdock');},
    start(){if(timer)return;S.viewers=Math.max(S.viewers,Math.round(S.followers*.3)+ri(2,9));hype=.3;push(h('div',{class:'m sys'},'Stream started. Fake money, real chat.'));for(let i=0;i<6;i++)q.push({pool:'live',v:{},at:Date.now()+i*300});timer=setInterval(tick,250)},
    stop(){clearInterval(timer);timer=null;if(el)push(h('div',{class:'m sys'},'Stream ended. '+(S.viewers||0)+' viewers at the end.'))},
    onBet(a){if(!S.live)return;const r=a/Math.max(1,S.bank+a);if(r>=.5||a>=5000)burst('betBig',{bet:a});else if(r>=.15||a>=500)burst('betMid',{bet:a},ri(2,4));else if(R()<.4)burst('betSmall',{bet:a},ri(1,2))},
    onResult(p,st,g,note){if(!S.live)return;const r=Math.abs(p)/Math.max(1,st);
      if(p>0){if(p>=Math.max(500,st*8)||p>=S.bank*.5)burst('winBig',{profit:p},ri(10,18));else if(p>=st*2||p>=200)burst('winMid',{profit:p},ri(4,8));else if(R()<.6)burst('winSmall',{profit:p},ri(1,3));if(S.streak>=4)burst('streak',{n:S.streak},ri(2,4))}
      else if(p<0){const lost=-p;if(lost>=2000||lost>=S.bank*.5)burst('loseBig',{lost},ri(8,14));else if(lost>=300)burst('loseMid',{lost},ri(3,6));else if(R()<.5)burst('loseSmall',{lost},ri(1,3));if(S.tiltCount>=4)burst('tilt',{},ri(2,4))}},
    burst,bump,sys(t){if(S.live)push(h('div',{class:'m sys'},'Streamer '+t))},
    sports(on){sportsMode=on},
    me(t){if(!el)return;const m=h('div',{class:'m'},h('span',{class:'b vip'},'YOU'),h('span',{class:'u',style:'color:#ffe08a'},'streamer: '),t);push(m);
      // chat reacts to you
      const l=t.toLowerCase();setTimeout(()=>{if(/all ?in|max/.test(l))burst('betBig',{},5);else if(/stop|done|last/.test(l))for(let i=0;i<4;i++)q.push({pool:'tilt',v:{},at:Date.now()+i*200});else if(/\?/.test(t))for(let i=0;i<3;i++)q.push({pool:'idle',v:{},at:Date.now()+i*300});else if(/hi|hello|yo/.test(l))for(let i=0;i<5;i++)q.push({pool:'live',v:{},at:Date.now()+i*150});else for(let i=0;i<2;i++)q.push({pool:'idle',v:{},at:Date.now()+i*400})},300)},
    hype:()=>hype};
})();
function toggleLive(on){S.live=on==null?!S.live:on;const b=$('livebtn');b.classList.toggle('on',S.live);b.innerHTML=S.live?'<span class="dot"></span>LIVE':'GO LIVE';$('chatdock').hidden=!S.live;if(S.live)Chat.start();else Chat.stop();save();snd.click()}

/* ---------- Shared bet controls ---------- */
let betAmt=10;
function betBar(onchange){const inp=h('input',{type:'number',id:'betamt',inputmode:'decimal',min:'0',step:'any',value:betAmt});inp.addEventListener('input',()=>{betAmt=+inp.value||0;onchange&&onchange()});
  const setv=v=>{betAmt=Math.max(0,Math.round(v*100)/100);inp.value=betAmt;onchange&&onchange()};
  const b=(t,f)=>h('button',{class:'sm',onclick:()=>{snd.click();f()}},t);
  const el=h('div',{class:'betbar'},h('span',{class:'lbl'},'Bet amount'),h('div',{class:'amt'},inp,b('½',()=>setv(betAmt/2)),b('2×',()=>setv(betAmt*2)),b('MAX',()=>setv(S.bank))),
    h('div',{class:'chips'},[10,50,100,500,1000].map(v=>b('$'+(v>=1000?v/1000+'K':v),()=>setv(v)))));
  return{el,get:()=>betAmt,set:setv}}
function resultBox(){return h('div',{class:'result',id:'res'},'PLACE A BET')}
function showRes(txt,win){const r=$('res');if(!r)return;r.textContent=txt;r.className='result'+(win===true?' win':win===false?' lose':'')}
function histRow(arr,f){const el=h('div',{class:'hist'});arr.slice(0,14).forEach(x=>el.append(f(x)));return el}
function gameHead(g){return h('div',{class:'head'},h('button',{class:'back',onclick:()=>go('lobby')},'◀ BACK'),h('h1',{},g.icon+' '+g.name),h('span',{class:'badge'},g.edge))}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const deck=()=>shuffle(SUITS.flatMap(s=>RANKS.map((r,i)=>({r,s,v:i+1}))));
const cardEl=(c,back)=>h('div',{class:'card'+(back?' back':(c.s==='♥'||c.s==='♦')?' r':'')},h('span',{},back?'':c.r),h('span',{class:'mid'},back?'':c.s),h('span',{style:'text-align:right'},back?'':c.r));

/* ---------- Games ---------- */
const GAMES=[];
const game=g=>GAMES.push(g);

// DICE
game({id:'dice',name:'Dice',icon:'🎲',sub:'roll over / under',edge:'1% edge',render(v){let over=true,target=50,busy=false,hist=[];const bb=betBar(upd);const slider=h('input',{type:'range',min:2,max:98,value:50,id:'dtarget'});slider.oninput=()=>{target=+slider.value;upd()};
  const info=h('div',{class:'grid3'});const roll=h('div',{style:'font-family:var(--disp);font-size:40px;text-align:center;line-height:1.3;min-height:52px',class:'tnum'},'--.--');
  const modeB=h('button',{onclick:()=>{over=!over;snd.click();upd()}},'ROLL OVER');const btn=h('button',{class:'gold big',onclick:play},'ROLL');
  function chance(){return over?(100-target):target}function mult(){return Math.floor(9900/chance())/100}
  function upd(){modeB.textContent=over?'ROLL OVER '+target:'ROLL UNDER '+target;info.replaceChildren(stat('Multiplier',fx(mult())+'x'),stat('Win chance',fx(chance())+'%'),stat('Payout',fmt(bb.get()*mult())))}
  async function play(){if(busy)return;const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;for(let i=0;i<10;i++){roll.textContent=fx(R()*100);snd.tick();await sleep(40)}const r=Math.floor(R()*10001)/100;const win=over?r>target:r<target;roll.textContent=fx(r);roll.style.color=win?'var(--green)':'var(--red2)';hist.unshift({r,win});settle(win?a*mult():0,a,'dice',fx(r)+(over?' over ':' under ')+target);showRes(win?'WIN +'+fmt(a*mult()-a):'LOSE -'+fmt(a),win);hb.replaceChildren(histRow(hist,x=>h('span',{class:x.win?'w':'l'},fx(x.r))));busy=false;btn.disabled=false}
  const hb=h('div');upd();v.append(this.wrap(roll,h('div',{class:'panel stack'},h('div',{class:'row between'},h('span',{class:'lbl'},'Target '+target),modeB),slider,info),bb.el,btn,resultBox(),hb))}});
const stat=(l,v)=>h('div',{class:'stat'},h('span',{class:'lbl'},l),h('span',{class:'v tnum'},v));
GAMES.forEach(g=>g.wrap=(...k)=>h('div',{class:'stack'},...k));

// LIMBO
game({id:'limbo',name:'Limbo',icon:'🚀',sub:'name your multiplier',edge:'1% edge',render(v){let busy=false,hist=[];const bb=betBar(upd);const tin=h('input',{type:'number',value:2,min:1.01,step:.01,inputmode:'decimal',id:'ltarget'});tin.oninput=upd;const big=h('div',{style:'font-family:var(--disp);font-size:40px;text-align:center;line-height:1.3;min-height:52px'},'1.00x');const info=h('div',{class:'grid2'});const btn=h('button',{class:'gold big',onclick:play},'BET');const hb=h('div');
  const tgt=()=>clamp(+tin.value||1.01,1.01,1e6);function upd(){info.replaceChildren(stat('Win chance',fx(99/tgt())+'%'),stat('Payout',fmt(bb.get()*tgt())))}
  async function play(){if(busy)return;const a=bb.get(),t=tgt();if(!stake(a))return;busy=true;btn.disabled=true;const u=R();const res=u<.01?1:Math.min(1e6,Math.floor(99/u)/100);let cur=1;const target=Math.min(res,t*1.5);for(let i=0;i<14;i++){cur=1+(target-1)*((i+1)/14);big.textContent=fx(cur)+'x';snd.tick();await sleep(35)}big.textContent=fx(res)+'x';const win=res>=t;big.style.color=win?'var(--green)':'var(--red2)';hist.unshift({res,win});settle(win?a*t:0,a,'limbo',fx(res)+'x vs '+fx(t)+'x');showRes(win?'WIN +'+fmt(a*t-a):'LOSE -'+fmt(a),win);hb.replaceChildren(histRow(hist,x=>h('span',{class:x.win?'w':'l'},fx(x.res)+'x')));busy=false;btn.disabled=false}
  upd();v.append(h('div',{class:'stack'},big,h('div',{class:'panel stack'},h('span',{class:'lbl'},'Target multiplier'),tin,info),bb.el,btn,resultBox(),hb))}});

// CRASH
game({id:'crash',name:'Crash',icon:'📈',sub:'cash out before it pops',edge:'1% edge',render(v){let state='idle',mult=1,crashAt=1,a=0,t0=0,raf,hist=S.crashHist||[];const bb=betBar();const cv=h('canvas',{class:'gcanvas',width:400,height:200});const num=h('div',{id:'crashnum'},'1.00x');const auto=h('input',{type:'number',value:'',placeholder:'auto cash out (x)',step:.01,min:1.01,inputmode:'decimal',id:'cauto'});const btn=h('button',{class:'gold big',onclick:act},'PLACE BET');const hb=h('div');const ticker=h('div',{class:'muted',style:'text-align:center;font-size:17px'});
  function draw(){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height;ctx.fillStyle='#0b0912';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#2a2440';for(let i=0;i<W;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,H);ctx.stroke()}for(let i=0;i<H;i+=40){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(W,i);ctx.stroke()}
    const el=(performance.now()-t0)/1000;const span=Math.max(6,el),ymax=Math.max(2,mult*1.1);ctx.strokeStyle=state==='boom'?'#ef5d75':state==='won'?'#5fd06a':'#f2c14e';ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<=W;x+=4){const tt=x/W*span;if(tt>el)break;const m=Math.pow(1.07,tt*(1+tt*.25));ctx.lineTo(x,H-(m-1)/(ymax-1)*(H-10))}ctx.stroke();
    const px=el/span*W,py=H-(mult-1)/(ymax-1)*(H-10);ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(px-4,py-4,8,8);
    if(state==='boom'){ctx.fillStyle='#ef5d75';ctx.font='12px "Press Start 2P"';ctx.fillText('CRASHED @ '+fx(crashAt)+'x',10,20)}}
  function loop(){const el=(performance.now()-t0)/1000;mult=Math.pow(1.07,el*(1+el*.25));if(mult>=crashAt){mult=crashAt;boom();return}num.textContent=fx(mult)+'x';const ac=+auto.value;if(state==='in'&&ac>=1.01&&mult>=ac)cashout(ac);if(Math.floor(el*10)%3===0)snd.tick();draw();raf=requestAnimationFrame(loop)}
  function boom(){state='boom';num.textContent=fx(crashAt)+'x';num.className='boom';snd.boom();vib(100);draw();hist.unshift(crashAt);hist.length=Math.min(hist.length,20);S.crashHist=hist;hb.replaceChildren(histRow(hist,x=>h('span',{class:x>=2?'w':'l'},fx(x)+'x')));if(a>0){settle(0,a,'crash','crashed @ '+fx(crashAt)+'x');showRes('CRASHED @ '+fx(crashAt)+'x  -'+fmt(a),false);a=0}btn.textContent='PLACE BET';btn.className='gold big';btn.disabled=false;ticker.textContent='next round when you bet'}
  function cashout(m){if(state!=='in')return;m=m||mult;state='won';num.className='won';const w=a*m;const chat=m<1.3?'cashoutEarly':null;settle(w,a,'crash','cashed @ '+fx(m)+'x');showRes('CASHED @ '+fx(m)+'x  +'+fmt(w-a),true);if(chat)setTimeout(()=>{Chat.burst(chat,{mult:m,crash:crashAt},4)},(crashAt-m)*300);a=0;btn.textContent='FLYING...';btn.disabled=true}
  function act(){if(state==='in'){cashout();return}if(state==='run')return;const amt=bb.get();if(!stake(amt))return;a=amt;const u=R();crashAt=u<.01?1:Math.min(1e6,Math.floor(99/u)/100);state='in';num.className='';t0=performance.now();btn.textContent='CASH OUT';btn.className='teal big';ticker.textContent='';cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
  hb.replaceChildren(histRow(hist,x=>h('span',{class:x>=2?'w':'l'},fx(x)+'x')));draw();v.append(h('div',{class:'stack'},num,cv,ticker,bb.el,h('div',{class:'row'},h('span',{class:'lbl'},'Auto'),auto),btn,resultBox(),h('span',{class:'lbl'},'Last crashes'),hb));
  this.cleanup=()=>cancelAnimationFrame(raf)}});

// MINES
game({id:'mines',name:'Mines',icon:'💣',sub:'find gems, dodge bombs',edge:'1% edge',render(v){let mines=3,board=null,open=0,a=0,alive=false;const bb=betBar();const grid=h('div',{class:'grid',style:'grid-template-columns:repeat(5,1fr);gap:5px'});const msel=h('input',{type:'range',min:1,max:24,value:3,id:'mcount'});const ml=h('span',{class:'lbl'},'Mines: 3');msel.oninput=()=>{mines=+msel.value;ml.textContent='Mines: '+mines};const info=h('div',{class:'grid2'});const btn=h('button',{class:'gold big',onclick:start},'START');
  const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};const mult=k=>k===0?1:Math.floor(99*C(25,k)/C(25-mines,k))/100;
  function upd(){info.replaceChildren(stat('Current',fx(mult(open))+'x · '+fmt(a*mult(open))),stat('Next gem',fx(mult(open+1))+'x'))}
  function render(reveal){grid.replaceChildren();for(let i=0;i<25;i++){const b=board&&board[i];const bt=h('button',{class:'mine'+(b&&b.open?(b.mine?' bomb':' gem'):reveal&&b&&b.mine?' bomb dim':reveal?' dim':''),disabled:!alive||(b&&b.open),onclick:()=>tap(i)},b&&(b.open||reveal)?(b.mine?'💣':'💎'):'');grid.append(bt)}}
  function start(){if(alive){const w=a*mult(open);alive=false;settle(w,a,'mines',open+' gems · '+fx(mult(open))+'x');showRes('CASHED '+fx(mult(open))+'x  +'+fmt(w-a),true);btn.textContent='START';btn.className='gold big';render(true);return}
    const amt=bb.get();if(!stake(amt))return;a=amt;open=0;board=Array.from({length:25},()=>({mine:false,open:false}));shuffle([...Array(25).keys()]).slice(0,mines).forEach(i=>board[i].mine=true);alive=true;btn.textContent='CASH OUT';btn.disabled=true;btn.className='teal big';msel.disabled=true;showRes('PICK A TILE');render();upd()}
  function tap(i){if(!alive||board[i].open)return;board[i].open=true;if(board[i].mine){alive=false;snd.boom();vib(120);settle(0,a,'mines','bomb after '+open+' gems');showRes('BOOM  -'+fmt(a),false);btn.textContent='START';btn.className='gold big';btn.disabled=false;msel.disabled=false;render(true);Chat.burst(open>=5?'loseMid':'loseSmall',{lost:a},3);return}
    open++;snd.coin();btn.disabled=false;upd();if(open===25-mines){start();return}render()}
  render();upd();v.append(h('div',{class:'stack'},grid,info,h('div',{class:'panel stack'},ml,msel),bb.el,btn,resultBox()))}});

// PLINKO
const PLINKO={8:{low:[5.6,2.1,1.1,1,.5,1,1.1,2.1,5.6],med:[13,3,1.3,.7,.4,.7,1.3,3,13],high:[29,4,1.5,.3,.2,.3,1.5,4,29]},12:{low:[10,3,1.6,1.4,1.1,1,.5,1,1.1,1.4,1.6,3,10],med:[33,11,4,2,1.1,.6,.3,.6,1.1,2,4,11,33],high:[170,24,8.1,2,.7,.2,.2,.2,.7,2,8.1,24,170]},16:{low:[16,9,2,1.4,1.4,1.2,1.1,1,.5,1,1.1,1.2,1.4,1.4,2,9,16],med:[110,41,10,5,3,1.5,1,.5,.3,.5,1,1.5,3,5,10,41,110],high:[1000,130,26,9,4,2,.2,.2,.2,.2,.2,2,4,9,26,130,1000]}};
game({id:'plinko',name:'Plinko',icon:'🔻',sub:'drop the ball',edge:'~1% edge',render(v){let rows=16,risk='med',balls=[],raf;const bb=betBar();const cv=h('canvas',{class:'gcanvas',width:400,height:420});const rowB=[8,12,16].map(r=>h('button',{class:'sm'+(r===rows?' sel':''),onclick:e=>{rows=r;rowB.forEach(b=>b.classList.toggle('sel',+b.textContent===r));snd.click();draw()}},r));const riskB=['low','med','high'].map(r=>h('button',{class:'sm'+(r===risk?' sel':''),onclick:()=>{risk=r;riskB.forEach(b=>b.classList.toggle('sel',b.textContent.toLowerCase()===r));snd.click();draw()}},r.toUpperCase()));const btn=h('button',{class:'gold big',onclick:drop},'DROP');const hb=h('div');let hist=[];
  const geo=()=>{const W=cv.width,H=cv.height;const gap=Math.min(W/(rows+2),(H-60)/(rows+1));return{W,H,gap,top:30,left:W/2}};
  function pegPos(r,i){const g=geo();return{x:g.left+(i-r/2)*g.gap,y:g.top+r*g.gap}}
  function draw(){const ctx=cv.getContext('2d'),{W,H,gap}=geo();ctx.fillStyle='#0b0912';ctx.fillRect(0,0,W,H);ctx.fillStyle='#8d86a3';for(let r=0;r<rows;r++)for(let i=0;i<=r+2;i++){const p=pegPos(r,i-1);ctx.fillRect(p.x-2,p.y-2,4,4)}
    const pays=PLINKO[rows][risk];const bw=gap*.9;const by=geo().top+rows*gap+4;pays.forEach((m,i)=>{const p=pegPos(rows,i-.5);const hue=m>=10?'#ef5d75':m>=2?'#f2a03c':m>=1?'#f2c14e':'#58d6c9';ctx.fillStyle=hue;ctx.fillRect(p.x-bw/2,by,bw,22);ctx.fillStyle='#07060c';ctx.font=(gap>24?8:gap>18?6:5)+'px "Press Start 2P"';ctx.textAlign='center';ctx.fillText(m>=100?m:m>=10?fx(m,0):fx(m,m%1?1:0),p.x,by+15)});
    ctx.fillStyle='#ffe08a';balls.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,5,0,7);ctx.fill()})}
  function step(){const{gap}=geo();let any=false;balls=balls.filter(b=>{if(b.done)return false;any=true;const tr=b.r>=rows?null:pegPos(b.r+1,b.path[b.r]-.5);const target=tr||pegPos(rows,b.path[rows-1]+(b.path.length>rows?b.path[rows]:0)-.5);b.t+=.12;const sx=b.sx,sy=b.sy;b.x=sx+(target.x-sx)*b.t;b.y=sy+(target.y-sy)*b.t-Math.sin(b.t*Math.PI)*gap*.4;if(b.t>=1){b.r++;b.sx=target.x;b.sy=target.y;b.t=0;snd.tick();if(b.r>rows){b.done=true;land(b)}}return true});draw();if(any)raf=requestAnimationFrame(step)}
  function land(b){const slot=b.path.filter(x=>x===1).length;const m=PLINKO[rows][risk][slot];const w=b.a*m;settle(w,b.a,'plinko',fx(m,1)+'x');showRes((m>=1?'HIT ':'LANDED ')+fx(m,m%1?1:0)+'x  '+(w>=b.a?'+':'')+fmt(w-b.a),w>b.a?true:w<b.a?false:null);hist.unshift(m);hb.replaceChildren(histRow(hist,x=>h('span',{class:x>=1?'w':'l'},fx(x,1)+'x')))}
  function drop(){const a=bb.get();if(!stake(a))return;const path=Array.from({length:rows},()=>R()<.5?0:1);const p0=pegPos(0,.5);const b={a,path,r:0,t:0,sx:geo().left,sy:6,x:geo().left,y:6};b.sx=geo().left;balls.push(b);if(balls.length===1){cancelAnimationFrame(raf);raf=requestAnimationFrame(step)}}
  draw();v.append(h('div',{class:'stack'},cv,h('div',{class:'row between'},h('div',{class:'row'},h('span',{class:'lbl'},'Rows'),...rowB),h('div',{class:'row'},h('span',{class:'lbl'},'Risk'),...riskB)),bb.el,btn,resultBox(),hb));this.cleanup=()=>cancelAnimationFrame(raf)}});

// KENO (40 numbers, pick up to 10, draw 10). Payouts are computed so the RTP sits near 96%.
const kenoTable=(()=>{const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};const t={};for(let p=1;p<=10;p++){const probs=[];for(let k=0;k<=p;k++)probs[k]=C(p,k)*C(40-p,10-k)/C(40,10);const kmin=p<=2?p:p<=5?Math.ceil(p/2):Math.ceil(p*.45);let raw=[];for(let k=0;k<=p;k++)raw[k]=k>=kmin?Math.pow(1/probs[k],.82):0;let ev=raw.reduce((s,m,k)=>s+m*probs[k],0);t[p]=raw.map(m=>+(m*.96/ev).toFixed(m*.96/ev<10?2:0))}return t})();
game({id:'keno',name:'Keno',icon:'🔢',sub:'pick 1-10 numbers',edge:'4% edge',render(v){let picks=new Set(),drawn=new Set(),hits=new Set(),busy=false;const bb=betBar();const grid=h('div',{class:'grid',style:'grid-template-columns:repeat(8,1fr);gap:4px'});const pay=h('div',{class:'hist'});const btn=h('button',{class:'gold big',onclick:play},'PLAY');
  function render(){grid.replaceChildren();for(let i=1;i<=40;i++)grid.append(h('button',{class:'keno'+(hits.has(i)?' hit':picks.has(i)?' pick':drawn.has(i)?' miss':''),disabled:busy,onclick:()=>{if(picks.has(i))picks.delete(i);else if(picks.size<10)picks.add(i);else toast('MAX 10');drawn.clear();hits.clear();snd.click();render()}},i));
    pay.replaceChildren();const t=kenoTable[picks.size];if(t)t.forEach((m,k)=>{if(m>0)pay.append(h('span',{class:hits.size===k&&drawn.size?'w':''},k+' hit: '+m+'x'))})}
  async function play(){if(busy)return;if(!picks.size)return toast('PICK SOME NUMBERS');const a=bb.get();if(!stake(a))return;busy=true;drawn.clear();hits.clear();const d=shuffle([...Array(40).keys()].map(x=>x+1)).slice(0,10);for(const n of d){drawn.add(n);if(picks.has(n)){hits.add(n);snd.coin()}else snd.tick();render();await sleep(160)}const m=kenoTable[picks.size][hits.size]||0;const w=a*m;settle(w,a,'keno',hits.size+'/'+picks.size+' hits');showRes(hits.size+' HITS · '+m+'x  '+(w>=a?'+':'')+fmt(w-a),w>a?true:w<a?false:null);busy=false;render()}
  render();v.append(h('div',{class:'stack'},grid,h('div',{class:'row between'},h('span',{class:'lbl'},'Picked '+picks.size+'/10'),h('button',{class:'sm',onclick:()=>{picks.clear();drawn.clear();hits.clear();render()}},'CLEAR')),pay,bb.el,btn,resultBox()))}});

// WHEEL
const WHEEL={low:[1.5,1.2,1.2,1.2,0,1.2,1.2,1.2,1.2,0],med:[0,1.9,0,1.5,0,2,0,1.5,0,3],high:[0,0,0,0,9.9,0,0,0,0,0]};
game({id:'wheel',name:'Wheel',icon:'🎡',sub:'spin for a multiplier',edge:'~1% edge',render(v){let risk='low',ang=0,busy=false,raf;const bb=betBar();const cv=h('canvas',{class:'gcanvas',width:300,height:300,style:'max-width:300px;margin:0 auto'});const riskB=['low','med','high'].map(r=>h('button',{class:'sm'+(r===risk?' sel':''),onclick:()=>{if(busy)return;risk=r;riskB.forEach(b=>b.classList.toggle('sel',b.textContent.toLowerCase()===r));snd.click();draw()}},r.toUpperCase()));const btn=h('button',{class:'gold big',onclick:spin},'SPIN');const big=h('div',{style:'font-family:var(--disp);font-size:28px;text-align:center;min-height:40px'},'');
  function draw(){const ctx=cv.getContext('2d'),segs=WHEEL[risk],n=segs.length,cx=150,cy=150,r=130;ctx.fillStyle='#0b0912';ctx.fillRect(0,0,300,300);segs.forEach((m,i)=>{const a0=ang+i/n*Math.PI*2,a1=ang+(i+1)/n*Math.PI*2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,r,a0,a1);ctx.closePath();ctx.fillStyle=m===0?'#2a2440':m>=3?'#ef5d75':m>=1.5?'#f2a03c':'#f2c14e';ctx.fill();ctx.strokeStyle='#07060c';ctx.lineWidth=3;ctx.stroke();ctx.save();ctx.translate(cx,cy);ctx.rotate((a0+a1)/2);ctx.fillStyle='#07060c';ctx.font='10px "Press Start 2P"';ctx.textAlign='right';ctx.fillText(m+'x',r-10,4);ctx.restore()});ctx.fillStyle='#ece5cc';ctx.beginPath();ctx.moveTo(cx,cy-r-2);ctx.lineTo(cx-10,cy-r-18);ctx.lineTo(cx+10,cy-r-18);ctx.fill();ctx.fillStyle='#14101c';ctx.beginPath();ctx.arc(cx,cy,18,0,7);ctx.fill()}
  function spin(){if(busy)return;const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;const segs=WHEEL[risk],n=segs.length,idx=Math.floor(R()*n);const final=-Math.PI/2-(idx+.5)/n*Math.PI*2+Math.PI*2*(5+ri(0,2));const start=ang%(Math.PI*2),t0=performance.now(),dur=3200;let lastTick=0;
    (function f(){const t=clamp((performance.now()-t0)/dur,0,1);const e=1-Math.pow(1-t,3);ang=start+(final-start)*e;const seg=Math.floor(ang/(Math.PI*2/n));if(seg!==lastTick){snd.tick();lastTick=seg}draw();if(t<1)raf=requestAnimationFrame(f);else{const m=segs[idx];const w=a*m;big.textContent=m+'x';big.style.color=m>=1?'var(--green)':'var(--red2)';settle(w,a,'wheel',m+'x');showRes(m+'x  '+(w>=a?'+':'')+fmt(w-a),w>a?true:w<a?false:null);busy=false;btn.disabled=false}})()}
  draw();v.append(h('div',{class:'stack'},cv,big,h('div',{class:'row',style:'justify-content:center'},h('span',{class:'lbl'},'Risk'),...riskB),bb.el,btn,resultBox()));this.cleanup=()=>cancelAnimationFrame(raf)}});

// HILO
game({id:'hilo',name:'HiLo',icon:'🃏',sub:'higher or lower',edge:'1% edge',render(v){let d,cur,a=0,mult=1,alive=false,hist=[];const bb=betBar();const cards=h('div',{class:'cardz',style:'justify-content:center;min-height:80px'});const info=h('div',{class:'grid2'});const hiB=h('button',{class:'teal',onclick:()=>guess(true)},'HIGHER');const loB=h('button',{class:'red',onclick:()=>guess(false)},'LOWER');const skipB=h('button',{class:'sm',onclick:skip},'SKIP CARD');const btn=h('button',{class:'gold big',onclick:start},'START');
  const pHi=()=>cur.v===13?1:(13-cur.v)/13;const pLo=()=>cur.v===1?1:(cur.v-1)/13;const mHi=()=>cur.v===13?1:Math.floor(99/((13-cur.v)/13*100)*100)/100;const mLo=()=>cur.v===1?1:Math.floor(99/((cur.v-1)/13*100)*100)/100;
  function upd(){hiB.textContent=(cur.v===13?'SAME/LOWER':'HIGHER')+' '+fx(cur.v===13?mLo():mHi())+'x';loB.textContent=(cur.v===1?'SAME/HIGHER':'LOWER')+' '+fx(cur.v===1?mHi():mLo())+'x';info.replaceChildren(stat('Multiplier',fx(mult)+'x'),stat('Cash out',fmt(a*mult)));hiB.disabled=loB.disabled=skipB.disabled=!alive;btn.disabled=!alive&&false}
  function show(){cards.replaceChildren(...hist.slice(-4).map(c=>cardEl(c)),cardEl(cur));cards.lastChild.style.outline='3px solid var(--gold)'}
  function start(){if(alive){const w=a*mult;alive=false;settle(w,a,'hilo',fx(mult)+'x');showRes('CASHED '+fx(mult)+'x  +'+fmt(w-a),true);btn.textContent='START';btn.className='gold big';upd();return}const amt=bb.get();if(!stake(amt))return;a=amt;mult=1;d=deck();cur=d.pop();hist=[];alive=true;btn.textContent='CASH OUT';btn.className='teal big';btn.disabled=true;showRes('HIGHER OR LOWER?');show();upd()}
  function guess(hi){if(!alive)return;if(cur.v===13)hi=!hi;if(cur.v===1&&!hi)hi=true;const nxt=d.pop();let ok;let m;if(cur.v===13){ok=nxt.v<=13;m=mLo()}else if(cur.v===1){ok=nxt.v>=1;m=mHi()}else if(hi){ok=nxt.v>cur.v;m=mHi()}else{ok=nxt.v<cur.v;m=mLo()}
    if(cur.v===13||cur.v===1){ok=hi?nxt.v<=cur.v:nxt.v>=cur.v}
    hist.push(cur);cur=nxt;show();if(!ok){alive=false;settle(0,a,'hilo','wrong after '+fx(mult)+'x');showRes('WRONG  -'+fmt(a),false);btn.textContent='START';btn.className='gold big';upd();snd.lose();return}mult=Math.round(mult*m*100)/100;snd.coin();btn.disabled=false;if(d.length<5){start()}upd()}
  function skip(){if(!alive)return;hist.push(cur);cur=d.pop();show();snd.click()}
  cur={r:'?',s:'',v:7};cards.append(cardEl(cur,true));upd();hiB.textContent='HIGHER';loB.textContent='LOWER';v.append(h('div',{class:'stack'},cards,h('div',{class:'grid2'},hiB,loB),h('div',{class:'row between'},info,skipB),bb.el,btn,resultBox()))}});

// BLACKJACK
game({id:'blackjack',name:'Blackjack',icon:'🂡',sub:'beat the dealer to 21',edge:'~0.5% edge',render(v){let d,pl,dl,a=0,alive=false,doubled=false;const bb=betBar();const dEl=h('div',{class:'cardz'}),pEl=h('div',{class:'cardz'});const dS=h('span',{class:'lbl'},'Dealer'),pS=h('span',{class:'lbl'},'You');const hit=h('button',{class:'teal',onclick:()=>act('hit')},'HIT'),stand=h('button',{onclick:()=>act('stand')},'STAND'),dbl=h('button',{class:'gold',onclick:()=>act('double')},'DOUBLE');const btn=h('button',{class:'gold big',onclick:deal},'DEAL');
  const val=hd=>{let s=0,ac=0;for(const c of hd){s+=c.v>10?10:c.v;if(c.v===1)ac++}while(s<=11&&ac>0){s+=10;ac--}return s};const bj=hd=>hd.length===2&&val(hd)===21;
  function show(hide){dEl.replaceChildren(...dl.map((c,i)=>cardEl(c,hide&&i===1)));pEl.replaceChildren(...pl.map(c=>cardEl(c)));dS.textContent='Dealer '+(hide?(dl[0].v>10?10:dl[0].v===1?11:dl[0].v):val(dl));pS.textContent='You '+val(pl);hit.disabled=stand.disabled=!alive;dbl.disabled=!alive||pl.length!==2||S.bank<a}
  function deal(){const amt=bb.get();if(!stake(amt))return;a=amt;doubled=false;d=deck();pl=[d.pop(),d.pop()];dl=[d.pop(),d.pop()];alive=true;btn.disabled=true;showRes('HIT OR STAND');show(true);if(bj(pl)||bj(dl))finish()}
  async function act(k){if(!alive)return;snd.click();if(k==='double'){if(!stake(a))return;a*=2;doubled=true;pl.push(d.pop());show(true);if(val(pl)>21)return finish();return finish()}if(k==='hit'){pl.push(d.pop());show(true);if(val(pl)>21)return finish();if(val(pl)===21)return finish();return}finish()}
  async function finish(){alive=false;show(true);await sleep(300);show(false);if(!bj(pl)&&val(pl)<=21){while(val(dl)<17){await sleep(400);dl.push(d.pop());show(false);snd.tick()}}
    const p=val(pl),q=val(dl);let w,txt;if(bj(pl)&&!bj(dl)){w=a*2.5;txt='BLACKJACK! +'+fmt(a*1.5)}else if(bj(dl)&&!bj(pl)){w=0;txt='DEALER BLACKJACK -'+fmt(a)}else if(p>21){w=0;txt='BUST -'+fmt(a)}else if(q>21){w=a*2;txt='DEALER BUSTS +'+fmt(a)}else if(p>q){w=a*2;txt='WIN +'+fmt(a)}else if(p<q){w=0;txt='LOSE -'+fmt(a)}else{w=a;txt='PUSH'}
    settle(w,a,'blackjack',p+' vs '+q);showRes(txt,w>a?true:w<a?false:null);btn.disabled=false;show(false)}
  pl=[];dl=[];dEl.append(cardEl(null,true),cardEl(null,true));pEl.append(cardEl(null,true),cardEl(null,true));v.append(h('div',{class:'stack'},h('div',{class:'panel stack'},dS,dEl,pS,pEl),h('div',{class:'grid3'},hit,stand,dbl),bb.el,btn,resultBox()));hit.disabled=stand.disabled=dbl.disabled=true}});

// ROULETTE (European)
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
game({id:'roulette',name:'Roulette',icon:'🎯',sub:'single zero',edge:'2.7% edge',render(v){let sel=null,busy=false,hist=[];const bb=betBar();const ball=h('div',{style:'font-family:var(--disp);font-size:34px;text-align:center;min-height:46px;line-height:1.3'},'--');const outs=[['red','RED',2],['black','BLACK',2],['odd','ODD',2],['even','EVEN',2],['low','1-18',2],['high','19-36',2],['d1','1st 12',3],['d2','2nd 12',3],['d3','3rd 12',3]];
  const grid=h('div',{class:'grid',style:'grid-template-columns:repeat(6,1fr);gap:4px'});const ob=h('div',{class:'grid3'});const btn=h('button',{class:'gold big',onclick:spin},'SPIN');const hb=h('div');const pickL=h('span',{class:'lbl'},'Pick a bet');
  function render(){grid.replaceChildren(h('button',{class:'num grn'+(sel==='n0'?' sel':''),style:'grid-column:span 6',onclick:()=>choose('n0','0',36)},'0'));for(let i=1;i<=36;i++)grid.append(h('button',{class:'num '+(REDS.has(i)?'redn':'blkn')+(sel==='n'+i?' sel':''),onclick:()=>choose('n'+i,String(i),36)},i));ob.replaceChildren(...outs.map(o=>h('button',{class:'sm'+(sel===o[0]?' sel':''),onclick:()=>choose(o[0],o[1],o[2])},o[1]+' '+o[2]+'x')))}
  let selName='',selMult=0;function choose(k,n,m){sel=k;selName=n;selMult=m;pickL.textContent='Bet: '+n+' ('+m+'x)';snd.click();render()}
  const wins=(k,n)=>k==='red'?REDS.has(n):k==='black'?n>0&&!REDS.has(n):k==='odd'?n%2===1:k==='even'?n>0&&n%2===0:k==='low'?n>=1&&n<=18:k==='high'?n>=19:k==='d1'?n>=1&&n<=12:k==='d2'?n>=13&&n<=24:k==='d3'?n>=25:k==='n'+n;
  async function spin(){if(busy)return;if(!sel)return toast('PICK A BET');const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;for(let i=0;i<18;i++){const n=ri(0,36);ball.textContent=n;ball.style.color=n===0?'var(--green)':REDS.has(n)?'var(--red2)':'var(--fg)';snd.tick();await sleep(40+i*12)}const n=ri(0,36);ball.textContent=n;ball.style.color=n===0?'var(--green)':REDS.has(n)?'var(--red2)':'var(--fg)';const win=wins(sel,n);hist.unshift(n);hb.replaceChildren(histRow(hist,x=>h('span',{style:'color:'+(x===0?'var(--green)':REDS.has(x)?'var(--red2)':'var(--fg)')},x)));settle(win?a*selMult:0,a,'roulette',n+' · '+selName);showRes((win?'WIN +'+fmt(a*selMult-a):'LOSE -'+fmt(a))+' · '+n,win);busy=false;btn.disabled=false}
  render();v.append(h('div',{class:'stack'},ball,grid,ob,pickL,bb.el,btn,resultBox(),hb))}});

// SLOTS (3 reels; the fruit machine from the Hindsight bar)
const SYM=[['🍒',30,3],['🍋',24,4],['🔔',16,6],['BAR',12,10],['🐔',8,15],['💎',6,25],['7',4,50]];
game({id:'slots',name:'Slots',icon:'🎰',sub:'the bar fruit machine',edge:'~5% edge',render(v){let busy=false;const bb=betBar();const reels=[0,1,2].map(()=>h('div',{class:'reel'},'🐔'));const btn=h('button',{class:'gold big',onclick:spin},'SPIN');const art=h('img',{src:'art/fruit_machine.png',alt:'',style:'height:72px;width:auto'});
  const roll=()=>{const tot=SYM.reduce((s,x)=>s+x[1],0);let r=R()*tot;for(const s of SYM){r-=s[1];if(r<0)return s}return SYM[0]};
  async function spin(){if(busy)return;const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;const out=[roll(),roll(),roll()];reels.forEach(r=>r.classList.add('spin'));for(let i=0;i<3;i++){for(let k=0;k<8+i*4;k++){reels[i].textContent=pick(SYM)[0];snd.tick();await sleep(50)}reels[i].textContent=out[i][0];reels[i].classList.remove('spin');snd.click()}
    let m=0;if(out[0][0]===out[1][0]&&out[1][0]===out[2][0])m=out[0][2];else{const ch=out.filter(s=>s[0]==='🍒').length;if(ch===2)m=1.5;else if(ch===1)m=.5;const hens=out.filter(s=>s[0]==='🐔').length;if(hens===2)m=Math.max(m,2)}
    const w=a*m;settle(w,a,'slots',out.map(s=>s[0]).join(' '));showRes(m>0?(m>=10?'JACKPOT ':'')+m+'x  '+(w>=a?'+':'')+fmt(w-a):'NO LUCK -'+fmt(a),w>a?true:w<a?false:null);busy=false;btn.disabled=false}
  v.append(h('div',{class:'stack'},h('div',{class:'row',style:'justify-content:center;gap:16px'},art,h('div',{class:'reels'},...reels)),h('div',{class:'hist'},...SYM.map(s=>h('span',{},s[0]+s[0]+s[0]+' '+s[2]+'x')),h('span',{},'🐔🐔 2x'),h('span',{},'🍒🍒 1.5x'),h('span',{},'🍒 0.5x')),bb.el,btn,resultBox()))}});

// COINFLIP
game({id:'coin',name:'Coin Flip',icon:'🪙',sub:'heads or tails, 1.98x',edge:'1% edge',render(v){let side='H',busy=false,hist=[];const bb=betBar();const coin=h('div',{style:'font-family:var(--disp);font-size:44px;text-align:center;min-height:60px;line-height:1.3'},'🪙');const hB=h('button',{class:'sel',onclick:()=>{side='H';hB.classList.add('sel');tB.classList.remove('sel');snd.click()}},'HEADS'),tB=h('button',{onclick:()=>{side='T';tB.classList.add('sel');hB.classList.remove('sel');snd.click()}},'TAILS');const btn=h('button',{class:'gold big',onclick:flip},'FLIP');const hb=h('div');
  async function flip(){if(busy)return;const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;for(let i=0;i<10;i++){coin.textContent=i%2?'🐔':'👑';snd.tick();await sleep(60)}const r=R()<.5?'H':'T';coin.textContent=r==='H'?'👑':'🐔';const win=r===side;hist.unshift(r);hb.replaceChildren(histRow(hist,x=>h('span',{},x==='H'?'👑':'🐔')));settle(win?a*1.98:0,a,'coin',r==='H'?'heads':'tails');showRes(win?'WIN +'+fmt(a*.98):'LOSE -'+fmt(a),win);busy=false;btn.disabled=false}
  v.append(h('div',{class:'stack'},coin,h('p',{class:'muted',style:'text-align:center'},'👑 heads · 🐔 tails'),h('div',{class:'grid2'},hB,tB),bb.el,btn,resultBox(),hb))}});

// DRAGON TOWER
game({id:'tower',name:'Dragon Tower',icon:'🐉',sub:'climb 9 floors',edge:'1% edge',render(v){let diff=4,row=0,a=0,alive=false,traps=[];const bb=betBar();const tw=h('div',{class:'twr'});const info=h('div',{class:'grid2'});const diffB=[[4,'EASY'],[3,'MED'],[2,'HARD']].map(([n,l])=>h('button',{class:'sm'+(n===diff?' sel':''),onclick:()=>{if(alive)return;diff=n;diffB.forEach(b=>b.classList.toggle('sel',b.textContent===l));snd.click();render()}},l));const btn=h('button',{class:'gold big',onclick:start},'START');
  const mult=r=>Math.floor(99*Math.pow(diff/(diff-1),r))/100;
  function render(){tw.style.setProperty('--c',diff);tw.replaceChildren();for(let r=8;r>=0;r--)for(let c=0;c<diff;c++){const t=traps[r],done=r<row,cur=r===row&&alive;let cls='';if(done)cls=t.pickC===c?(t.trap===c?' bad':' ok'):'';if(!alive&&t&&t.reveal)cls=t.trap===c?' bad':(t.pickC===c?' ok':'');if(cur)cls+=' cur';tw.append(h('button',{class:cls.trim(),disabled:!cur,onclick:()=>step(c)},done||(!alive&&t&&t.reveal)?(t.trap===c?'🔥':'🥚'):cur?'?':''))}info.replaceChildren(stat('Floor',row+'/9 · '+fx(mult(row))+'x'),stat('Next',fx(mult(row+1))+'x'))}
  function start(){if(alive){const w=a*mult(row);alive=false;traps.forEach(t=>t.reveal=true);settle(w,a,'tower','floor '+row+' · '+fx(mult(row))+'x');showRes('CASHED '+fx(mult(row))+'x  +'+fmt(w-a),true);btn.textContent='START';btn.className='gold big';render();return}const amt=bb.get();if(!stake(amt))return;a=amt;row=0;traps=Array.from({length:9},()=>({trap:ri(0,diff-1),pickC:-1,reveal:false}));alive=true;btn.textContent='CASH OUT';btn.className='teal big';btn.disabled=true;showRes('PICK A TILE ON FLOOR 1');render()}
  function step(c){const t=traps[row];t.pickC=c;if(t.trap===c){alive=false;traps.forEach(x=>x.reveal=true);snd.boom();vib(120);settle(0,a,'tower','dragon on floor '+(row+1));showRes('🔥 BURNED ON FLOOR '+(row+1)+'  -'+fmt(a),false);btn.textContent='START';btn.className='gold big';btn.disabled=false;render();return}row++;snd.coin();btn.disabled=false;if(row===9){start();return}render()}
  render();v.append(h('div',{class:'stack'},tw,info,h('div',{class:'row',style:'justify-content:center'},h('span',{class:'lbl'},'Difficulty'),...diffB),bb.el,btn,resultBox()))}});

// BACCARAT
game({id:'baccarat',name:'Baccarat',icon:'🀄',sub:'player · banker · tie',edge:'1.1% edge',render(v){let side='P',busy=false;const bb=betBar();const pEl=h('div',{class:'cardz'}),bEl=h('div',{class:'cardz'});const pS=h('span',{class:'lbl'},'Player'),bS=h('span',{class:'lbl'},'Banker');const sides=[['P','PLAYER 2x'],['B','BANKER 1.95x'],['T','TIE 9x']].map(([k,l])=>h('button',{class:'sm'+(k===side?' sel':''),onclick:()=>{side=k;sides.forEach(b=>b.classList.toggle('sel',b.textContent===l));snd.click()}},l));const btn=h('button',{class:'gold big',onclick:deal},'DEAL');
  const pts=hd=>hd.reduce((s,c)=>s+(c.v>=10?0:c.v),0)%10;
  async function deal(){if(busy)return;const a=bb.get();if(!stake(a))return;busy=true;btn.disabled=true;const d=deck();const p=[d.pop(),d.pop()],b=[d.pop(),d.pop()];const show=()=>{pEl.replaceChildren(...p.map(c=>cardEl(c)));bEl.replaceChildren(...b.map(c=>cardEl(c)));pS.textContent='Player '+pts(p);bS.textContent='Banker '+pts(b)};show();await sleep(500);
    if(pts(p)<8&&pts(b)<8){let p3=null;if(pts(p)<=5){p3=d.pop();p.push(p3);show();snd.tick();await sleep(400)}const bp=pts(b);let draw=false;if(p3===null)draw=bp<=5;else{const t=p3.v>=10?0:p3.v;draw=bp<=2||(bp===3&&t!==8)||(bp===4&&t>=2&&t<=7)||(bp===5&&t>=4&&t<=7)||(bp===6&&(t===6||t===7))}if(draw){b.push(d.pop());show();snd.tick();await sleep(400)}}
    const pp=pts(p),bb2=pts(b);const res=pp>bb2?'P':bb2>pp?'B':'T';let w=0;if(res===side)w=side==='P'?a*2:side==='B'?a*1.95:a*9;else if(res==='T'&&side!=='T')w=a;settle(w,a,'baccarat',pp+' vs '+bb2+' · '+(res==='P'?'player':res==='B'?'banker':'tie'));showRes((res==='T'?'TIE':res==='P'?'PLAYER WINS':'BANKER WINS')+'  '+(w>=a?'+':'')+fmt(w-a),w>a?true:w<a?false:null);busy=false;btn.disabled=false}
  pEl.append(cardEl(null,true),cardEl(null,true));bEl.append(cardEl(null,true),cardEl(null,true));v.append(h('div',{class:'stack'},h('div',{class:'panel stack'},pS,pEl,bS,bEl),h('div',{class:'grid3'},...sides),bb.el,btn,resultBox()))}});

/* ---------- Sports ---------- */
// Every event has a hidden true probability. The book prices it with a margin and noise. "Intel" lines leak
// a noisy, sometimes fake, version of that hidden lean. You still have to gamble.
const TEAMS=['Barnet Hens','Rio Roosters','Tokyo Arcade FC','Seine Quay Utd','Elite Woods Owls','Gower St Academicals','High Barnet Town','Malet Street Rovers','White House Eagles','Tech Quarter City','Independent Theatre AFC','Scala Wanderers'];
const FIGHTERS=['"The Hen" Hernandez','Boba "Knockout" Kowalski','Stone Owl Olsen','Lantern Lee','Rio "Rooster" Ramos','Chenies "Hammer" Hill','Tokyo Tanaka','Quay "Quiet" Quinn','Big Barnet Bellamy','Vanbrugh "The Vicar" Vance'];
const HORSES=['Hindsight Is 2020','Gamblers Fallacy','Due Any Minute','Rent Money','Tony\'s Revenge','Dead Cert','Pigeon Express','Fruit Machine','Boba Tea','Final Update','Sure Thing','Variance'];
const INTEL={wire:.78,forum:.55,chat:.4};
function hint(ev,side,real){const srcs=['wire','forum','chat'];const src=pick(srcs);const truth=R()<INTEL[src]?real:!real;const dir=truth?side:(ev.kind==='race'?pick(ev.sides.filter(s=>s!==side)):ev.sides[(ev.sides.indexOf(side)+1)%ev.sides.length]);const name=ev.names[ev.sides.indexOf(dir)];
  const lines={wire:[name+' confirmed fully fit after a week of doubts.','Line movement: sharp money arriving on '+name+'.','Official sheet: '+name+' in the strongest shape of the season.','Training reports: '+name+' looked rested and ready.'],
    forum:['forum user says '+name+' "cannot lose this one, trust"','a long thread argues the market has '+name+' badly priced','"insider" post: '+name+' has been preparing for this for months','someone\'s cousin says '+name+' is motivated and angry'],
    chat:['chat: "'+name.toUpperCase()+' LOCK OF THE CENTURY"','chat: my uncle works at the venue. '+name+'. do not ask.','chat: "'+name+' is DUE"','chat: I dreamed about '+name+' winning last night']};return{src,text:pick(lines[src])}}
function mkEvent(kind){let ev={kind,id:Math.random().toString(36).slice(2),hints:[],done:false};
  if(kind==='football'){const[a,b]=shuffle([...TEAMS]).slice(0,2);const pa=.2+R()*.5,pd=.18+R()*.12,pb=1-pa-pd;ev.names=[a,'Draw',b];ev.sides=['1','X','2'];ev.p=[pa,pd,pb];ev.title=a+' v '+b;ev.art='stadium'}
  else if(kind==='mma'){const[a,b]=shuffle([...FIGHTERS]).slice(0,2);const pa=.25+R()*.5;ev.names=[a,b];ev.sides=['A','B'];ev.p=[pa,1-pa];ev.title=a+' vs '+b;ev.art='arena'}
  else{const hs=shuffle([...HORSES]).slice(0,6);const w=hs.map(()=>.5+R()*2);const tot=w.reduce((s,x)=>s+x,0);ev.names=hs;ev.sides=hs.map((_,i)=>'H'+i);ev.p=w.map(x=>x/tot);ev.title='The '+pick(['Barnet','Rio','Seine','Woods','Arcade'])+' '+pick(['Stakes','Cup','Handicap','Classic']);ev.art=null}
  const margin=kind==='race'?1.18:1.07;ev.odds=ev.p.map(p=>Math.max(1.05,+(1/(p*margin)*(.93+R()*.14)).toFixed(2)));
  // 1-3 intel lines. Each hint is about the favourite by true probability (real) or about a random side (fake).
  const fav=ev.sides[ev.p.indexOf(Math.max(...ev.p))];const n=ri(1,3);for(let i=0;i<n;i++)ev.hints.push(hint(ev,fav,true));return ev}
let slate=null,slip=[],slipSingles=true;
function newSlate(){slate=[mkEvent('football'),mkEvent('football'),mkEvent('mma'),mkEvent('football'),mkEvent('race'),mkEvent('mma')];slip=[]}
const drawFrom=p=>{let r=R();for(let i=0;i<p.length;i++){r-=p[i];if(r<0)return i}return p.length-1};
// Plays an event into a ticker. Resolves with the winning side index.
async function playEvent(ev,tk){const say=(t,cls)=>{tk.append(h('div',{class:cls||''},t));tk.scrollTop=tk.scrollHeight};const win=drawFrom(ev.p);Chat.sports(true);
  if(ev.kind==='football'){const[a,,b]=ev.names;let ga=0,gb=0;say('KICK OFF · '+a+' v '+b,'gold');const goals=[];const target=win===0?[ri(1,3),ri(0,1)]:win===2?[ri(0,1),ri(1,3)]:[ri(0,2),0];if(win===1)target[1]=target[0];if(win===0&&target[1]>=target[0])target[1]=target[0]-1;if(win===2&&target[0]>=target[1])target[0]=target[1]-1;
    const mins=[];for(let i=0;i<target[0];i++)mins.push([ri(2,90),0]);for(let i=0;i<target[1];i++)mins.push([ri(2,90),1]);mins.sort((x,y)=>x[0]-y[0]);let m=0;
    for(const[min,side]of mins){while(m<min){m+=ri(4,12);if(m<min&&R()<.35)say(m+"' "+pick(['Corner.','Yellow card.','Shot wide.','Big save!','VAR check... nothing.','Throw-in. Riveting.','Keeper tips it over.','Crossbar!']),'muted');await sleep(260)}m=min;if(side===0)ga++;else gb++;say(min+"' GOAL! "+(side===0?a:b)+' · '+ga+'-'+gb,'green');snd.coin();Chat.burst('sports',{},2);await sleep(500)}
    while(m<90){m+=ri(6,14);if(m<90&&R()<.3)say(m+"' "+pick(['Chance!','Offside.','Sub.','Nothing doing.']),'muted');await sleep(220)}say('FULL TIME · '+a+' '+ga+'-'+gb+' '+b,'gold')}
  else if(ev.kind==='mma'){const[a,b]=ev.names;say('ROUND 1 · '+a+' vs '+b,'gold');const rounds=ri(1,3);const ko=R()<.55;for(let r=1;r<=rounds;r++){for(let i=0;i<3;i++){say('R'+r+' '+pick([a,b])+' '+pick(['lands a jab.','shoots for a takedown.','eats a leg kick.','clinches against the cage.','throws a wild hook!','is bleeding from the nose.','circles out.']),'muted');await sleep(380)}if(r<rounds)say('END OF ROUND '+r,'teal')}
    if(ko){say((win===0?a:b)+' LANDS A HUGE SHOT!','red');snd.boom();await sleep(500);say('IT\'S OVER! '+(win===0?a:b)+' WINS BY KO, ROUND '+rounds,'gold')}else{await sleep(300);say('JUDGES: '+(win===0?a:b)+' WINS BY '+pick(['UNANIMOUS','SPLIT','MAJORITY'])+' DECISION','gold')}Chat.burst('sports',{},4)}
  else{say('AND THEY\'RE OFF · '+ev.title,'gold');const lanes=ev.names.map((n,i)=>{const bar=h('i');const row=h('div',{class:'horse'},h('span',{style:'width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px'},n),h('div',{class:'lane'},bar));tk.append(row);return bar});const pos=ev.names.map(()=>0);
    for(let step=0;step<24;step++){pos.forEach((p,i)=>{let v=2.5+R()*3;if(i===win&&step>14)v+=2.2+R();if(i===win&&step>20)v+=3;pos[i]=p+v;lanes[i].style.left='calc('+Math.min(94,pos[i])+'% - 0px)'});snd.tick();await sleep(220)}
    lanes[win].style.left='calc(100% - 14px)';lanes[win].classList.add('w');say('WINNER: '+ev.names[win],'gold');Chat.burst('sports',{},3)}
  Chat.sports(false);ev.done=true;ev.win=win;return win}
function sportsView(v){if(!slate)newSlate();const list=h('div',{class:'stack'});const tk=h('div',{class:'ticker',hidden:true});const slipEl=h('div',{class:'slip'});let busy=false;
  const inSlip=(ev,i)=>slip.find(p=>p.ev===ev&&p.i===i);const toggle=(ev,i)=>{if(busy||ev.done)return;const f=inSlip(ev,i);if(f)slip.splice(slip.indexOf(f),1);else{slip=slip.filter(p=>p.ev!==ev);slip.push({ev,i})}snd.click();render()};
  function render(){list.replaceChildren(...slate.map(ev=>h('div',{class:'evt'},ev.art?h('img',{src:'art/'+ev.art+'.png',alt:'',style:'width:100%;height:64px;object-fit:cover;object-position:center 30%'}):null,
    h('div',{class:'teams'},h('span',{},ev.kind==='football'?'⚽ Hens League':ev.kind==='mma'?'🥊 Cage Night':'🐎 Racing'),h('span',{class:'muted'},ev.done?'FINAL':'LIVE SOON')),
    h('div',{class:'odds',style:ev.kind==='race'?'flex-wrap:wrap':''},...ev.names.map((n,i)=>h('button',{class:(inSlip(ev,i)?'sel':'')+(ev.done&&ev.win===i?' teal':''),style:ev.kind==='race'?'flex:1 1 30%':'',disabled:ev.done,onclick:()=>toggle(ev,i)},h('span',{style:'font-size:7px;line-height:1.3'},n),h('b',{},fx(ev.odds[i])))),
    h('div',{class:'intel'},...ev.hints.map(x=>h('div',{},h('b',{class:x.src},x.src.toUpperCase()),x.text)))))));
    // bet slip
    slipEl.replaceChildren();if(!slip.length){slipEl.append(h('span',{class:'lbl'},'Tap odds to build a slip'),h('button',{class:'sm',onclick:()=>{if(busy)return;newSlate();render();snd.click()}},'NEW FIXTURES'));return}
    const odds=slip.reduce((m,p)=>m*p.ev.odds[p.i],1);const multi=slip.length>1&&!slipSingles;
    slipEl.append(h('div',{class:'row between'},h('span',{class:'lbl'},slip.length+' pick'+(slip.length>1?'s':'')),slip.length>1?h('div',{class:'row',style:'gap:4px'},h('button',{class:'sm'+(slipSingles?' sel':''),onclick:()=>{slipSingles=true;render()}},'SINGLES'),h('button',{class:'sm'+(!slipSingles?' sel':''),onclick:()=>{slipSingles=false;render()}},'PARLAY '+fx(odds)+'x')):null),
      ...slip.map(p=>h('div',{class:'pick'},h('span',{},p.ev.names[p.i]+' @ '+fx(p.ev.odds[p.i])),h('button',{onclick:()=>toggle(p.ev,p.i)},'✕'))),
      bb.el,h('button',{class:'gold big',disabled:busy,onclick:place},multi?'PLACE PARLAY · WIN '+fmt(bb.get()*odds):slip.length>1?'PLACE '+slip.length+' SINGLES · '+fmt(bb.get())+' EACH':'PLACE BET · WIN '+fmt(bb.get()*odds)))}
  const bb=betBar(()=>render());
  async function place(){if(busy)return;const a=bb.get();const multi=slip.length>1&&!slipSingles;const total=multi?a:a*slip.length;if(!canBet(total))return;if(!stake(total))return;busy=true;tk.hidden=false;tk.replaceChildren();render();const picks=[...slip];const evs=[...new Set(picks.map(p=>p.ev))];const results={};
    for(const ev of evs){results[ev.id]=await playEvent(ev,tk);await sleep(400)}
    if(multi){const allWin=picks.every(p=>results[p.ev.id]===p.i);const odds=picks.reduce((m,p)=>m*p.ev.odds[p.i],1);const w=allWin?a*odds:0;settle(w,a,'parlay',picks.length+' legs @ '+fx(odds));tk.append(h('div',{class:allWin?'green':'red'},allWin?'PARLAY HITS! +'+fmt(w-a):'PARLAY BUSTED -'+fmt(a)))}
    else{let tot=0;for(const p of picks){const won=results[p.ev.id]===p.i;const w=won?a*p.ev.odds[p.i]:0;tot+=w;settle(w,a,'sports',p.ev.names[p.i]+(won?' won':' lost'))}tk.append(h('div',{class:tot>total?'green':'red'},'SETTLED: '+(tot>=total?'+':'')+fmt(tot-total)))}
    tk.scrollTop=tk.scrollHeight;slip=[];busy=false;render()}
  render();v.append(h('div',{class:'stack'},h('div',{class:'head'},h('h1',{},'⚽ SPORTSBOOK'),h('span',{class:'badge'},'all fictional')),h('p',{class:'muted',style:'font-size:17px'},'WIRE is usually right. FORUM is a coin flip. CHAT is chat.'),tk,list,slipEl))}

/* ---------- Views ---------- */
let current=null,view;
function clear(){if(current&&current.cleanup)current.cleanup();current=null;view.replaceChildren();view.scrollTop=0}
function go(name,arg){clear();document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===name||(name==='game'&&b.dataset.tab==='lobby')));
  if(name==='lobby')lobby();else if(name==='sports')sportsView(view);else if(name==='me')meView();else if(name==='intel')intelView();else if(name==='game')openGame(arg);try{location.hash=name==='game'?arg:name}catch(e){}}
function openGame(id){const g=GAMES.find(x=>x.id===id)||GAMES[0];S.lastGame=g.id;save();current=g;view.append(gameHead(g));g.render(view)}
function lobby(){const hot=pick(GAMES).id;view.append(h('div',{class:'stack'},h('div',{class:'head'},h('h1',{},'HINDSIGHT CASINO'),h('span',{class:'badge'},'fake money')),
  h('div',{class:'grid3'},stat('Bets',S.bets),stat('Win rate',S.bets?Math.round(S.wins/S.bets*100)+'%':'--'),stat('Biggest',fmt(S.biggest))),
  h('div',{class:'grid'},...GAMES.map(g=>h('button',{class:'tile'+(g.id===hot?' hot':''),onclick:()=>{snd.click();go('game',g.id)}},h('span',{class:'ico'},g.icon),h('span',{class:'nm'},g.name),h('span',{class:'sub'},g.id===hot?'🔥 hot right now':g.sub)))),
  h('p',{class:'muted',style:'font-size:16px;text-align:center'},'"Hot" means nothing. Everything is independent. The chat will not believe you.')))}
function meView(){const cv=h('canvas',{id:'scene',width:400,height:250});const t=tier();const nextT=TIERS[t+1];const pct=nextT?clamp((net()-TIERS[t].at)/(nextT.at-TIERS[t].at),0,1):1;
  const shop=h('div',{class:'grid2 shop'},...HOMES.map(hm=>h('button',{class:'tile'+(S.home===hm.id?' hot':''),disabled:S.home===hm.id||hm.price<=homeVal(),onclick:()=>buyHome(hm.id)},h('img',{src:'art/'+hm.img+'.png',alt:''}),h('span',{class:'nm'},hm.name),h('span',{class:'sub'},S.home===hm.id?'YOU LIVE HERE':hm.price<=homeVal()?'owned once':fmt(hm.price)))));
  const ledger=h('div',{class:'ledger'},...S.hist.slice(0,30).map(x=>h('div',{},h('span',{class:'muted'},x.g+' · '+x.n),h('span',{class:x.w>x.s?'green':x.w<x.s?'red':'muted',style:'white-space:nowrap'},(x.w-x.s>=0?'+':'')+fmt(x.w-x.s)))));
  view.append(h('div',{class:'stack'},cv,
    h('div',{class:'panel stack'},h('div',{class:'row between'},h('h2',{},TIERS[t].name.toUpperCase()+' · LV '+level()),h('span',{class:'badge'},nextT?'next: '+TIERS[t+1].name+' @ '+fmt(nextT.at):'max tier')),h('div',{class:'bar'},h('i',{style:'width:'+(pct*100)+'%'})),
      h('div',{class:'grid3'},stat('Net worth',fmt(net())),stat('Peak bank',fmt(S.peak)),stat('Wagered',fmt(S.wagered)),stat('Best streak',S.best),stat('Worst',S.worst),stat('Busts',S.busts))),
    S.debt>0?h('div',{class:'panel paper stack'},h('h2',{style:'color:#7a1f28'},'YOU OWE TONY '+fmt(S.debt)),h('p',{},'No property while you owe. He was very clear.'),h('button',{class:'red big',onclick:repay},'REPAY '+fmt(Math.min(S.debt,S.bank)))):null,
    h('h2',{},'🏠 PROPERTY'),h('p',{class:'muted',style:'font-size:17px'},HOMES[S.home].desc),shop,
    h('h2',{},'📺 STREAM'),h('div',{class:'grid3'},stat('Followers',S.followers.toLocaleString()),stat('Subs',S.subs),stat('Donos',fmt(S.donos))),h('p',{class:'muted',style:'font-size:17px'},'Go live from the top bar. Big bets and big swings pull viewers. Viewers tip. Chat lies.'),
    h('h2',{},'📒 LEDGER'),S.hist.length?ledger:h('p',{class:'muted'},'No bets yet.'),
    h('div',{class:'row'},h('button',{class:'sm',onclick:()=>{S.sound=!S.sound;save();toast(S.sound?'SOUND ON':'SOUND OFF');snd.click()}},'SOUND: '+(S.sound?'ON':'OFF')),h('button',{class:'sm red',onclick:()=>modal(h('div',{},h('h2',{},'START OVER?'),h('p',{},'Bank, house, debt and stream stats all go.'),h('div',{class:'grid2'},h('button',{onclick:closeModal},'KEEP'),h('button',{class:'red',onclick:()=>{closeModal();reset()}},'RESET'))))},'NEW LIFE'))));
  let raf;(function loop(){if(!cv.isConnected)return;drawScene(cv);raf=requestAnimationFrame(loop)})();current={cleanup:()=>cancelAnimationFrame(raf)}}
// Intel: a feed of "information". Streaks and stats are true but meaningless; the tips are mostly noise.
function intelView(){const ch=S.crashHist||[];const last=S.hist.slice(0,20);const reds=last.filter(x=>x.g==='roulette'&&x.n).map(x=>+x.n.split(' ')[0]);
  const lines=[
    ch.length?['STAT',"Crash: last "+ch.length+" rounds, highest "+fx(Math.max(...ch))+"x, "+ch.filter(x=>x<2).length+" under 2x. Next round doesn't care."]:['STAT','Crash: no rounds yet. It is exactly as cold as it will ever be.'],
    reds.length?['STAT','Roulette: last numbers '+reds.slice(0,8).join(', ')+'. "Due" is not a thing.']:['STAT','Roulette: wheel has no memory. Neither does the chat.'],
    ['WIRE','House edge today: Dice 1%, Blackjack ~0.5%, Slots ~5%, Keno 4%, Roulette 2.7%. This is the only real tip on this page.'],
    ['FORUM',pick(['user says mines with 3 mines is "basically free money"','a 40-page thread proves plinko HIGH is rigged (it is not, it is just high variance)','"the 99x is always after a 1.00x" (no)','someone claims the fruit machine pays more at night'])],
    ['CHAT',pick(['"BLACK IS HOT"','"just martingale it bro"','"dice 98 under, you literally cannot lose" (you can)','"hilo is solved"','"wheel high risk, one spin, trust"'])],
    ['TONY',S.debt>0?'You owe '+fmt(S.debt)+'. Friday.':'Tony has no notes. Keep it that way.'],
    ['YOU','Streak '+(S.streak>0?'+':'')+S.streak+'. '+(S.tiltCount>=4?'You are chasing. The math did not change because you are upset.':S.streak>=3?'You feel hot. Hot is a feeling.':'All quiet.')],
  ];
  view.append(h('div',{class:'stack'},h('div',{class:'head'},h('h1',{},'📡 INTEL'),h('span',{class:'badge'},'mostly noise')),
    h('div',{class:'panel paper stack'},...lines.map(([s,t])=>h('div',{class:'intel'},h('div',{style:'color:#2a2420'},h('b',{class:s==='WIRE'?'wire':s==='FORUM'?'forum':s==='CHAT'?'chat':'',style:s==='STAT'||s==='YOU'||s==='TONY'?'color:#7a6c4e;border-color:#7a6c4e':''},s),t)))),
    h('p',{class:'muted',style:'font-size:17px'},'Sports intel lives on each fixture. WIRE is right about 3 in 4 times. FORUM is a coin flip. CHAT is slightly worse than a coin flip, which takes effort.'),
    h('button',{class:'big',onclick:()=>{go('sports')}},'GO TO SPORTSBOOK')))}

/* ---------- Boot ---------- */
let renderQueued=false;function scheduleRender(){if(renderQueued)return;renderQueued=true;setTimeout(()=>{renderQueued=false;const hsh=(location.hash||'').slice(1);if(hsh==='me')go('me')},50)}
window.addEventListener('DOMContentLoaded',()=>{view=$('view');bankEl=$('bank');netEl=$('net');Chat.init();renderHud(0);
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{snd.click();go(b.dataset.tab)});
  $('livebtn').onclick=()=>{toggleLive();if(S.live)toast('YOU ARE LIVE. '+S.viewers+' WATCHING.')};
  $('miniav').onclick=()=>go('me');
  $('chathead').onclick=()=>{$('chatdock').classList.toggle('big');$('chatarrow').textContent=$('chatdock').classList.contains('big')?'▼':'▲'};
  $('chatin').onsubmit=e=>{e.preventDefault();const t=$('chattext').value.trim();if(!t)return;$('chattext').value='';Chat.me(t)};
  if(S.live){S.live=false;toggleLive(true)}
  const hsh=(location.hash||'').slice(1);if(['sports','me','intel','lobby'].includes(hsh))go(hsh);else if(GAMES.find(g=>g.id===hsh))go('game',hsh);else go('lobby');
  window.addEventListener('hashchange',()=>{const x=(location.hash||'').slice(1);const want=x||'lobby';const cur=current&&current.id?current.id:null;if(GAMES.find(g=>g.id===x)){if(cur!==x)go('game',x)}else if(['sports','me','intel','lobby'].includes(want)&&!view.querySelector('.head h1')?.textContent.toLowerCase().includes(want==='lobby'?'hindsight':want))go(want)});
  if(S.bank<1)onBust();
  window.HC={S,GAMES,settle,stake,go,toggleLive,Chat,newSlate,mkEvent,playEvent,kenoTable,PLINKO}});
