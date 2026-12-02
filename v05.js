'use strict';
// v0.5: カスタム抽選、探索アイテム、交易所のデータと共通処理。
const RARITIES=['C','UC','R','SR','UR'], RARITY_NAMES=['コモン','アンコモン','レア','スーパーレア','ウルトラレア'], RARITY_RATES=[40,30,20,7,3];
const steps=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const standard=[[3,4],[5,6],[7,8],[9],[10]], special=[[],[],[1],[2],[3]];
const CUSTOM={};
function def(id,label,values,unit='%'){CUSTOM[id]={id,label,values,unit}}
for(const [i,n] of ['攻撃力','防御力','魔法力'].entries())def('stat'+i,n+'+',standard);
def('ep','実効EP+',[[1],[2],[3],[],[4]]);
def('recruit','基本勧誘率+',standard,'pt');def('additional','追加勧誘率+',standard,'pt');def('boss','ボス勧誘率+',special,'pt');
def('recover','探索終了時 自身の元気+',[[1],[2],[3],[4],[5]],'');def('regen','待機時 元気回復速度+',[[10],[15],[20],[25],[30]]);def('extra','アビリティ追加消費元気−',[[10],[20],[30],[40],[50]]);def('greatRecover','大成功時 自身の元気+',[[5,6],[7],[8],[9],[10]],'');def('basic','探索基本消費元気−',special,'');
def('fast','探索時間−',standard);def('slow','探索時間+',[[3,4,5,6],[7,8,9,10],[],[],[]]);def('threshold','到達度要求EP−',[[1],[2],[3],[4],[5]]);
def('great','大成功率+',standard,'pt');def('resource','基本資源獲得量+',standard);def('greatReward','大成功時報酬倍率+',[[10],[15],[20],[25],[30]],'pt');
for(const [id,label] of Object.entries({full:'渾身',low:'背水',unity:'団結',solo:'孤高',quick:'早業',careful:'入念'}))def(id,label+'+',special,'');
const customList=u=>[...(u.custom||[]),...(researchSlotOpen(u)?[u.researchCustom]:[])].filter(Boolean), cv=(u,id)=>customList(u).filter(a=>a.id===id).reduce((n,a)=>n+a.value,0);
const customKey=a=>a.id;
function customText(a){if(!a)return '未習得';const d=CUSTOM[a.id];return `${d.label}${a.value}${d.unit}`}
function customHelp(a){if(!a)return '';const v=a.value;return ({resource:'強化の石・拠点資材・交易ptの基本報酬に適用（ボス固定・固有追加報酬は除く）',full:`開始時元気割合に比例し自身EP最大+${4*v}%`,low:`開始時元気減少割合に比例し自身EP最大+${5*v}%`,unity:`同種族の他の1人につき自身EP+${v+1}%`,solo:`同種族の他の仲間がいなければ自身EP+${3*v}%`,quick:`短縮10%につき大成功率+${.5+.5*v}pt`,careful:`延長10%につき自身EP+${[0,3,5,8][v]}%、大成功率+${v+1}pt`})[a.id]||''}
function weightedIndex(weights,rng=Math.random){let r=rng()*weights.reduce((s,v)=>s+v,0);for(let i=0;i<weights.length;i++){r-=weights[i];if(r<0)return i}return weights.length-1}
// レアリティ先行・有効系統均等・等級内数値均等。同一個体の他枠との重複は不可。
function customPool(r,excluded){return Object.values(CUSTOM).filter(d=>d.values[r]?.length&&!excluded.has(d.id));}
function rollCustomAtRarity(r,excluded,rng=Math.random){const pool=customPool(r,excluded),d=pool[Math.floor(rng()*pool.length)];return {id:d.id,rarity:r,value:d.values[r][Math.floor(rng()*d.values[r].length)]};}
function customExcluded(u,slot,s=state){return new Set(customSlotIndices(u,s).filter(i=>i!==slot).map(i=>customSlotGet(u,i)).filter(Boolean).map(customKey));}
function rollCustom(u,slot=0,s=state,rng=Math.random){const excluded=customExcluded(u,slot,s);const r=weightedIndex(RARITY_RATES.map((w,i)=>customPool(i,excluded).length?w:0),rng);return rollCustomAtRarity(r,excluded,rng);}
// 更新前にメダル消費済みの重複候補だけを同レアリティで一度置換。習得済み能力は維持。
function migratePendingAngelRoll(s,rng=Math.random){const p=s.pendingRoll;if(!p)return s;const u=s.units.find(u=>u.uid===p.uid);if(!u||!isAngelResearch(u.cid)||!p.next)return s;const excluded=customExcluded(u,p.slot,s);if(excluded.has(p.next.id))p.next=rollCustomAtRarity(p.next.rarity,excluded,rng);return s;}
const legacyResource=a=>a&&(a.id==='stone'||a.id==='material');
const legacyArea=a=>a&&['areaStat0','areaStat1','areaStat2','areaEp'].includes(a.id);
// beta.4: 既存能力を先に確保してから廃止枠を同レアリティで抽選する。
function migrateCustomV2(s,rng=Math.random){
 if(s.customVersion===2)return s;
 // 旧探索の終了時追加消費は当時のカスタム軽減率で処理する。
 const byUid=new Map(s.units.map(u=>[u.uid,u]));
 for(const t of s.teams){const e=t.explore;if(!e?.info||e.info.endExtraReduction)continue;
  e.info.endExtraReduction=Object.fromEntries((e.ids||t.party||[]).map(uid=>{const u=byUid.get(uid);return [uid,[...(u?.custom||[]),...((s.research?.[u?.cid]||0)>=200?[u.researchCustom]:[])].filter(a=>a?.id==='extra').reduce((n,a)=>n+a.value,0)];}));
 }
 for(const u of s.units){
  const indices=[...u.custom.keys(),...(u.researchCustom?[3]:[])];
  const resourceSlots=indices.filter(i=>legacyResource(customSlotGet(u,i))).sort((i,j)=>{const a=customSlotGet(u,i),b=customSlotGet(u,j);return b.rarity-a.rarity||b.value-a.value||i-j;});
  if(resourceSlots.length){const i=resourceSlots[0],a=customSlotGet(u,i);customSlotSet(u,i,{id:'resource',rarity:a.rarity,value:a.value});}
  const excluded=new Set(indices.map(i=>customSlotGet(u,i)).filter(a=>a&&Object.hasOwn(CUSTOM,a.id)).map(customKey));
  // 資源の重複分を先に解消してから、地域限定能力を枠番号順に移行。
  const redo=[...resourceSlots.slice(1),...indices.filter(i=>legacyArea(customSlotGet(u,i)))];
  for(const i of redo){const old=customSlotGet(u,i),next=rollCustomAtRarity(old.rarity,excluded,rng);customSlotSet(u,i,next);excluded.add(next.id);}
 }
 // メダル消費済みで未確定の抽選も保持。廃止・重複候補だけ同等級で置換する。
 const p=s.pendingRoll;
 if(p){const u=s.units.find(u=>u.uid===p.uid);if(u){
  p.old=customSlotGet(u,p.slot)||null;
  const indices=[...u.custom.keys(),...(u.researchCustom?[3]:[])];
  const excluded=new Set(indices.filter(i=>i!==p.slot).map(i=>customSlotGet(u,i)).filter(Boolean).map(customKey));
  if(legacyResource(p.next))p.next={id:'resource',rarity:p.next.rarity,value:p.next.value};
  if(legacyArea(p.next)||excluded.has(p.next.id))p.next=rollCustomAtRarity(p.next.rarity,excluded,rng);
 }}
 s.customVersion=2;return s;
}
function initCustom(u,s=state){if(!Array.isArray(u.custom)){u.custom=[null];if(ch(u.cid).boss||Math.random()<.5)u.custom[0]=rollCustom(u,0,s)}u.luckUsed||=0;return u}
const luckOf=u=>ch(u.cid).lv1[3]+(u.luckUsed||0);
const ITEMS={ticket:{name:'ご褒美チケット',price:300,desc:'元気50回復'},medal:{name:'アドバンスメダル',price:2000,desc:'カスタムアビリティを1回抽選'},clock:{name:'聖獣の懐中時計',price:1000,desc:'全部隊の探索を即時完了・自動周回解除'},candy:{name:'まっさらキャンディ',price:2000,desc:'育成初期化・資源返却（メダルは返却なし）'},bloom:{name:'開花の証',price:50000,desc:'通常カスタム枠+1（通常最大3枠・研究枠は別）'},fruit:{name:'幸運の果実',sell:10000,desc:'幸運+1（永続）'},honey:{name:'甘い蜜',sell:100,desc:'元気20回復'},milk:{name:'おいしいミルク',sell:1000,desc:'最大元気+5（永続）'}};
Object.assign(ITEMS,{cylinder:{name:'奇妙な円柱',price:30000,desc:'種族適性を現在と異なる組み合わせに再抽選。残り時間は最低24時間。'},sphere:{name:'奇妙な球体',price:50000,desc:'地形補正を現在と異なる環境に再抽選。ボス・勧誘候補も変更。残り時間は最低24時間。'},prism:{name:'不思議な角柱',price:50000,desc:'現在の環境を維持し、更新までの時間を24時間延長（累積可）。'}});
const EX_ITEMS={support:['探索応援セット',500,'部隊実効EP+10%'],speed:['びゅんびゅんセット',500,'探索時間−30%'],slow:['のんびりセット',500,'探索時間+30%'],zeal:['はりきりセット',500,'大成功率+30pt'],superZeal:['超はりきりセット',3000,'大成功確定'],boost:['報酬ブーストセット',500,'基本資源+30%'],friend:['友達作りセット',500,'基本勧誘率+30pt'],sureFriend:['絶対友達セット',3000,'基本勧誘確定'],cheat:['イカサマセット',3000,'通常到達度要求EP−20%'],hunt:['討伐支援セット',3000,'ボス討伐基準EP−10%（S到達・補正前討伐基準EP以上必須）'],rest:['休憩セット',500,'終了時全員元気+10'],luxRest:['豪華休憩セット',3000,'終了時全員元気+20'],fate:['運命の出会いセット',0,'基本勧誘確定・未加入優先'],inari:['お稲荷さんセット',0,'到達度要求EP+20%、大成功率+30pt、大成功時報酬倍率+25pt、終了時全員元気+10（花仙妖狐限定入手）']};
for(const [id,[name,price,desc]] of Object.entries(EX_ITEMS))ITEMS[id]={name,price:price||undefined,sell:id==='fate'?100000:id==='inari'?1500:undefined,desc,explore:true};
const SHOP_EX=Object.keys(EX_ITEMS).filter(x=>x!=='fate'&&x!=='inari'), BASIC_EX=SHOP_EX.filter(x=>ITEMS[x].price===500), HIGH_EX=SHOP_EX.filter(x=>ITEMS[x].price===3000);
const resourceNames=['強化の石','拠点資材'], rewardNames=[...resourceNames,'交易pt'], resourceRates=[1,10], DAY=86400000;
const itemCount=id=>id==='ticket'?state.tickets||0:state.items[id]||0;
function itemAdd(id,n){if(id==='ticket')state.tickets=(state.tickets||0)+n;else state.items[id]=(state.items[id]||0)+n}
const sellRate=id=>ITEMS[id].noSell?0:ITEMS[id].sell??Math.floor(ITEMS[id].price/2);
const SHOP_FIXED={ticket:[2,14],medal:[3,21],clock:[3,21],candy:[2,8]};
// 入荷は実績ごとに一度だけ。在庫と独立した永続フラグなので、購入後も再入荷しない。
function syncBloomAchievements(s){
 const t=s.trade;if(!t?.stock)return;
 t.achievements||={};t.stock.bloom??=0;
 const achievements=[
  ['firstHard',STAGES.some(stage=>stage.name.endsWith(' Hard')&&s.stageUnlocked.includes(stage.id))],
  // ボス結果は報酬受取まで非公開。討伐済みでも未受取なら入荷を保留する。
  ['templeHardBoss',(s.bosses?.[STAGES.find(stage=>stage.id==='templeHard')?.boss?.name]?.claimedKills||0)>0],
  ['tombExtremeBoss',['サニーハニィ','アストラ'].every(n=>(s.bosses?.[n]?.claimedKills||0)>0)],
  ['templeExtremePlusBoss',['エターナル・ペイン','蟲狐','トラジェディ','イロディオン'].every(n=>(s.bosses?.[n]?.claimedKills||0)>0)]
 ];
 for(const [key,achieved] of achievements){if(achieved&&!t.achievements[key]){t.stock.bloom++;t.achievements[key]=true;}}
}
function initTrade(s,ts){if(s.base.command<3)return;const t=s.trade;if(!t.stock){t.stock={ticket:2,medal:3,clock:3,candy:2,bloom:0,...Object.fromEntries(SHOP_EX.map(k=>[k,4]))};t.nextDay=ts+DAY;t.nextWeek=ts+7*DAY;}syncBloomAchievements(s);syncWings(s)}
function syncTrade(ts){initTrade(state,ts);const t=state.trade;if(!t.stock)return;while(t.nextDay<=ts){for(const id of ['ticket','medal','clock'])t.stock[id]=Math.min(SHOP_FIXED[id][1],t.stock[id]+SHOP_FIXED[id][0]);const pool=[...SHOP_EX];for(let i=0;i<4;i++){const id=pool.splice(Math.floor(Math.random()*pool.length),1)[0];t.stock[id]=Math.min(10,t.stock[id]+1)}t.nextDay+=DAY}while(t.nextWeek<=ts){t.stock.candy=Math.min(8,t.stock.candy+2);t.nextWeek+=7*DAY}}
const DROP_NORMAL=[[80,17,2.8,.19,.01],[70,23,6.5,.47,.03],[60,28,11,.93,.07],[50,33,15,1.8,.2],[40,38,19,2.5,.5]];
const DROP_GREAT=[[65,28,6.5,.47,.03],[50,35,14,.9,.1],[40,40,18,1.8,.2],[30,42,24,3.5,.5],[20,45,29,5,1]];
const DROP_POOLS=[['ticket','ticket','ticket',...BASIC_EX],['medal','medal','medal','medal','clock'],['candy',...HIGH_EX],['bloom','fruit','fruit'],['fate']];
function dropItem(stage,great=false,rng=Math.random){const index=stage.name.includes('Extreme+')?4:stage.name.includes('Extreme')?3:stage.name.includes('Hard')?2:stage.name.includes('Normal')?1:0;const pool=DROP_POOLS[weightedIndex((great?DROP_GREAT:DROP_NORMAL)[index],rng)];return pool[Math.floor(rng()*pool.length)]}
function dropsFor(stage,info,great,boss,rng=Math.random,onNormal=()=>{},onGreat=()=>false){const drops={};const add=id=>drops[id]=(drops[id]||0)+1;if(!info.stoneOnly&&info.grade>=0){if(rng()<(info.normalDropRate??.1*(info.grade+1))){add(dropItem(stage,false,rng));onNormal()}if(great&&!onGreat())add(dropItem(stage,true,rng))}if(boss?.won){if(rng()<.5)add(dropItem(stage,true,rng));if(boss.first){const first=stage.boss?.firstDrop||(stage.name.includes('Normal')?{medal:5}:{});for(const [id,n] of Object.entries(first))for(let i=0;i<n;i++)add(id)}}return drops}
function fisherDrop(rng=Math.random){const r=rng();return r<.5?SHOP_EX[Math.floor(rng()*SHOP_EX.length)]:r<.7?'ticket':r<.9?'medal':'clock'}
function eligibleFate(stage,grade){return grade<0?[]:stage.pool.slice(0,grade+1).flat().filter(n=>!state.discovered.includes(n)&&!state.teams.some(t=>t.pending.some(e=>e.recruited.includes(n))))}
function fateAllowed(stage,info){return pendingCount()===0&&eligibleFate(stage,info.grade).length>0}
function initV05(s){const old=s.version!==5;s.version=5;s.items||={};s.tickets||=0;s.trade||={pt:0,stock:null};s.discovered||=[...new Set(s.units.map(u=>ch(u.cid).name))];for(const u of s.units)initCustom(u,s);for(const t of s.teams){t.itemSelected||='';initItemAuto(t);if(old&&t.explore)t.explore.legacyV04=true}if(old){for(const [n,r] of Object.entries(s.bosses||{})){if(r.kills>0&&!r.firstRewardScheduled){r.firstRewardScheduled=true;if(r.claimedKills>0){s.items.medal=(s.items.medal||0)+5;s.history.unshift(n+' 初回討伐報酬：アドバンスメダル5個（移行）')}else{const e=s.teams.flatMap(t=>t.pending).find(e=>e.boss?.name===n&&e.boss.won);if(e){e.drops||={};e.drops.medal=(e.drops.medal||0)+5}}}}}initTrade(s,s.last);return s}
// v0.5 UI and transactions
function abilityLabel(a){return a?`<span class="custom-ability rarity-${RARITIES[a.rarity]}"><small>${RARITIES[a.rarity]}</small> ${esc(customText(a))}</span>`:'<span class="muted">未習得</span>'}
const ITEM_ICONS={cylinder:'',sphere:'',prism:'',ticket:'🎟️',medal:'🏅',clock:'⏱️',candy:'🍬',bloom:'🌸',fruit:'🍏',honey:'🍯',milk:'🥛',support:'📣',speed:'💨',slow:'🐢',zeal:'🔥',superZeal:'🌟',boost:'💰',friend:'🤝',sureFriend:'💞',cheat:'🎲',hunt:'⚔️',rest:'☕',luxRest:'🍰',fate:'💫',inari:'🦊'};
const itemLabel=k=>`${ITEM_ICONS[k]||''} ${esc(ITEMS[k].name)}`;
const compactCustom=u=>customList(u).length?`<div class="compact-custom">${customList(u).map(abilityLabel).join('')}</div>`:'';
function abilityFrame(a,header='',action=''){const rarity=a?RARITIES[a.rarity]:'empty';return `<div class="ability-frame frame-${rarity}"><div class="frame-top"><span>${header}${a?' ・ '+RARITY_NAMES[a.rarity]:''}</span>${action}</div><div class="frame-name">${abilityLabel(a)}</div>${a&&customHelp(a)?`<p class="frame-help">${esc(customHelp(a))}</p>`:''}</div>`}
function customUnitHTML(u){const busy=isExploring(u.uid),id=u.uid;return `<div class="custom-section"><h3 class="section-title">カスタムアビリティ</h3>${[0,1,2].map(i=>{if(i<u.custom.length){const action=itemCount('medal')?`<button class="mini-action" ${busy?'disabled':''} onclick="requestV05('medal','${id}',${i})">${u.custom[i]?'再抽選':'習得'} ↻</button>`:'';return abilityFrame(u.custom[i],`第${i+1}枠`,action)}return `<div class="ability-frame frame-locked"><span>第${i+1}枠</span><span>🔒 未解放</span>${i===u.custom.length&&itemCount('bloom')?`<button class="mini-action" ${busy?'disabled':''} onclick="requestV05('bloom','${id}')">解放</button>`:''}</div>`}).join('')}${researchFrame(u)}${busy?'<p class="muted">探索中は変更できません。</p>':''}</div>`}
function usableOn(id,u){if(id==='lumiaDress')return lumiaDressEligible(u);if(isWing(id))return wingEligible(id,u);if(!u||isExploring(u.uid)||id==='candy'&&(resonanceSlot(u)||ch(u.cid)?.noCandy))return false;if(['ticket','honey'].includes(id))return u.energy<maxEnergy(u);if(id==='milk')return (u.milkUsed||0)<10;if(id==='bloom')return u.custom.length<3;if(id==='medal')return u.custom.length>0;return ['fruit','candy'].includes(id)}
function unitItemsHTML(u){const keys=['ticket','honey','milk','fruit','candy'].filter(k=>itemCount(k)>0);return `<details class="training item-use" id="unit-items" data-uid="${u.uid}"><summary>道具を使う</summary>${keys.map(k=>`<button class="secondary level-btn" ${!usableOn(k,u)?'disabled':''} onclick="useItemOn('${k}','${u.uid}')">${itemLabel(k)}（${num(itemCount(k))}個）</button>`).join('')||'<p class="muted">使用できる道具はありません。</p>'}</details>${u.milkUsed||u.luckUsed?`<div class="training"><h3>永続強化</h3>${u.milkUsed?`<p>最大元気 +${5*u.milkUsed}（${u.milkUsed}/10）</p>`:''}${u.luckUsed?`<p>幸運 +${u.luckUsed}</p>`:''}</div>`:''}`}
function openItemTarget(id){if(RECRUIT_TICKETS[id])return openRecruitTicket(id);if(id==='shannonReport')return openReport();sync();if(!ITEMS[id]||ITEMS[id].explore||id==='clock'||!itemCount(id)||state.pendingRoll)return false;modal={kind:'itemTarget',id};render();return true}
function useItemOn(id,uid){sync();const u=get(uid);if(!itemCount(id)||!usableOn(id,u)||state.pendingRoll)return false;if(id==='medal'){modal={kind:'itemSlot',id,uid};render();return true}if(id==='milk')return requestMilk(uid);return requestV05(id,uid)}
function itemTargetModal(m){const id=m.id;let body;if(m.kind==='itemSlot'){const u=get(m.uid);body=`<p>${esc(ch(u.cid).name)}：対象の枠を選択</p>${customSlotIndices(u).map(i=>abilityFrame(customSlotGet(u,i),i===3?'研究枠':`第${i+1}枠`,`<button class="mini-action" onclick="requestV05('medal','${u.uid}',${i})">選択</button>`)).join('')}`}else{const units=state.units.filter(u=>usableOn(id,u));body=`${id==='ticket'?`<button class="secondary level-btn" onclick="openTicketTeams()">部隊一括使用</button><p>所持 ${num(itemCount(id))}枚</p>`:''}<p class="muted">使用できる魔物娘を選んでください。</p><div class="item-targets">${units.map(u=>`<button class="item-target" onclick="useItemOn('${id}','${u.uid}')">${unitImg(u)}<span><b>${esc(ch(u.cid).name)} ${levelHTML(u)}</b><small>元気 ${u.energy}/${maxEnergy(u)}${id==='milk'?' ・ '+(u.milkUsed||0)+'/10':id==='bloom'?' ・ '+u.custom.length+'/3枠':''}</small></span></button>`).join('')||'<p class="muted">使用できる魔物娘がいません。</p>'}</div>`}return `<div class="modal"><div class="dialog" role="dialog" aria-modal="true"><h2>${itemLabel(id)}</h2>${id==='medal'?medalBalance():id==='bloom'?bloomBalance():''}${body}<button class="secondary" onclick="closeModal()">閉じる</button></div></div>`}
function requestV05(id,uid,slot){sync();const u=uid&&get(uid);if(state.pendingRoll||!itemCount(id)||uid&&!usableOn(id,u))return false;modal={kind:'itemConfirm',id,uid,slot};render();return true}
function refundAmounts(u){return {stone:cumulative(u.level),bloom:u.custom.length-1,fruit:u.luckUsed||0,milk:u.milkUsed||0}}
function confirmV05(){if(modal?.kind!=='itemConfirm')return false;const {id,uid,slot}=modal;sync();const u=uid&&get(uid);if(!itemCount(id)||uid&&!usableOn(id,u))return closeModal();if(id==='lumiaDress'){if(!transformLumia(u))return closeModal();modal={kind:'lumiaDressResult',uid};save();render();clockResultFlash();return true;}else if(isWing(id)){if(!transformSeraph(id,u))return closeModal();}else if(TEMPLE_ENV_ITEMS.includes(id)){if(!applyTempleItem(id,now()))return closeModal();}else if(id==='ticket'){return confirmSingleTicket(uid);}else if(id==='clock'){const ts=now(),active=state.teams.filter(t=>t.explore);if(!active.length)return closeModal();itemAdd(id,-1);for(const t of state.teams){t.auto=false;t.stopAfter=false}for(const t of active){t.explore.ends=ts;endExplore(t.explore,t)}log('聖獣の懐中時計：'+active.length+'部隊の探索を即時完了');modal={kind:'clockResult',ids:active.map(t=>t.id)};save();render();clockResultFlash();return true;}
 else if(id==='honey'){if(u.energy>=maxEnergy(u))return closeModal();itemAdd(id,-1);u.energy=Math.min(maxEnergy(u),u.energy+(id==='ticket'?50:20));if(u.energy===maxEnergy(u))u.regenProgress=0;}
 else if(id==='fruit'){itemAdd(id,-1);u.luckUsed=(u.luckUsed||0)+1;}
 else if(id==='bloom'){if(u.custom.length>=3)return closeModal();itemAdd(id,-1);u.custom.push(null);}
 else if(id==='candy'){const r=refundAmounts(u);itemAdd(id,-1);state.resources[0]+=r.stone;itemAdd('bloom',r.bloom);itemAdd('fruit',r.fruit);itemAdd('milk',r.milk);u.level=1;u.cap=100;u.custom=[null];u.researchCustom=null;u.luckUsed=0;u.milkUsed=0;u.energy=Math.min(u.energy,maxEnergy(u));if(u.energy===maxEnergy(u))u.regenProgress=0;/* cooldowns stay to prevent reset abuse */reconcileResonance();}
 else if(id==='medal'){if(!customSlotValid(u,slot))return closeModal();const a=rollCustom(u,slot);itemAdd(id,-1);missionEvent('medal');state.pendingRoll={uid,slot,old:customSlotGet(u,slot),next:a};modal={kind:'customRoll',shown:false};save();render();const pending=state.pendingRoll;setTimeout(()=>{if(state.pendingRoll===pending&&modal?.kind==='customRoll'&&!modal.shown){modal.shown=true;render()}},2500);return true}
 else return false;modal=null;save();render();return true}
function showRoll(){if(modal?.kind==='customRoll'&&!modal.shown){modal.shown=true;render()}}
function selectRoll(useNew){const r=state.pendingRoll;if(!r||modal?.kind!=='customRoll'||!modal.shown||!r.old||typeof useNew!=='boolean')return false;modal.choice=useNew;render();document.getElementById(useNew?'roll-next':'roll-current')?.focus({preventScroll:true});return true}
function confirmRoll(){const r=state.pendingRoll;if(!r||modal?.kind!=='customRoll'||!modal.shown)return false;const choice=r.old?modal.choice:true;if(typeof choice!=='boolean')return false;return chooseRoll(choice)}
function chooseRoll(useNew){const r=state.pendingRoll;if(!r||modal?.kind!=='customRoll'||!modal.shown||typeof useNew!=='boolean'||useNew!==(r.old?modal.choice:true))return false;sync();const u=get(r.uid);if(!u||isExploring(r.uid)||!customSlotValid(u,r.slot))return false;customSlotSet(u,r.slot,useNew?r.next:r.old);state.pendingRoll=null;modal=null;save();render();return true}
function rollChoiceFrame(a,isNew,m,hasOld){
 const hidden=isNew&&!m.shown,chosen=m.shown&&(hasOld?m.choice===isNew:isNew),selectable=m.shown&&hasOld;
 const label=isNew?'新しいアビリティ':'現在のアビリティ',help=customHelp(a),tag=selectable||hidden?'button':'div';
 const attrs=hidden?'type="button" onclick="showRoll()" aria-label="抽選演出をスキップ"':selectable?`type="button" onclick="selectRoll(${isNew})" aria-pressed="${chosen}" aria-label="${label}：${esc(customText(a))}"`:'';
 return `<${tag} id="${isNew?'roll-next':'roll-current'}" class="ability-frame roll-choice frame-${RARITIES[a.rarity]}${hidden?' roll-stage roll-concealed':''}${chosen?' roll-selected':''}${selectable?' roll-selectable':''}" ${attrs}><span class="roll-label"><b>${label}</b>${isNew?'<span class="roll-new-mark">NEW</span>':''}</span><span class="roll-choice-body" ${hidden?'aria-hidden="true"':''}><span class="roll-rarity">${RARITY_NAMES[a.rarity]}</span><span class="frame-name">${abilityLabel(a)}</span>${help?`<span class="frame-help">${esc(help)}</span>`:''}</span>${hidden?'<span class="roll-light"><span class="roll-core">✦</span><span class="roll-hint">タップでスキップ</span></span>':''}${hasOld?`<span class="roll-select-state" aria-hidden="true">${chosen?'✓ 選択中':'○ 選択する'}</span>`:''}</${tag}>`;
}
function bloomBalance(confirm=false){return `<p class="medal-balance small">開花の証 所持：<b>${num(itemCount('bloom'))}個${confirm?` → ${num(Math.max(0,itemCount('bloom')-1))}個`: ''}</b></p>`}
function medalBalance(){return `<p class="medal-balance small">アドバンスメダル所持：<b>${num(itemCount('medal'))}個</b></p>`}
function rollResultHTML(r,m){const hasOld=!!r.old,ready=m.shown&&(!hasOld||typeof m.choice==='boolean');return `<h2 id="roll-title">カスタムアビリティ抽選</h2>${medalBalance()}<p class="roll-unit">${esc(ch(get(r.uid).cid).name)} 第${r.slot+1}枠</p><p class="roll-instruction">${hasOld?'残したいアビリティを選んでください。':'抽選結果を確認して習得してください。'}</p>${hasOld?`${rollChoiceFrame(r.old,false,m,true)}<div class="roll-arrow" aria-hidden="true">↓</div>`:''}${rollChoiceFrame(r.next,true,m,hasOld)}<button type="button" class="roll-confirm" ${ready?'':'disabled'} onclick="confirmRoll()">${hasOld?'この能力を残す':'習得する'}</button>`}

// v0.8 beta: persistent per-team exploration item settings.
const ITEM_MODES={manual:'手動',fixed:'固定',random:'ランダム'};
function isExId(id){return typeof id==='string'&&Object.hasOwn(EX_ITEMS,id)}
function initItemAuto(t){
 if(!t.itemAuto||typeof t.itemAuto!=='object')t.itemAuto={mode:'manual',fixed:'',pool:[],next:'',override:null};
 const a=t.itemAuto;if(!Object.hasOwn(ITEM_MODES,a.mode))a.mode='manual';
 if(!isExId(a.fixed))a.fixed='';a.pool=Array.isArray(a.pool)?[...new Set(a.pool.filter(isExId))]:[];
 if(!a.pool.includes(a.next))a.next='';if(a.override!==''&&!isExId(a.override))a.override=null;
 if(!isExId(t.itemSelected))t.itemSelected='';return a;
}
function autoItemEligible(id,t,stage,ts){
 if(!isExId(id)||itemCount(id)<=0)return false;
 if(id!=='fate')return true;
 if(!stage||pendingCount()!==0||t.party.length!==4)return false;
 const people=members(t);return energyCandidates(people).every(uid=>fateAllowed(stage,evaluate(people,stage,ts,uid,id)));
}
function plannedItem(t,stage,ts=now()){
 const a=initItemAuto(t);if(a.mode==='manual')return t.itemSelected;
 if(a.override!==null)return a.override;
 if(a.mode==='fixed')return autoItemEligible(a.fixed,t,stage,ts)?a.fixed:'';
 // Only draw when the existing reservation is no longer usable. No inventory reservation.
 if(!a.pool.includes(a.next)||!autoItemEligible(a.next,t,stage,ts)){
  const pool=a.pool.filter(id=>autoItemEligible(id,t,stage,ts));a.next=pool.length?pool[Math.floor(Math.random()*pool.length)]:'';
 }
 return a.next;
}
function consumeItemPlan(t){const a=initItemAuto(t);t.itemSelected='';if(a.override!==null){a.override=null;return}if(a.mode==='random')a.next='';}
function refreshItemPlans(ts=now()){for(const t of state.teams)if(!t.explore)plannedItem(t,stg(t.selected)||STAGES[0],ts)}
function exploreItemHTML(stage,p){const t=team(),a=initItemAuto(t),id=plannedItem(t,stage);return `<div class="training"><h3>探索アイテム <small>［${ITEM_MODES[a.mode]}］</small></h3><button class="secondary explore-item-open" onclick="openExploreItemSettings()">${id?itemLabel(id)+'（所持 '+num(itemCount(id))+'個）':'使用しない'}　›</button>${id?`<p class="small">${esc(ITEMS[id].desc)}。出発時に1個消費。</p>`:''}${a.override!==null?'<p class="small">今回のみ変更中</p>':''}${a.mode==='manual'?'<p class="muted">自動周回の2周目以降は使用しません。</p>':a.mode==='fixed'&&!id?'<p class="muted">指定アイテムの在庫不足・条件未達時は使用しません。</p>':a.mode==='random'&&!id?'<p class="muted">使用できる候補がありません。</p>':'<p class="muted">自動周回でも使用します。</p>'}${id==='fate'&&!fateAllowed(stage,p)?'<p class="notice">未受取報酬がなく、勧誘可能な未加入候補が必要です。</p>':''}</div>`}
function openExploreItemSettings(){sync();if(team().explore)return;modal={kind:'exploreItemSettings'};render()}
function updateItemSetting(action,value){sync();const t=team();if(t.explore){modal=null;render();return}const a=initItemAuto(t);
 if(action==='mode'&&Object.hasOwn(ITEM_MODES,value)){a.mode=value;a.override=null;if(value!=='manual')t.itemSelected='';}
 if(action==='fixed'&&(value===''||isExId(value)))a.fixed=value;
 if(action==='manual'&&(value===''||isExId(value)&&itemCount(value)>0))t.itemSelected=value;
 if(action==='override'&&(value===''||isExId(value)&&itemCount(value)>0))a.override=value;
 if(action==='clearOverride')a.override=null;
 if(action==='toggle'&&isExId(value)){a.next='';a.pool=a.pool.includes(value)?a.pool.filter(k=>k!==value):[...a.pool,value]}
 if(action==='all'){a.next='';a.pool=Object.keys(EX_ITEMS)}if(action==='none'){a.next='';a.pool=[]}
 plannedItem(t,stg(t.selected)||STAGES[0]);save();render();
}
function setExploreItem(id){updateItemSetting('manual',id)}
function itemOptions(id,all=false){return Object.keys(EX_ITEMS).filter(k=>all||itemCount(k)>0||k===id).map(k=>`<option value="${k}" ${k===id?'selected':''}>${itemLabel(k)}（${num(itemCount(k))}個）</option>`).join('')}
function exploreItemSettingsHTML(){const t=team(),a=initItemAuto(t),id=plannedItem(t,stg(t.selected)||STAGES[0]);return `<div class="modal"><div class="dialog"><h2>探索アイテム設定 · 第${t.id}部隊</h2><div class="actions">${Object.entries(ITEM_MODES).map(([k,n])=>`<button class="${a.mode===k?'':'secondary'}" onclick="updateItemSetting('mode','${k}')">${n}</button>`).join('')}</div><p class="small">次回使用：${id?itemLabel(id):'なし'}</p>${a.mode==='manual'?`<label>今回のアイテム<select aria-label="今回のアイテム" onchange="updateItemSetting('manual',this.value)"><option value="">使用しない</option>${itemOptions(t.itemSelected)}</select></label>`:a.mode==='fixed'?`<label>固定アイテム<select aria-label="固定アイテム" onchange="updateItemSetting('fixed',this.value)"><option value="">指定なし</option>${itemOptions(a.fixed,true)}</select></label><p class="muted">在庫・使用条件を満たす場合に毎回使用。</p>`:`<p class="small">チェックした種類の中から均等抽選。在庫0でも設定は残ります。</p><div class="actions"><button class="secondary" onclick="updateItemSetting('all')">すべて選択</button><button class="secondary" onclick="updateItemSetting('none')">すべて解除</button></div><div class="item-auto-list">${Object.keys(EX_ITEMS).map(k=>`<label class="item-auto-option"><input type="checkbox" ${a.pool.includes(k)?'checked':''} onchange="updateItemSetting('toggle','${k}')"><span><b>${itemLabel(k)}（${num(itemCount(k))}個）</b><small>${esc(ITEMS[k].desc)}</small></span></label>`).join('')}</div>`}${a.mode!=='manual'?`<h3>今回だけ変更</h3><select aria-label="今回だけ変更" onchange="this.value==='auto'?updateItemSetting('clearOverride'):updateItemSetting('override',this.value)"><option value="auto" ${a.override===null?'selected':''}>自動設定に従う</option><option value="" ${a.override===''?'selected':''}>今回だけ使用しない</option>${itemOptions(a.override)}</select><p class="muted">出発成立後は自動設定に戻ります。</p>`:''}<button onclick="closeModal()">閉じる</button></div></div>`}
function openTradeItemDetail(id){if(!Object.hasOwn(ITEMS,id))return;modal={kind:'tradeItemDetail',id};render()}
function tradeItemDetailHTML(m){const d=ITEMS[m.id];return `<div class="modal"><div class="dialog"><h2>${itemLabel(m.id)}</h2><p>${esc(d.desc)}</p>${d.explore?'<p class="small">探索出発時に1個消費します。</p>':''}${m.id==='fate'?'<p class="small">未受取報酬がなく、到達度に応じた未加入候補が必要です。</p>':''}${m.id==='hunt'?'<p class="small">ボス討伐判定には到達度Sに加え、軽減前の討伐基準EP以上の実効EPが必要です。</p>':''}<p>所持 ${num(itemCount(m.id))}個</p>${d.price?`<p>購入 ${num(d.price)}pt / 在庫 ${TEMPLE_ENV_ITEMS.includes(m.id)?"無制限":(state.trade.stock?.[m.id]||0)+"個"}</p>`:''}<p>換金 ${d.noSell?'不可':num(sellRate(m.id))+'pt'}</p><button onclick="closeModal()">閉じる</button></div></div>`}
function itemsView(){const rows=explore=>Object.entries(ITEMS).filter(([k,d])=>!!d.explore===explore&&itemCount(k)>0).map(([k,d])=>`<div class="item-row"><div><b>${itemLabel(k)}</b><p class="small">${esc(d.desc)}</p></div><b>${num(itemCount(k))}${k==='honey'?'/5':''}個</b>${explore?'':`<button ${k==='clock'?!state.teams.some(t=>t.explore)?'disabled':'':''} onclick="${k==='clock'||TEMPLE_ENV_ITEMS.includes(k)?`requestV05('${k}')`:`openItemTarget('${k}')`}">使用</button>`}</div>`).join('');return `${tradeLink()}<section class="panel"><h2>🎒 道具</h2>${rows(false)||'<p class="muted">所持している道具はありません。</p>'}</section><section class="panel"><h2>探索アイテム</h2><p class="muted">出発前にセットします。</p>${rows(true)||'<p class="muted">所持している探索アイテムはありません。</p>'}</section>`}
function tradeLink(){return `<section class="panel"><h2>⚖ 交易所</h2>${state.trade.stock?`<p>交易pt：<b>${num(state.trade.pt)}</b></p><button onclick="go('trade')">交易所を開く</button>`:'<p class="muted">司令室Lv.3で解放</p>'}</section>`}
function tradeView(){const t=state.trade;if(!t.stock)return tradeLink();return `<section class="panel"><button class="back-link" onclick="go('base')">‹ 拠点へ戻る</button><h2>⚖ 交易所</h2>${tradeShannonHTML()}<p>所持 <b>${num(t.pt)}pt</b></p><p class="muted" data-guide-trade-stock>次の補充 ${fmt(t.nextDay)} / 週補充 ${fmt(t.nextWeek)}</p><div class="actions"><button class="${tradeMode==='buy'?'':'secondary'}" onclick="setTradeMode('buy')">購入</button><button class="${tradeMode==='sell'?'':'secondary'}" onclick="setTradeMode('sell')">換金</button></div></section>${tradeMode==='buy'?`<section class="panel"><h2>購入</h2>${resonanceTradeRow()}${['ticket','medal','clock','candy','bloom',...SHOP_EX,...(state.stageUnlocked.includes('templeExtremePlus')?TEMPLE_ENV_ITEMS:[]),...availableWings()].filter(k=>k!=='bloom'||t.stock.bloom>0||t.achievements?.firstHard||t.achievements?.templeHardBoss||t.achievements?.tombExtremeBoss||t.achievements?.templeExtremePlusBoss).map(k=>`<div class="item-row"><div><button class="trade-item-detail" onclick="openTradeItemDetail('${k}')">${itemLabel(k)}　ⓘ</button><p class="small">${esc(ITEMS[k].desc)}</p><p class="small">${num(ITEMS[k].price)}pt / 在庫 ${TEMPLE_ENV_ITEMS.includes(k)?"無制限":t.stock[k]||0}</p><p class="small">所持数：${num(itemCount(k))}</p>${isWing(k)?`<button class="secondary wing-preview-link" onclick="openWingPreview('${k}')">変化先詳細</button>`:''}${k==='bloom'?'<p class="muted">攻略実績でのみ入荷（定期補充なし）</p>':''}</div><button ${(!TEMPLE_ENV_ITEMS.includes(k)&&!t.stock[k])||t.pt<ITEMS[k].price?'disabled':''} onclick="requestTrade('buy','${k}')">購入</button></div>`).join('')}</section>`:`<section class="panel"><h2>換金</h2>${resourceNames.map((n,i)=>`<div class="item-row"><div><b>${n}</b><p class="small">${resourceRates[i]}pt / 所持 ${num(state.resources[i])}</p></div><button ${!state.resources[i]?'disabled':''} onclick="requestTrade('sell','r${i}')">換金</button></div>`).join('')}${Object.keys(ITEMS).filter(k=>itemCount(k)>0&&!ITEMS[k].noSell).map(k=>`<div class="item-row"><div><button class="trade-item-detail" onclick="openTradeItemDetail('${k}')">${itemLabel(k)}　ⓘ</button><p class="small">${esc(ITEMS[k].desc)}</p><p class="small">${num(sellRate(k))}pt / 所持 ${num(itemCount(k))}</p></div><button ${!itemCount(k)?'disabled':''} onclick="requestTrade('sell','${k}')">換金</button></div>`).join('')}</section>`}`}
let tradeMode='buy';function setTradeMode(m){tradeMode=m;render()}
function tradeInfo(mode,id){const t=state.trade;if(!t.stock)return null;const r=/^r[01]$/.test(id)?Number(id[1]):-1;if(mode==='buy'){if(isWing(id)&&!availableWings().includes(id))return null;if(TEMPLE_ENV_ITEMS.includes(id))return state.stageUnlocked.includes('templeExtremePlus')?{name:ITEMS[id].name,price:ITEMS[id].price,max:Math.floor(t.pt/ITEMS[id].price),r}:null;if(!ITEMS[id]?.price||!Object.hasOwn(t.stock,id))return null;return {name:ITEMS[id].name,price:ITEMS[id].price,max:Math.min(t.stock[id],Math.floor(t.pt/ITEMS[id].price)),r}}if(r>=0)return {name:resourceNames[r],price:resourceRates[r],max:state.resources[r],r};if(!ITEMS[id]||ITEMS[id].noSell)return null;return {name:ITEMS[id].name,price:sellRate(id),max:itemCount(id),r}}
function requestTrade(mode,id){sync();const x=tradeInfo(mode,id);if(!x||x.max<1)return false;modal={kind:'tradeConfirm',mode,id};render();return true}
function tradeQuantity(all=false){const x=tradeInfo(modal.mode,modal.id),el=$('trade-qty');if(all&&x)el.value=x.max;const n=Number(el.value),valid=!!x&&Number.isSafeInteger(n)&&n>=1&&n<=x.max;$('trade-total').textContent=valid?num(n*x.price)+'pt':'数量を確認してください';$('trade-ok').disabled=!valid;const owned=$('trade-owned');if(owned){const count=itemCount(modal.id);owned.textContent=num(count)+' → '+(valid?num(count+n):'—');}}
function confirmTrade(){if(modal?.kind!=='tradeConfirm')return false;const {mode,id}=modal,n=Number($('trade-qty').value);sync();const x=tradeInfo(mode,id);if(!x||!Number.isSafeInteger(n)||n<1||n>x.max)return false;const value=n*x.price;if(!Number.isSafeInteger(value)||!Number.isSafeInteger(state.trade.pt+(mode==='sell'?value:-value)))return false;if(mode==='buy'){missionEvent('tradeSpend',value);state.trade.pt-=value;creditResonanceRefund(state);if(!TEMPLE_ENV_ITEMS.includes(id))state.trade.stock[id]-=n;if(isWing(id)){state.wingsPurchased||={};state.wingsPurchased[id]=true;}itemAdd(id,n)}else{state.trade.pt+=value;if(x.r>=0)state.resources[x.r]-=n;else itemAdd(id,-n)}log(`交易所：${x.name} ${n}個 ${mode==='buy'?'購入':'換金'}（${num(value)}pt）`);modal=null;save();render();return true}
function v05Modal(m){if(m.kind==='lumiaDressResult')return lumiaDressResult(m);if(m.kind==='itemConfirm'&&m.id==='lumiaDress')return lumiaDressConfirm(m);if(m.kind==='itemConfirm'&&isWing(m.id))return wingConfirmHTML(m);if(['itemTarget','itemSlot'].includes(m.kind))return itemTargetModal(m);let content='';if(m.kind==='customRoll'){const r=state.pendingRoll;if(!r)return '';content=rollResultHTML(r,m)}

 else if(m.kind==='tradeConfirm'){const x=tradeInfo(m.mode,m.id);if(!x)return '';content=`<h2>${ITEMS[m.id]?itemLabel(m.id):esc(x.name)}を${m.mode==='buy'?'購入':'換金'}</h2><p>1個 ${num(x.price)}pt / 最大 ${num(x.max)}個</p><div class="row"><input id="trade-qty" type="number" inputmode="numeric" min="1" max="${x.max}" value="1" oninput="tradeQuantity()"><button class="secondary" onclick="tradeQuantity(true)">最大</button></div><p>合計 <b id="trade-total">${num(x.price)}pt</b></p>${m.mode==='buy'?`<p>所持数：<b id="trade-owned" aria-live="polite">${num(itemCount(m.id))} → ${x.max>=1?num(itemCount(m.id)+1):'—'}</b></p>`:''}<div class="transfer-actions"><button class="secondary" onclick="closeModal()">キャンセル</button><button id="trade-ok" onclick="confirmTrade()">確定</button></div>`}
 else{const u=m.uid&&get(m.uid),r=m.id==='candy'&&u?refundAmounts(u):null;content=`<h2>${itemLabel(m.id)}を使用</h2>${m.id==='medal'?medalBalance():m.id==='bloom'?bloomBalance(true):''}<p>${u?esc(ch(u.cid).name)+'：':''}${esc(ITEMS[m.id].desc)}</p>${r?`<p>返却：強化の石 ${num(r.stone)}${r.bloom?` / 開花の証 ${r.bloom}`:''}${r.fruit?` / 幸運の果実 ${r.fruit}`:''}${r.milk?` / ミルク ${r.milk}`:''}</p><p class="notice">第1枠・解放済み研究枠も空き枠になります。研究値と研究枠の解放は維持されます。メダルは戻りません。</p>${resonanceCandyNotice(u)}`:''}${m.id==='ticket'&&u?`<p>元気 ${u.energy} → ${Math.min(maxEnergy(u),u.energy+50)} / ${maxEnergy(u)}</p><p>所持 ${num(itemCount('ticket'))}枚 → ${num(itemCount('ticket')-1)}枚</p>`:''}${m.id==='clock'?`<p>所持 ${num(itemCount('clock'))}個 → ${num(itemCount('clock')-1)}個</p><p>対象 ${state.teams.filter(t=>t.explore).length}部隊。全自動周回が解除されます。</p>`:''}<div class="transfer-actions"><button class="secondary" onclick="closeModal()">キャンセル</button><button onclick="confirmV05()">使用する</button></div>`}return `<div class="modal"><div class="dialog${m.kind==='customRoll'?' roll-dialog':''}" role="dialog" aria-modal="true" ${m.kind==='customRoll'?'aria-labelledby="roll-title"':''}>${content}</div></div>`}
