/* v0.11.0-alpha.3: independent, resumable optional guides. */
const SIDE_GUIDES={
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
  {text:'元気をすぐに回復できる|アイテムもあるので、|それを使っても|いいかもしれませんね！'}]}
};
const SIDE_IDS=Object.keys(SIDE_GUIDES);
function initSide(s,fresh=false,legacy=false){
 if(s.sideGuide&&s.sideGuide.version===1){const g=s.sideGuide;g.done=Object.fromEntries(SIDE_IDS.map(id=>[id,!!g.done?.[id]]));g.gift=!!g.gift;g.upgraded=!!g.upgraded;if(!SIDE_IDS.includes(g.id)||g.done[g.id]||!Number.isInteger(g.step)||g.step<0||g.step>=SIDE_GUIDES[g.id].steps.length){g.id=null;g.step=0;}return s;}
 const g=s.sideGuide={version:1,done:{},gift:false,id:null,step:0,upgraded:false};
 // Older established saves skip introductory explanations; early alpha.2 saves retain them.
 if(!fresh&&s.intro?.step==='done'&&!s.tutorial){const advanced=legacy||s.exp>=542||s.base.command>=3||s.rounds>=5;
  if(advanced){for(const id of SIDE_IDS)g.done[id]=true;g.gift=true;s.resources[1]+=20;s.history||=[];s.history.unshift('随時チュートリアル導入：拠点資材20個を一度限り配布');s.history=s.history.slice(0,240);}
  else if(s.rounds>0||s.teams.some(t=>t.explore||t.pending?.some(e=>e.stage!=='チュートリアル')))g.done.explore=true;
 }
 return s;
}
function sideActive(){return !introActive()&&!!state?.sideGuide?.id;}
function sideCurrent(){return SIDE_GUIDES[state.sideGuide.id]?.steps[state.sideGuide.step];}
function sideGrant(){const g=state.sideGuide;if(g.gift)return;state.resources[1]+=20;g.gift=true;log('シャノンから拠点資材20個を獲得');}
function sideRestore(){if(!sideActive())return;const d=SIDE_GUIDES[state.sideGuide.id];tab=d.screen;modal=d.modal?{kind:d.modal}:null;if(tab==='explore')selected=team().selected||'grass';}
function sideMaybeStart(){if(introActive()||state.tutorial||state.pendingRoll||sideActive())return;const g=state.sideGuide;if(!g)return;const id=tab==='home'&&modal?.kind==='homePicker'?'homeEdit':!modal&&tab==='base'?'base':!modal&&tab==='units'&&!bookRosterId?'units':!modal&&tab==='explore'&&!team().explore?'explore':null;if(!id||g.done[id])return;g.id=id;g.step=0;g.upgraded=false;save();}
function sideNormalize(){if(!sideActive())return;const g=state.sideGuide;if(g.id==='base'&&g.step===3){const u=facilityUpgrade('command');if(state.base.command>=2||!u||u.reason||state.resources[1]<u.cost){g.step=4;save();}}}
function sideFinish(){const g=state.sideGuide;if(g.id==='base')sideGrant();g.done[g.id]=true;g.id=null;g.step=0;g.upgraded=false;save();render();}
function sideSkip(){if(sideActive()&&confirm('この説明をスキップしますか？'))sideFinish();}
function sideNext(){if(!sideActive())return;if(!sideFull){sideReveal();return;}if(sideCurrent()?.action)return;const g=state.sideGuide;if(g.step+1>=SIDE_GUIDES[g.id].steps.length){sideFinish();return;}g.step++;if(sideCurrent()?.gift)sideGrant();save();render();}
function sideOnUpgrade(key){if(sideActive()&&state.sideGuide.id==='base'&&state.sideGuide.step===3&&key==='command'&&state.base.command>=2){state.sideGuide.upgraded=true;state.sideGuide.step=4;}}
let sideTimer=0,sideEpoch=0,sideFull=false,sideTargets=[];
function sideReveal(){clearTimeout(sideTimer);introShowChars(Infinity);sideFull=true;const m=document.querySelector('#side-layer .intro-next');if(m)m.hidden=!!sideCurrent()?.action;}
function sidePosition(scroll=false){const layer=document.getElementById('side-layer'),box=layer?.querySelector('.intro-box');if(!box||!sideTargets.length)return;
 if(scroll){const r=sideTargets[0].getBoundingClientRect();if(r.top<105||r.bottom>innerHeight-130)sideTargets[0].scrollIntoView({block:'center',behavior:'instant'});}
 const rects=sideTargets.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight).map(r=>({x:Math.max(0,r.left-3),y:Math.max(0,r.top-3),right:Math.min(innerWidth,r.right+3),bottom:Math.min(innerHeight,r.bottom+3)}));
 const mask=layer.querySelector('#side-mask'),outlines=layer.querySelector('.side-outlines');mask.innerHTML='<rect width="100%" height="100%" fill="white"/>'+rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.right-r.x}" height="${r.bottom-r.y}" rx="7" fill="black"/>`).join('');outlines.innerHTML=rects.map(r=>`<rect x="${r.x}" y="${r.y}" width="${r.right-r.x}" height="${r.bottom-r.y}" rx="7" fill="none" stroke="#f7df92" stroke-width="3"/>`).join('');
 if(!rects.length)return;const top=Math.min(...rects.map(r=>r.y)),bottom=Math.max(...rects.map(r=>r.bottom)),h=box.offsetHeight;const above=top-8,below=innerHeight-bottom-8;let y=above>=h&&above>=below?top-h-8:below>=h?bottom+8:above>=h?top-h-8:above>=below?8:innerHeight-h-8;box.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';box.style.bottom='auto';}
function sidePaint(){clearTimeout(sideTimer);const epoch=++sideEpoch;document.getElementById('side-layer')?.remove();sideTargets=[];sideFull=false;sideMaybeStart();sideNormalize();if(!sideActive())return;const step=sideCurrent(),layer=document.createElement('div');layer.id='side-layer';layer.className='side-layer';
 if(step.gift){layer.innerHTML='<div class="side-dim"></div><section class="side-gift" role="dialog" aria-modal="true"><h2>🎁 アイテム獲得</h2><p>拠点資材を20獲得しました。</p><button onclick="sideNext()">閉じる</button></section>';document.body.append(layer);sideFull=true;return;}
 const raw=typeof step.text==='function'?step.text():step.text;const phrases=raw.split('|');if(step.focus)sideTargets=[...document.querySelectorAll(step.focus)];layer.innerHTML=`${sideTargets.length?'<svg class="side-spotlights" width="100%" height="100%" aria-hidden="true"><defs><mask id="side-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="white"/></mask></defs><rect width="100%" height="100%" fill="#13201988" mask="url(#side-mask)"/><g class="side-outlines"/></svg>':'<div class="side-dim soft"></div>'}<section class="intro-box" tabindex="0" aria-label="シャノンの案内"><img class="intro-chibi" src="assets/shannon-chibi.webp" alt=""><div class="intro-copy"><div class="intro-heading"><b>シャノン</b><button class="intro-skip" type="button">スキップ</button></div><div id="intro-line" data-full="${esc(phrases.join(''))}" aria-live="polite"></div><span class="intro-next" hidden>▼</span></div></section>`;
 document.body.append(layer);introPreparePhrases(layer.querySelector('#intro-line'),phrases);layer.querySelector('.intro-skip').onclick=e=>{e.stopPropagation();sideSkip();};const box=layer.querySelector('.intro-box');box.onclick=e=>{if(!e.target.closest('button'))sideNext();};box.onkeydown=e=>{if(e.target===box&&['Enter',' '].includes(e.key)){e.preventDefault();sideNext();}};
 if(sideTargets.length)requestAnimationFrame(()=>{if(epoch===sideEpoch){sidePosition(true);requestAnimationFrame(()=>{if(epoch===sideEpoch)sidePosition();});}});if(step.action&&!sideTargets.length){box.insertAdjacentHTML('beforeend','<p class="small">操作対象を表示できません。スキップで続行できます。</p>');}
 let i=0;const length=introPhraseParts.reduce((n,p)=>n+p.chars.length,0);const tick=()=>{if(epoch!==sideEpoch)return;introShowChars(++i);if(i<length)sideTimer=setTimeout(tick,25);else sideReveal();};tick();}
function sideAllowed(target){return !sideActive()||!!target.closest?.('#side-layer')||!!(sideFull&&sideCurrent()?.action&&sideTargets.some(el=>el.contains(target)));}
for(const kind of ['click','pointerdown','submit','change','input','contextmenu'])document.addEventListener(kind,e=>{if(!sideAllowed(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('keydown',e=>{if(!sideActive())return;if(e.key==='Tab'){const els=[...document.querySelectorAll('#side-layer .intro-box,#side-layer button'),...(sideCurrent()?.action&&sideFull?sideTargets:[])];if(els.length){e.preventDefault();const i=els.indexOf(document.activeElement);els[(i<0?(e.shiftKey?els.length-1:0):i+(e.shiftKey?-1:1)+els.length)%els.length].focus();}}else if(!sideAllowed(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('resize',()=>sidePosition());window.addEventListener('scroll',()=>sidePosition(),{passive:true,capture:true});
