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
]}];
function missionInt(v){return Number.isSafeInteger(v)&&v>=0?v:0;}
function initMissions(s,fresh=false){
 const old=s.missions, a=old?.version===1?old:null;
 const pending=s.teams.flatMap(t=>t.pending||[]),hist=s.history||[];
 const doneIntro=s.intro?.step==='done'&&!s.tutorial;
 const dog=s.discovered?.includes('犬娘');
 const advanced=!fresh&&doneIntro&&(s.rounds>=5||s.stageUnlocked.some(id=>id.endsWith('Normal'))||s.base.command>=3);
 const records=a?.records||{};
 const m=s.missions={version:1,records:{},achieved:{},claimed:{},cleared:{},view:0};
 for(const k of ['claims','recruits','ticket','exploreItem','medal','tradeSpend','home','level4','maxLevel','team2','team3','templeNoItemS'])m.records[k]=missionInt(records[k]);
 if(a){for(const sheet of MISSION_SHEETS){m.achieved[sheet.id]=sheet.panels.filter(p=>a.achieved?.[sheet.id]?.includes(p[0])).map(p=>p[0]);m.claimed[sheet.id]=sheet.panels.filter(p=>a.claimed?.[sheet.id]?.includes(p[0])).map(p=>p[0]);m.cleared[sheet.id]=a.cleared?.[sheet.id]===true;}m.view=missionInt(a.view);}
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
 missionCapture(s);return s;
}
function missionEvent(k,n=1){const r=state?.missions?.records;if(r&&Number.isSafeInteger(n)&&n>0)r[k]=Math.min(Number.MAX_SAFE_INTEGER,missionInt(r[k])+n);}
function missionCapture(s=state){const m=s?.missions;if(!m)return;const r=m.records;
 r.level4=Math.max(r.level4,s.units.filter(u=>u.level>=10).length);r.maxLevel=s.units.reduce((max,u)=>Math.max(max,u.level||0),r.maxLevel);
 const values={...r,grassB:(s.best?.grass??-1)>=2?1:0,player:missionPlayerLevel(s),supply:s.base.supply||0};
 for(const sheet of MISSION_SHEETS){const done=m.achieved[sheet.id]||=[];for(const [id,,target] of sheet.panels)if((values[id]||0)>=target&&!done.includes(id))done.push(id);}
}
function missionPlayerLevel(s){let xp=s.exp,l=1;while(l<200){const need=Math.floor(100+12*l+.8*l*l);if(xp<need)break;xp-=need;l++;}return l;}
function missionProgress(p){const [id,,target]=p,m=state.missions;if(m.achieved.beginner1?.includes(id))return target;const r=m.records;return Math.min(target,id==='grassB'?((state.best.grass??-1)>=2?1:0):id==='player'?playerLv()[0]:id==='supply'?state.base.supply:r[id]||0);}
function missionAvailable(){return !state.tutorial&&!introActive()&&!!state.missions;}
function missionSheet(){return MISSION_SHEETS[0];}
function missionReady(){if(!missionAvailable())return [];const s=missionSheet(),m=state.missions;return s.panels.filter(p=>m.achieved[s.id]?.includes(p[0])&&!m.claimed[s.id]?.includes(p[0]));}
function missionAllClaimed(){const s=missionSheet();return s.panels.every(p=>state.missions.claimed[s.id]?.includes(p[0]));}
function missionClearReady(){return missionAvailable()&&missionAllClaimed()&&!state.missions.cleared[missionSheet().id];}
function missionButtonHTML(){if(!missionAvailable())return '';const n=missionReady().length+Number(missionClearReady());return `<div class="mission-home"><button class="scene-mission" onclick="go('missions')" aria-label="ミッション${n?`（${n}件受取可能）`: ""}"><b>🔰 ミッション</b>${n?`<span class="mission-count" aria-hidden="true">${n}</span>`:''}</button></div>`;}
function missionRewardLabel(id){return id==='stone'?'💎 強化の石':id==='material'?'🪵 拠点資材':id==='pt'?'⚖️ 交易ポイント':itemLabel(id);}
function missionView(){if(!missionAvailable())return `<section class="panel"><p>初回チュートリアル終了後に解放されます。</p><button onclick="go('home')">ホームへ</button></section>`;
 const s=missionSheet(),m=state.missions,done=m.achieved[s.id]||[],claimed=m.claimed[s.id]||[],cleared=m.cleared[s.id];
 return `<section class="panel mission-panel"><div class="row"><h2>ミッション</h2><button class="secondary" onclick="go('home')">閉じる</button></div><header class="mission-sheet-header"><h3>${s.title}</h3><div class="mission-clear-preview">${img(ch('c173'))}<div><small>全クリア報酬</small><b>ルミア加入</b><span>達成 ${done.length}/9 · 受取 ${claimed.length}/9</span></div></div></header><div class="mission-grid">${s.panels.map((p,i)=>{const [id,label,target,reward,n,icon]=p,received=claimed.includes(id),ready=done.includes(id)&&!received,progress=missionProgress(p);return `<button class="mission-cell ${received?'received':ready?'ready':''}" onclick="missionOpen(${i})"><span class="mission-condition"><span class="mission-cell-icon" aria-hidden="true">${icon}</span>${esc(label)}</span><span class="mission-progress">${received?'✓ 受取済み':ready?'達成！':`${progress}/${target}`}</span><span class="mission-meter"><i style="width:${100*progress/target}%"></i></span><span class="mission-reward">${missionRewardLabel(reward)} <span class="mission-quantity">×${num(n)}</span></span></button>`}).join('')}</div><div class="mission-actions"><button ${missionReady().length?'':'disabled'} onclick="missionClaim(-1)">一括受取（${missionReady().length}件）</button><button ${missionClearReady()?'':'disabled'} onclick="missionClear()" title="全9マスの報酬受取後に解放">${cleared?'✓ 全クリア報酬 受取済み':'全クリア報酬を受け取る'}</button></div>${cleared?'<p class="muted mission-next">初心者ミッション①クリア！ 次のシートは今後の更新で追加予定です。</p>':'<p class="muted mission-note">全9マス受取でクリア報酬を獲得できます。</p>'}</section>`;
}
function missionOpen(i){if(tab!=='missions'||modal||!missionAvailable()||!missionSheet().panels[i])return; if(missionReady().includes(missionSheet().panels[i]))return missionClaim(i);modal={kind:'missionDetail',i};render();}
function missionClaim(i){if(tab!=='missions'||modal||state.pendingRoll||!missionAvailable()||sideActive())return false;sync();const s=missionSheet(),rows=missionReady().filter(p=>i===-1||p===s.panels[i]);if(!rows.length)return false;const totals={};for(const p of rows)totals[p[3]]=(totals[p[3]]||0)+p[4];for(const [id,n] of Object.entries(totals)){const current=id==='stone'?state.resources[0]:id==='material'?state.resources[1]:id==='pt'?state.trade.pt:itemCount(id);if(!Number.isSafeInteger(current+n))return false;}
 const claimed=state.missions.claimed[s.id]||=[];for(const p of rows)claimed.push(p[0]);for(const [id,n] of Object.entries(totals)){if(id==='stone')state.resources[0]+=n;else if(id==='material')state.resources[1]+=n;else if(id==='pt')state.trade.pt+=n;else itemAdd(id,n);}log(`初心者ミッション①：${rows.length}件の報酬受取`);modal={kind:'missionRewards',totals};save();render();return true;}
function missionClear(){if(tab!=='missions'||modal||state.pendingRoll||sideActive()||!missionClearReady())return false;const s=missionSheet();let u=state.units.find(u=>u.cid==='c173');if(!u){u=createUnit('ルミア',now(),true);state.units.push(u);missionEvent('recruits');}if(!state.discovered.includes('ルミア'))state.discovered.push('ルミア');state.missions.cleared[s.id]=true;syncBloomAchievements(state);log('初心者ミッション①全クリア：ルミア加入');modal={kind:'missionLumia',uid:u.uid};save();render();return true;}
function missionModal(m){let html='';if(m.kind==='missionDetail'){const p=missionSheet().panels[m.i];if(!p)return '';html=`<h2>ミッション詳細</h2><p>${esc(p[1])}</p><p>進捗：${missionProgress(p)} / ${p[2]}</p><p>報酬：${missionRewardLabel(p[3])} ×${num(p[4])}</p>${state.missions.claimed.beginner1?.includes(p[0])?'<p>✓ 受取済み</p>':''}`;}else if(m.kind==='missionRewards'){html=`<h2>ミッション報酬獲得！</h2><div class="reward-lines">${Object.entries(m.totals).map(([id,n])=>`<div>${missionRewardLabel(id)} <b>＋${num(n)}</b></div>`).join('')}</div>`;}else if(m.kind==='missionLumia'){const c=ch('c173');html=`<h2>全クリア！</h2><div class="mission-lumia">${img(c)}<h3>ルミアが仲間になりました！</h3><p>Lv.1 · ${tribeLabel(c)}</p><p>${c.abilities.map(esc).join('<br>')}</p></div>`;}else return '';return `<div class="modal"><div class="dialog">${html}<button onclick="closeModal()">閉じる</button></div></div>`;}
