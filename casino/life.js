/* Hindsight Casino · life.js
   The life around the gambling: a generated backstory and stream room, lenders who talk to each other
   (friends, the bank, Lucky the bookmaker, Duke's collector Tony), the knocking ladder when you don't pay,
   sponsors with allocated budgets and tasks, rent, and a monthly accountant report with the trajectory.
   Loads after game.js and wraps its money functions. Art under art/hs/ is lifted from Hindsight Terminal. */
'use strict';
const Life=(()=>{
const MONTH_DAYS=30;
const HS=n=>img('hs/'+n);
['cs_agent_door_background','cs_under_bridge_background','cs_first_night_street_background','cu_door_kick_door_frame','cu_door_kick_door_cracked','cu_door_kick_door_broken','cu_door_kick_boot_shin','cu_phone_call_ear_face_cropped','cu_phone_call_hand_phone','cu_bet_slip_counter','cu_bet_slip_bookmaker_hand','cu_bet_slip_blank_slip','tg_win','tg_loss','tg_anticipate','tg_seated_idle','tg_emblem','tg_togi','sky_sky_night','sky_sky_day','sky_sky_dusk','sky_sky_city_silhouette','ex_ext_cardboard_bed','ex_sign_casino','ex_ext_street_lamp_emit','ui_item_cash','ui_item_phone','cu_drawers_coin_jar',
 'rm_flat_poor_wall_plain','rm_flat_poor_wall_skirting','rm_flat_poor_window_lit_emit','rm_flat_poor_window_dark','rm_flat_poor_old_tv_emit','rm_flat_poor_sofa_blanket','rm_flat_poor_fridge','rm_flat_poor_dying_plant','rm_flat_poor_wall_picture','rm_flat_poor_door_shut','rm_flat_poor_single_bed','rm_flat_poor_radiator','rm_flat_poor_drying_rack','rm_flat_poor_bookshelf',
 'rm_flat_nicer_wall_plain','rm_flat_nicer_wall_skirting','rm_flat_nicer_window_lit_emit','rm_flat_nicer_old_tv_emit','rm_flat_nicer_sofa_blanket','rm_flat_nicer_fridge','rm_flat_nicer_plant','rm_flat_nicer_framed_print','rm_flat_nicer_door_shut','rm_flat_nicer_bookshelf','rm_flat_nicer_floor_lamp_emit','rm_flat_nicer_mirror','rm_flat_nicer_rug',
 'rm_residence_bedroom_wall_plain','rm_residence_bedroom_wall_skirting','rm_residence_bedroom_window_lit_emit','rm_residence_bedroom_wardrobe','rm_residence_bedroom_double_bed','rm_residence_bedroom_framed_print','rm_residence_bedroom_door_shut','rm_residence_bedroom_table_lamp_emit','rm_residence_bedroom_mirror','rm_residence_bedroom_rug','rm_residence_bedroom_armchair','rm_residence_bedroom_curtain','rm_residence_bedroom_dresser',
 'rm_casino_cashier_cage','rm_casino_roulette_table','rm_casino_slot_row_emit','rm_casino_floor_lamp_emit','rm_casino_velvet_rope','rm_casino_security_monitor_emit','rm_bar_jukebox_emit','rm_bar_dartboard','rm_bar_fruit_machine_emit'].forEach(HS);

/* ---------- Backstory ---------- */
const FIRST=['Dex','Mo','Kit','Jonah','Tariq','Benny','Cal','Ravi','Lenny','Sol','Theo','Arlo','Jude','Kai','Otis','Rafa','Nico','Ade','Wes','Baz'];
const LAST=['Okafor','Brennan','Szabo','Delacroix','Nakamura','Vance','Adeyemi','Costa','Petrov','Whitlock','Moreau','Sato','Quinn','Olsen','Kowalski','Ramos'];
const TOWNS=['High Barnet','Seine Quay','Tokyo Arcade','Rio Hill','the Elite Woods','Malet Street','Gower Street','the Tech Quarter','Chenies Street','under the bridge by the lighthouse'];
const JOBS=['theatre usher','night-shift barista','RADA stagehand','runner for a pigeon-race bookie','phone-box repairman','fruit-machine technician','jukebox salesman','tube-station announcer','corner-shop stock boy','junior accountant (let go)','ticket counter at the Independent Theatre','lighting desk operator'];
const ORIGINS=['won $400 on a cup final at nineteen and has been trying to feel that again since','found a fruit machine in the bar that paid out twice and took it personally','got a bet-slip pen as a leaving gift and used it','lost a coin flip for the last slice and demanded best of 3,000','was told by a woman in a phone box that the wheel was warm','watched Togi hit 99x on KLIK and thought "I could do that"','inherited a jar of coins labelled RENT and misread it'];
const QUIRKS=['refuses to bet on Tuesdays (bets on Tuesdays)','says "one more" in a voice that means four','keeps a jar labelled RENT that has never held rent','calls every losing streak "research"','has Tony saved in the phone as DO NOT','narrates own bets in the third person','owns one chair and streams from it','waters a plant only after a win'];
const CATCH=['Scared money don\'t stream.','Variance is a social construct.','Rent is a suggestion.','We go again.','The pigeons believe in me.','It\'s not a loss until I log off.','Math is a rumour.'];
const FNAMES=['Dee','Marcus','Auntie Ros','Priya','Big Sam','Nan','Jamal','Kasia','Uncle Femi','Lou','Ozzie','Mags'];
const RELS=['school mate','cousin','ex-flatmate','nan','old boss','someone from the theatre','pigeon guy','first-ever follower'];
const ACCTS=['Marjorie Pell','Desmond Achebe','Ingrid Halloran','Benedict Osei','Carol from the bridge'];
const lastOf=(a,used)=>{let x=pick(a),n=0;while(used.includes(x)&&n++<20)x=pick(a);return x};
function newProfile(){const used=[];const fr=[0,1,2].map(i=>{const n=lastOf(FNAMES,used);used.push(n);return{n,rel:pick(RELS),trust:ri(50,75),scared:0,gift:0}});
  return{name:pick(FIRST)+' '+pick(LAST),age:ri(22,41),from:pick(TOWNS),job:pick(JOBS),origin:pick(ORIGINS),quirk:pick(QUIRKS),catch:pick(CATCH),acct:pick(ACCTS),friends:fr,seed:ri(1,1e9)}}
function bio(){const p=S.profile;return `${p.name}, ${p.age}, from ${p.from}. Former ${p.job}. ${p.origin.charAt(0).toUpperCase()+p.origin.slice(1)}. ${p.quirk.charAt(0).toUpperCase()+p.quirk.slice(1)}. Accountant: ${p.acct}.`}

/* ---------- State ---------- */
function migrate(){const d={profile:null,loans:[],credit:600,rep:0,cooked:false,strikes:0,tonyPaid:0,luckyLock:false,garnish:0,pending:[],deals:[],offers:[],blacklist:{},peakViewers:0,liveBets:0,adReads:0,
    month:null,months:[],rentDue:0,arrears:0,evictions:0,donoGoal:null};
  for(const k in d)if(S[k]===undefined)S[k]=d[k];
  if(!S.profile)S.profile=newProfile();
  if(!S.month)S.month=freshMonth(1);
  if(S.debt>0&&!S.loans.length){S.loans.push({id:'l'+Date.now(),l:'tony',p:S.debt,owed:S.debt,rate:.2,born:S.month.n,missed:0})}
  syncDebt()}
function freshMonth(n){return{n,day:0,startBank:S.bank,startNet:net(),wag:0,won:0,lost:0,by:{},donos:0,subs:0,spons:0,rent:0,interest:0,paid:0,missed:[],samples:[S.bank],folStart:S.followers,peak:S.bank,low:S.bank}}
const debtTotal=()=>S.loans.reduce((s,l)=>s+l.owed,0);
function syncDebt(){S.debt=Math.round(debtTotal()*100)/100}
const tonyOwed=()=>S.loans.filter(l=>l.l==='tony').reduce((s,l)=>s+l.owed,0);
const owedTo=k=>S.loans.filter(l=>l.l===k).reduce((s,l)=>s+l.owed,0);

/* ---------- Lenders ---------- */
const RENT=[0,120,700,3500,25000];
const LENDERS={
  tony:{name:'Tony',sub:'collects for Duke · uses a kettle',rate:.2,face:'cu_phone_call_ear_face_cropped',
    cap:()=>S.cooked?0:Math.min(1e6,500*Math.pow(2,S.tonyPaid)),avail:()=>S.cooked?'Tony already owns you. Pay him.':null,
    lines:{take:['"Friday. Every Friday. Don\'t make me come down."','"Duke says you\'re good for it. Duke is rarely wrong."','"This is a kindness. Remember it was a kindness."'],paid:['"See? Painless. Next time you can have more."','"Duke will be pleased. I am indifferent."'],miss:['"You missed. I noticed. Everyone noticed."']}},
  lucky:{name:'Lucky',sub:'bookmaker · credit at the window',rate:.1,face:'cu_bet_slip_bookmaker_hand',
    cap:()=>Math.min(5000,Math.floor(200+S.wagered*.05)),avail:()=>S.luckyLock?'Window shut until you settle.':S.cooked?'"Not while Tony has you."':S.rep<-30?'"Word is you don\'t pay. Word travels."':null,
    lines:{take:['"On the book. I\'ll take it out of your winnings if I have to."','"Credit at the window. Don\'t make me regret the window."'],paid:['"Square. You can bet with your head held up."'],miss:['"Your winnings are mine until we\'re square. And Duke knows."']}},
  bank:{name:'Barnet Mutual',sub:'the bank · needs a score and an address',rate:.03,face:'rm_casino_cashier_cage',
    cap:()=>Math.floor(2000+homeVal()*.5),avail:()=>S.cooked?'Application declined.':S.credit<500?'Credit score '+S.credit+'. Needs 500.':S.home<1?'No fixed address.':null,
    lines:{take:['"Approved. Please read the terms you will not read."'],paid:['"Account settled. Your score thanks you."'],miss:['"A missed payment has been recorded. It will be remembered longer than you."']}},
};
const friendL=i=>{const f=S.profile.friends[i];return{name:f.n,sub:f.rel+' · trust '+f.trust,rate:0,face:'ui_action_chat',
  cap:()=>Math.floor(f.trust*6),avail:()=>f.scared?f.n+' isn\'t answering. Something about Duke.':f.trust<35?f.n+' says they\'re "a bit short right now".':S.cooked?f.n+': "I can\'t. Not while he\'s involved."':null,
  lines:{take:[`"${f.n}: sure. just... don't put it on red."`,`"${f.n}: ok but this is the last time (it was not the last time)"`],paid:[`"${f.n}: thank you. seriously."`],miss:[`"${f.n}: so are we not talking about the money?"`]}}};
const lender=k=>k.startsWith('f')?friendL(+k[1]):LENDERS[k];
function takeLoan(k,amt){const L=lender(k);const why=L.avail();if(why)return toast(why.toUpperCase().slice(0,40)),snd.err();amt=Math.min(amt,L.cap()-owedTo(k));if(amt<=0)return toast('NO MORE CREDIT HERE'),snd.err();
  S.loans.push({id:'l'+Date.now()+k,l:k,p:amt,owed:amt,rate:L.rate,born:S.month.n,missed:0});if(k.startsWith('f'))S.profile.friends[+k[1]].trust-=10;S.bank+=amt;syncDebt();renderHud(amt);
  Chat.burst('loan',{},4);Chat.sys('borrowed '+fmt(amt)+' from '+L.name+'. '+pick(L.lines.take));toast(pick(L.lines.take),2600);snd.coin();save();rerender()}
function settleLoan(l){S.loans=S.loans.filter(x=>x!==l);S.rep=Math.min(100,S.rep+8);const L=lender(l.l);if(l.l==='tony'){S.tonyPaid++;S.strikes=0;if(S.cooked&&tonyOwed()<=0){S.cooked=false;S.garnish=0;Chat.burst('uncooked',{},8);toast('YOU\'RE SQUARE WITH TONY. FOR NOW.',3000)}}
  if(l.l==='lucky'&&owedTo('lucky')<=0)S.luckyLock=false;if(l.l==='bank')S.credit=Math.min(850,S.credit+40);if(l.l.startsWith('f'))S.profile.friends[+l.l[1]].trust=Math.min(100,S.profile.friends[+l.l[1]].trust+20);
  Chat.sys('paid off '+L.name+'. '+pick(L.lines.paid));toast('PAID OFF · '+L.name.toUpperCase());syncDebt()}
function payLoan(id,amt){const l=S.loans.find(x=>x.id===id);if(!l)return;amt=Math.min(amt,l.owed,S.bank);if(amt<=0)return toast('NOTHING TO PAY WITH'),snd.err();l.owed=Math.round((l.owed-amt)*100)/100;S.bank-=amt;S.month.paid+=amt;
  if(l.owed<=0.009)settleLoan(l);else toast('PAID '+fmt(amt));
  syncDebt();renderHud(-amt);snd.chip();save();rerender()}
// A friend with high trust can take over part of Tony's loan at 0%. That is the whole trick of having friends.
function friendCover(i){const f=S.profile.friends[i];const t=S.loans.find(l=>l.l==='tony');if(!t)return;if(f.trust<70)return toast(f.n.toUpperCase()+': "I CAN\'T COVER TONY."'),snd.err();const amt=Math.min(t.owed,f.trust*8);t.owed-=amt;if(t.owed<=0.009)S.loans=S.loans.filter(x=>x!==t);
  S.loans.push({id:'l'+Date.now()+'f',l:'f'+i,p:amt,owed:amt,rate:0,born:S.month.n,missed:0});f.trust-=25;syncDebt();Chat.sys(f.n+' paid Tony '+fmt(amt)+' so you owe them instead. '+pick(['Chat is moved.','Chat says marry them.','That is a real friend. Pay them.']));Chat.burst('friendcover',{},5);toast(f.n.toUpperCase()+' COVERED '+fmt(amt),2600);save();rerender()}
const blocksProperty=()=>S.cooked?'TONY SAYS NO PROPERTY':owedTo('tony')>0?'TONY SAYS: PAY ME FIRST':owedTo('lucky')>0?'LUCKY SAYS: SETTLE FIRST':null;

/* ---------- Sponsors ---------- */
const SPONSORS=[
  {id:'boba',name:'BOBA TEA CO',need:{followers:40},budget:600,rate:.002,blurb:'A cup on the desk. Sip when you win.',slogan:'Boba Tea Co. Chewy. Sweet. Legally a beverage.',tasks:[['live',10,'Play 10 rounds live',.3],['ad',2,'Read the ad twice',.25],['winlive',3,'Win 3 bets live',.45]]},
  {id:'volt',name:'VOLTAGE ENERGY',need:{peak:150},budget:1500,rate:.01,blurb:'A can of neon on your desk, every stream.',slogan:'VOLTAGE. It is not legal in four countries. It is legal here.',tasks:[['live',25,'Play 25 rounds live',.3],['ad',3,'Read the ad three times',.2],['mult',5,'Hit a 5x live',.5]]},
  {id:'pigeon',name:'PIGEON POST',need:{followers:300},budget:2500,rate:.02,blurb:'Same-day delivery, mostly.',slogan:'Pigeon Post. It arrives. Eventually. Probably yours.',tasks:[['sports',5,'Settle 5 sports bets live',.3],['ad',3,'Read the ad three times',.2],['parlay',1,'Win a parlay live',.5]]},
  {id:'lucky',name:"LUCKY'S",need:{wagered:15000},budget:5000,rate:.03,blurb:'The bookmaker wants you at the window on camera.',slogan:"Lucky's. Odds you can trust from a man you shouldn't.",tasks:[['sports',15,'Settle 15 sports bets live',.3],['ad',3,'Read the ad three times',.2],['sportswin',5,'Win 5 sports bets live',.5]]},
  {id:'rake',name:'RAKE',need:{peak:1500},budget:12000,rate:.08,blurb:'Stream the casino. They want you gambling on camera.',slogan:'RAKE. The house. You know the house.',tasks:[['wager',20000,'Wager $20K live',.35],['ad',5,'Read the ad five times',.15],['mult',20,'Hit a 20x live',.5]]},
  {id:'krane',name:'KRANE CHIPS',need:{peak:12000},budget:100000,rate:.3,blurb:'Krane hardware on every frame. The biggest cheque in streaming.',slogan:'KRANE. The chip in everything. Including this.',tasks:[['wager',500000,'Wager $500K live',.35],['ad',10,'Read the ad ten times',.15],['streak',6,'Six wins in a row live',.5]]},
];
const dealOf=id=>S.deals.find(d=>d.id===id);
function qualifies(sp){const n=sp.need;return(n.followers==null||S.followers>=n.followers)&&(n.peak==null||S.peakViewers>=n.peak)&&(n.wagered==null||S.wagered>=n.wagered)}
function makeOffers(){for(const sp of SPONSORS){if(dealOf(sp.id)||S.offers.find(o=>o.id===sp.id))continue;if((S.blacklist[sp.id]||0)>S.month.n)continue;if(!qualifies(sp))continue;if(S.cooked&&sp.id!=='rake')continue;
    const prev=S.months.filter(m=>m.dealsDone&&m.dealsDone.includes(sp.id)).length;const budget=Math.round(sp.budget*Math.pow(1.5,prev));S.offers.push({id:sp.id,budget,month:S.month.n});Chat.sys('got a message from '+sp.name+' partnerships: '+fmt(budget)+' allocated.');Chat.burst('sponsoroffer',{},4);toast('SPONSOR OFFER: '+sp.name,2600);snd.coin()}}
function acceptOffer(id){const o=S.offers.find(x=>x.id===id);if(!o)return;if(S.deals.length>=2)return toast('MAX 2 ACTIVE DEALS'),snd.err();const sp=SPONSORS.find(s=>s.id===id);S.offers=S.offers.filter(x=>x!==o);const bonus=Math.round(o.budget*.2);
  S.deals.push({id,budget:o.budget,paid:bonus,due:S.month.n+1,prog:sp.tasks.map(()=>0),done:sp.tasks.map(()=>false)});S.bank+=bonus;S.month.spons+=bonus;renderHud(bonus);Chat.burst('sponsorsign',{},6);Chat.sys('signed with '+sp.name+'. Signing bonus '+fmt(bonus)+'. Chat calls you a sellout. Chat keeps watching.');snd.fanfare();save();rerender()}
function declineOffer(id){S.offers=S.offers.filter(x=>x.id!==id);S.blacklist[id]=S.month.n+1;save();rerender()}
function progress(kind,amt){if(!S.live&&kind!=='ad')return;for(const d of S.deals){const sp=SPONSORS.find(s=>s.id===d.id);sp.tasks.forEach((t,i)=>{if(d.done[i]||t[0]!==kind)return;d.prog[i]=t[0]==='mult'||t[0]==='streak'?Math.max(d.prog[i],amt):d.prog[i]+amt;if(d.prog[i]>=t[1]){d.done[i]=true;const pay=Math.round(d.budget*t[3]);d.paid+=pay;S.bank+=pay;S.month.spons+=pay;renderHud(pay);snd.coin();toast(sp.name+' PAID '+fmt(pay),2400);Chat.sys('completed "'+t[2]+'" for '+sp.name+'. '+fmt(pay)+' lands.');Chat.burst('sponsorpay',{},4);
      if(d.done.every(Boolean)){S.deals=S.deals.filter(x=>x!==d);S.month.dealsDone=(S.month.dealsDone||[]).concat(d.id);S.rep=Math.min(100,S.rep+5);toast(sp.name+' DEAL COMPLETE',2600);Chat.sys('finished the '+sp.name+' deal. They want to talk about next month.')}}})}}
function readAd(){if(!S.deals.length)return;const d=pick(S.deals);const sp=SPONSORS.find(s=>s.id===d.id);Chat.me('"'+sp.slogan+'"');S.adReads++;setTimeout(()=>{Chat.burst('adread',{},5);progress('ad',1)},400);snd.click()}
function sponsorIncome(){if(!S.live||!S.deals.length)return 0;const rate=S.deals.reduce((s,d)=>s+SPONSORS.find(x=>x.id===d.id).rate,0);const e=Math.round(rate*S.viewers*100)/100;if(e>0){S.bank+=e;S.month.spons+=e}return e}

/* ---------- Hooks from the money functions ---------- */
function onStake(a){const m=S.month;m.day++;m.wag+=a;if(S.live){S.liveBets++;progress('live',1);progress('wager',a)}if(S.viewers>S.peakViewers)S.peakViewers=S.viewers;
  if(m.day===20&&owedTo('tony')>0&&S.live)setTimeout(()=>{Chat.sys('· TonyTheShark joined the chat.');Chat.burst('tonychat',{},3)},800);
  if(m.day===MONTH_DAYS-3)toast('3 DAYS TO MONTH END · '+(RENT[S.home]?'RENT '+fmt(RENT[S.home])+' · ':'')+(S.debt>0?'LOANS DUE '+fmt(dueTotal()):'NO DEBT'),2600);
  updateDay()}
function onSettle(profit,st,game,note){const m=S.month;if(profit>0)m.won+=profit;else m.lost+=-profit;m.by[game]=(m.by[game]||0)+profit;
  const inc=sponsorIncome();if(inc>0)renderHud(0);
  if(S.live&&profit>0){progress('winlive',1);const mult=(st>0)?(profit+st)/st:0;progress('mult',mult);progress('streak',S.streak);if(game==='sports'||game==='parlay'){progress('sportswin',1);if(game==='parlay')progress('parlay',1)}}
  if(S.live&&(game==='sports'||game==='parlay'))progress('sports',1);
  if(profit>0&&(S.cooked||S.luckyLock)){const who=S.cooked?'tony':'lucky';const cut=S.cooked?Math.round(profit*.5*100)/100:(game==='sports'||game==='parlay'?profit:0);if(cut>0){const l=S.loans.find(x=>x.l===who);if(l){const take=Math.min(cut,l.owed,S.bank);l.owed-=take;S.bank-=take;S.garnish+=take;m.paid+=take;syncDebt();if(l.owed<=0.009){settleLoan(l);renderHud(-take)}else{renderHud(-take);toast((who==='tony'?'TONY\'S CUT':'LUCKY\'S CUT')+' -'+fmt(take))}}}}
  m.samples.push(S.bank);if(m.samples.length>400)m.samples.splice(1,1);m.peak=Math.max(m.peak,S.bank);m.low=Math.min(m.low,S.bank);
  if(m.day>=MONTH_DAYS&&!m.closing){m.closing=true;setTimeout(()=>{if(S.month===m)endMonth()},600)}}
function onDono(a){S.month.donos+=a;if(S.donoGoal){S.donoGoal.got+=a;if(S.donoGoal.got>=S.donoGoal.amt){Chat.burst('goalhit',{},6);toast('DONO GOAL HIT: '+S.donoGoal.what,2600);S.donoGoal=null}}}
const dueTotal=()=>S.loans.reduce((s,l)=>s+minDue(l),0);
const minDue=l=>l.l.startsWith('f')?(S.month.n-l.born>=2?l.owed:0):Math.round((l.owed*l.rate+l.p*.2)*100)/100;

/* ---------- Month end ---------- */
function endMonth(){const m=S.month;if(m.closed)return;m.closed=true;const rep={n:m.n,lines:[],missed:[]};
  // Rent
  const rent=RENT[S.home];if(rent){if(S.bank>=rent){S.bank-=rent;m.rent=rent;rep.lines.push(['Rent on the '+HOMES[S.home].name,-rent])}else{S.arrears+=rent;m.rent=0;rep.lines.push(['Rent MISSED · arrears now '+fmt(S.arrears),0]);S.credit-=60;if(S.arrears>=rent*2){S.evictions++;const sold=Math.floor(homeVal()*.5);S.bank+=sold;S.arrears=0;rep.lines.push(['EVICTED from the '+HOMES[S.home].name+'. Sold up for',sold]);S.home=0;Chat.burst('evicted',{},8)}}}
  // Interest, minimums, misses
  for(const l of [...S.loans]){const L=lender(l.l);const interest=Math.round(l.owed*l.rate*100)/100;l.owed+=interest;m.interest+=interest;const due=minDue(l);const pay=Math.min(due,S.bank);
    if(pay>0){S.bank-=pay;l.owed-=pay;m.paid+=pay}
    if(due-pay>0.5){l.missed++;rep.missed.push(L.name);miss(l,L,rep)}else if(due>0&&!l.l.startsWith('f')){S.credit=Math.min(850,S.credit+15);S.rep=Math.min(100,S.rep+2)}
    rep.lines.push([L.name+': interest '+fmt(interest)+', paid '+fmt(pay)+(due-pay>0.5?', MISSED '+fmt(due-pay):''),-pay]);
    if(l.owed<=0.009){S.loans=S.loans.filter(x=>x!==l);if(l.l==='tony'){S.tonyPaid++;S.strikes=0}if(l.l.startsWith('f'))S.profile.friends[+l.l[1]].trust=Math.min(100,S.profile.friends[+l.l[1]].trust+20)}}
  syncDebt();
  // Deals past deadline
  for(const d of [...S.deals]){if(S.month.n>=d.due&&!d.done.every(Boolean)){S.deals=S.deals.filter(x=>x!==d);S.blacklist[d.id]=S.month.n+2;S.rep-=5;rep.lines.push([SPONSORS.find(s=>s.id===d.id).name+' deal FAILED. Budget withdrawn.',0]);Chat.burst('sponsorfail',{},5)}}
  // Summary row
  const pl=S.bank-m.startBank;const summary={n:m.n,endBank:S.bank,endNet:net(),pl,wag:m.wag,won:m.won,lost:m.lost,donos:m.donos,spons:m.spons,rent:m.rent,interest:m.interest,paid:m.paid,missed:rep.missed,folStart:m.folStart,folEnd:S.followers,by:m.by,samples:m.samples,peak:m.peak,low:m.low,dealsDone:m.dealsDone||[],lines:rep.lines,credit:S.credit,cooked:S.cooked};
  S.months.push(summary);if(S.months.length>24)S.months.shift();
  S.month=freshMonth(m.n+1);renderHud(pl);save();report(summary);makeOffers();updateDay();
  if(S.bank<1)S.pending.push({k:'bust'})}
function miss(l,L,rep){S.rep-=10;Chat.sys('missed a payment to '+L.name+'. '+pick(L.lines.miss));
  if(l.l.startsWith('f')){const f=S.profile.friends[+l.l[1]];f.trust-=25;S.profile.friends.forEach(o=>{if(o!==f)o.trust-=8});Chat.burst('friendmiss',{n:f.n},4);if(l.missed>=2){S.pending.push({k:'friend',i:+l.l[1]})}}
  else if(l.l==='bank'){S.credit-=120;if(l.missed>=2){if(S.home>0){const sold=Math.floor(homeVal()*.5);const applied=Math.min(sold,l.owed);l.owed-=applied;S.bank+=sold-applied;rep.lines.push(['Barnet Mutual REPOSSESSED the '+HOMES[S.home].name,sold-applied]);S.home=0;Chat.burst('evicted',{},6)}else{// sold to Duke
        l.l='tony';l.rate=.2;rep.lines.push(['Barnet Mutual sold your debt. To a man called Duke.',0]);S.pending.push({k:'note'})}}}
  else if(l.l==='lucky'){S.luckyLock=true;if(l.missed>=2){l.l='tony';l.rate=.2;rep.lines.push(['Lucky handed your slip to Duke.',0]);S.pending.push({k:'note'})}}
  else if(l.l==='tony'){S.strikes++;S.profile.friends.forEach(f=>{if(S.strikes>=2)f.scared=1});S.pending.push({k:['note','phone','knock','kick'][Math.min(3,S.strikes-1)]})}}

/* ---------- Pending events: the knocking ladder ---------- */
function runPending(){const e=S.pending.shift();if(!e)return;save();if(e.k==='bust'){onBust();return}if(['note','phone','knock','kick'].includes(e.k)&&!S.loans.find(x=>x.l==='tony')){runPending();return}
  const owed=tonyOwed();const art=(n,hh)=>h('img',{src:'art/hs/'+n+'.png',alt:'',style:'width:100%;max-height:'+(hh||200)+'px;object-fit:contain;image-rendering:pixelated;background:#000'});
  const next=()=>{closeModal();rerender();setTimeout(runPending,300)};
  if(e.k==='friend'){const f=S.profile.friends[e.i];modal(h('div',{},art('cs_first_night_street_background',160),h('h2',{},f.n.toUpperCase()+' CAME ROUND'),h('p',{},'"I\'m not angry. I\'m just... '+pick(['tired.','not lending again.','telling your nan.'])+'"'),h('p',{class:'muted'},'Trust '+f.trust+'. Pay them from LOANS and it comes back.'),h('button',{class:'gold big',onclick:next},'OK')),{closable:false});return}
  if(e.k==='note'){modal(h('div',{},art('cs_agent_door_background',160),h('h2',{class:'red'},'A NOTE UNDER THE DOOR'),h('div',{class:'panel paper'},h('p',{style:'font-family:var(--read);font-size:22px'},'"'+fmt(owed)+'. Friday. — T."')),h('p',{class:'muted'},'Strike '+S.strikes+'. He knows where you live. He has always known.'),h('button',{class:'gold big',onclick:next},'FOLD IT UP')),{closable:false});Chat.burst('tonynote',{},5);return}
  if(e.k==='phone'){const c=h('canvas',{width:320,height:200,style:'width:100%;background:#000'});const draw=()=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#07060c';x.fillRect(0,0,320,200);const f=HS('cu_phone_call_ear_face_cropped'),p=HS('cu_phone_call_hand_phone');if(f.complete)x.drawImage(f,68,0);if(p.complete)x.drawImage(p,163,93)};draw();setTimeout(draw,300);
    modal(h('div',{},c,h('h2',{class:'red'},'UNKNOWN NUMBER'),h('p',{},'"'+pick(['You\'re a hard man to find. No you\'re not. You stream.','I watched the stream. Forty people watched you lose my money.','Duke asked about you by name. That is not a compliment.'])+'"'),h('p',{class:'gold'},'"'+fmt(owed)+'. Or I come down."'),h('div',{class:'grid2'},h('button',{class:'gold',onclick:()=>{const l=S.loans.find(x=>x.l==='tony');payLoan(l.id,Math.min(S.bank,l.owed));next()}},'PAY WHAT YOU CAN'),h('button',{onclick:next},'HANG UP'))),{closable:false});Chat.burst('tonyphone',{},6);vib([200,100,200]);return}
  if(e.k==='knock'){const c=h('canvas',{width:320,height:200,style:'width:100%;background:#000'});let st=0;const draw=()=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#07060c';x.fillRect(0,0,320,200);const d=HS(st===0?'cu_door_kick_door_frame':'cu_door_kick_door_cracked');if(d.complete)x.drawImage(d,76,0);if(st>0){const b=HS('cu_door_kick_boot_shin');if(b.complete)x.drawImage(b,174,30)}};draw();setTimeout(draw,300);const knock=()=>{st=1;draw();snd.boom();vib(300);setTimeout(()=>{st=0;draw()},400)};const iv=setInterval(knock,1800);
    const l=S.loans.find(x=>x.l==='tony');const talk=()=>{clearInterval(iv);const ok=R()<.3+S.rep/200;if(ok){S.strikes=Math.max(1,S.strikes-1);modal(h('div',{},h('h2',{},'HE LISTENS'),h('p',{},'"'+pick(['One week. Because I like the stream.','Duke says you\'re entertaining. That bought you a week.','Fine. But the interest is now a feeling as well as a number.'])+'"'),h('button',{class:'gold big',onclick:next},'BREATHE')),{closable:false});Chat.burst('tonytalk',{},5)}else{S.strikes++;modal(h('div',{},h('h2',{class:'red'},'HE DOESN\'T'),h('p',{},'"'+pick(['That was a lot of words for no money.','Talk to the kettle.'])+'"'),h('button',{class:'red big',onclick:()=>{S.pending.unshift({k:'kick'});next()}},'...')),{closable:false})}};
    modal(h('div',{},c,h('h2',{class:'red'},'SOMEONE AT THE DOOR'),h('p',{},'Tony. Two others. One is holding a kettle like it\'s a briefcase.'),h('p',{class:'gold'},'Owed: '+fmt(owed)+' · you have '+fmt(S.bank)),h('div',{class:'stack'},h('button',{class:'gold big',onclick:()=>{clearInterval(iv);payLoan(l.id,Math.min(S.bank,l.owed));if(!S.loans.find(x=>x.l==='tony'))S.strikes=0;next()}},'PAY '+fmt(Math.min(S.bank,owed))+(S.bank>=owed?' · ALL OF IT':' · WHAT YOU HAVE')),h('button',{onclick:talk},'TALK YOUR WAY OUT · '+Math.round(30+S.rep/2)+'%'),h('button',{class:'red',onclick:()=>{clearInterval(iv);S.strikes++;S.pending.unshift({k:'kick'});next()}},'DON\'T ANSWER'))),{closable:false});Chat.burst('tonyknock',{},8);vib([300,100,300,100,300]);return}
  if(e.k==='kick'){const c=h('canvas',{width:320,height:200,style:'width:100%;background:#000'});const draw=()=>{const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#07060c';x.fillRect(0,0,320,200);const d=HS('cu_door_kick_door_broken'),b=HS('cu_door_kick_boot_shin');if(d.complete)x.drawImage(d,76,0);if(b.complete)x.drawImage(b,174,30)};draw();setTimeout(draw,300);snd.boom();vib([500,100,500]);
    const l=S.loans.find(x=>x.l==='tony');const took=Math.round(S.bank*.4*100)/100;S.bank-=took;let line='They take '+fmt(took)+' off the desk.';if(l){l.owed-=Math.min(took,l.owed)}
    if(S.home>0&&l&&l.owed>0){const sold=Math.floor(homeVal()*.5);const applied=Math.min(sold,l.owed);l.owed-=applied;S.bank+=sold-applied;line+=' The '+HOMES[S.home].name+' is Duke\'s now ('+fmt(sold)+' against the debt).';S.home=0}
    if(l&&l.owed<=0.009){S.loans=S.loans.filter(x=>x!==l);S.strikes=0;line+=' That covers it. "We\'re square. The door is on you."'}else if(l){S.cooked=true;line+=' It does not cover it. The kettle is a formality. You wake up owing '+fmt(l.owed)+' and Tony takes half of everything you win until it\'s gone.';S.viewers=Math.round(S.viewers*.3);if(S.live)toggleLive(false)}
    syncDebt();renderHud(-took);Chat.burst('kicked',{},10);
    modal(h('div',{},c,h('h2',{class:'red'},'THE DOOR COMES IN'),h('p',{},line),S.cooked?h('p',{class:'red disp',style:'font-size:10px'},'YOU ARE COOKED'):null,h('button',{class:'red big',onclick:next},S.cooked?'WAKE UP':'FIX THE DOOR')),{closable:false});return}}

/* ---------- Monthly report (the accountant) ---------- */
function grade(m){const r=m.pl/Math.max(100,m.startBank||m.endBank-m.pl||100);if(m.cooked)return['F','"I have stopped writing numbers and started writing your name in the margin."'];if(m.missed.length)return['D','"You paid some people. You did not pay the right ones."'];if(r>1)return['A','"I would like to never see this again. It will not happen again."'];if(r>.2)return['B','"A good month. Statistically it is spending a bad month\'s money."'];if(r>-.2)return['C','"Flat. Flat is a victory here. Take the victory."'];if(r>-.6)return['D','"Down. The chart looks like a staircase someone fell down."'];return['F','"I have drawn the chart in red because the printer refused."']}
function report(m){const [g,q]=grade(Object.assign({startBank:m.endBank-m.pl},m));const top=Object.entries(m.by).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,4);
  const cv=h('canvas',{width:360,height:150,style:'width:100%;background:#0b0912;border:2px solid var(--line2);touch-action:none'});const tip=h('div',{class:'muted tnum',style:'font-size:16px;min-height:18px;text-align:center'},'bank through the month · tap the chart');
  const cv2=h('canvas',{width:360,height:110,style:'width:100%;background:#0b0912;border:2px solid var(--line2)'});
  const box=h('div',{style:'text-align:left'},h('div',{class:'row between'},h('h2',{},'MONTH '+m.n+' · REPORT'),h('span',{class:'disp',style:'font-size:22px;color:'+(g==='A'||g==='B'?'var(--green)':g==='C'?'var(--gold)':'var(--red2)')},g)),
    h('p',{class:'muted',style:'font-size:17px'},S.profile.acct+': '+q),
    h('div',{class:'grid3'},stat('P/L',(m.pl>=0?'+':'')+fmt(m.pl)),stat('Wagered',fmt(m.wag)),stat('Net worth',fmt(m.endNet))),
    cv,tip,
    h('div',{class:'ledger'},h('div',{},h('span',{},'Won / lost'),h('span',{},h('span',{class:'green'},'+'+fmt(m.won)),' / ',h('span',{class:'red'},'-'+fmt(m.lost)))),h('div',{},h('span',{},'Donations · subs'),h('span',{class:'gold'},'+'+fmt(m.donos))),h('div',{},h('span',{},'Sponsors'),h('span',{class:'gold'},'+'+fmt(m.spons))),h('div',{},h('span',{},'Rent'),h('span',{class:'red'},'-'+fmt(m.rent))),h('div',{},h('span',{},'Interest charged'),h('span',{class:'red'},'-'+fmt(m.interest))),h('div',{},h('span',{},'Loan payments'),h('span',{},'-'+fmt(m.paid))),h('div',{},h('span',{},'Followers'),h('span',{},m.folStart+' → '+m.folEnd)),h('div',{},h('span',{},'Credit score'),h('span',{class:m.credit<500?'red':''},m.credit)),
      ...top.map(([g2,v])=>h('div',{},h('span',{class:'muted'},'  '+g2),h('span',{class:v>=0?'green':'red'},(v>=0?'+':'')+fmt(v)))),...m.lines.map(([t,v])=>h('div',{},h('span',{class:'muted'},t),h('span',{class:v<0?'red':v>0?'green':'muted'},v?(v>0?'+':'')+fmt(v):'')))),
    S.months.length>1?h('div',{},h('span',{class:'lbl'},'Net worth by month'),cv2):null,
    h('button',{class:'gold big',onclick:()=>{closeModal();rerender();setTimeout(runPending,300)}},S.pending.length?'THERE\'S SOMEONE AT THE DOOR':'NEXT MONTH'));
  modal(box,{closable:false});requestAnimationFrame(()=>{drawLine(cv,m.samples,tip);if(S.months.length>1)drawMonths(cv2)});snd.click()}
// Single series, one axis, 2px line, min/max labelled, tap for a value. Colors from the page tokens.
function drawLine(c,data,tip){const x=c.getContext('2d'),W=c.width,H=c.height,P={l:8,r:8,t:16,b:14};x.fillStyle='#0b0912';x.fillRect(0,0,W,H);if(data.length<2)data=[data[0]||0,data[0]||0];const mn=Math.min(...data),mx=Math.max(...data),span=Math.max(1,mx-mn);const px=i=>P.l+i/(data.length-1)*(W-P.l-P.r),py=v=>P.t+(1-(v-mn)/span)*(H-P.t-P.b);
  x.strokeStyle='#2a2440';x.lineWidth=1;[0,.5,1].forEach(f=>{const y=P.t+f*(H-P.t-P.b);x.beginPath();x.moveTo(P.l,y);x.lineTo(W-P.r,y);x.stroke()});
  const up=data[data.length-1]>=data[0];x.strokeStyle=up?'#5fd06a':'#ef5d75';x.lineWidth=2;x.beginPath();data.forEach((v,i)=>i?x.lineTo(px(i),py(v)):x.moveTo(px(i),py(v)));x.stroke();
  const fill=x.createLinearGradient(0,P.t,0,H);fill.addColorStop(0,up?'rgba(95,208,106,.25)':'rgba(239,93,117,.25)');fill.addColorStop(1,'rgba(0,0,0,0)');x.lineTo(px(data.length-1),H-P.b);x.lineTo(P.l,H-P.b);x.closePath();x.fillStyle=fill;x.fill();
  x.fillStyle='#e6e1d4';x.fillRect(px(data.length-1)-3,py(data[data.length-1])-3,6,6);x.font='8px "Press Start 2P"';x.fillStyle='#8d86a3';x.textAlign='left';x.fillText(fmt(mx),P.l,P.t-5);x.fillText(fmt(mn),P.l,H-3);x.textAlign='right';x.fillStyle='#e6e1d4';x.fillText(fmt(data[data.length-1]),W-P.r,py(data[data.length-1])-6);
  const onp=e=>{const r=c.getBoundingClientRect();const fx2=(e.clientX-r.left)/r.width*W;const i=clamp(Math.round((fx2-P.l)/(W-P.l-P.r)*(data.length-1)),0,data.length-1);tip.textContent='day '+Math.round(i/(data.length-1)*MONTH_DAYS)+' · bank '+fmt(data[i]);drawLine(c,data,tip);x.strokeStyle='#f2c14e';x.lineWidth=1;x.beginPath();x.moveTo(px(i),P.t);x.lineTo(px(i),H-P.b);x.stroke();x.fillStyle='#f2c14e';x.fillRect(px(i)-3,py(data[i])-3,6,6)};
  c.onpointermove=onp;c.onpointerdown=onp}
function drawMonths(c){const x=c.getContext('2d'),W=c.width,H=c.height,ms=S.months.slice(-12),P={l:8,r:8,t:14,b:14};x.fillStyle='#0b0912';x.fillRect(0,0,W,H);const vals=ms.map(m=>m.endNet),mn=Math.min(0,...vals),mx=Math.max(1,...vals),span=mx-mn||1;const bw=(W-P.l-P.r)/ms.length;const y0=P.t+(1-(0-mn)/span)*(H-P.t-P.b);
  ms.forEach((m,i)=>{const v=m.endNet,y=P.t+(1-(v-mn)/span)*(H-P.t-P.b);x.fillStyle=v>=0?'#f2c14e':'#ef5d75';x.fillRect(P.l+i*bw+2,Math.min(y,y0),bw-4,Math.max(2,Math.abs(y0-y)));x.fillStyle='#8d86a3';x.font='7px "Press Start 2P"';x.textAlign='center';x.fillText('M'+m.n,P.l+i*bw+bw/2,H-3)});
  x.strokeStyle='#2a2440';x.beginPath();x.moveTo(P.l,y0);x.lineTo(W-P.r,y0);x.stroke();x.fillStyle='#e6e1d4';x.font='8px "Press Start 2P"';x.textAlign='left';x.fillText(fmt(mx),P.l,P.t-4)}

/* ---------- The room (generated from the profile seed and what you own) ---------- */
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const SETS=[null,{w:'rm_flat_poor',items:['old_tv_emit','sofa_blanket','fridge','dying_plant','wall_picture','single_bed','radiator','drying_rack','bookshelf']},{w:'rm_flat_nicer',items:['old_tv_emit','sofa_blanket','fridge','plant','framed_print','bookshelf','floor_lamp_emit','mirror','rug']},{w:'rm_residence_bedroom',items:['wardrobe','double_bed','framed_print','table_lamp_emit','mirror','rug','armchair','curtain','dresser']},{w:'rm_residence_bedroom',items:['wardrobe','double_bed','framed_print','table_lamp_emit','armchair','dresser','curtain','mirror']}];
function drawRoom(c){if(!c||!c.isConnected)return;const W=c.width,H=c.height,x=c.getContext('2d');x.imageSmoothingEnabled=false;const hr=new Date().getHours(),night=hr<6||hr>=20;const r=rng(S.profile.seed+S.home*7);const S2=2;
  if(S.home===0){const bg=HS('cs_under_bridge_background');x.fillStyle='#07060c';x.fillRect(0,0,W,H);if(bg.complete&&bg.naturalWidth)x.drawImage(bg,0,0,320,200,0,0,W,H);const cb=HS('ex_ext_cardboard_bed');if(cb.complete)x.drawImage(cb,0,0,52,21,W*.08,H*.78,52*S2,21*S2);const lamp=HS('ex_ext_street_lamp_emit');if(lamp.complete)x.drawImage(lamp,0,0,18,50,W*.86,H*.5,18*S2,50*S2)}
  else{const set=SETS[S.home];const wall=HS(set.w+'_wall_plain'),sk=HS(set.w+'_wall_skirting');const floorY=H*.72;if(wall.complete&&wall.naturalWidth){for(let yy=0;yy<floorY;yy+=8*S2)for(let xx=0;xx<W;xx+=8*S2)x.drawImage(wall,0,0,8,8,xx,yy,8*S2,8*S2)}else{x.fillStyle='#2a2440';x.fillRect(0,0,W,floorY)}
    if(sk.complete&&sk.naturalWidth)for(let xx=0;xx<W;xx+=8*S2)x.drawImage(sk,0,0,8,8,xx,floorY-8*S2,8*S2,8*S2);
    x.fillStyle=S.home>=3?'#4a2f1e':'#3a3028';x.fillRect(0,floorY,W,H-floorY);x.fillStyle='rgba(0,0,0,.25)';for(let yy=floorY;yy<H;yy+=6*S2)x.fillRect(0,yy,W,1);
    // window with the sky outside
    const win=HS(set.w+'_window_lit_emit');const sky=HS(night?'sky_sky_night':hr<8||hr>=17?'sky_sky_dusk':'sky_sky_day'),city=HS('sky_sky_city_silhouette');const wx=W*.08,wy=H*.12,ww=24*S2*1.4,wh=28*S2*1.4;x.fillStyle='#0b0912';x.fillRect(wx,wy,ww,wh);if(sky.complete&&sky.naturalWidth)x.drawImage(sky,100,0,60,70,wx,wy,ww,wh);if(city.complete&&city.naturalWidth)x.drawImage(city,100,40,60,80,wx,wy+wh*.35,ww,wh*.65);x.strokeStyle='#ece5cc';x.lineWidth=3;x.strokeRect(wx,wy,ww,wh);x.beginPath();x.moveTo(wx+ww/2,wy);x.lineTo(wx+ww/2,wy+wh);x.moveTo(wx,wy+wh/2);x.lineTo(wx+ww,wy+wh/2);x.stroke();
    // door (cracked if Tony has been)
    const door=HS(set.w+'_door_shut');if(door.complete&&door.naturalWidth)x.drawImage(door,0,0,13,45,W-13*S2*1.6-6,floorY-45*S2*1.6,13*S2*1.6,45*S2*1.6);if(S.strikes>=3){x.strokeStyle='#07060c';x.lineWidth=2;x.beginPath();x.moveTo(W-20,floorY-60);x.lineTo(W-30,floorY-40);x.lineTo(W-18,floorY-25);x.stroke()}
    // furniture along the floor, deterministic per seed
    const items=[...set.items].sort(()=>r()-.5).slice(0,4+Math.min(3,S.home));let fx2=W*.3;for(const it of items){const im=HS(set.w+'_'+it);if(!im.complete||!im.naturalWidth)continue;const w=im.naturalWidth*S2,hh=im.naturalHeight*S2;if(fx2+w>W*.62)break;if(/print|picture|mirror|curtain/.test(it))x.drawImage(im,fx2,H*.1+r()*20,w,hh);else{x.drawImage(im,fx2,floorY-hh+4,w,hh);fx2+=w+6+r()*10}}
    // things you own show up: the fruit machine from the bar once you've won big, casino kit at the top
    if(S.biggest>=1000){const fm=HS('rm_bar_fruit_machine_emit');if(fm.complete)x.drawImage(fm,0,0,25,36,W*.2,floorY-36*S2+4,25*S2,36*S2)}
    if(S.home>=4){const rt=HS('rm_casino_roulette_table');if(rt.complete)x.drawImage(rt,0,0,29,20,W*.62,floorY-20*S2+4,29*S2,20*S2)}
    // sponsor neon
    let ny=H*.22;for(const d of S.deals){const sp=SPONSORS.find(s=>s.id===d.id);x.font='8px "Press Start 2P"';x.textAlign='right';x.fillStyle=['#58d6c9','#ef5d75','#f2c14e'][SPONSORS.indexOf(sp)%3];x.shadowColor=x.fillStyle;x.shadowBlur=8;x.fillText(sp.name,W-14,ny);x.shadowBlur=0;ny+=16}
    if(S.deals.find(d=>d.id==='rake')){const em=HS('tg_emblem');if(em.complete)x.drawImage(em,0,0,64,64,W*.68,H*.12,48,48)}}
  // you, at the desk
  const ch=H*.52,cw=ch*.7;drawChar(x,W*.72-cw/2,H-H*.06-ch,cw,ch,Math.floor(animT/6));
  if(S.cooked){x.fillStyle='rgba(176,48,58,.25)';x.fillRect(0,0,W,H);x.fillStyle='#ef5d75';x.font='10px "Press Start 2P"';x.textAlign='left';x.fillText('COOKED · TONY TAKES HALF',8,H-8)}
  x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,W,16);x.fillStyle='#ece5cc';x.font='8px "Press Start 2P"';x.textAlign='left';x.fillText((S.home===0?'UNDER THE BRIDGE':HOMES[S.home].name.toUpperCase())+' · MONTH '+S.month.n+' · DAY '+S.month.day+'/'+MONTH_DAYS,6,11);x.textAlign='left'}

/* ---------- Screens ---------- */
let rerenderT;function rerender(){clearTimeout(rerenderT);rerenderT=setTimeout(()=>{const hsh=(location.hash||'').slice(1);if(hsh==='me'||hsh==='loans'||hsh==='sponsors')go(hsh)},30)}
function loansView(v){const tot=debtTotal();const rows=[];
  for(const k of ['tony','lucky','bank','f0','f1','f2']){const L=lender(k);const owed=owedTo(k),cap=L.cap(),why=L.avail();const myLoans=S.loans.filter(l=>l.l===k);
    rows.push(h('div',{class:'panel stack'},h('div',{class:'row between'},h('div',{},h('h2',{},L.name.toUpperCase()),h('span',{class:'muted',style:'font-size:16px'},L.sub+' · '+(L.rate*100)+'%/month')),h('img',{src:'art/hs/'+L.face+'.png',alt:'',style:'height:40px;width:auto;image-rendering:pixelated'})),
      myLoans.length?h('div',{class:'ledger'},...myLoans.map(l=>h('div',{},h('span',{},'owe '+fmt(l.owed)+(l.missed?' · missed '+l.missed:'')+' · due '+fmt(minDue(l))),h('span',{class:'row',style:'gap:4px'},h('button',{class:'sm',onclick:()=>payLoan(l.id,minDue(l)||Math.min(l.owed,S.bank))},'MIN'),h('button',{class:'sm gold',onclick:()=>payLoan(l.id,l.owed)},'ALL'))))):null,
      why?h('p',{class:'red',style:'font-size:17px'},why):h('div',{class:'row'},h('span',{class:'lbl'},'Credit left '+fmt(Math.max(0,cap-owed))),...[100,500,2000].filter(a=>a<=cap-owed).map(a=>h('button',{class:'sm',onclick:()=>takeLoan(k,a)},'+$'+a)),cap-owed>0?h('button',{class:'sm gold',onclick:()=>takeLoan(k,cap-owed)},'MAX'):null),
      k.startsWith('f')&&tonyOwed()>0&&S.profile.friends[+k[1]].trust>=70?h('button',{class:'teal',onclick:()=>friendCover(+k[1])},'ASK '+L.name.toUpperCase()+' TO COVER TONY'):null))}
  v.append(h('div',{class:'stack'},h('div',{class:'head'},h('button',{class:'back',onclick:()=>go('me')},'◀ ME'),h('h1',{},'💸 LOANS'),h('span',{class:'badge'},'rep '+S.rep)),
    h('div',{class:'grid3'},stat('Owed',fmt(tot)),stat('Due month end',fmt(dueTotal()+RENT[S.home]+S.arrears)),stat('Credit',S.credit)),
    S.cooked?h('div',{class:'panel',style:'border-color:var(--red2)'},h('h2',{class:'red'},'YOU ARE COOKED'),h('p',{},'Tony takes half of every win until '+fmt(tonyOwed())+' is gone. Nobody else will lend. No property. The only way out is through.')):null,
    h('p',{class:'muted',style:'font-size:17px'},'They talk to each other. Stiff a friend and the others hear. Miss the bank twice and they sell you to Duke. Miss Tony and he comes round. Rent is '+fmt(RENT[S.home])+' a month.'),...rows))}
function sponsorsView(v){const list=[];for(const o of S.offers){const sp=SPONSORS.find(s=>s.id===o.id);list.push(h('div',{class:'panel paper stack'},h('div',{class:'row between'},h('h2',{style:'color:#2a2420'},sp.name),h('span',{class:'badge',style:'color:#7a6c4e;border-color:#7a6c4e'},'OFFER · '+fmt(o.budget))),h('p',{},sp.blurb),h('p',{style:'font-size:17px'},'Allocated budget '+fmt(o.budget)+'. 20% on signing, the rest per task, one month to finish:'),h('div',{class:'ledger'},...sp.tasks.map(t=>h('div',{},h('span',{},t[2]),h('span',{},fmt(Math.round(o.budget*t[3])))))),h('div',{class:'grid2'},h('button',{class:'gold',onclick:()=>acceptOffer(o.id)},'SIGN'),h('button',{onclick:()=>declineOffer(o.id)},'PASS'))))}
  for(const d of S.deals){const sp=SPONSORS.find(s=>s.id===d.id);list.push(h('div',{class:'panel stack'},h('div',{class:'row between'},h('h2',{},sp.name),h('span',{class:'badge'},'due end of month '+d.due)),h('div',{class:'ledger'},...sp.tasks.map((t,i)=>h('div',{},h('span',{class:d.done[i]?'green':''},(d.done[i]?'✓ ':'')+t[2]),h('span',{},(t[0]==='mult'?fx(d.prog[i],1)+'x':t[0]==='wager'?fmt(d.prog[i]):d.prog[i])+' / '+(t[0]==='wager'?fmt(t[1]):t[1])+' · '+fmt(Math.round(d.budget*t[3])))))),h('div',{class:'row between'},h('span',{class:'muted'},'paid so far '+fmt(d.paid)+' of '+fmt(d.budget)+' · $'+sp.rate+'/viewer/bet live'),h('button',{class:'sm teal',onclick:readAd},'READ THE AD'))))}
  const locked=SPONSORS.filter(s=>!dealOf(s.id)&&!S.offers.find(o=>o.id===s.id)).map(s=>h('div',{},h('span',{class:'muted'},s.name),h('span',{class:'muted'},(S.blacklist[s.id]||0)>S.month.n?'blacklisted until M'+S.blacklist[s.id]:s.need.followers?s.need.followers+' followers':s.need.peak?'peak '+s.need.peak+' viewers':'wager '+fmt(s.need.wagered))));
  v.append(h('div',{class:'stack'},h('div',{class:'head'},h('button',{class:'back',onclick:()=>go('me')},'◀ ME'),h('h1',{},'📺 SPONSORS'),h('span',{class:'badge'},S.deals.length+'/2 active')),h('p',{class:'muted',style:'font-size:17px'},'Companies allocate a budget. You get 20% for signing and the rest per task, on stream. Fail and the budget goes back and they stop calling.'),...list,list.length?null:h('p',{class:'muted'},'No offers right now. Grow the stream.'),h('span',{class:'lbl'},'Who\'s watching your numbers'),h('div',{class:'ledger'},...locked)))}
// Inserted into the ME tab
function decorateMe(){const stack=view.firstElementChild;if(!stack)return;const p=S.profile;const scene=$('scene');
  // Room / outside toggle
  let mode='room';const room=h('canvas',{id:'room',width:400,height:250,style:'width:100%;aspect-ratio:16/10;display:block;background:#0b0912;border:2px solid var(--line2)'});scene.after(room);scene.hidden=true;
  const tog=h('div',{class:'grid2'},h('button',{class:'sm sel',onclick:e=>{mode='room';scene.hidden=true;room.hidden=false;tog.children[0].classList.add('sel');tog.children[1].classList.remove('sel')}},'ROOM'),h('button',{class:'sm',onclick:()=>{mode='out';scene.hidden=false;room.hidden=true;tog.children[1].classList.add('sel');tog.children[0].classList.remove('sel')}},'OUTSIDE'));room.after(tog);
  let raf;(function loop(){if(!room.isConnected)return;if(!room.hidden)drawRoom(room);raf=requestAnimationFrame(loop)})();
  const card=h('div',{class:'panel paper stack'},h('div',{class:'row between'},h('h2',{style:'color:#2a2420'},p.name.toUpperCase()),h('button',{class:'sm',onclick:()=>{S.profile=newProfile();save();go('me');toast('NEW BACKSTORY')}},'REROLL')),h('p',{style:'font-size:18px'},bio()),h('p',{style:'font-size:17px;color:#7a1f28'},'"'+p.catch+'"'),
    h('div',{class:'ledger'},...p.friends.map((f,i)=>h('div',{},h('span',{},f.n+' · '+f.rel),h('span',{class:f.scared?'red':f.trust<35?'red':f.trust>=70?'green':''},f.scared?'not answering':'trust '+f.trust+(owedTo('f'+i)?' · owe '+fmt(owedTo('f'+i)):''))))));
  tog.after(card);
  const money=h('div',{class:'grid2'},h('button',{class:(S.debt>0?'red':''),onclick:()=>go('loans')},'💸 LOANS'+(S.debt>0?' · OWE '+fmt(S.debt):'')),h('button',{class:(S.offers.length?'gold':''),onclick:()=>go('sponsors')},'📺 SPONSORS'+(S.offers.length?' · '+S.offers.length+' OFFER'+(S.offers.length>1?'S':''):S.deals.length?' · '+S.deals.length+' ACTIVE':'')));card.after(money);
  const mo=S.month;const monthCard=h('div',{class:'panel stack'},h('div',{class:'row between'},h('h2',{},'MONTH '+mo.n+' · DAY '+mo.day+'/'+MONTH_DAYS),h('span',{class:'badge'},'1 bet = 1 day')),h('div',{class:'bar'},h('i',{style:'width:'+(mo.day/MONTH_DAYS*100)+'%'})),h('div',{class:'grid3'},stat('This month',(S.bank-mo.startBank>=0?'+':'')+fmt(S.bank-mo.startBank)),stat('Rent due',fmt(RENT[S.home]+S.arrears)),stat('Loans due',fmt(dueTotal()))),
    S.months.length?h('div',{class:'row between'},h('span',{class:'muted',style:'font-size:17px'},'Last month: '+(S.months[S.months.length-1].pl>=0?'+':'')+fmt(S.months[S.months.length-1].pl)+' · grade '+grade(Object.assign({startBank:S.months[S.months.length-1].endBank-S.months[S.months.length-1].pl},S.months[S.months.length-1]))[0]),h('button',{class:'sm',onclick:()=>report(S.months[S.months.length-1])},'REPORT')):h('p',{class:'muted',style:'font-size:17px'},'Your accountant '+p.acct+' reports at the end of every month. Rent and interest land then too.'),
    h('button',{class:'sm',onclick:()=>{S.month.day=MONTH_DAYS;endMonth()}},'CLOSE THE MONTH NOW'));money.after(monthCard);
  // Dono goal control in the stream block
  const goal=h('div',{class:'row'},h('span',{class:'lbl'},'Dono goal'),S.donoGoal?h('span',{class:'gold'},S.donoGoal.what+' '+fmt(S.donoGoal.got)+'/'+fmt(S.donoGoal.amt)):null,...[['RENT',RENT[S.home]+S.arrears],['TONY',tonyOwed()],['LODGE',20000]].filter(g=>g[1]>0).map(g=>h('button',{class:'sm',onclick:()=>{S.donoGoal={what:g[0],amt:g[1],got:0};save();Chat.sys('set a dono goal: '+g[0]+' '+fmt(g[1]));Chat.burst('goalset',{},3);go('me')}},g[0])));
  const hdrs=[...stack.querySelectorAll('h2')];const sh=hdrs.find(x=>x.textContent.includes('STREAM'));if(sh)sh.after(goal);
  const old=current;current={cleanup:()=>{cancelAnimationFrame(raf);old&&old.cleanup&&old.cleanup()}}}
function updateDay(){const d=$('daychip');if(d){d.textContent='M'+S.month.n+' D'+S.month.day;d.className='badge'+(S.cooked?' red':S.debt>0?' gold':'')}}

/* ---------- Chat vocabulary for all of this ---------- */
Object.assign(T,{
  tonychat:['TONY IS IN THE CHAT','tony????','he\'s watching you lose his money live','TonyTheShark: Friday.','mods do NOT ban tony','not the shark'],
  tonynote:['a NOTE','under the door is crazy','pay him bro','the handwriting is nice tbh','strike one','he knows where you live??'],
  tonyphone:['UNKNOWN NUMBER','dont pick up','PICK UP','he said kettle','the kettle arc','pay what you can','hang up hang up'],
  tonyknock:['HE IS AT THE DOOR','DONT OPEN IT','OPEN IT','I can hear the kettle','PAY HIM','talk your way out','bro is cooked','this is the best stream ever','CLIP IT','call someone','3 guys and a kettle'],
  tonytalk:['HE TALKED HIS WAY OUT','CHARISMA','a week!!','that was insane','gigachad','the stream saved him lol'],
  kicked:['THE DOOR','HE TOOK THE DESK MONEY','the house is gone','COOKED','he is actually cooked','F','F','F','end stream','half of everything now','tony arc complete','we are so cooked','someone call his nan'],
  uncooked:['HE PAID TONY OFF','SQUARE','FREE MAN','the arc is over','never again (again)','W','the door is still broken lol'],
  friendmiss:['$N is in the chat','$N: so about that money','awkward','pay your friends bro','not $N','friends before fruit machines'],
  friendcover:['$N IS A REAL ONE','actual friend','pay them back FIRST','marry them','W friend','tony paid by a nan'],
  evicted:['EVICTED','back to the bench','the pigeons are ready','rock bottom has a bench','F','property arc over'],
  sponsoroffer:['SPONSOR','sellout arc','take the money','read the ad bro','partnerships in the dms','bag secured?'],
  sponsorsign:['SELLOUT','SELLOUT','take the bag','W bag','ad read when','sponsored by lol','we eat tonight'],
  sponsorpay:['BAG','sponsor money hit','the task paid','W deal','they actually paid','free money fr'],
  sponsorfail:['DEAL FAILED','budget withdrawn LOL','they left','sponsor L','read the ad next time','blacklisted'],
  adread:['AD READ','not the slogan','KEKW','he said it with a straight face','sponsored','skip','SKIP','legally a beverage lmao'],
  goalset:['dono goal','ok ill chip in','rent goal is sad','for tony? no','goal set'],
  goalhit:['GOAL HIT','WE DID IT CHAT','pay the man','rent is paid','W chat','chat funded it'],
});
DONOS.push('for the rent goal','so tony leaves','sponsored by me','for the accountant','pay dee back');

/* ---------- Wire it in ---------- */
function init(){migrate();
  // HUD day chip
  const chip=h('span',{id:'daychip',class:'badge',onclick:()=>go('me'),style:'cursor:pointer;font-size:6px;padding:2px 3px;margin-left:6px'},'');$('bank').previousElementSibling.append(chip);updateDay();
  // Wrap the money functions. They are global function declarations, so reassigning the binding re-routes every call.
  const _stake=stake;stake=function(a){const ok=_stake(a);if(ok)onStake(+a);return ok};
  const _settle=settle;settle=function(w,st,g,n){const p=_settle(w,st,g,n);onSettle(p,st,g,n);return p};
  loan=function(){go('loans')};repay=function(){go('loans')};
  const _buy=buyHome;buyHome=function(i){const why=blocksProperty();if(why)return toast(why),snd.err();if(S.arrears>0)return toast('CLEAR THE ARREARS FIRST'),snd.err();_buy(i)};
  const _me=meView;meView=function(){_me();decorateMe()};
  const _reset=reset;reset=function(){_reset();for(const k of ['profile','month','loans','months','deals','offers'])delete S[k];migrate();updateDay()};
  const _go=go;go=function(name,arg){if(name==='loans'||name==='sponsors'){clear();document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='me'));(name==='loans'?loansView:sponsorsView)(view);try{location.hash=name}catch(e){}return}_go(name,arg)};
  const _sports=sportsView;sportsView=function(v){if(S.luckyLock){v.append(h('div',{class:'stack'},h('div',{class:'head'},h('h1',{},'⚽ SPORTSBOOK')),h('img',{src:'art/hs/cu_bet_slip_counter.png',alt:'',style:'width:100%;image-rendering:pixelated'}),h('div',{class:'panel'},h('h2',{class:'red'},'WINDOW SHUT'),h('p',{},'Lucky: "Settle what you owe and the window opens. Until then your winnings are mine anyway."'),h('button',{class:'gold big',onclick:()=>go('loans')},'GO TO LOANS'))));return}_sports(v)};
  // Donations route through the chat tick: patch the dono hook by watching bank jumps is fragile, so expose a hook Chat can call.
  window.LifeDono=onDono;
  // Hash routes
  const hsh=(location.hash||'').slice(1);if(hsh==='loans'||hsh==='sponsors')setTimeout(()=>go(hsh),0);
  if(S.pending.length)setTimeout(runPending,800);
  if(S.live){/* streaming income resumes naturally */}
  Object.assign(window.HC,{go,stake,settle,buyHome,meView,sportsView,reset,Life:API})}
const API={init,migrate,newProfile,bio,takeLoan,payLoan,friendCover,endMonth,report,makeOffers,acceptOffer,readAd,progress,runPending,drawRoom,debtTotal,tonyOwed,SPONSORS,LENDERS,RENT,MONTH_DAYS,get S(){return S}};
return API})();
window.addEventListener('DOMContentLoaded',()=>Life.init());
