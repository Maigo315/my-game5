'use strict';
// Read-only wing information and shop flavor text. No save data or game RNG changes.
const TRADE_SHANNON_LINES=[
 {text:'いらっしゃいませ！たくさん買って行ってくださいね！'},
 {text:'今日は何をお求めですか？'},
 {text:'ふあぁ……はっ！い、いらっしゃいませ！'},
 {text:'ご褒美チケット……私も欲しいな……'},
 {text:'司令官さん、探索隊の強化は順調ですか？'},
 {text:'おはようございます、司令官さん！今日も張り切っていきましょう！',period:'morning'},
 {text:'お昼も頑張りましょう！ファイトです！',period:'day'},
 {text:'もう夜ですね〜。眠たくなってきちゃいました',period:'night'},
 {text:'お姉ちゃんたち、元気かなぁ'},
 {text:'お姉ちゃんたち、墓守のお仕事できてるのかな……なんか強大な魔物娘を封印してるらしいけど……'},
 {text:'ルミアちゃんは、ぼんやりしてるけど優しくていい子なんですよ'},
 {text:'サニーハニィお姉ちゃんは、一緒にいると心がポカポカしてくるんです！私の憧れです！'},
 {text:'アストラお姉ちゃんは、何考えてるかよくわからないけど……私のことは守ってくれるんですよ'}
];
let tradeShannonLine=null;
function tradeShannonPeriod(hour=new Date().getHours()){return hour>=5&&hour<11?'morning':hour>=11&&hour<18?'day':'night';}
function tradeShannonCandidates(hour,previous){const period=tradeShannonPeriod(hour);return TRADE_SHANNON_LINES.filter(x=>(!x.period||x.period===period)&&x!==previous);}
function chooseTradeShannon(){const choices=tradeShannonCandidates(new Date().getHours(),tradeShannonLine);const n=globalThis.crypto.getRandomValues(new Uint32Array(1))[0];tradeShannonLine=choices[n%choices.length];return tradeShannonLine;}
function tradeShannonHTML(){const line=tradeShannonLine||chooseTradeShannon();return `<button type="button" class="trade-shannon" onclick="nextTradeShannon()" aria-label="シャノンと話す。台詞を切り替える"><img src="assets/shannon-chibi.webp" alt="シャノン"><span class="trade-shannon-message"><b>シャノン</b><span id="trade-shannon-line" aria-live="polite">${esc(line.text)}</span></span></button>`;}
function nextTradeShannon(){if(tab!=='trade'||modal)return;const el=$('trade-shannon-line');if(el)el.textContent=chooseTradeShannon().text;}
function openWingPreview(id=null){if(state.pendingRoll||modal)return false;if(id!==null&&!isWing(id))return false;if(tab==='unit-detail'){const u=get(selectedUnit);if(!u||ch(u.cid).name!=='セラフ')return false;}else if(tab==='trade'){if(!state.trade.stock||!id||!availableWings().includes(id))return false;}else return false;modal={kind:'wingPreview',id,fromList:tab==='unit-detail'};render();resetWingPreviewScroll();return true;}
function resetWingPreviewScroll(){const el=document.querySelector('.common-content');if(el)el.scrollTop=0;}
function selectWingPreview(id){if(modal?.kind!=='wingPreview'||!modal.fromList||(id!==null&&!isWing(id)))return;modal.id=id;render();resetWingPreviewScroll();}
function wingPreviewCondition(id){return id==='wingStar'?'神殿Extreme+解放、かつ他の4形態が図鑑登録済みで入荷。':'神殿Extreme+解放で入荷。';}
function wingPreviewStatus(id){if(state.discovered.includes(ch(WINGS[id]).name))return '図鑑登録済み';if(itemCount(id)>0)return '羽を所持';if(!wingUnlocked(id))return '未入荷';if(state.wingsPurchased?.[id])return '購入済み';return '購入可能（価格・所持ptは交易所で確認）';}
function wingPreviewHTML(m){const back=m.fromList&&m.id?'<button class="secondary wing-preview-link" onclick="selectWingPreview(null)">‹ 変化先一覧へ戻る</button>':'';if(!m.id){return `<div class="modal"><div class="dialog"><h2>セラフの形態変化先</h2><p class="small">実Lv.100のセラフは、対応する羽で形態変化できます。未入荷の羽の変化先も閲覧できます。</p><div class="wing-preview-list">${Object.keys(WINGS).map(id=>{const c=ch(WINGS[id]);return `<button class="secondary wing-preview-choice" onclick="selectWingPreview('${id}')">${img(c)}<span><b>${esc(c.name)}</b><small>${esc(ITEMS[id].name)}</small><small>${esc(wingPreviewStatus(id))}</small></span><span aria-hidden="true">›</span></button>`}).join('')}</div><button class="secondary" onclick="closeModal()">閉じる</button></div></div>`;}const c=ch(WINGS[m.id]),v=c.lv100;return `<div class="modal"><div class="dialog"><h2>変化先詳細</h2>${back}<div class="wing-preview-heading"><span class="eyebrow">${esc(tribeLabel(c))} / ${esc(c.growth)}</span><h3>${esc(c.name)}</h3></div><div class="portrait wing-preview-portrait">${img(c)}</div><h3>基本能力値（Lv.100）</h3><table class="book-stats"><tbody>${['攻撃力','防御力','魔法力','幸運値','最大元気'].map((n,i)=>`<tr><th>${n}</th><td>${num(v[i])}</td></tr>`).join('')}<tr><th>基本EP</th><td>${num(v.slice(0,3).reduce((a,b)=>a+b,0))}</td></tr></tbody></table><p class="muted small">個体強化・研究・その他の補正前の値です。</p><h3>固有アビリティ</h3>${c.abilities.map((a,i)=>`<div class="ability-card"><b>固有 ${i+1}</b> ${abilityIcons(c,i)}<p>${esc(a)}</p></div>`).join('')}<h3>形態変化・入荷条件</h3><p>必要な羽：${itemLabel(m.id)}（${num(ITEMS[m.id].price)}pt・1個限定）</p><p class="small">${wingPreviewCondition(m.id)}<br>実Lv.100のセラフ・探索外・変化先が未登録・対応する羽の所持が必要です。</p><p class="small">${esc(wingPreviewStatus(m.id))}</p><h3>変化後の仕様</h3><p class="small">研究値200（EP+5%、大成功率+3ポイント、研究枠解放）。追加研究不可。成長共鳴・まっさらキャンディ使用不可。個体ID・編成・看板娘・カスタム・永続強化は維持されます。変化は不可逆です。</p><p class="muted small">閲覧のみです。図鑑登録・購入・形態変化は行いません。</p><button class="secondary" onclick="closeModal()">閉じる</button></div></div>`;}
