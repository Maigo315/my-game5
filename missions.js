'use strict';
// Persistent lifetime counters; sheet definitions are deliberately independent of the active sheet.
const MISSION_SHEETS=[{id:'beginner1',title:'🔰 初心者ミッション①',reward:'ルミア加入',panels:[
 ['level4','魔物娘を4人レベル10にする',4,'material',50,'🌱'],
 ['claims','探索報酬を5回分受け取る',5,'ticket',10,'🎁'],
 ['grassB','草原Easyで到達度Bを達成する',1,'support',5,'🌾'],
 ['recruits','魔物娘を新たに3匹仲間にする',3,'rest',5,'🤝'],
 ['ticket','ご褒美チケットを1回使用する',1,'friend',5,'🎟️'],
 ['exploreItem','探索アイテムを1回使用する',1,'clock',5,'🎒'],
 ['player','プレイヤーレベルを5にする',5,'stone',300,'⭐'],
 ['supply','支給ボックスのレベルを3にする',3,'sureFriend',2,'📦'],
 ['home','ホーム画面の看板娘を設定する',1,'pt',500,'🏠']
],clear:{id:'lumia',n:1}},{id:'beginner2',title:'🔰 初心者ミッション②',reward:'魔物娘勧誘券（Easy）',clear:{id:'recruitEasy',n:1},panels:[
 ['team2','第2部隊で探索を開始する',1,'stone',1000,'🧭'],
 ['forestB','森林Easyで到達度Bを達成',1,'lumiaResearch',20,'🌳'],
 ['caveB','洞窟Easyで到達度Bを達成',1,'lumiaResearch',20,'⛰️'],
 ['ruinsB','廃墟Easyで到達度Bを達成',1,'lumiaResearch',20,'🏚️'],
 ['grassS','草原Easyで到達度Sを達成',1,'lumiaResearch',40,'🌾'],
 ['tradeSpend','交易所で3,000pt分購入する',3000,'material',300,'⚖️'],
 ['medal','アドバンスメダルを1個使用する',1,'clock',10,'🏅'],
 ['tavern','酒場のレベルを2にする',2,'ticket',20,'🍺'],
 ['book','図鑑に魔物娘を15種類登録する',15,'pt',1000,'📖']
]},{id:'support1',title:'📣 司令官応援ミッション①',reward:'アドバンスメダル ×30',clear:{id:'medal',n:30},panels:[
 ['normalS','草原Normalで到達度Sを達成',1,'lumiaResearch',20,'🌾'],
 ['forestNormalS','森林Normalで到達度Sを達成',1,'lumiaResearch',20,'🌳'],
 ['caveNormalS','洞窟Normalで到達度Sを達成',1,'lumiaResearch',20,'⛰️'],
 ['ruinsNormalS','廃墟Normalで到達度Sを達成',1,'lumiaResearch',20,'🏚️'],
 ['grassBoss','草原Normalのボスを1回討伐する',1,'lumiaResearch',40,'⚔️'],
 ['player','プレイヤーレベルを30にする',30,'clock',10,'⭐'],
 ['team3','第3部隊で探索を開始する',1,'stone',10000,'🧭'],
 ['maxLevel','魔物娘1人のレベルを50にする',50,'ticket',25,'🌱'],
 ['book','図鑑に魔物娘を40種類登録する',40,'pt',10000,'📖']
]},{id:'support2',title:'📣 司令官応援ミッション②',reward:'ボス勧誘券（Normal）',clear:{id:'recruitBossNormal',n:1},panels:[
 ['normal4S','Normal4地域で到達度Sを達成',4,'pt',20000,'🗺️'],
 ['hard4S','Hard4地域で到達度Sを達成',4,'stone',50000,'🗺️'],
 ['hard2S','Hard2地域で到達度Sを達成',2,'stone',50000,'⚔️'],
 ['wastelandBoss','荒野Hardのボスを1回討伐する',1,'recruitNormal',1,'⚔️'],
 ['templeVisit','神殿Hardを1回探索する',1,'lumiaDress',1,'🏛️'],
 ['player','プレイヤーレベルを45にする',45,'clock',15,'⭐'],
 ['normalBossBook','Normalのボスを1人仲間にする',1,'medal',20,'🤝'],
 ['maxLevel','魔物娘1人のレベルを70にする',70,'ticket',30,'🌱'],
 ['book','図鑑に魔物娘を80種類登録する',80,'pt',20000,'📖']
]},{id:'challenge1',title:'🚩 無限の挑戦ミッション①',reward:'ボス勧誘券（Hard）',clear:{id:'recruitBossHard',n:1},panels:[
 ['tombHardBoss','王家の墓Hardのボスを1回討伐',1,'stone',300000,'⚔️'],
 ['templeB','神殿Extreme+で到達度Bを達成',1,'stone',300000,'🏛️'],
 ['hardBossBook','Hardのボスを1人仲間にする',1,'medal',40,'🤝'],
 ['maxLevel','魔物娘1人のレベルを90にする',90,'ticket',40,'🌱'],
 ['tombExtremeBoss','王家の墓Extremeのボスを1回討伐',1,'fate',1,'⚔️'],
 ['player','プレイヤーレベルを60にする',60,'clock',20,'⭐'],
 ['book','図鑑に魔物娘を110種類登録する',110,'pt',50000,'📖'],
 ['specialBook','特殊遭遇魔物娘を3種類登録',3,'support',30,'✨'],
 ['facilitiesMax','訓練所以外の全施設を最大にする',1,'pt',50000,'🏠']
]},{id:'challenge2',title:'🚩 無限の挑戦ミッション②',reward:'プラチナ勧誘券',clear:{id:'recruitPlatinum',n:1},panels:[
 ['eternalBoss','エターナル・ペインを1回討伐',1,'urdResearch',50,'⚔️'],
 ['foxBoss','蟲狐を1回討伐',1,'urdResearch',50,'⚔️'],
 ['tragedyBoss','トラジェディを1回討伐',1,'urdResearch',50,'⚔️'],
 ['iroBoss','イロディオンを1回討伐',1,'urdResearch',50,'⚔️'],
 ['templeNoItemS','神殿Extreme+で探索アイテムなしS達成',1,'urd',1,'🏛️'],
 ['player','プレイヤーレベルを100にする',100,'clock',30,'⭐'],
 ['book','図鑑に魔物娘を155種類登録する',155,'pt',400000,'📖'],
 ['angelBook','図鑑に天使族を2種類登録する',2,'stone',2000000,'🪽'],
 ['resonanceSlots','共鳴枠を16枠以上にする',16,'bloom',1,'🔮']
]}];
const MISSION_GROUPS={normal4S:['wastelandNormal','snowfieldNormal','seaNormal','arenaNormal'],hard4S:['grassHard','forestHard','caveHard','ruinsHard'],hard2S:['wastelandHard','arenaHard']};
function missionGroupDetail(id){const ids=MISSION_GROUPS[id];return ids?'<div class="reward-lines">'+ids.map(k=>`<div>${esc(stg(k).name)} <b>${(state.best[k]??-1)>=4?'✓ S達成':'未達成'}</b></div>`).join('')+'</div>':'';}
function missionInt(v){return Number.isSafeInteger(v)&&v>=0?v:0;}
function initMissions(s,fresh=false){
 const old=s.missions, a=old?.version===1?old:null;
 const pending=s.teams.flatMap(t=>t.pending||[]),hist=s.history||[];
 const doneIntro=s.intro?.step==='done'&&!s.tutorial;
 const dog=s.discovered?.includes('犬娘');
 const advanced=!fresh&&doneIntro&&(s.rounds>=5||s.stageUnlocked.some(id=>id.endsWith('Normal'))||s.base.command>=3);
 const records=a?.records||{};
 const m=s.missions={version:1,records:{},achieved:{},claimed:{},cleared:{},view:0,unlimitedGate:(s.bosses?.['アークデーモン']?.claimedKills||0)>0};
 for(const k of ['claims','recruits','ticket','exploreItem','medal','tradeSpend','home','level4','maxLevel','team2','team3','templeNoItemS'])m.records[k]=missionInt(records[k]);
 if(a){for(const sheet of MISSION_SHEETS){m.achieved[sheet.id]=sheet.panels.filter(p=>a.achieved?.[sheet.id]?.includes(p[0])).map(p=>p[0]);m.claimed[sheet.id]=sheet.panels.filter(p=>a.claimed?.[sheet.id]?.includes(p[0])).map(p=>p[0]);m.cleared[sheet.id]=a.cleared?.[sheet.id]===true;}m.view=missionInt(a.view);if(!a.sheetCount&&m.cleared.beginner1)m.view=1;if((a.sheetCount||0)<MISSION_SHEETS.length)m.view=missionLastIndex(m);}
 else if(!fresh){
  // Old rounds exclude the scripted first expedition. Pending normal results have not been claimed.
  m.records.claims=Math.max(0,missionInt(s.rounds)-pending.filter(e=>e.stage!=='チュートリアル').length)+(dog||doneIntro?1:0);
  m.records.recruits=Math.max(0,missionInt(s.nextId)-4,s.units.length-3);
  m.records.home=s.homeUid&&s.homeUid!==HOME_SHANNON?1:0;
  m.records.ticket=advanced?1:0; m.records.exploreItem=advanced||pending.some(e=>ITEMS[e.itemUsed]?.explore)||s.teams.some(t=>ITEMS[t.explore?.info?.item]?.explore)?1:0;
  if(advanced)m.records.home=1;
  m.records.medal=s.pendingRoll||s.units.some(u=>u.researchCustom)||hist.some(x=>String(x).includes('カスタムアビリティ抽選'))?1:0;
  // Prior trade logs are bounded: only proven purchases count, not sales.
  m.records.tradeSpend=hist.reduce((n,x)=>{const r=String(x).match(/交易所：.* 購入（([\d,]+)pt）/);return n+(r?Number(r[1].replaceAll(',','')):0)},0);
  for(const id of [2,3]){const t=s.teams.find(t=>t.id===id);m.records['team'+id]=t&&(t.explore||t.rounds||t.pending?.length)?1:0;}
  m.records.templeNoItemS=pending.some(e=>e.stage==='神殿 Extreme+'&&e.grade==='S'&&e.itemUsed==='')?1:0;
 }
 if(pending.some(e=>e.stage==='神殿 Extreme+'&&e.grade==='S'&&e.itemUsed===''))m.records.templeNoItemS=Math.max(1,m.records.templeNoItemS);m.sheetCount=MISSION_SHEETS.length;m.view=Math.min(m.view,missionLastIndex(m));missionCapture(s);return s;
}
function missionEvent(k,n=1){const r=state?.missions?.records;if(r&&Number.isSafeInteger(n)&&n>0)r[k]=Math.min(Number.MAX_SAFE_INTEGER,missionInt(r[k])+n);}
function missionCapture(s=state){const m=s?.missions;if(!m)return;const r=m.records;m.unlimitedGate=m.unlimitedGate||(s.bosses?.['アークデーモン']?.claimedKills||0)>0;
 r.level4=Math.max(r.level4,s.units.filter(u=>u.level>=10).length);r.maxLevel=s.units.reduce((max,u)=>Math.max(max,u.level||0),r.maxLevel);
 const values=missionValues(s);
 for(const sheet of MISSION_SHEETS){const done=m.achieved[sheet.id]||=[];for(const [id,,target] of sheet.panels)if((values[id]||0)>=target&&!done.includes(id))done.push(id);}
}
function missionPlayerLevel(s){let xp=s.exp,l=1;while(l<200){const need=Math.floor(100+12*l+.8*l*l);if(xp<need)break;xp-=need;l++;}return l;}
function missionValues(s){const v={...s.missions.records,player:missionPlayerLevel(s),supply:s.base.supply||0,tavern:s.base.tavern||0,book:CHARACTERS.filter(c=>s.discovered.includes(c.name)).length,grassBoss:Math.min(1,s.bosses?.['メイドミノタウロス']?.claimedKills||0)};
 for(const [id,ids] of Object.entries(MISSION_GROUPS))v[id]=ids.filter(k=>(s.best?.[k]??-1)>=4).length;
 v.wastelandBoss=Number((s.bosses?.[stg('wastelandHard').boss.name]?.claimedKills||0)>0);
 const killed=n=>Number((s.bosses?.[n]?.claimedKills||0)>0);
 v.tombHardBoss=killed(STAGES.find(t=>t.id==='tombHard').boss.name);
 v.tombExtremeBoss=Number(TOMB_BOSSES.some(b=>killed(b.name)));
 v.templeB=Number((s.best?.templeExtremePlus??-1)>=2);
 v.hardBossBook=Number(STAGES.some(t=>t.name.endsWith(' Hard')&&t.boss&&s.discovered.includes(t.boss.name)));
 v.specialBook=CHARACTERS.filter(c=>missionSpecialNames().has(c.name)&&s.discovered.includes(c.name)).length;
 v.facilitiesMax=Number(s.base.command>=6&&s.base.front>=3&&['supply','tavern','monument'].every(k=>s.base[k]>=20));
 v.eternalBoss=killed('エターナル・ペイン');v.foxBoss=killed('蟲狐');v.tragedyBoss=killed('トラジェディ');v.iroBoss=killed('イロディオン');
 v.angelBook=CHARACTERS.filter(c=>tribesOf(c).includes('天使')&&s.discovered.includes(c.name)).length;
 v.resonanceSlots=s.resonance?.slots?.length||0;
 v.templeVisit=Number(Object.hasOwn(s.best||{},'templeHard'));
 v.normalBossBook=Number(STAGES.some(t=>t.name.endsWith(' Normal')&&t.boss&&s.discovered.includes(t.boss.name)));
 for(const id of ['grass','forest','cave','ruins'])v[id+'B']=(s.best?.[id]??-1)>=2?1:0;
 for(const id of ['grass','normal','forestNormal','caveNormal','ruinsNormal'])v[id+'S']=(s.best?.[id]??-1)>=4?1:0;
 for(const id of [2,3]){const t=s.teams.find(t=>t.id===id);if(t&&(t.explore||t.rounds||t.pending?.length))v['team'+id]=1;}
 return v;
}
let missionSpecialCache;
function missionSpecialNames(){return missionSpecialCache||=(new Set(STAGES.flatMap(t=>t.id==='templeExtremePlus'?TEMPLE_PLUS_ENVS.flatMap(k=>stageSpecials(templePlusSnapshot(t,true,k)).map(x=>x.name)):stageSpecials(t).map(x=>x.name))));}
function missionLastIndex(m=state.missions){let i=0;while(i<MISSION_SHEETS.length-1&&m.cleared[MISSION_SHEETS[i].id]){if(MISSION_SHEETS[i+1].id==='challenge1'&&!m.unlimitedGate)break;i++;}return i;}
function missionProgress(p,s=missionSheet()){const [id,,target]=p,m=state.missions;if(m.achieved[s.id]?.includes(id))return target;return Math.min(target,missionValues(state)[id]||0);}
function missionAvailable(){return !state.tutorial&&!introActive()&&!!state.missions;}
function missionSheet(){return MISSION_SHEETS[Math.min(missionInt(state.missions.view),missionLastIndex())];}
function missionReady(s=missionSheet()){if(!missionAvailable()||MISSION_SHEETS.indexOf(s)>missionLastIndex())return [];const m=state.missions;return s.panels.filter(p=>m.achieved[s.id]?.includes(p[0])&&!m.claimed[s.id]?.includes(p[0]));}
function missionAllClaimed(s=missionSheet()){return s.panels.every(p=>state.missions.claimed[s.id]?.includes(p[0]));}
function missionClearReady(s=missionSheet()){return missionAvailable()&&MISSION_SHEETS.indexOf(s)<=missionLastIndex()&&missionAllClaimed(s)&&!state.missions.cleared[s.id];}
function missionMove(d){if(tab!=='missions'||modal||sideActive()||![-1,1].includes(d))return;state.missions.view=Math.max(0,Math.min(missionLastIndex(),state.missions.view+d));save();render();}
function missionEnter(){if(!missionAvailable())return;state.missions.view=missionLastIndex();go('missions');}
function missionButtonHTML(){if(!missionAvailable())return '';const current=MISSION_SHEETS[missionLastIndex()],n=missionReady(current).length+Number(missionClearReady(current));return `<div class="mission-home"><button class="scene-mission" onclick="missionEnter()" aria-label="ミッション${n?`（${n}件受取可能）`: ""}"><b>🔰 ミッション</b>${n?`<span class="mission-count" aria-hidden="true">${n}</span>`:''}</button></div>`;}
function missionRewardLabel(id){return id==='urdResearch'?'📖 ウルズの研究値':id==='urd'?'🌱 ウルズ加入':id==='lumiaResearch'?'📖 ルミアの研究値':id==='stone'?'💎 強化の石':id==='material'?'🪵 拠点資材':id==='pt'?'⚖️ 交易ポイント':itemLabel(id);}
function missionView(){if(!missionAvailable())return `<section class="panel"><p>初回チュートリアル終了後に解放されます。</p><button onclick="go('home')">ホームへ</button></section>`;
 const s=missionSheet(),m=state.missions,done=m.achieved[s.id]||[],claimed=m.claimed[s.id]||[],cleared=m.cleared[s.id];
 return `<section class="panel mission-panel"><div class="row"><h2>ミッション</h2><button class="secondary" onclick="go('home')">閉じる</button></div><header class="mission-sheet-header"><div class="mission-sheet-nav"><button class="secondary" aria-label="前のシート" ${m.view>0?'':'disabled'} onclick="missionMove(-1)">‹</button><h3>${s.title}</h3><button class="secondary" aria-label="次のシート" ${m.view<missionLastIndex()?'':'disabled'} onclick="missionMove(1)">›</button></div><div class="mission-clear-preview">${s.clear.id==='lumia'?img(ch('c173')):`<span class="mission-clear-icon">${ITEM_ICONS[s.clear.id]}</span>`}<div><small>全クリア報酬</small><b>${esc(s.reward)}</b><span>達成 ${done.length}/9 · 受取 ${claimed.length}/9</span></div></div></header><div class="mission-grid">${s.panels.map((p,i)=>{const [id,label,target,reward,n,icon]=p,received=claimed.includes(id),ready=done.includes(id)&&!received,progress=missionProgress(p);return `<button class="mission-cell ${received?'received':ready?'ready':''}" onclick="missionOpen(${i})"><span class="mission-condition"><span class="mission-cell-icon" aria-hidden="true">${icon}</span>${esc(label)}</span><span class="mission-progress">${received?'✓ 受取済み':ready?'達成！':`${progress}/${target}`}</span><span class="mission-meter"><i style="width:${100*progress/target}%"></i></span><span class="mission-reward">${missionRewardLabel(reward)} <span class="mission-quantity">${['lumiaResearch','urdResearch'].includes(reward)?'+':'×'}${num(n)}</span></span></button>`}).join('')}</div><div class="mission-actions"><button ${missionReady().length?'':'disabled'} onclick="missionClaim(-1)">一括受取（${missionReady().length}件）</button><button ${missionClearReady()?'':'disabled'} onclick="missionClear()" title="全9マスの報酬受取後に解放">${cleared?'✓ 全クリア報酬 受取済み':'全クリア報酬を受け取る'}</button></div>${cleared?`<p class="muted mission-next">${m.view===MISSION_SHEETS.length-1?'全6シートクリア！ おめでとうございます！':m.view===3&&!m.unlimitedGate?'次のシート解放条件：神殿Hardのボス初討伐':'クリア済み！ 次のシートに挑戦できます。'}</p>`:'<p class="muted mission-note">全9マス受取でクリア報酬を獲得できます。</p>'}</section>`;
}
function missionOpen(i){if(tab!=='missions'||modal||!missionAvailable()||!missionSheet().panels[i])return; if(missionReady().includes(missionSheet().panels[i]))return missionClaim(i);modal={kind:'missionDetail',i};render();}
function missionClaim(i){if(tab!=='missions'||modal||state.pendingRoll||!missionAvailable()||sideActive())return false;sync();const s=missionSheet(),rows=missionReady().filter(p=>i===-1||p===s.panels[i]);if(!rows.length)return false;const totals={};for(const p of rows)totals[p[3]]=(totals[p[3]]||0)+p[4];for(const [id,n] of Object.entries(totals)){const current=id==='urdResearch'?researchPoints('c175'):id==='urd'?0:id==='lumiaResearch'?researchPoints('c173'):id==='stone'?state.resources[0]:id==='material'?state.resources[1]:id==='pt'?state.trade.pt:itemCount(id);if(!Number.isSafeInteger(current+n))return false;}
 const claimed=state.missions.claimed[s.id]||=[];let research=null,urdJoined=false;for(const p of rows)claimed.push(p[0]);for(const [id,n] of Object.entries(totals)){if(id==='urdResearch')research=addResearch('c175',n);else if(id==='urd'){if(!state.units.some(u=>u.cid==='c175')&&!state.discovered.includes('ウルズ')){state.units.push(createUnit('ウルズ',now(),true));state.discovered.push('ウルズ');missionEvent('recruits');syncBloomAchievements(state);urdJoined=true;}}else if(id==='lumiaResearch')research=addResearch('c173',n);else if(id==='stone')state.resources[0]+=n;else if(id==='material')state.resources[1]+=n;else if(id==='pt')state.trade.pt+=n;else itemAdd(id,n);}log(`${s.title}：${rows.length}件の報酬受取`);modal={kind:'missionRewards',totals,research,urdJoined};save();render();return true;}
function missionClear(){if(tab!=='missions'||modal||state.pendingRoll||sideActive()||!missionClearReady())return false;const s=missionSheet(),m=state.missions;if(s.clear.id==='lumia'){let u=state.units.find(u=>u.cid==='c173');if(!u){u=createUnit('ルミア',now(),true);state.units.push(u);missionEvent('recruits');}if(!state.discovered.includes('ルミア'))state.discovered.push('ルミア');syncBloomAchievements(state);modal={kind:'missionLumia',uid:u.uid};}else{if(!Number.isSafeInteger(itemCount(s.clear.id)+s.clear.n))return false;itemAdd(s.clear.id,s.clear.n);modal={kind:'missionSheetClear',sheet:s.id};}m.cleared[s.id]=true;log(`${s.title}全クリア：${s.reward}`);m.view=missionLastIndex();save();render();return true;}
function missionModal(m){let html='';if(m.kind==='missionDetail'){const s=missionSheet(),p=s.panels[m.i];if(!p)return '';html=`<h2>ミッション詳細</h2><p>${esc(p[1])}</p><p>進捗：${num(missionProgress(p))} / ${num(p[2])}</p>${missionGroupDetail(p[0])}${p[0]==='templeNoItemS'?'<p class="muted">出発時の探索アイテムを使わずにSを達成してください。大成功や聖獣の懐中時計、ご褒美チケットの使用は可能です。</p>':''}<p>報酬：${missionRewardLabel(p[3])} ${['lumiaResearch','urdResearch'].includes(p[3])?'+':'×'}${num(p[4])}</p>${state.missions.claimed[s.id]?.includes(p[0])?'<p>✓ 受取済み</p>':''}`;}else if(m.kind==='missionRewards'){html=`<h2>ミッション報酬獲得！</h2><div class="reward-lines">${Object.entries(m.totals).map(([id,n])=>`<div>${missionRewardLabel(id)} <b>＋${num(n)}</b></div>`).join('')}</div>${m.research?`<h3>${esc(ch(m.research.cid).name)}の研究が進みました！</h3>${reportChange(m.research.cid,m.research.before,m.research.after)}`:''}${m.urdJoined?`<div class="mission-lumia">${img(ch('c175'))}<h3>ウルズが仲間になりました！</h3><p>Lv.1 · 研究値 ${num(researchPoints('c175'))}</p></div>`:''}`;}else if(m.kind==='missionLumia'){const c=ch('c173');html=`<h2>全クリア！</h2><div class="mission-lumia">${img(c)}<h3>ルミアが仲間になりました！</h3><p>Lv.1 · ${tribeLabel(c)}</p><p>${c.abilities.map(esc).join('<br>')}</p></div>`;}else if(m.kind==='missionSheetClear'){const s=MISSION_SHEETS.find(s=>s.id===m.sheet);html=`<h2>全クリア！</h2><p>${esc(s.title)}クリア！</p><div class="reward-lines"><div>${itemLabel(s.clear.id)} <b>×${num(s.clear.n)}</b></div></div>`;}else return '';const next=['missionLumia','missionSheetClear'].includes(m.kind)&&!state.missions.cleared[missionSheet().id];return `<div class="modal"><div class="dialog">${html}${next?`<p class="notice">${esc(missionSheet().title)}が解放されました！</p>`:''}<button onclick="closeModal()">${next?'次のシートへ':'閉じる'}</button></div></div>`;}
