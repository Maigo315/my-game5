/* v0.11.0-alpha.6: independent, resumable optional guides. */
const SIDE_GUIDES={
 missionComplete:{screen:'missions',steps:[
  {text:'司令官さん！|全てのミッションを|達成しましたね！'},
  {text:'最初はたった3人だった|探索隊が、|ここまで立派になるなんて……'},
  {text:'本当にお疲れ様でした！'},
  {text:'あなたは最高の司令官です！|今後ともよろしくお願いします！'}]},
 homeEdit:{screen:'home',modal:'homePicker',steps:[
  {text:'ここでは、|ホーム画面を|カスタマイズできます！'},
  {text:()=>homeAreas().length===1?'今は「草原」しか|ありませんが、|探索先が増えると|背景も変更できるように|なります！':'探索先が増えると、|選べる背景も|増えていきますよ！',focus:'.home-bg-options'},
  {text:'お気に入りの魔物娘を|ホーム画面に|置いてくださいね！|……もちろん私でも|いいですよ？'}]},
 base:{screen:'base',steps:[
  {text:'ここでは、|基地の施設を|建設・強化できます！'},
  {text:'拠点資材は|探索報酬で入手できますよ。|ですが、今回は特別に|少しだけあげちゃいます！'},
  {gift:true},
  {text:'試しに|「司令室」のレベルを|あげてみましょう！',focus:'button[onclick="upgradeFacility(\'command\')"]',action:true},
  {text:'司令室のレベルが|上がると、|新たな施設が解放されます'},
  {text:()=>state.sideGuide.upgraded?'これで「支給ボックス」が|解放されましたね！|こんな感じで、|基地を発展させてくださいね！':'「支給ボックス」は|司令室Lv.2で解放されます。|こんな感じで、|基地を発展させてくださいね！',focus:'[data-guide-facility="supply"]'},
  {text:'ちなみに、|「支給ボックス」は、|時間経過でどこかから|資源が送られてくる|不思議な箱です',focus:'[data-guide-facility="supply"]'},
  {text:'ホーム画面からも|受け取れるので、|溜まったら|回収してくださいね！'}]},
 units:{screen:'units',steps:[
  {text:'ここでは、|基地にいる魔物娘たちの|情報を確認できます！'},
  {text:'魔物娘をタップすると、|詳しい能力を確認したり、|強化の石を使って|レベルを上げたり|できますよ！'},
  {text:'魔物娘はそれぞれ異なる|固有アビリティを|持っています。|どんな能力を持っているのか、|ぜひ確認してみてくださいね！'}]},
 explore:{screen:'explore',steps:[
  {text:'探索では、|魔物娘たちの|元気を消費します',focus:'.energy-list'},
  {text:'自動周回をONにしておけば、|元気が足りる限り|繰り返し探索してくれますよ！',focus:'button[onclick="toggleAuto()"]'},
  {text:'元気が足りなくなったら|探索はお休みです。|待機中は少しずつ|元気が回復しますからね！',focus:'.explore-party-slots .slot-energy'},
  {text:'元気が回復したら、|もう一度探索に|派遣してあげてください！'},
  {text:'元気をすぐに回復できる|アイテムもあるので、|それを使っても|いいかもしれませんね！'}]},
 level3:{screen:'home',steps:[
  {text:'そうそう、|まだ画面の説明が|不十分でしたね'},
  {text:'このボタンからは、|「拠点」画面に行けます。|拠点資材を使って|基地を発展させましょう！',focus:'.scene-base'},
  {text:'このボタンからは、|「魔物娘」画面に行けます。|現在基地にいる魔物娘を|確認したり、|強化したりできますよ',focus:'.scene-units'},
  {text:'このボタンからは、|「編成」画面に行けます。|これは前にも使いましたね！',focus:'.scene-party'},
  {text:'このボタンからは、|「ホーム画面編集」画面に|行けます。|この画面を|カスタマイズできますよ！',focus:'.home-scene-name button'},
  {text:'こちらにも色々ありますが、|詳しくは触ってみれば|わかると思います！',focus:'.home-scene-links button[onclick="go(\'book\')"],.home-scene-links button[onclick="go(\'help\')"],.home-scene-links button[onclick="go(\'settings\')"]'},
  {text:'このボタンからは、|「ミッション」画面に|行けます',focus:'.scene-mission'},
  {text:'どのような方針で進めるかは|全て司令官さんに|お任せしますが……',focus:'.scene-mission'},
  {text:'ミッションを攻略すると|報酬を貰えますので、|積極的にチェックすると|いいと思います！',focus:'.scene-mission'},
  {text:'ここを|タップしてみてください！',focus:'.resource-player',action:true,tag:'openLevel'},
  {text:'この画面では、|司令官さん自身のレベルを|確認できるほか、|報酬を獲得できます！',modal:'playerInfo'},
  {text:'レベル3になった報酬を|受け取ってみましょう！',focus:'button[onclick="claimLevelReward(3)"]',action:true,modal:'playerInfo',tag:'claimLevel'},
  {focus:'button[onclick="backLevelRewards()"]',action:true,modal:'levelRewardResult',tag:'rewardBack'},
  {text:()=>state.sideGuide.levelClaimedHere?'このように、報酬が|貰えるので、|レベルが上がったら|チェックしてみてください！':'レベルが上がったら、|こちらで報酬を|チェックしてみてください！',modal:'playerInfo'},
  {text:'司令官さんのレベルは|探索隊の強さに|直接は影響しませんが……',modal:'playerInfo'},
  {text:'拠点の施設建設に|必要だったりするので、|探索を繰り返して|レベルを上げてくださいね！',modal:'playerInfo'},
  {text:'これで説明は以上です！|引き続き|頑張っていきましょう！',modal:'playerInfo'},
  {text:'……あ！そうそう！|こちらは私からの|着任祝いです！|遠慮せずに|受け取ってください！',modal:'playerInfo'},
  {gift:'welcome',modal:'playerInfo'},
  {text:'全ては司令官さんに|お任せしますが……|特に貴重な品というわけでも|ないので、積極的に使うことを|おすすめします！',modal:'playerInfo'},
  {text:'ちなみに、ご褒美チケットや|聖獣の懐中時計は、|探索画面からも使えますよ！',modal:'playerInfo'}]},
 forest:{screen:'explore',steps:[
  {text:'新しい探索先が|解放されましたね！'},
  {text:'探索先によって、|活躍しやすい魔物娘は|異なります'},
  {text:'例えば森林では、|魔法が得意な魔物娘が|活躍しやすいですよ！',focus:'.stage-affinity > div:first-child'},
  {text:'それから、植物族や神秘族の|魔物娘は、|この探索先で|少し強くなります！',focus:'.stage-affinity > div:nth-child(2)'},
  {text:'探索先に合わせて、|部隊の編成を|考えてみてくださいね！'}]},
 items:{screen:'items',steps:[
  {text:'ここでは、|現在持っている道具を|確認できます！'},
  {text:'魔物娘に直接使う道具や、|探索に出発するときに|使う道具など、|いろいろな種類がありますよ！'},
  {text:'道具の詳しい効果は|説明文で確認できますので、|気になるものがあったら|チェックしてみてくださいね！'},
  {text:'道具を上手に使うことも、|司令官さんの|腕の見せどころです！'}]},
 trade:{screen:'trade',steps:[
  {text:'いらっしゃいませ！|ここは交易所です！'},
  {text:'ここでは、|交易ポイントを使って|アイテムを購入することが|できますよ',focus:'button[onclick="setTradeMode(\'buy\')"]'},
  {text:'「換金」から、|持っている道具を|交易ポイントに変換することも|できます！',focus:'button[onclick="setTradeMode(\'sell\')"]'},
  {text:'多くのアイテムは1日、|あるいは1週間で|在庫が補充されるので、|こまめに覗くと|いいと思います！',focus:'[data-guide-trade-stock]'}]},
 resonance:{screen:'resonance',steps:[
  {text:'ここでは、|成長共鳴を行えます！'},
  {text:'成長共鳴とは、|基地で最もレベルの高い|魔物娘4人の中で、|最もレベルの低い|魔物娘のレベルを基準に、|共鳴枠に設定した魔物娘を|成長させることができる|機能です',focus:'.res-level-banner'},
  {text:'…………'},
  {text:'……よ、要するに、|基地で4番目に|レベルが高い魔物娘と|同じレベルまで一気に|成長させることができるって|ことです！',focus:'.res-level-banner'},
  {text:'強化の石も必要無いので、|部隊の強化に|とっても役立つはずです！'},
  {text:'成長させたい魔物娘は、|こちらの枠に|配置してください',focus:'.res-card[onclick^="openResonanceSlot"]'},
  {text:'一度枠に配置した魔物娘の|成長共鳴を解除すると、|元のレベルに戻ります',focus:'.res-card[onclick^="openResonanceSlot"]'},
  {text:'また、手動で解除した枠は、|6時間経たないと|新しく魔物娘を配置できないので、|注意してくださいね',focus:'.res-card[onclick^="openResonanceSlot"]'},
  {text:'自動で共鳴が解除された場合は、|すぐに枠を再使用できますよ！'},
  {text:'成長共鳴の枠は、|交易ポイントと交換できます。|だんだん高くなりますが、|余裕があれば|増やしてみてくださいね！',focus:'button[onclick="requestResonanceBuy()"]'},
  {text:'まずは4人の魔物娘を|集中的に育てて、|他の魔物娘は成長共鳴で|強化する、という方法も|ありますよ！'}]},
 team2:{screen:'party',steps:[
  {text:'前線基地が強化されて、|第2部隊が解放されましたね！'},
  {text:'こちらから、|第2部隊を編成できます。|第1部隊と並行して、|探索を行なってくれますよ！',focus:'.team-tabs button[onclick="switchTeam(1)"]'},
  {text:'育成が不十分でも、|とりあえず探索に派遣して|おくといいと思います！'}]}
};
const SIDE_IDS=Object.keys(SIDE_GUIDES);
const WELCOME_ITEMS=[['ticket',20],['support',10],['rest',10],['clock',10]];
const EXTRA_GUIDES=['trade','resonance','team2','missionComplete'];
function grantWelcomeTo(s){const g=s.sideGuide;if(g.welcomeGift)return false;g.welcomeGift=true;g.welcomeClockBonus=true;s.resources[0]+=200;s.tickets=(s.tickets||0)+20;for(const [id,n] of WELCOME_ITEMS.slice(1))s.items[id]=(s.items[id]||0)+n;return true;}
function initSide(s,fresh=false,legacy=false){
 const old=s.sideGuide, hadGuide=old&&old.version===1, updated=hadGuide&&old.guideRevision===2;
 const g=s.sideGuide=hadGuide?old:{version:1,done:{},gift:false,id:null,step:0,upgraded:false};
 if(g.missionGuideRevision!==1&&g.id==='level3'&&Number.isInteger(g.step)&&g.step>=6)g.step+=3;g.missionGuideRevision=1;
 g.done=Object.fromEntries(SIDE_IDS.map(id=>[id,!!g.done?.[id]]));g.gift=!!g.gift;g.upgraded=!!g.upgraded;g.welcomeGift=!!g.welcomeGift;g.levelClaimedHere=!!g.levelClaimedHere;
 g.unlockNotices=Array.isArray(g.unlockNotices)?[...new Set(g.unlockNotices.filter(id=>s.stageUnlocked.includes(id)&&stg(id)))]:[];
 if(!SIDE_IDS.includes(g.id)||g.done[g.id]||!Number.isInteger(g.step)||g.step<0||g.step>=SIDE_GUIDES[g.id].steps.length){g.id=null;g.step=0;}
 if(!fresh&&s.intro?.step==='done'&&!s.tutorial&&!updated){const advanced=legacy||s.exp>=542||s.base.command>=3||s.rounds>=5;
  if(advanced){for(const id of SIDE_IDS)if(id!==g.id&&!EXTRA_GUIDES.includes(id))g.done[id]=true;
   s.history||=[];
   if(!g.gift&&g.id!=='base'){g.gift=true;s.resources[1]+=20;s.history.unshift('随時チュートリアル導入：拠点資材20個を一度限り配布');}
   if(grantWelcomeTo(s))s.history.unshift('シャノンから着任祝いを一度限り配布');s.history=s.history.slice(0,240);
  }else {if(!hadGuide&&(s.rounds>0||s.teams.some(t=>t.explore||t.pending?.some(e=>e.stage!=='チュートリアル'))))g.done.explore=true;if(s.best?.forest!=null||s.teams.some(t=>t.explore?.stageId==='forest'||t.pending?.some(e=>e.stage==='森林 Easy')))g.done.forest=true;}
 }
 // Upgrade once from alpha.5. A claimed welcome gift receives only the difference.
 if(g.welcomeGift&&!g.welcomeClockBonus){g.welcomeClockBonus=true;s.items.clock=(s.items.clock||0)+5;s.history||=[];s.history.unshift('着任祝い増量分：聖獣の懐中時計5個を一度限り配布');s.history=s.history.slice(0,240);}
 if(!fresh&&g.extraRevision!==1){const history=s.history||[];
  if(g.id!=='trade'&&s.trade?.stock&&history.some(x=>typeof x==='string'&&x.includes('交易所：')))g.done.trade=true;
  if(g.id!=='resonance'&&s.resonance?.unlocked&&(s.resonance.seenIntro||s.resonance.slots.length>2||s.resonance.slots.some(x=>x.uid||x.readyAt)||history.some(x=>typeof x==='string'&&x.includes('成長共鳴：'))))g.done.resonance=true;
  const t=s.teams.find(t=>t.id===2);if(g.id!=='team2'&&t&&(t.party.length||t.explore||t.pending?.length||t.rounds>0))g.done.team2=true;
 }
 g.extraRevision=1;g.guideRevision=2;return s;
}
function sideActive(){return !introActive()&&!!state?.sideGuide?.id;}
function sideCurrent(){return SIDE_GUIDES[state.sideGuide.id]?.steps[state.sideGuide.step];}
function sideGrant(){const g=state.sideGuide;if(g.gift)return;state.resources[1]+=20;g.gift=true;log('シャノンから拠点資材20個を獲得');}
function sideWelcome(){if(grantWelcomeTo(state))log('シャノンから着任祝いを獲得');}
function sideRestore(){if(!sideActive())return;const g=state.sideGuide,d=SIDE_GUIDES[g.id],step=sideCurrent();tab=d.screen;const kind=step.modal||d.modal;modal=kind?{kind}:null;if(kind==='levelRewardResult')modal.rows=[[3,'material',50]];if(tab==='explore'){const i=state.teams.findIndex(t=>t.id===g.teamId);if(i>=0)activeTeam=i;if(g.id==='forest'){selected='forest';team().selected='forest';}else selected=team().selected||'grass';}}
function sideMaybeStart(){if(introActive()||state.tutorial||state.pendingRoll||sideActive()||unlockNoticeReady())return;const g=state.sideGuide;if(!g)return;const candidates=[];
 if(tab==='home'&&modal?.kind==='homePicker')candidates.push('homeEdit');
 if(!modal){if(tab==='missions'&&state.missions?.cleared?.challenge2)candidates.push('missionComplete');if(tab==='home'&&playerLv()[0]>=3)candidates.push('level3');if(tab==='base')candidates.push('base');if(tab==='units'&&!bookRosterId)candidates.push('units');if(tab==='explore'){if(!team().explore)candidates.push('explore');if(selected==='forest'&&state.stageUnlocked.includes('forest'))candidates.push('forest');}if(tab==='items'&&g.welcomeGift)candidates.push('items');if(tab==='trade'&&state.trade.stock)candidates.push('trade');if(tab==='resonance'&&resonanceUnlocked())candidates.push('resonance');if(tab==='party'&&state.teams.some(t=>t.id===2))candidates.push('team2');}
 const id=candidates.find(id=>!g.done[id]);if(!id)return;g.id=id;g.step=0;g.upgraded=false;g.levelClaimedHere=false;g.teamId=tab==='explore'?team().id:null;save();}
function sideNormalize(){if(!sideActive())return;const g=state.sideGuide;if(g.id==='base'&&g.step===3){const u=facilityUpgrade('command');if(state.base.command>=2||!u||u.reason||state.resources[1]<u.cost){g.step=4;save();}}
 if(g.id==='level3'&&sideCurrent()?.tag==='claimLevel'&&state.levelRewardsClaimed.includes(3)){g.step+=2;save();}
 if(g.id==='base'&&sideCurrent()?.gift&&!g.gift){sideGrant();save();}if(g.id==='level3'&&sideCurrent()?.gift&&!g.welcomeGift){sideWelcome();save();}}
function sideFinish(){const g=state.sideGuide;if(g.id==='base')sideGrant();if(g.id==='level3'){sideWelcome();tab='home';modal=null;}g.done[g.id]=true;g.id=null;g.step=0;g.upgraded=false;g.teamId=null;save();render();if(tab==='home'&&!sideActive())window.scrollTo(0,0);}
function sideSkip(){if(sideActive()&&confirm('この説明をスキップしますか？'))sideFinish();}
function sideNext(){if(!sideActive())return;if(!sideFull){sideReveal();return;}if(sideCurrent()?.action)return;const g=state.sideGuide;if(g.step+1>=SIDE_GUIDES[g.id].steps.length){sideFinish();return;}g.step++;if(sideCurrent()?.gift==='welcome')sideWelcome();else if(sideCurrent()?.gift)sideGrant();save();render();}
function sideOnUpgrade(key){if(sideActive()&&state.sideGuide.id==='base'&&state.sideGuide.step===3&&key==='command'&&state.base.command>=2){state.sideGuide.upgraded=true;state.sideGuide.step=4;}}
function sideLevelAction(tag){if(!sideActive()||state.sideGuide.id!=='level3'||sideCurrent()?.tag!==tag)return false;state.sideGuide.step++;if(tag==='claimLevel')state.sideGuide.levelClaimedHere=true;return true;}
// Reward grant and notice queue are persisted together. Closing the notice never grants rewards.
function queueUnlockNotice(ids){const g=state.sideGuide;g.unlockNotices=[...new Set([...g.unlockNotices,...ids.filter(id=>stg(id)&&state.stageUnlocked.includes(id))])];}
function unlockNoticeReady(){return !introActive()&&!state.pendingRoll&&!sideActive()&&!!state.sideGuide?.unlockNotices?.length&&(modal?.kind==='rewards'||!modal&&tab==='home');}
function unlockNoticeVisible(){return !!document.querySelector('#side-layer .unlock-dialog');}
function dismissUnlockNotice(){if(!unlockNoticeVisible())return;state.sideGuide.unlockNotices=[];save();render();}
function paintUnlockNotice(){const layer=document.createElement('div');layer.id='side-layer';layer.className='side-layer';layer.innerHTML=`<div class="side-dim"></div><section class="side-gift unlock-dialog" role="dialog" aria-modal="true" aria-label="新探索先解放"><h2>🗺️ 新たな探索先が解放されました！</h2><div class="unlock-stage-list">${state.sideGuide.unlockNotices.map(id=>`<p>${esc(stg(id).name)}</p>`).join('')}</div><button onclick="dismissUnlockNotice()">${modal?.kind==='rewards'?'探索報酬へ':'閉じる'}</button></section>`;document.body.append(layer);layer.querySelector('button').focus({preventScroll:true});}
let sideTimer=0,sideEpoch=0,sideFull=false,sideTargets=[];
function sideReveal(){clearTimeout(sideTimer);introShowChars(Infinity);sideFull=true;const m=document.querySelector('#side-layer .intro-next');if(m)m.hidden=!!sideCurrent()?.action;}
function sidePosition(scroll=false){const layer=document.getElementById('side-layer'),box=layer?.querySelector('.intro-box');if(!box||!sideTargets.length)return;
 if(scroll){const r=sideTargets[0].getBoundingClientRect();if(r.top<105||r.bottom>innerHeight-130)sideTargets[0].scrollIntoView({block:'center',behavior:'instant'});}
 const rects=sideTargets.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight).map(r=>({x:Math.max(0,r.left-3),y:Math.max(0,r.top-3),right:Math.min(innerWidth,r.right+3),bottom:Math.min(innerHeight,r.bottom+3)}));
 const mask=layer.querySelector('#side-mask'),outlines=layer.querySelector('.side-outlines');mask.innerHTML='<rect width="100%" height="100%" fill="white"/>'+rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.right-r.x}" height="${r.bottom-r.y}" rx="7" fill="black"/>`).join('');outlines.innerHTML=rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.right-r.x}" height="${r.bottom-r.y}" rx="7" fill="none" stroke="#f7df92" stroke-width="3"/>`).join('');
 if(!rects.length)return;const top=Math.min(...rects.map(r=>r.y)),bottom=Math.max(...rects.map(r=>r.bottom)),h=box.offsetHeight;const above=top-8,below=innerHeight-bottom-8;let y=above>=h&&above>=below?top-h-8:below>=h?bottom+8:above>=h?top-h-8:above>=below?8:innerHeight-h-8;box.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';box.style.bottom='auto';}
function sidePaint(){clearTimeout(sideTimer);const epoch=++sideEpoch;document.getElementById('side-layer')?.remove();sideTargets=[];sideFull=false;if(unlockNoticeReady()){paintUnlockNotice();return;}sideMaybeStart();sideNormalize();if(!sideActive())return;const step=sideCurrent(),layer=document.createElement('div');layer.id='side-layer';layer.className='side-layer';
 if(step.tag==='rewardBack'){sideTargets=[...document.querySelectorAll(step.focus)];sideFull=true;return;}
 if(step.gift){const message=step.gift==='welcome'?`<p>以下のアイテムを獲得しました。</p><div class="welcome-gift-list"><div>💎 強化の石 ×200</div>${WELCOME_ITEMS.map(([id,n])=>`<div>${itemLabel(id)} ×${n}</div>`).join('')}</div>`:'<p>拠点資材を20獲得しました。</p>';layer.innerHTML=`<div class="side-dim"></div><section class="side-gift" role="dialog" aria-modal="true"><h2>🎁 アイテム獲得</h2>${message}<button onclick="sideNext()">閉じる</button></section>`;document.body.append(layer);sideFull=true;return;}
 const raw=typeof step.text==='function'?step.text():step.text;const phrases=raw.split('|');if(step.focus)sideTargets=[...document.querySelectorAll(step.focus)];layer.innerHTML=`${sideTargets.length?'<svg class="side-spotlights" width="100%" height="100%" aria-hidden="true"><defs><mask id="side-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/></mask></defs><rect width="100%" height="100%" fill="#13201988" mask="url(#side-mask)"/><g class="side-outlines"/></svg>':'<div class="side-dim soft"></div>'}<section class="intro-box" tabindex="0" aria-label="シャノンの案内">${state.sideGuide.id==='level3'&&!modal&&homeShannon()?'':'<img class="intro-chibi" src="assets/shannon-chibi.webp" alt="">'}<div class="intro-copy"><div class="intro-heading"><b>シャノン</b><button class="intro-skip" type="button">スキップ</button></div><div id="intro-line" data-full="${esc(phrases.join(''))}" aria-live="polite"></div><span class="intro-next" hidden>▼</span></div></section>`;
 document.body.append(layer);introPreparePhrases(layer.querySelector('#intro-line'),phrases);layer.querySelector('.intro-skip').onclick=e=>{e.stopPropagation();sideSkip();};const box=layer.querySelector('.intro-box');box.onclick=e=>{if(!e.target.closest('button'))sideNext();};box.onkeydown=e=>{if(e.target===box&&['Enter',' '].includes(e.key)){e.preventDefault();sideNext();}};
 if(sideTargets.length)requestAnimationFrame(()=>{if(epoch===sideEpoch){sidePosition(true);requestAnimationFrame(()=>{if(epoch===sideEpoch)sidePosition();});}});if(step.action&&!sideTargets.length){box.insertAdjacentHTML('beforeend','<p class="small">操作対象を表示できません。スキップで続行できます。</p>');}
 let i=0;const length=introPhraseParts.reduce((n,p)=>n+p.chars.length,0);const tick=()=>{if(epoch!==sideEpoch)return;introShowChars(++i);if(i<length)sideTimer=setTimeout(tick,25);else sideReveal();};tick();}
function sideAllowed(target){if(unlockNoticeVisible())return !!target.closest?.('#side-layer');return !sideActive()||!!target.closest?.('#side-layer')||!!(sideFull&&sideCurrent()?.action&&sideTargets.some(el=>el.contains(target)));}
for(const kind of ['click','pointerdown','submit','change','input','contextmenu'])document.addEventListener(kind,e=>{if(!sideAllowed(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('keydown',e=>{if(unlockNoticeVisible()){if(!sideAllowed(e.target)||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();document.querySelector('#side-layer button')?.focus();}return;}if(!sideActive())return;if(e.key==='Tab'){const els=[...document.querySelectorAll('#side-layer .intro-box,#side-layer button'),...(sideCurrent()?.action&&sideFull?sideTargets:[])];if(els.length){e.preventDefault();const i=els.indexOf(document.activeElement);els[(i<0?(e.shiftKey?els.length-1:0):i+(e.shiftKey?-1:1)+els.length)%els.length].focus();}}else if(!sideAllowed(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('resize',()=>sidePosition());window.addEventListener('scroll',()=>sidePosition(),{passive:true,capture:true});
