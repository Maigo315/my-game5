/* v0.11: introductory guide. Game mutations are committed together with the step. */
const HOME_SHANNON='shannon'; // presentation only, never a unit ID
const INTRO_STEPS = [
 ['welcome','home','こんにちは！|魔物娘放置探索（仮題）の|世界へようこそ！'],
 ['askName','home','あなたが|新しい司令官さんですね？|まずは|お名前を|教えていただけますか？'],
 ['name','home','お名前を|教えてください！'],
 ['named','home',()=>state.playerName?[`${state.playerName}さんですね！`,'個性的なお名前ですね！']:['では、','司令官さんと','お呼びしますね！']],
 ['self','home','あ、申し遅れました！|私は|羊娘のシャノンと|言います！|これから|よろしくお願いします！'],
 ['base','home','ここは|沢山の魔物娘たちが|各地を探索するための|基地だったんですが……'],
 ['escape','home','ちょっと|前任の司令官が……|夜逃げしちゃいまして……'],
 ['three','home','……そんなわけで！|今、|基地に残ってる|魔物娘は、|3人だけなんです！'],
 ['four','home','あ、|私を含めたら|4人ですけど、|私は|探索者じゃないので……'],
 ['encourage','home','まあとりあえず、|これから一緒に|探索を頑張って、|基地を|盛り上げていきましょう！'],
 ['goExplore','home','まずは、|さっそく魔物娘を|探索に|派遣してみましょう！','.scene-explore'],
 ['grass','explore','現在派遣できる|探索先は、|「草原Easy」のみです'],
 ['dispatch','explore','まずは|細かいことは考えず、|「探索に出発」を|押してみましょう！','.explore-dock button[onclick^="dispatch("]'],
 ['wait','explore','一度の探索が|終わるまで、|本来は2時間|待たないと|いけないんですけど……'],
 ['magic','explore','今回は特別に、|私の秘蔵のアイテムを|使って|時間を進めちゃいます！'],
 ['goHome','explore','探索が|終わったようですね！|では、|一度ホーム画面に|戻りましょう！','.nav[onclick="go(\'home\')"]'],
 ['claim','home','探索の報酬は、|ここのボタンから|受け取れますよ！|受け取ってみましょう！','.scene-claim[onclick="reveal()"]'],
 ['receipt','home',''],
 ['joined','home','新しい魔物娘が|仲間になりましたね！'],
 ['recruit','home','毎回というわけでは|ないですが、|こんな感じで|新しい仲間が|加わることも|あるんですよ！'],
 ['goParty','home','では、|仲間になった犬娘さんを|部隊に|編成してみましょう！','.scene-party'],
 ['party','party','ここが|編成画面です'],
 ['slot','party','まずは|「空き枠」を|タップしてください','.party-slot[onclick="chooseSlot(3)"]'],
 ['dog','party','では、|下の編成候補から、|犬娘さんを|タップしてください',()=>{const u=introDog();return u?`.roster-unit[onclick="chooseCandidate('${u.uid}')"]`:null;}],
 ['assembled','party','これで|部隊が4人に|なりましたね！'],
 ['strength','party','部隊が強くなると、|探索で獲得できる|報酬も|増えるんですよ！'],
 ['loop','party','探索で|資源や仲間を増やし、|部隊を強化して、|さらに探索の報酬を|増やす……'],
 ['lead','party','司令官として、|魔物娘たちを|導いて|あげてくださいね！'],
 ['farewell','home','それでは、|一旦私からの説明は|以上です！'],
 ['end','home','改めて、|これから一緒に|頑張りましょう！'],
 ['clockOffer','home','そうそう！|先ほど探索を一瞬で|終わらせた道具を、|司令官さんにも|1つあげちゃいます！'],
 ['clockGift','home',''],
 ['clockExplain','home','探索中に使うと、|すぐに探索が|終わりますよ！|ぜひ使ってみてくださいね！']
];
const INTRO_MAP=Object.fromEntries(INTRO_STEPS.map((s,i)=>[s[0],i]));
let introTimer=0,introEpoch=0,introTarget=null,introReady=false,introFull=false,introFlash=false,introSkipping=false;
function nameChars(v){const s=String(v??'').replace(/[\u0000-\u001f\u007f]/g,'');return typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(s)].map(x=>x.segment):Array.from(s);}
function cleanPlayerName(v){return nameChars(String(v??'').trim()).slice(0,6).join('');}
// A separate persisted flag survives replacement of the intro step on completion.
function grantIntroClockTo(s){if(s.introClockGift===true)return false;s.introClockGift=true;s.items.clock=(s.items.clock||0)+1;return true;}
function introClockGrant(){if(grantIntroClockTo(state))log('シャノンから聖獣の懐中時計1個を獲得');}
function migrateIntroClock(s){if(s.intro?.step==='done'&&!s.tutorial&&grantIntroClockTo(s)){s.history||=[];s.history.unshift('初回チュートリアル追加分：聖獣の懐中時計1個を一度限り配布');s.history=s.history.slice(0,240);}return s;}
function initIntro(s,fresh=false){s.playerName=cleanPlayerName(s.playerName);if(!homeAreas(s).includes(s.homeArea))s.homeArea='草原';if(fresh){s.homeUid=HOME_SHANNON;s.intro={step:'welcome'};return s;}
 if(s.homeUid===undefined||!s.intro&&s.homeUid!==null&&s.homeUid!==HOME_SHANNON&&!s.units.some(u=>u.uid===s.homeUid)){s.homeUid=s.units.find(u=>ch(u.cid)?.name==='スライム娘')?.uid||s.units[0]?.uid||null;}
 if(s.intro?.step==='done')return migrateIntroClock(s);
 if(s.intro&&Object.hasOwn(INTRO_MAP,s.intro.step)){if(s.homeUid===null)s.homeUid=HOME_SHANNON;return s;}
 const pending=s.teams[0]?.pending?.some(e=>e.stage==='チュートリアル');
 // Only migrate legacy players who have not finished the special exploration/claim.
 if(s.tutorial&&s.teams.length===1&&s.teams[0].party.length===3&&!s.teams[0].explore&&!s.teams[0].pending.length&&!s.rounds){s.intro={step:'welcome'};s.homeUid=HOME_SHANNON;}
 else if(pending&&s.teams.length===1&&s.teams[0].party.length===3&&!s.teams[0].explore&&!s.rounds){s.intro={step:'claim'};s.tutorial=false;}
 else{s.intro={step:'done'};}
 return migrateIntroClock(s);}
function introActive(){return !!state?.intro&&Object.hasOwn(INTRO_MAP,state.intro.step);}
function introStep(){return state?.intro?.step;}
function introDog(){return get(state.intro?.dogUid)||state.units.find(u=>ch(u.cid)?.name==='犬娘');}
function introSet(step){state.intro.step=step;}
function introRestore(){introFlash=false;introSkipping=false;if(!introActive())return;activeTeam=0;selected='grass';tab=INTRO_STEPS[INTRO_MAP[introStep()]][1];partySlot=introStep()==='dog'?3:null;modal=introStep()==='receipt'&&state.intro.receipt?{...state.intro.receipt,kind:'rewards'}:null;if(introStep()==='receipt'&&!modal)introSet('joined');}
function introIsBusy(){return introActive()&&['wait','magic'].includes(introStep());}
function legacyIntroCanDispatch(){return !introActive()&&state.tutorial&&activeTeam===0&&selected==='grass'&&!team().explore;}
function introCanDispatch(){return introStep()==='dispatch'&&state.tutorial&&activeTeam===0&&selected==='grass'&&team().party.length===3;}
function introDispatch(){if(!introCanDispatch())return false;introSet('wait');state.intro.startedAt=now();save();render();return true;}
function introCompleteExplore(){if(!state.tutorial)return;state.tutorial=false;state.teams[0].pending.push({teamId:1,stage:'チュートリアル',grade:'特別',great:false,reward:[150,12,40],recruited:['犬娘'],exp:120,ts:now(),extra:0,itemUsed:''});log('チュートリアル完了。犬娘・固定報酬を受け取り待ちに追加');}
function introNavigate(t){const next={goExplore:['explore','grass'],goHome:['home','claim'],goParty:['party','party']}[introStep()];if(next&&next[0]===t){introSet(next[1]);save();}}
function introOnReward(receipt){if(!introActive()||introStep()!=='claim'||!receipt.entries.some(e=>e.stage==='チュートリアル'))return;state.intro.dogUid=receipt.newUnits.find(u=>ch(u.cid)?.name==='犬娘')?.uid;state.intro.receipt=receipt;introSet('receipt');}
function introCloseReward(){if(introStep()!=='receipt')return;delete state.intro.receipt;introSet('joined');save();}
function introOnSlot(i){if(introStep()==='slot'&&i===3&&partySlot===3){introSet('dog');save();}}
function introOnParty(t){if(introStep()==='dog'&&t.party.length===4&&t.party.includes(introDog()?.uid))introSet('assembled');}
function introFinish(){introClockGrant();state.intro={step:'done'};state.tutorial=false;tab='home';modal=null;partySlot=null;save();render();window.scrollTo(0,0);}
function introSkip(){if(!introActive()||!confirm('初回チュートリアルをスキップしますか？\n固定報酬を受け取り、犬娘を編成した状態で開始します。'))return;introSkipping=true;introCompleteExplore();if(state.teams[0].pending.some(e=>e.stage==='チュートリアル')){introSet('claim');reveal(1);}const dog=introDog(),t=state.teams[0];if(dog&&!t.party.includes(dog.uid)&&t.party.length===3)t.party.push(dog.uid);introSkipping=false;introFinish();}
function introNext(){if(!introActive())return;const step=introStep();if(!introFull){introRevealText();return;}if(INTRO_STEPS[INTRO_MAP[step]][3]||step==='name'||step==='receipt')return;
 if(step==='magic'){introCompleteExplore();introSet('goHome');introFlash=true;save();render();return;}
 if(step==='clockExplain'){introFinish();return;}
 const next=INTRO_STEPS[INTRO_MAP[step]+1];introSet(next[0]);if(next[0]==='clockGift')introClockGrant();if(next[1]!==tab){tab=next[1];window.scrollTo(0,0);}save();render();}
function limitNameInput(e){if(e.isComposing)return;const input=e.target;const chars=nameChars(input.value);if(chars.length>6)input.value=chars.slice(0,6).join('');}
function introNameSubmit(e){e.preventDefault();if(introStep()!=='name')return;state.playerName=cleanPlayerName(document.getElementById('intro-name').value);introSet('named');save();render();}
function updatePlayerName(e){e.preventDefault();state.playerName=cleanPlayerName(document.getElementById('player-name-input').value);save();render();}
function playerNameHTML(){return state.playerName?`<span class="player-name" title="${esc(state.playerName)}">${esc(state.playerName)}</span>`:'';}
function playerNameSettings(){return `<section class="panel"><h2>司令官のお名前</h2><form class="player-name-form" onsubmit="updatePlayerName(event)"><label for="player-name-input">プレイヤー名（6文字まで・任意）</label><div class="row"><input id="player-name-input" oninput="limitNameInput(event)" oncompositionend="limitNameInput(event)" autocomplete="off" value="${esc(state.playerName||'')}" placeholder="未設定"><button type="submit">保存</button></div></form></section>`;}
// Lay out the full sentence before typing, so line breaks never jump mid-dialogue.
// Inline-block phrases wrap at authored boundaries; oversized phrases may still wrap.
let introPhraseParts=[];
function introPreparePhrases(el,phrases){introPhraseParts=phrases.map(phrase=>{const wrap=document.createElement('span');wrap.className='intro-phrase';const chars=nameChars(phrase),nodes=chars.map(c=>{const node=document.createElement('span');node.textContent=c;node.className='intro-unwritten';node.setAttribute('aria-hidden','true');wrap.append(node);return node;});el.append(wrap);return {chars,nodes};});}
function introShowChars(count){for(const p of introPhraseParts){for(const node of p.nodes){const hide=count--<=0;node.classList.toggle('intro-unwritten',hide);if(hide)node.setAttribute('aria-hidden','true');else node.removeAttribute('aria-hidden');}}}
function introRevealText(){clearTimeout(introTimer);const line=document.getElementById('intro-line');if(!line)return;introShowChars(Infinity);introFull=true;if(introTarget)introReady=true;const mark=document.querySelector('.intro-next');if(mark)mark.hidden=!!INTRO_STEPS[INTRO_MAP[introStep()]][3]||introStep()==='name';}
function introPosition(scroll=false){const layer=document.getElementById('intro-layer'),box=layer?.querySelector('.intro-box'),spot=layer?.querySelector('.intro-spot');if(!box||!spot||!introTarget?.isConnected)return;
 if(scroll){const r=introTarget.getBoundingClientRect();if(r.top<95||r.bottom>innerHeight-85){introTarget.scrollIntoView({block:'center',behavior:'instant'});}}
 const r=introTarget.getBoundingClientRect(),pad=4;Object.assign(spot.style,{left:`${Math.max(0,r.left-pad)}px`,top:`${Math.max(0,r.top-pad)}px`,width:`${Math.min(innerWidth,r.right+pad)-Math.max(0,r.left-pad)}px`,height:`${Math.min(innerHeight,r.bottom+pad)-Math.max(0,r.top-pad)}px`});const above=r.top-82,below=innerHeight-70-r.bottom;box.classList.toggle('intro-top',above>below);if(above<box.offsetHeight&&below<box.offsetHeight){box.classList.toggle('intro-top',above>below);if(above>below)box.style.top='8px';else box.style.bottom='8px';}else{box.style.top='';box.style.bottom='';}}
function introPaint(){clearTimeout(introTimer);const epoch=++introEpoch;document.getElementById('intro-layer')?.remove();introTarget=null;introReady=false;introFull=false;if(!introActive()||introSkipping){return;}
 const [id,screen,raw,selector]=INTRO_STEPS[INTRO_MAP[introStep()]];
 if(id==='receipt')return;
 if(id==='clockGift'){const layer=document.createElement('div');layer.id='intro-layer';layer.className='intro-home';layer.innerHTML='<div class="side-dim"></div><section class="side-gift" role="dialog" aria-modal="true"><h2>🎁 アイテム獲得</h2><p>聖獣の懐中時計を1個獲得しました。</p><button onclick="introNext()">閉じる</button></section>';document.body.append(layer);introFull=true;introClockGrant();save();layer.querySelector('button').focus({preventScroll:true});return;}
 const phrases=typeof raw==='function'?raw():raw.split('|'),line=phrases.join('');const layer=document.createElement('div');layer.id='intro-layer';layer.className=selector?'intro-guided':screen==='home'?'intro-home':'intro-other';
 layer.innerHTML=`<div class="intro-spot"></div><section class="intro-box" tabindex="0" aria-label="シャノンの案内">${screen==='home'?'':'<img class="intro-chibi" src="assets/shannon-chibi.webp" alt="">'}<div class="intro-copy"><div class="intro-heading"><b>シャノン</b><button class="intro-skip" type="button">スキップ</button></div><div id="intro-line" data-full="${esc(line)}" aria-live="polite"></div>${id==='name'?'<form id="intro-name-form"><label for="intro-name">プレイヤー名（6文字まで・任意）</label><div class="row"><input id="intro-name" oninput="limitNameInput(event)" oncompositionend="limitNameInput(event)" autocomplete="off" placeholder="未設定"><button type="submit">決定</button></div></form>':'<span class="intro-next" hidden>▼</span>'}</div></section>`;
 document.body.append(layer);introPreparePhrases(layer.querySelector('#intro-line'),phrases);layer.querySelector('.intro-skip').onclick=e=>{e.stopPropagation();introSkip();};const box=layer.querySelector('.intro-box');box.onclick=e=>{if(!e.target.closest('button,input,form'))introNext();};box.onkeydown=e=>{if(e.target===box&&['Enter',' '].includes(e.key)){e.preventDefault();introNext();}};
 if(id==='name'){layer.querySelector('form').onsubmit=introNameSubmit;introRevealText();}
 else if(selector){introTarget=document.querySelector(typeof selector==='function'?selector():selector);if(introTarget){requestAnimationFrame(()=>{if(epoch===introEpoch){introPosition(true);requestAnimationFrame(()=>{if(epoch===introEpoch)introPosition(false);});}});}else{box.insertAdjacentHTML('beforeend','<p class="small">操作対象を表示できません。スキップで続行できます。</p>');}}
 if(id!=='name'){const length=introPhraseParts.reduce((n,p)=>n+p.chars.length,0);let i=0;const tick=()=>{if(epoch!==introEpoch)return;introShowChars(++i);if(i<length)introTimer=setTimeout(tick,25);else introRevealText();};tick();}
 if(introFlash){introFlash=false;const flash=document.createElement('div');flash.className='intro-flash';layer.append(flash);setTimeout(()=>flash.remove(),450);}}
// Guard real UI actions, not synthetic simulation of the game button.
function introAllowed(target){if(!introActive()||introSkipping)return true;if(target.closest?.('#intro-layer'))return true;if(introStep()==='receipt')return !!target.closest?.('.reward-footer button,.reward-content summary');return introReady&&introTarget?.contains(target);}
for(const kind of ['click','pointerdown','submit','change','input','contextmenu'])document.addEventListener(kind,e=>{if(!introAllowed(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('keydown',e=>{if(introActive()&&!introAllowed(e.target)&&e.key!=='Tab'){e.preventDefault();e.stopImmediatePropagation();}if(introActive()&&e.key==='Tab'){const focusables=introStep()==='receipt'?[...document.querySelectorAll('.reward-footer button,.reward-content summary')]:[...document.querySelectorAll('#intro-layer .intro-box,#intro-layer button,#intro-layer input'),...(introTarget?[introTarget]:[])];if(focusables.length){e.preventDefault();const i=focusables.indexOf(document.activeElement);focusables[i<0?(e.shiftKey?focusables.length-1:0):(i+(e.shiftKey?-1:1)+focusables.length)%focusables.length].focus();}}},true);
window.addEventListener('resize',()=>introPosition());window.addEventListener('scroll',()=>introPosition(),{passive:true});
