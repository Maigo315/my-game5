'use strict';
/* v0.10.0-alpha.8: 173種の固有能力346枠（内部試験176種）。ゲーム固有の端数・同率処理は README の仮ルール参照。 */
const ABILITY_ENGINE=(()=>{
 const minute=60000;
 const count=(members,n)=>members.filter(u=>ch(u.cid).name===n).length;
 const name=u=>ch(u.cid).name;
 // 固有①・②は個体ごとの適用回数を管理し、カスタムや実人数は増やさない。
 const mistDisabled=(members,u)=>name(u)!=='ミストドラゴン'&&[1,2].includes(members.indexOf(u))&&members.some(x=>name(x)==='ミストドラゴン');
 const mistOuter=(members,u)=>name(u)!=='ミストドラゴン'&&[0,3].includes(members.indexOf(u))&&members.some(x=>name(x)==='ミストドラゴン');
 // 無効化・追加適用禁止・部隊1回制限を優先。
 const sheepOwner=members=>members.find(u=>name(u)==='シープ'&&!mistDisabled(members,u));
 const copyPlans=new WeakMap();
 const forbidden1=new Set(['クィーンスライム','ミストドラゴン','トラジェディ','イロディオン']);
 const forbidden2=new Set(['テーラーアラクネ','トラジェディ']);
 const makeCopyPlan=(members,short=false)=>{
  const a=members.map(()=>1),b=members.map(u=>mistDisabled(members,u)?0:1);
  const add2=i=>{if(i>=0&&i<members.length&&b[i]&&!forbidden2.has(name(members[i]))&&!['シープ','ドゥルガー'].includes(name(members[i])))b[i]++;};
  members.forEach((u,i)=>{if(['シープ','ドゥルガー'].includes(name(u))&&u!==members.find(x=>name(x)===name(u)&&!mistDisabled(members,x)))b[i]=0;});
  members.forEach((u,i)=>{const n=name(u);if(n==='テーラーアラクネ'&&i!==0&&b[i])add2(0);if(i!==0&&members.length&&name(members[0])==='クィーンスライム'&&has(u,'スライム'))add2(i);if(mistOuter(members,u))add2(i);if(n==='トラジェディ'&&[1,2].includes(i)){if(!forbidden1.has(name(members[i-1])))a[i-1]++;add2(i-1);}if(n==='トラジェディ'&&short&&b[i]&&i!==3)add2(3);});
  return {a,b};
 };
 const copies1=(members,u)=>copyPlans.get(members)?.a[members.indexOf(u)]??makeCopyPlan(members).a[members.indexOf(u)]??1;
 const copies2=(members,u)=>copyPlans.get(members)?.b[members.indexOf(u)]??makeCopyPlan(members).b[members.indexOf(u)]??1;
 const count2=(members,n)=>members.reduce((a,u)=>a+(name(u)===n?copies2(members,u):0),0);
 // 終了時専用枠は開始時の条件不成立に数えない。混合枠は開始時効果で判定。
 const endOnly=new Set(['魔戦士:1','セラフ:2','ドゥルガー:1','アルカナデビル:1','サニーハニィ:2','スライム娘:1','犬娘:1','フェアリー:1','エルフ:2','ナメクジ娘:1','デーモン:2','ロイド:1','ロイド:2','メイドデビル:2','ミツバチ娘:1','メイドミノタウロス:1','メイドミノタウロス:2','シルキー:1','フォレストメイジ:1','スリーピィ:2','フォレストリッチ:2','フィッシャースライム:1','フィッシャースライム:2','ホワイトバニー:2','ハンマーゴブリン:2','モモイロナメクジ:1','カーミラ:2','シスターサキュバス:2','デザートドッグ:1','ホワイトバニー:2','ユキヒョウ娘:1','メイドスキュラ:2','マリアンヌ:2','ティターニア:2','ファンガスタ:2','エメラルド:1','エタニティ:1','シャグマタンゴ:2','カマソッツ:2','上級妖狐:2','ノーブルブラッド:2','花仙妖狐:2','ラー:1','ミツバチコック:2','大和蜘蛛:1','ヴァンパイア:2','ルミア:2']);
 const unconditionalNoEffect=new Set(['ウサギ娘:2','モス娘:1','ミミック娘:1','スコーピオン:1','マーメイド:2','キラールビー:1']);
 const recoveryNames=new Set(['ドゥルガー','魔戦士','サニーハニィ','セラフ','ケツァルコアトル','スライム娘','フェアリー','アルラウネ','エルフ','ナメクジ娘','デーモン','ロイド','メイドデビル','メイドミノタウロス','シルキー','フォレストメイジ','スリーピィ','フォレストリッチ','モモイロナメクジ','カーミラ','シスターサキュバス','デザートドッグ','ユキヒョウ娘','メイドスキュラ','マリアンヌ','ナイトローズ','ティターニア','シャグマタンゴ','ファンガスタ','エメラルド','エタニティ','カマソッツ','上級妖狐','ノーブルブラッド','ミツバチコック','大和蜘蛛','ヴァンパイア','ラー','アーティファクト','ルミア','ルミア（礼装）']);
 const noOverlap=members=>{const all=members.flatMap(tribes);return new Set(all).size===all.length;};
 const urdConditions=info=>[info.luck>=100,info.rate>=.8-1e-10,info.thresholdFactor>=1.3-1e-10,1-info.bossReduction>=1.2-1e-10,info.duration>=156*minute,info.duration<=60*minute,info.recruit>=1-1e-10,info.additionalRecruit>=.5-1e-10];
 const tribes=u=>tribesOf(ch(u.cid));
 const has=(u,t)=>tribes(u).includes(t);
 const anyTribe=(u,ts)=>tribes(u).some(t=>ts.includes(t));
 const foxOnly=members=>members.filter(u=>has(u,'獣')&&ch(u.cid).subtribe==='妖狐').length===4;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const extraCost=(members,u,amount=20)=>Math.ceil(amount*(count(members,'モス娘')?.5:1)*(1-cv(u,'extra')/100));
 const isTop=(totals,i)=>totals[i]>=Math.max(...totals);
 const night=ts=>{const h=new Date(ts).getHours();return h>=18||h<6};
 function targetsForAlraune(members){
  const copies=count2(members,'アルラウネ');if(!copies)return [[]];
  const min=Math.min(...members.map(effectiveLevel));
  const eligible=members.filter(u=>effectiveLevel(u)===min).map(u=>u.uid);
  let combos=[[]];for(let i=0;i<copies;i++)combos=combos.flatMap(path=>eligible.map(uid=>[...path,uid]));
  return combos;
 }
 function evaluate(members,stage,ts,alrauneTargets=[],base={}){
  const old=copyPlans.get(members); if(old)return evaluateCore(members,stage,ts,alrauneTargets,base);
  try{copyPlans.set(members,makeCopyPlan(members));let b=base;
   if(count(members,'トラジェディ')){const ref=evaluateCore(members,stage,ts,alrauneTargets,{...base,tragedyShort:false,tragedyProbe:true});b={...base,tragedyShort:ref.duration<120*minute};copyPlans.set(members,makeCopyPlan(members,b.tragedyShort));}
   const info=evaluateCore(members,stage,ts,alrauneTargets,b);return count(members,'イロディオン')?applyIrodion(members,stage,info):info;
  }finally{copyPlans.delete(members);}
 }
 // 反転は最外層で一度だけ。仮計算・既存能力の条件には一切戻さない。
 function applyIrodion(members,stage,info){
  const before=info.duration,shorten=clamp(-info.unclampedShorten,-.5,.75),duration=Math.round(120*minute*(1-shorten)/1000)*1000;
  const long=duration>120*minute,short=duration<120*minute,fullLong=duration>=180*minute,fullShort=duration<=60*minute;
  const iroCopies=members.map((u,i)=>name(u)==='イロディオン'?info.slot2Copies[i]:0),total=iroCopies.reduce((a,b)=>a+b,0);
  const snapshot={duration:before,shorten:info.shorten,rate:info.rate,grade:info.grade,individualEP:info.individualEP.slice(),recruitBeforeGrade:info.recruitBeforeGrade,bossReduction:info.bossReduction};
  const individualEP=info.individualEP.slice();
  // 個別EP加算は元の基礎EPに対する加算。既存対象・移譲・EP0化を固定し、後段倍率は同じものを適用。
  if(long)members.forEach((u,i)=>{
   if(info.idolActive[i]||i===info.sleepTarget||i===0&&name(u)==='泡沫姫'&&info.slot2Copies[i])return;
   const pct=(20+(fullLong?30*iroCopies[i]:0))*info.ampPer[i]/100;
   const delta=Math.max(0,info.iroPreClamp[i]+info.iroBaseEP[i]*pct)-Math.max(0,info.iroPreClamp[i]);
   individualEP[i]+=delta*info.iroDownstream[i];
  });
  const rawEp=long?individualEP.reduce((a,b)=>a+b,0)*info.iroTeamFactor:info.rawEp;
  const grade=stage.thresholds.reduce((g,t,i)=>rawEp>=t*info.thresholdFactor?i:g,-1);
  const rate=clamp(info.iroGreatRaw+(short?.4:0),0,1),recruitRaw=info.iroRecruitRaw+(fullShort?.3*total:0);
  const additionalRaw=(grade<0?0:[0,.05,.1,.15,.2][grade])+info.iroAdditionalBonus+(fullShort?.15*total:0);
  const bossReduction=clamp(info.iroBossRaw+(fullLong?.1*total:0),-.5,.5);
  const abilityLog=[...info.abilityLog,`イロディオン①：${Math.round(before/72000)}% → ${Math.round(duration/72000)}%（反転前の条件を維持）${short?'／大成功率+40pt':long?'／全員個別EP+20%':''}`];
  if(total&&(fullLong||fullShort))abilityLog.push(`イロディオン②：${fullLong?'討伐要求EP軽減・自身EP強化':'通常勧誘率上昇'}（計${total}回適用）`);
  return {...info,iroBeforeDuration:before,iroBeforeGrade:info.grade,iroBefore:snapshot,iroLong:long,iroShort:short,iroFullLong:fullLong,iroFullShort:fullShort,shorten,duration,individualEP,rawEp,ep:Math.floor(rawEp),grade,rate,rawGreatRate:info.rawGreatRate+(short?.4:0),recruit:grade<0?0:clamp(recruitRaw,0,1),greatRecruit:grade<0?0:clamp(recruitRaw+.2*info.fisherCount,0,1),additionalRecruit:grade<0?0:clamp(additionalRaw,0,1),normalDropRate:info.stoneOnly||grade<0?0:clamp(.1*(grade+1)+info.normalDropBonus,0,1),bossReduction,abilityLog};
 }
 function evaluateCore(members,stage,ts,alrauneTargets=[],base={}){
  const item=base.item||"", sum=id=>members.reduce((n,u)=>n+cv(u,id,stage.area),0), raw=members.map(baseStats), totals=[0,0,0];
  raw.forEach(s=>s.forEach((v,i)=>totals[i]+=v));
  const leaders=raw.map(s=>s[0]),species=new Set(members.flatMap(tribes)).size;
  const k1=u=>copies1(members,u),lead1=members.length?k1(members[0]):1,num=n=>members.reduce((a,u)=>a+(name(u)===n?k1(u):0),0),num2=n=>count2(members,n),names=members.map(name);
  const baseLuck=members.reduce((sum,u)=>sum+luckOf(u),0), allHigh=members.every(u=>u.energy/maxEnergy(u)>=.8),lowCount=members.filter(u=>u.energy/maxEnergy(u)<=.5).length;
  const poison=num("ポイズンスライム娘")+num("ポイズンアラクネ");
  const addMod=raw.map(()=>[0,0,0]),addFlat=raw.map(()=>[0,0,0]);
  const effects=[],snapshotEnergy=members.map(u=>u.energy);
  members.forEach((u,i)=>{const a=k1(u),b=copies2(members,u);if(a>1)effects.push(`${i+1}番 ${name(u)}：固有①を${a}回適用`);if(b>1)effects.push(`${i+1}番 ${name(u)}：固有②を${b}回適用`);});
  const owlLow=members.map((u,i)=>snapshotEnergy[i]/maxEnergy(u)<=.5);
  // 仮計算の参照値を固定し、循環する効果を再判定しない。
  // ドロップ参照能力は共通の仮計算（両者無効）を使用。各段階でトパーズ①なしの大成功率を評価。
  if(base.victorFailures===undefined&&num2('ヴィクテラ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,victorFailures:0});
   const failures=statuses(members,stage,ts,ref).filter(x=>x.status===false&&!endOnly.has(x.name+':'+x.slot)&&!(x.name==='ヴィクテラ'&&x.slot===2)&&x.name!=='イロディオン');
   return evaluate(members,stage,ts,alrauneTargets,{...base,victorFailures:failures.length,victorFailureSlots:failures.map(x=>({uid:x.uid,slot:x.slot,name:x.name}))});
  }
  if(base.urdConditions===undefined&&members.some(u=>name(u)==='ウルズ'&&u.level>=99&&copies2(members,u))){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,urdConditions:[]});
   return evaluate(members,stage,ts,alrauneTargets,{...base,urdConditions:urdConditions(ref)});
  }
  if(base.victorActive===undefined&&num('ヴィクテラ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,victorActive:false});
   return evaluate(members,stage,ts,alrauneTargets,{...base,victorActive:1-ref.bossReduction>=1.3-1e-10});
  }
  if(base.amoriActive===undefined&&num('アモリエラ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,amoriActive:false});
   return evaluate(members,stage,ts,alrauneTargets,{...base,amoriActive:ref.luck>=100});
  }
  if(base.amoriLuck===undefined&&num2('アモリエラ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,amoriLuck:[]});
   return evaluate(members,stage,ts,alrauneTargets,{...base,amoriLuck:ref.luckValues.slice()});
  }
  if(base.bubbleZero===undefined&&num('泡沫姫')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,bubbleZero:[]});
   return evaluate(members,stage,ts,alrauneTargets,{...base,bubbleZero:members.map((u,i)=>name(u)==='泡沫姫'&&ref.individualEP[i]===0),frozenSleep:ref.sleepTarget});
  }
  if(base.warriorActive===undefined&&num2('魔戦士')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,warriorActive:false});
   return evaluate(members,stage,ts,alrauneTargets,{...base,warriorActive:ref.thresholdFactor>=1.5-1e-10});
  }
  if(base.generalMetal===undefined&&(num2('ジェネラル')||num2('スキュライト'))&&num('メタルゴーレム娘')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,generalMetal:false}).thresholdFactor;
   return evaluate(members,stage,ts,alrauneTargets,{...base,generalMetal:ref>=1.5-1e-10});
  }
  if(base.morriganShort===undefined&&num('モリガン')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,morriganShort:0}).luck;
   return evaluate(members,stage,ts,alrauneTargets,{...base,morriganShort:ref<=30?.5:ref<=40?.2:0,morriganRef:ref});
  }
  if(base.affoActive===undefined&&num2('アフォガート')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,affoActive:false}).thresholdFactor;
   return evaluate(members,stage,ts,alrauneTargets,{...base,affoActive:ref>=1.2-1e-10,affoRef:ref});
  }
  if(base.arcanaRef===undefined&&num2('アルカナデビル')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,arcanaRef:-1}).normalDropRate;
   return evaluate(members,stage,ts,alrauneTargets,{...base,arcanaRef:ref});
  }
  if(base.finaleActive===undefined&&names[0]==='フィナーレ'&&num2('フィナーレ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,finaleActive:false});
   return evaluate(members,stage,ts,alrauneTargets,{...base,finaleActive:ref.luck<=20&&ref.rate<=.1+1e-10,finaleRateRef:ref.rate});
  }
  if(base.dropRef===undefined&&(num('スコーピオン')||num('ヘルハウンド'))){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,dropRef:0}).normalDropRate;
   return evaluate(members,stage,ts,alrauneTargets,{...base,dropRef:ref});
  }
  if(base.inariFoxActive===undefined&&num('花仙妖狐')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,inariFoxActive:false}).thresholdFactor;
   return evaluate(members,stage,ts,alrauneTargets,{...base,inariFoxActive:ref>=1.2-1e-10,inariFoxRef:ref});
  }
  if(base.tropicalActive===undefined&&num('トロピカル')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,tropicalActive:false}).rate;
   return evaluate(members,stage,ts,alrauneTargets,{...base,tropicalActive:ref>=1-1e-10,tropicalGreatRef:ref});
  }
  if(base.fungastaActive===undefined&&num('ファンガスタ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,fungastaActive:false}).luck;
   return evaluate(members,stage,ts,alrauneTargets,{...base,fungastaActive:ref>=60,fungastaLuckRef:ref});
  }
  if(base.topazActive===undefined&&num('トパーズ')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,topazActive:false}).rate;
   return evaluate(members,stage,ts,alrauneTargets,{...base,topazActive:ref>=.7-1e-10,topazGreatRef:ref});
  }
  if(base.morganCostActive===undefined&&num('モルガナイト')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,morganCostActive:false}).recruitBeforeGrade;
   return evaluate(members,stage,ts,alrauneTargets,{...base,morganCostActive:ref>=.8-1e-10,morganCostRef:ref});
  }
  if(base.morganThresholdActive===undefined&&num2('モルガナイト')){
   const ref=evaluate(members,stage,ts,alrauneTargets,{...base,morganThresholdActive:false}).rate;
   return evaluate(members,stage,ts,alrauneTargets,{...base,morganThresholdActive:ref>=.8-1e-10,morganGreatRef:ref});
  }
  const scorpionActive=num('スコーピオン')>0&&(base.dropRef||0)>=.7-1e-10;
  const hellBonus=Math.max(0,(base.dropRef||0)-.5),topazActive=!!base.topazActive;
  const yinAttack=totals[0]>totals[2]+1e-10,yinMagic=totals[2]>totals[0]+1e-10;
  const lowMagic=totals.reduce((a,b)=>a+b,0)>0&&totals[2]*5<=totals.reduce((a,b)=>a+b,0)+1e-10;
  const gemActive=members.some(u=>maxEnergy(u)>=120),gemMagic=totals.reduce((a,b)=>a+b,0)>0&&totals[2]*5>=totals.reduce((a,b)=>a+b,0)*2-1e-10;
  const amp=1+.5*num('コスモノーム'),ampFor=i=>amp+(names[i]==='インドラ'?k1(members[i]):0)+(i<2?clamp(((base.amoriLuck?.[i]??20)-20)/30,0,1)*num2('アモリエラ'):0); // 固有の正の補正のみ
  const mikaActive=noOverlap(members),mikaCopies=mikaActive?num('ミカエラ'):0,amoriCopies=base.amoriActive?num('アモリエラ'):0;
  const victorPenalty=base.victorActive?num('ヴィクテラ'):0,victorBoost=20*(base.victorFailures||0)*num2('ヴィクテラ');
  const urdBoost=15*(base.urdConditions||[]).filter(Boolean).length*members.reduce((a,u)=>a+(name(u)==='ウルズ'&&u.level>=99?copies2(members,u):0),0);
  const maxTotal=members.reduce((a,u)=>a+maxEnergy(u),0),lowMaxCount=members.filter(u=>maxEnergy(u)<100).length;
  const foxBoost=num2('蟲狐')>0&&(species>=5||foxOnly(members))?num2('蟲狐'):0;
  const fafnirCopies=members.reduce((a,u)=>a+(name(u)==='ファフニール'&&u.energy===maxEnergy(u)?copies2(members,u):0),0);
  const insectCount=members.filter(u=>has(u,'虫')).length;
  const extraEvents=[],extraApplications=[],sandTargets={},magmaTargets={};
  const abilityCount=num('アラクネ'),ghostCount=num('ゴースト娘');
  const zeroDef=members.map((u,i)=>(i===0&&name(u)==='スキュラ')||(i!==0&&names[0]==='ウミウシヒメ'));
  const defCheck=raw.map((v,i)=>zeroDef[i]?0:v[1]);
  const sculiteCount=members.filter(u=>anyTribe(u,['水棲','天使'])).length,sculiteBuff=members.map((u,i)=>members.reduce((a,x,j)=>a+(j!==i&&name(x)==='スキュライト'&&defCheck[j]===Math.min(...defCheck)?copies2(members,x):0),0));
  const bubbleCount=members.reduce((a,u,i)=>a+(base.bubbleZero?.[i]?k1(u):0),0),warriorCount=base.warriorActive?num2('魔戦士'):0;
  const allowedAl=targetsForAlraune(members);
  const actualAl=Array.isArray(alrauneTargets)&&allowedAl.some(x=>JSON.stringify(x)===JSON.stringify(alrauneTargets))?alrauneTargets:allowedAl[0];
  // 時間は追加消費に依存しないため、基本消費より先に確定する。
  const timeAmp=1+.5*num('スイーパー'), riseAmp=1+.5*num('コスモス'), recoveryBlocked=names[0]==='白ノ不浄';
  let shorten=0, innateShorten=0;
  const addShort=v=>{shorten+=v;innateShorten+=v;};const addLong=v=>{shorten-=v*riseAmp;};
  for(let i=0;i<members.length;i++){
   const u=members[i],n=name(u),k2=copies2(members,u);
   if(n==='ミツバチ娘'&&members.filter(x=>has(x,'虫')).length>=2)addShort(.1*k2);
   if(n==='シルバースライム')addShort(.2*k2);
   if(n==='ハーピー'){addShort(.1*k1(u));if(u.energy>=50)addShort(.1*k2)}
   if(n==='シルフィ')addShort(.1*k2);
   if(n==='エルフ'&&isTop(totals,0))addShort(.1*k1(u));
   if(n==='アラクネ')addShort(.15*k1(u));
   if(n==='ゴースト娘'){addShort(.15*k1(u));if(i===0){addShort(.15*k2)}}
   if(n==='レイヴン'){const h=members.filter(x=>has(x,'ハーピー')).length;addShort((h>=3?.2:h>=2?.15:0)*k1(u));}
   if(n==='黒土偶'&&i===0)addLong(.2*k1(u));
   if(n==='プロミネンス'&&u.energy/maxEnergy(u)<=.5)addShort(.1*k2);
   if(n==='セイレーン'&&members.some(x=>x!==u&&anyTribe(x,['ハーピー','水棲']))){addShort(.1*k2);}
   if(n==='デックアールヴ'||n==='ダークナイト')addLong(.1*k2);
   if(n==='フレイルナイト')addLong(.2*k1(u));
   if(n==='クラッシャー'&&i===0)addLong(.2*k2);
   if(n==='陰陽百足'){if(yinAttack)addLong(.5*k1(u));if(yinMagic)addShort(.5*k2);}
   if(n==='怨霊娘')addShort(.3*k1(u)+.1*lowCount*k2);
   if(n==='クィーンハーピー'&&i===0)addShort(.4*k1(u));
   if(n==='スコーピオン'&&scorpionActive)addShort(.15*k2);
   if(n==='レサト'&&i===0)addShort(.25*k1(u));
   if(n==='サニーハニィ')addShort(.2*k1(u));
   if(n==='ジェノサイダー')addShort(.3*k1(u));
   if(n==='アトラク=ナクア'&&i===0)addShort(.5*k1(u));
   if(n==='モリガン')addShort((base.morriganShort||0)*k1(u));
   if(n==='アストラ')addLong(.2*k1(u));
   if(n==='エンシェント'&&i%2===1)addLong(.2*k2);
  }
  shorten+=innateShorten*(timeAmp-1);
  shorten+=sum('fast')/100+(item==='speed'?.3:0);addLong(sum('slow')/100+(item==='slow'?.3:0));
  const barbarianTimeRef=1-clamp(shorten,-.5,.75);
  const barbarianActive=barbarianTimeRef>=1.1-1e-10;
  if(barbarianActive)addLong(.2*num2('バーバリアン'));
  const netShorten=clamp(shorten,-.5,.75),duration=Math.round(120*minute*(1-netShorten)/1000)*1000;
  const rawEP=raw.map(v=>v.reduce((a,b)=>a+b,0));
  const roseTargets=members.map((u,i)=>members.filter((x,j)=>i!==j&&rawEP[j]<rawEP[i]).map(x=>x.uid));
  const dullahanTarget=defCheck.indexOf(Math.max(...defCheck));
  const maidTargets=members.map((u,i)=>{const others=defCheck.map((v,j)=>i===j?Infinity:v);return members.length>1?others.indexOf(Math.min(...others)):-1;});
  // メタルゴーレム娘に適用される正の固有防御補正を個別に検出。負補正との相殺は無関係。
  const metalActive=members.map((u,i)=>name(u)==='メタルゴーレム娘'&&!zeroDef[i]&&(
    (base.generalMetal&&raw[i][0]>raw[i][2]&&num2('ジェネラル'))||sculiteBuff[i]>0||duration>=132*minute||num('マイコニド')>0||num2('ゴーレム娘')>0||num2('オーパーツ')>0||num2('土偶娘')>0||
    (totals[2]*5>=totals.reduce((a,b)=>a+b,0)*2&&num2('カーバンクル娘')>0)||
    (members.some(x=>has(x,'水棲'))&&num2('マリンゴースト')>0)||
    (owlLow[i]&&num('フクロウ娘')>0)||
    (i===0&&raw[0].indexOf(Math.max(...raw[0]))===1&&(num('デーモン')+num('テーラーアラクネ')>0))));
  const minervaTarget=names[0]==='ミネルヴァ'&&members.length>1?1+snapshotEnergy.slice(1).indexOf(Math.min(...snapshotEnergy.slice(1))):-1;
  const dragonMaids=members.slice(1).reduce((a,u)=>a+(name(u)==='メイドドラゴン'?k1(u):0),0);
  const queenHasOther=members.map(u=>name(u)==='クィーンスライム'&&members.some(x=>x!==u&&has(x,'スライム')));
  const arcTarget=num('アークデーモン')&&members.length?raw.findIndex(v=>v[2]===Math.max(...raw.map(x=>x[2]))):-1;
  const basicCosts=members.map((u,i)=>{
   if(i===minervaTarget)return 0;
   // 元の加算順を維持し、既存編成での端数境界を変えない。
   const factor=name(u)==='エメラルド'&&copies2(members,u)>0?1:1+(abilityCount+ghostCount)*.3+.5*num('シスターサキュバス')+(name(u)==='ヴァンパイア'?k1(u):0)+.5*(poison-(['ポイズンスライム娘','ポイズンアラクネ'].includes(name(u))?k1(u):0))+.5*(num('テンタクル')+num('シャグマタンゴ')-(['テンタクル','シャグマタンゴ'].includes(name(u))?k1(u):0))+(names[0]==='クィーンスライム'&&i!==0&&has(u,'スライム')?.5:0)+(queenHasOther[i]?.5*copies2(members,u):0)+members.reduce((a,x,j)=>a+(j!==i&&name(x)==='白ノ不浄'?copies2(members,x):0),0)+num('ハイドラ')-(name(u)==='ハイドラ'?k1(u):0)+(name(u)==='ファフニール'&&u.energy===maxEnergy(u)?copies2(members,u):0)+victorBoost/100;
   return Math.ceil(Math.max(0,20*factor-5*foxBoost-5*num('サナティエラ')
   -(names[0]==='エターナル・ペイン'?5*lead1:0)-(name(u)==='スプレマシージェム'&&gemActive?5*k1(u):0)-4*dragonMaids-(has(u,'獣')?2*num('フェンリル'):0)-(name(u)==='マイコニド'&&['森林','洞窟'].includes(stage.area)?10*copies2(members,u):0)
   -(metalActive[i]?5*copies2(members,u):0)-(i===arcTarget?20*num('アークデーモン'):0)-(name(u)==='モルガナイト'&&base.morganCostActive?10*k1(u):0)-(names[0]==="セイレーン"?4*lead1:0)-10*actualAl.filter(id=>id===u.uid).length-cv(u,"basic")-(name(u)==="ランスリザード"&&u.energy/maxEnergy(u)<=.5?5*k1(u):0)-(name(u)==='ファンガスタ'&&base.fungastaActive?10*k1(u):0)-(name(u)==='クリムゾン'&&u.energy/maxEnergy(u)<=.5&&members.every(x=>x===u||!has(x,'有鱗'))?10*k1(u):0))*(name(u)==='トパーズ'&&topazActive?Math.max(0,1-.5*k1(u)):1));
  });
  const hydraMax=Math.max(0,...basicCosts),hydraTarget=num2('ハイドラ')&&hydraMax>=40?basicCosts.indexOf(hydraMax):-1,hydraBonus=hydraTarget>=0?Math.min(60,hydraMax-20):0;
  const tentacleActive=basicCosts.some(c=>c>=40);
  const basicPaid=basicCosts.map((c,i)=>i===0&&names[0]==='死神'?Math.min(c,members[i].energy):c);
  const afterBasic=members.map((u,i)=>u.energy-basicPaid[i]);
  const extraCosts=members.map(()=>0),grossExtraCosts=members.map(()=>0),raRefunds=members.map(()=>0),raEvents=members.map(()=>0);
  const raCopies=num2('ラー');
  const artifactFired=new Set(),artifactRefunds=members.map(()=>0);
  // 開始時は実回復を順次処理。通常消費不足を救済せず、追加消費の回数には数えない。
  function artifactChain(i){
   const u=members[i],k2=copies2(members,u);
   if(recoveryBlocked||name(u)!=='アーティファクト'||!k2||artifactFired.has(u.uid))return;
   artifactFired.add(u.uid);effects.push(`アーティファクト②：${i+1}番から全員に元気${5*k2}の連鎖回復`);
   const newly=[];members.forEach((x,j)=>{if(afterBasic[j]<0)return;const heal=Math.max(0,Math.min(5*k2,maxEnergy(x)-afterBasic[j]));afterBasic[j]+=heal;artifactRefunds[j]+=heal;if(heal>0)newly.push(j);});
   newly.forEach(artifactChain);
  }
  function spendExtra(source,i,amount=20){
   const target=members[i],cost=extraCost(members,target,amount);if(afterBasic[i]<cost)return false;
   afterBasic[i]-=cost;grossExtraCosts[i]+=cost;extraApplications.push({source:source.uid,target:target.uid});
   if(cost>0){
    const refund=recoveryBlocked?0:Math.min(cost,Math.ceil(cost/2)*raCopies);
    afterBasic[i]+=refund;raRefunds[i]+=refund;extraEvents.push({source:source.uid,target:target.uid,cost,...(raCopies?{refund}: {})});
    if(raCopies){raEvents[i]++;effects.push(`ラー②：${i+1}番 元気${refund}即時回復、EP+${5*raCopies*amp}%`);}
    extraCosts[i]+=cost-refund;
    if(refund>0)artifactChain(i);
   }
   return true;
  }
  let silphyActive=0;const silphySources=[],richActive=[],carmillaActive=[];
  for(const u of members)if(name(u)==='シルフィ'&&members.length)for(let rep=0;rep<k1(u);rep++){if(spendExtra(u,0)){silphyActive++;silphySources.push(u.uid);effects.push(`シルフィ：先頭の元気${extraCost(members,members[0])}消費、攻撃・魔法+20%／防御-20%`)}else effects.push('シルフィ：先頭の元気不足で固有①は不発');}
  members.forEach((u,i)=>{if(name(u)!=='フォレストリッチ')return;for(let rep=0;rep<k1(u);rep++)if(spendExtra(u,i)){richActive.push(u.uid);effects.push(`フォレストリッチ：自身の元気${extraCost(members,u)}消費、大成功時報酬倍率+30ポイント`)}else effects.push('フォレストリッチ：元気不足で固有①は不発')});
  members.forEach((u,i)=>{if(name(u)!=='カーミラ')return;for(let rep=0;rep<k1(u);rep++)if(spendExtra(u,i)){carmillaActive.push(u.uid);effects.push(`カーミラ：自身の元気${extraCost(members,u)}消費、全員の幸運+5（探索中）`)}else effects.push('カーミラ：元気不足で固有①は不発')});
  const topEnergy=snapshotEnergy.indexOf(Math.max(...snapshotEnergy));
  for(const u of members)if(name(u)==='熱砂の触手')for(let rep=0;rep<k1(u);rep++){if(spendExtra(u,topEnergy,20)){sandTargets[u.uid]=members[topEnergy].uid;addMod[topEnergy][0]+=(.15)*ampFor(topEnergy);addMod[topEnergy][2]+=(.15)*ampFor(topEnergy);effects.push(`熱砂の触手：${topEnergy+1}番 元気${extraCost(members,members[topEnergy],20)}消費、攻撃・魔法+15%`)}else effects.push('熱砂の触手：対象の元気不足で固有①は不発');}
  for(const u of members)if(name(u)==='マグマスラッグ'){magmaTargets[u.uid]=[];for(let rep=0;rep<k1(u);rep++)members.forEach((target,i)=>{if(snapshotEnergy[i]>=60&&spendExtra(u,i,10)){magmaTargets[u.uid].push(target.uid);addMod[i][0]+=(.08)*ampFor(i);effects.push(`マグマスラッグ：${i+1}番 元気${extraCost(members,target,10)}消費、攻撃+8%`)}});}
  // 既存の追加消費順を保ち、ナイトローズを最後に判定する。
  let roseActive=0;if(names[0]==='ナイトローズ'&&roseTargets[0].length>0)for(let rep=0;rep<lead1;rep++)if(spendExtra(members[0],0,20))roseActive++;
  if(roseActive)effects.push(`ナイトローズ：自身の元気${extraCost(members,members[0],20)}消費、EP+${15*roseTargets[0].length}%`);
  const nobleActive=[];
  members.forEach((u,i)=>{if(name(u)==='ノーブルブラッド')for(let rep=0;rep<k1(u);rep++)if(spendExtra(u,i,20)){nobleActive.push(u.uid);effects.push(`ノーブルブラッド：自身の元気${extraCost(members,u)}消費、到達度要求EP+10%・大成功率+30ポイント`);}});
  const fireTargets={};
  for(const u of members)if(name(u)==='ファイアフォックス')for(let rep=0;rep<k1(u);rep++){if(spendExtra(u,topEnergy,10)){fireTargets[u.uid]=members[topEnergy].uid;effects.push(`ファイアフォックス：${topEnergy+1}番 元気${extraCost(members,members[topEnergy],10)}消費、EP+10%`)}else effects.push('ファイアフォックス：対象の元気不足で固有①は不発');}
  const dominatorTargets={};
  members.forEach((u,i)=>{if(name(u)!=='ドミネーター')return;let j=-1;for(let k=0;k<members.length;k++)if(k!==i&&(j<0||rawEP[k]>rawEP[j]))j=k;for(let rep=0;rep<k1(u);rep++)if(j>=0&&spendExtra(u,j,20)){dominatorTargets[u.uid]=members[j].uid;effects.push(`ドミネーター：${j+1}番 元気${extraCost(members,members[j])}消費、EP+15%`);}else effects.push('ドミネーター：対象なし、または元気不足で固有①は不発');});
  const extraPeople=new Set(extraEvents.map(e=>e.target)).size;
  const sorcererBonus=10*extraPeople*num2('ソーサラー');
  const extraCount=extraEvents.length,extraActive=!!(silphyActive||richActive.length||carmillaActive.length||Object.keys(sandTargets).length||Object.values(magmaTargets).some(a=>a.length)||roseActive||nobleActive.length||extraEvents.some(e=>Object.hasOwn(fireTargets,e.source)||Object.hasOwn(dominatorTargets,e.source)));
  const extraHits=(uid,src)=>extraApplications.filter(e=>e.target===uid&&members.some(x=>x.uid===e.source&&name(x)===src)).length;
  const foxLuck=base.inariFoxActive?9*num('花仙妖狐'):0;
  const sheepLead=names[0]==='シープ';
  const luckValues=members.map((u,i)=>Math.max(0,(names[0]==='ヘルディーラー'?(baseLuck>=88?22:11):luckOf(u))+5*carmillaActive.length+(base.tropicalActive?8*num('トロピカル'):0)+foxLuck+(i===0&&sheepLead?20*lead1:0)+(gemMagic?10*num2('スプレマシージェム'):0)-(names[0]==='エターナル・ペイン'?10*lead1:0)+10*(bubbleCount-(base.bubbleZero?.[i]?k1(u):0))-10*warriorCount+(i<2?20*amoriCopies:0)));
  const luck=luckValues.reduce((a,b)=>a+b,0);
  const hellDealerDouble=Math.floor(luck/10)%10===luck%10,hellDealerCopies=num2('ヘルディーラー'),painBonus=luck<=40?30-luck*.5:0;
  const highLuckCount=luckValues.filter(v=>v>=20).length;
  const sheepBonus=luckValues.map(v=>num2('シープ')&&v>=15?Math.min(50,5+(v-15)*45/35):0);
  const fungastaRecovery=members.map((u,i)=>3*luckValues.filter((v,j)=>i!==j&&v>=20).length);
  const eternityHigh=members.reduce((a,u)=>a+u.energy,0)>=.8*maxTotal;
  const cosmoTribeCount=members.filter(u=>anyTribe(u,['虫','神秘'])).length;
  if(num('ミストドラゴン'))members.forEach((u,i)=>{if(mistDisabled(members,u))effects.push(`ミストドラゴン：${i+1}番 ${name(u)} の固有②無効`);else if(mistOuter(members,u))effects.push(`ミストドラゴン：${i+1}番 ${name(u)} の固有②を${copies2(members,u)}回適用`);});
  if(amp>1)effects.push(`コスモノーム：正の固有能力補正 ×${amp}（カスタム・研究・負補正は対象外）`);
  if(base.fungastaActive)effects.push('ファンガスタ：仮幸運60以上、自身の通常消費−10');
  if(base.tropicalActive)effects.push(`トロピカル：全員の探索中幸運 +${8*num('トロピカル')}`);
  if(minervaTarget>=0)effects.push(`ミネルヴァ：${minervaTarget+1}番 通常消費0・個別EP−50%`);
  if(num('ティターニア'))members.forEach((u,i)=>{if(extraEvents.some(e=>e.target===u.uid))addMod[i][2]+=.2*num('ティターニア')*ampFor(i);});
  const allCosts=basicPaid.map((c,i)=>c+extraCosts[i]-artifactRefunds[i]);
  // 先頭の追加コストは探索基本消費を確保した残りから判定。通常探索開始判定には追加コストを要求しない。
  const canStart=members.length===4&&members.every((u,i)=>i===0&&names[0]==='死神'||u.energy>=basicCosts[i]);
  const dcount=num2('ドリアード'),mc=num('マイコニド'),ar=num2('アラクネ'),go=num2('ゴーレム娘'),doCount=num2('土偶娘'),al=num('アルラウネ');
  for(let j=0;j<members.length;j++){
   const u=members[j],n=name(u),t=tribes(u),s=raw[j],mod=addMod[j],flat=addFlat[j],k2=copies2(members,u),amp=ampFor(j);
   for(let k=0;k<3;k++)mod[k]+=cv(u,"stat"+k)/100;
   mod[1]+=.3*sculiteBuff[j]*amp;if(n==='キラービー')mod[0]+=.2*members.filter(x=>has(x,'虫')&&name(x)!=='キラービー').length*k2*amp;if(n==='魔戦士'&&base.warriorActive){mod[0]+=.5*k2*amp;mod[1]+=.5*k2*amp;}
   if(n==='スプレマシージェム'&&gemActive)mod[2]+=.2*k1(u)*amp;
   if(names[0]==='ジェノサイダー'){if(j===0)mod[0]+=.5*copies2(members,members[0])*amp;else mod[2]-=.1*copies2(members,members[0]);}
   if(duration<=96*minute)mod[0]+=.2*num2('モリガン')*amp;
   if(duration<=60*minute)mod[2]+=.2*num2('モリガン')*amp;
   mod[1]+=.05*mc*amp-.05*num('ノーブルローズ')-(names[0]==='エビルアルラウネ'?.05*copies2(members,members[0]):0);
   if(j===0&&n==='エビルアルラウネ')mod[0]+=(.2*k2)*amp;mod[0]-=.05*al;
   mod[0]-=.1*num('マリアンヌ');if(n==='ヘルハウンド')mod[0]+=(hellBonus*k2)*amp;
   if(n==='ラミア'&&u.energy>=100)mod[0]+=(.1*k2)*amp;
   if(t.includes('虫'))mod[1]+=(.05*ar)*amp;
   if(totals[2]*5>=totals.reduce((a,b)=>a+b,0)*2)mod[1]+=(.08*num2('カーバンクル娘'))*amp;
   if(n==='アイアンオウル'){if(lowCount>0)mod[0]+=(.15*k1(u))*amp;if(members.some(x=>x!==u&&anyTribe(x,['ハーピー','物質'])))mod[1]+=(.1*k2)*amp;}
   if(t.includes('物質')){mod[1]+=(.05*(go+num2('オーパーツ')))*amp;mod[0]+=(.05*num2('マッドゴーレム娘'))*amp;}
   if(t.includes('物質')||t.includes('アンデッド'))mod[1]+=(.05*doCount)*amp;
   if(stage.area==='森林'&&t.includes('植物'))mod[2]+=(.2*dcount)*amp;
   if(n==='スキュラ'&&defCheck[j]===Math.min(...defCheck)){mod[0]+=(.1*k2)*amp;mod[1]+=(.1*k2)*amp;}
   if(n==='マーメイド'&&t.some(x=>stage.tribes.includes(x)))mod[2]+=.2*k1(u)*amp;
   if(members.some(x=>has(x,'水棲')))mod[1]+=(.08*num2('マリンゴースト'))*amp;
   if(j===0&&n==='パイレーツ')mod[0]+=.2*k1(u)*amp;
   if(j===0&&n==='ウミウシヒメ')mod[1]+=3*k1(u)*amp;
   // 自身の固有能力
   if(n==='ゴブリン娘'&&s[0]>=Math.max(...leaders))mod[0]+=.1*k1(u)*amp;
   if(n==='犬娘')flat[0]+=(species*k2)*amp;
   if(n==='スライムベス娘')mod[0]+=(.05*k1(u)*members.filter(x=>has(x,'スライム')).length)*amp;
   if(n==='モス娘'&&members.some(x=>x.uid!==u.uid&&name(x)!=='モス娘'&&has(x,'虫')))mod[1]+=(.1*k2)*amp;
   if(n==='フクロウ娘'&&night(ts))mod[0]+=(.1*k2)*amp,mod[1]+=(.1*k2)*amp,mod[2]+=(.1*k2)*amp;
   if(n==='ナメクジ娘'&&u.energy===maxEnergy(u))mod[1]+=(.3*k2)*amp;
   if(n==='ワーバット'&&stage.area==='洞窟')mod[2]+=.5*k1(u)*amp;
   if(n==='ワーバット'&&members.some(x=>has(x,'アンデッド')))mod[2]+=(.2*k2)*amp;
   if((n==='ゴーレム娘'||n==='マッドゴーレム娘')&&j===0)mod[1]+=.1*k1(u)*amp;
   if(n==='ポイズンスライム娘'&&luck<=40){mod[1]+=(.2*k2)*amp;mod[2]+=(.2*k2)*amp;}
   if(n==='モモイロナメクジ'&&allHigh)mod[1]+=(.4*k2)*amp;
   if(n==='オーパーツ'&&u.energy>=100){mod[0]+=.06*k1(u)*amp;mod[1]+=.06*k1(u)*amp;}
   if(n==='黒土偶'&&j===0){mod[0]+=.15*k1(u)*amp;mod[1]+=.15*k1(u)*amp;}
   if(n==='枯木の精'&&luck<=40)mod[0]+=(.5*k2)*amp;
   if(n==='デザートドッグ'&&item)mod[0]+=(.15*k2)*amp;
   if(n==='プロミネンス'&&totals[1]*5<totals.reduce((a,b)=>a+b,0)){mod[0]+=.15*k1(u)*amp;mod[2]+=.15*k1(u)*amp;}
   if(n==='マグマスラッグ'&&u.energy/maxEnergy(u)<=.4){mod[0]+=(.08*k2)*amp;mod[1]+=(.08*k2)*amp;}
   if(n==='ランスリザード'&&u.energy/maxEnergy(u)<=.5)mod[0]+=(.4*k2)*amp;
   if(n==='キラールビー'&&u.energy/maxEnergy(u)<=.4)mod[0]+=(.6*k2)*amp;
   if(n==='メタルゴーレム娘'&&duration>=132*minute)mod[1]+=.3*k1(u)*amp;
   if(n==='フレイルナイト'&&duration>=180*minute)mod[0]+=(.4*k2)*amp;
   if(lowMagic)mod[0]+=.12*num('アシュラ')*amp;
   if(n==='バーバリアン'){if(j===0)mod[0]+=.4*k1(u)*amp;if(barbarianActive)mod[0]+=.3*k2*amp;}
   if(n==='クラッシャー'&&j===0)mod[0]+=.5*k2*amp;
   if(n==='ファイアフォックス'&&u.energy/maxEnergy(u)<=.4){mod[0]+=.3*k2*amp;mod[2]+=.3*k2*amp;}
   if(n==='アンタレス'&&duration<=96*minute)mod[0]+=.3*k2*amp;
   if(duration<=60*minute)mod[0]+=.1*(num2('アンタレス')-(n==='アンタレス'?k2:0))*amp;
   if(n==='クリムゾン'){if(duration>=132*minute)mod[0]+=.15*k2*amp;if(duration>=180*minute)mod[1]+=.15*k2*amp;}
  }
  for(let i=0;i<members.length;i++){
   if(names[i]==='デュラハン')addMod[dullahanTarget][0]+=.1*k1(members[i])*ampFor(dullahanTarget);
   if(names[i]==='メイドスキュラ'&&maidTargets[i]>=0){const j=maidTargets[i];addMod[j][raw[j][0]>=raw[j][2]?0:2]+=.12*k1(members[i])*ampFor(j);}
  }
  for(const u of members){if(name(u)==='フクロウ娘')members.forEach((x,i)=>{if(owlLow[i])addMod[i]=addMod[i].map(v=>v+.1*k1(u)*ampFor(i))})}
  // 最も高い能力が同値なら、攻撃→防御→魔法の順で1つ選ぶ（仮ルール）。
  if(members.length){
   const lead=raw[0],index=lead.indexOf(Math.max(...lead));
   addMod[0][index]+=(.1*num('デーモン')+.3*num('テーラーアラクネ'))*ampFor(0);
   addMod[0][0]+=(.1*num('ハンマーゴブリン'))*ampFor(0);
   if(names[0]==='クィーンスライム')for(const u of members.slice(1).filter(x=>has(x,'スライム')))effects.push(`クィーンスライム：${name(u)} の固有②を${copies2(members,u)}回適用`);
   if(num2('テーラーアラクネ')&&names[0]!=='テーラーアラクネ')effects.push(`テーラーアラクネ：先頭 ${names[0]} の固有②${forbidden2.has(names[0])||['シープ','ドゥルガー'].includes(names[0])?'は追加適用不可':copies2(members,members[0])===0?'は無効':`を${copies2(members,members[0])}回適用`}`);
   addMod[0][0]+=(.2*silphyActive)*ampFor(0);
   addMod[0][1]-=.2*silphyActive;
   addMod[0][2]+=(.2*silphyActive)*ampFor(0);
  }
  if(members.length){const target=raw.findIndex(v=>v[2]===Math.max(...raw.map(x=>x[2])));addMod[target][2]+=(.1*num('中級妖狐'))*ampFor(target);}
  if(names[0]==='ソーサラー'){for(const k of [0,2]){const target=raw.findIndex(v=>v[k]===Math.max(...raw.map(x=>x[k])));addMod[target][k]+=.08*lead1*ampFor(target);}}
  if(members.length&&duration>=180*minute){const a=leaders.indexOf(Math.max(...leaders)),d=defCheck.indexOf(Math.max(...defCheck));addMod[a][0]+=.6*num2('アストラ')*ampFor(a);addMod[d][1]+=.6*num2('アストラ')*ampFor(d);}
  const durgaActive=num2('ドゥルガー')>0&&totals.reduce((a,b)=>a+b,0)>0&&totals.every(v=>v<=.4*totals.reduce((a,b)=>a+b,0)+1e-10);
  const whiteCopies=num2('白ノ不浄');
  let great=.2+(base.monument||0)+members.reduce((a,u)=>a+researchEffects(researchPoints(u.cid)).great/100,0),recruit=.35,bossRecruit=.03,stoneMod=0;
  const greatStoneMod=.15*num2('ハンマーゴブリン'),resourceMod=(luck<=40?.3*num('パンドラ'):0)+.3*num2('ミミック娘')+(maxTotal<=250?.5*num2('トパーズ'):0)-.5*num2('イーター')-(names[0]==='排除機構'?.3*copies2(members,members[0]):0)+(duration<=60*minute?.25*num2('レサト'):0)-(names[0]==='緋角鬼'?.1*copies2(members,members[0]):0)+.3*num2('ゴールドスライム')+(eternityHigh?.3*num2('メイドドラゴン'):0)+.2*num('アンタレス')-.5*num('フィナーレ')+.5*fafnirCopies;
  const totalResourceMod=resourceMod+sum('resource')/100+(duration>=132*minute?(duration>=180*minute?.6:.3)*num2('ウミウシヒメ'):0);
  const arcanaResource=totalResourceMod>=.1-1e-10,arcanaDrop=(base.arcanaRef??-1)>=.6-1e-10;
  const arcanaGreat=base.arcanaRef===-1?0:(arcanaResource&&arcanaDrop?.5:arcanaResource||arcanaDrop?.3:0);
  great+=arcanaGreat*num2('アルカナデビル')+(durgaActive?.3:0)+.2*(whiteCopies+(recoveryBlocked?lead1:0))-.5*num('フィナーレ')+.3*num('サニーハニィ')+.4*num('アストラ')-num('ジェノサイダー')+.1*lowCount*num2('死神')+(hellDealerDouble?.5*hellDealerCopies:0)+.4*num('ハイドラ')-(names[0]==='アトラク=ナクア'?.2*lead1:0);
  great+=.4*mikaCopies-victorPenalty+.15*(num('ルミア')+num('ルミア（礼装）'));recruit-=victorPenalty;
  great+=.1*sculiteCount*num('スキュライト')+(names[0]==='泡沫姫'?.5*copies2(members,members[0]):0);
  recruit+=.15*num('アフォガート')+(base.affoActive?.15*num2('アフォガート'):0)-.5*num('フィナーレ');
  members.forEach((u,i)=>{if(name(u)==='エンシェント'&&i%2===0)great-=.5*k1(u);});
  const stoneOnly=names[0]==='ノーブルローズ'&&copies2(members,members[0])>0;
  for(let i=0;i<members.length;i++){
   const u=members[i],n=name(u),k2=copies2(members,u);
   if(n==='ローレライ'){recruit+=.15*k1(u);if(species<=2)great+=.25*k2;}
   if(n==='ヴァルキリー'&&i===0)great+=.5*k1(u);
   if(n==='ユメミクラゲ'){great+=.08*highLuckCount*k1(u);recruit+=.05*highLuckCount*k2;}
   if(n==='グリーンバット'){if(stage.area==='森林')great+=.15*k1(u);if(members.some(x=>has(x,'アンデッド')))great+=.15*k2}
   if(n==='エビルアルラウネ')great-=.05*k1(u);
   if(n==='スライム娘'){const totalEnergy=members.reduce((s,x)=>s+x.energy,0);if(totalEnergy>=300)great+=.1*k2;if(totalEnergy>=400)great+=.1*k2}
   if(n==='フェアリー')great+=members.filter(x=>has(x,'神秘')).length*.04*k2;
   if(n==='スライムベス娘'&&isTop(totals,0))great+=.1*k2;
   if(n==='ドリアード'&&stage.area==='森林')great+=.2*k1(u);
   if(n==='妖狐'){if(i===0){stoneMod-=.1*k1(u);recruit+=.1*k1(u)}if(species>=4||foxOnly(members))great+=.1*k2}
   if(n==='土偶娘'&&i===0)great+=.15*k1(u);
   if(n==='ウサギ娘'){recruit+=.05*k1(u);bossRecruit+=.02*k2}
   if(n==='ゴブリン娘')stoneMod+=.05*k2;
   if(n==='メイドデビル')stoneMod+=species*.03*k1(u);
   if(n==='ノーブルローズ')stoneMod+=.1*k1(u)+(i===0?.2*k2:0);
   if(n==='ポダルゲ'&&luck>=60)great+=.2*k1(u);
   if(n==='ゴースト娘'&&i===0)recruit-=.1*k2;
   if(n==='ポイズンアラクネ'&&lowCount>=2)great+=.15*k2;
   if(n==='サキュバット'){if(extraActive)recruit+=.2*k1(u);if(members.some(x=>has(x,'アンデッド')))recruit+=.15*k2;}
   if(n==='ミミック娘')recruit-=.5*k2;
   if(n==='シスターサキュバス')great+=.2*k1(u);
   if(n==='熱砂の触手')great+=.1*extraCount*k2;
   if(n==='フェンリル'&&i===0&&members.filter(x=>has(x,'獣')).length>=3)great+=.4*k2;
   if(n==='ホワイトバニー'&&luck>=60)great+=(luck>=100?.3:.2)*k1(u);
   if(n==='樹氷の精'&&i===0)great+=.15*k1(u);
   if(n==='ヴィーラ'&&isTop(totals,2))bossRecruit+=.02*k2;
   if(n==='マーメイド')recruit+=(members.filter(x=>has(x,'水棲')).length>=2?.1:.05)*k2;
   if(n==='マリンゴースト')great-=.1*k1(u);
   if(n==='テンタクル')great+=.25*k1(u);
   if(n==='緋角鬼'&&i===0)great+=.2*k2;
   if(n==='ミツバチコック'&&i===0)great+=.3*k1(u);
   if(n==='ドミネーター')bossRecruit+=.04*k2;
   if(n==='バーバリアン'&&i===0)stoneMod-=.2*k1(u);
   if(n==='シャグマタンゴ')recruit-=.3*k1(u);
   if(n==='イーター')great+=.5*k2;
   if(n==='排除機構')great-=.2*k1(u);
   if(n==='プレジャーウィッチ'){great-=.4*k1(u);recruit+=.3*k1(u);}
   if(n==='ノーブルブラッド'&&nobleActive.includes(u.uid))great+=.3*nobleActive.filter(id=>id===u.uid).length;
   if(n==='ピンクスライム娘')recruit+=.15*k1(u);
   if(n==='マリアンヌ')great+=.3*k1(u);
   if(n==='ミネルヴァ'&&night(ts))great+=.2*k2;
   if(n==='エタニティ'&&eternityHigh)great+=.25*k2;
   if(n==='コスモノーム'&&cosmoTribeCount>=2)bossRecruit+=.03*k2;
   if(n==='ヴリトラ'&&u.energy>=100)great+=.15*k2;
   if(n==='セイレーン'&&members.some(x=>x!==u&&anyTribe(x,['ハーピー','水棲']))){great+=.1*k2;}
  }
  great+=sum('great')/100+members.reduce((a,u)=>{const q=cv(u,'quick'),c=cv(u,'careful');return a+(q?(.5+.5*q)*Math.max(0,netShorten)*10:0)+(c?(c+1)*Math.max(0,-netShorten)*10:0)},0)/100;
  great+=sorcererBonus/100;
  if(duration<=60*minute)great+=.1*num2('レサト');
  if(duration<=96*minute)great+=.15*num2('ポダルゲ');
  if(duration>=120*minute)great+=(duration>=180*minute?.25:.05)*num2('黒土偶');
  const thresholdUp=5*(names[0]==='カーバンクル娘'?lead1:0)+10*(names[0]==='パイレーツ'?lead1:0)+10*num2('デックアールヴ')+10*(names[0]==='クィーンハーピー'?lead1:0)+20*(names[0]==='クラッシャー'?copies2(members,members[0]):0)+10*nobleActive.length+(item==='inari'?20:0)+20*(names[0]==='ミツバチコック'?lead1:0)+10*num2('ドミネーター')+10*num2('ダークナイト')+10*sheepLead*lead1+10*num('アフォガート')+(base.affoActive?30*num2('アフォガート'):0)+20*num('アストラ')+10*num2('クリスタルスライム')+40*(names[0]==='ジェネラル'?lead1:0)+species*10*num('蟲狐');
  const thresholdDown=20*num('ジェノサイダー')+(duration===30*minute?10*num2('アトラク=ナクア'):0)+sum('threshold')+5*num('ポイズンスライム娘')+5*num('エビルアルラウネ')+((species>=4||foxOnly(members))?5*num2('中級妖狐'):0)+(item==='cheat'?20:0)+(isTop(totals,0)?5*num('ヴィーラ'):0)+(duration>=132*minute?5*num2('スノーラミア'):0)+8*num('フレイルナイト')+(luck>=60?5*num('テンプハニー'):0)+(names[0]==='イーター'?10*lead1:0)+10*num('排除機構')+(names[0]==='排除機構'?10*copies2(members,members[0]):0)+5*num('怨霊娘')+(duration<=96*minute?5*num2('スイーパー'):0)+(base.morganThresholdActive?5*num2('モルガナイト'):0)+20*members.reduce((a,u,i)=>a+(i%2===0&&name(u)==='エンシェント'?k1(u):0),0);
  const thresholdFactor=clamp(1+(thresholdUp*riseAmp-thresholdDown)/100,.5,1.5);
  const bossUp=.1*num2('ドミネーター')+.05*num('ローレライ')+(yinMagic?.15*num2('陰陽百足'):0)+.1*num('怨霊娘')+.2*num('サニーハニィ')+.2*num('ジェノサイダー')+.1*num2('クリスタルスライム');
  const bossDown=.1*bubbleCount+(thresholdFactor>=1.3-1e-10?.1*num('キラービー'):0)+(names[0]==='ジェネラル'?.1*lead1:0)+(duration===30*minute?.1*num2('アトラク=ナクア'):0)+(duration<=60*minute?.05*num2('スイーパー'):0)+(item==='hunt'?.1:0)+.05*num('キラールビー')+(eternityHigh?.05*num2('エタニティ'):0)+.12*num('シャグマタンゴ')+(base.inariFoxActive?.09*num('花仙妖狐'):0)+(names[0]==='カーバンクル娘'?.05*lead1:0)+(isTop(totals,2)?.05*num2('ヴィーラ'):0)+.05*members.reduce((a,u)=>a+(name(u)==='ドラゴン娘'&&u.energy===maxEnergy(u)?copies2(members,u):0),0)+(thresholdFactor>=1.5-1e-10?.1*num('サキュバス'):0);
  const bossReduction=clamp(bossDown-bossUp*riseAmp,-.5,.5);
  const maxFactor=Math.max(1-netShorten,thresholdFactor,1-bossReduction),cosmosActive=maxFactor>=1.2-1e-10,cosmosHigh=maxFactor>=1.5-1e-10;
  if(cosmosActive)great+=.4*num2('コスモス');
  const crystalGreat=thresholdFactor>=1.2-1e-10||1-bossReduction>=1.2-1e-10;if(crystalGreat)great+=.5*num('クリスタルスライム');
  if(thresholdFactor>=1.1-1e-10)recruit+=.15*num('サキュバス');
  if(thresholdFactor>=1.5-1e-10)bossRecruit+=.03*num('サキュバス');
  const durgaRecover=Math.abs(netShorten)<1e-10&&Math.abs(thresholdFactor-1)<1e-10&&Math.abs(bossReduction)<1e-10?num('ドゥルガー'):0;

  if(thresholdFactor>=1.1-1e-10)great+=.2*num2("デュラハン")+.2*num2("アシュラ");
  if(thresholdFactor>=1.5-1e-10)members.forEach((u,i)=>{if(name(u)==='クラッシャー')addMod[i][0]+=.5*k1(u)*ampFor(i);});
  const itemGreatBonus=['zeal','inari'].includes(item)?.3:0,naturalGreat=great;great+=itemGreatBonus;if(item==='superZeal')great=1;
  const researchGreat=members.reduce((a,u)=>a+researchEffects(researchPoints(u.cid)).great,0);if(researchGreat)effects.push(`研究：大成功率＋${researchGreat}ポイント`);const silkyActive=great>=.5-1e-10; if(silkyActive)great+=.15*num2('シルキー');
  const rate=clamp(great,0,1),rawGreatRate=item==='superZeal'?Math.max(1,naturalGreat+(silkyActive?.15*num2('シルキー'):0)):great;
  // 実際の大成功率は維持。ヴァルキリーだけ直接加算分を除外（シルキー等の間接効果は維持）。
  const valkyrieGreatRate=item==='superZeal'?rawGreatRate:naturalGreat+(silkyActive?.15*num2('シルキー'):0);
  const cookCopies=thresholdFactor>=1.3-1e-10?num2('ミツバチコック'):0;
  recruit+=sum('recruit')/100+luck*.002+(item==='friend'?.3:0);if(['sureFriend','fate'].includes(item))recruit=1;
  if(recruit>=1-1e-10)members.forEach((u,i)=>{if(name(u)==='トロピカル')addMod[i][2]+=.8*copies2(members,u)*ampFor(i);});
  const pinkBonus=recruit>=1-1e-10?30:recruit>=.8-1e-10?20:0;
  members.forEach((u,i)=>{if(name(u)==='レイヴン'&&duration<=96*minute){addMod[i][0]+=(.1*copies2(members,u))*ampFor(i);addMod[i][2]+=(.1*copies2(members,u))*ampFor(i);}if(name(u)==='枯木の精'&&rate<=.4+1e-10)addMod[i][2]+=k1(u)*ampFor(i);if(name(u)==='ユキヒョウ娘'&&duration<=96*minute)addMod[i][0]+=((duration<=60*minute?.30:.15)*copies2(members,u))*ampFor(i);});
  const highMagic=totals[2]*2>=totals.reduce((a,b)=>a+b,0)-1e-10;
  members.forEach((u,i)=>{const n=name(u),k2=copies2(members,u);
   if(n==='ナイトメア')addMod[i][2]+=( (maxTotal<400?.6*k1(u):0)+(highMagic?.6*k2:0))*ampFor(i);
   if(n==='カーリー')addMod[i][0]+=((duration>=180*minute?.4*k1(u):duration>=132*minute?.2*k1(u):0)+(thresholdFactor>=1.5-1e-10?.4:thresholdFactor>=1.1-1e-10?.2:0)*k2)*ampFor(i);
  });
  if(thresholdFactor>=1.5-1e-10)members.forEach((u,i)=>{if(raw[i][0]>raw[i][2]){addMod[i][0]+=.25*num2('ジェネラル')*ampFor(i);addMod[i][1]+=.25*num2('ジェネラル')*ampFor(i);}});
  members.forEach((u,i)=>{if(name(u)==='グラディエラ'){if(isTop(totals,0)){addMod[i][0]+=k1(u)*ampFor(i);addMod[i][1]+=.5*k1(u)*ampFor(i);}addMod[i][0]+=4*Math.max(0,thresholdFactor-1)*copies2(members,u)*ampFor(i);}});
  const adjusted=raw.map((v,i)=>v.map((x,k)=>k===1&&zeroDef[i]?0:(x+addFlat[i][k])*(1+addMod[i][k])));
  const pirateActive=members.map((u,i)=>name(u)==='パイレーツ'&&adjusted[i][0]>=Math.max(...adjusted.map(x=>x[0]))-1e-10);
  const pirateBonus=.2*members.reduce((a,u,i)=>a+(pirateActive[i]?copies2(members,u):0),0);
  let ep=0; const individualEP=[],epBeforeIndividual=[],iroPreClamp=[],iroDownstream=members.map(()=>1);
  members.forEach((u,i)=>{
   const amp=ampFor(i);let value=adjusted[i].reduce((sum,v,k)=>sum+v*stage.mods[k],0);
   if(anyTribe(u,stage.tribes))value*=name(u)==='スノーラミア'?1.15+.05*(k1(u)-1):1.1;
   value*=1+Math.max(0,...tribes(u).map(t=>base.training?.[t]||0));
   const innateEP=name(u)==='ナイトローズ'&&i===0&&roseActive?15*roseTargets[i].length*roseActive:name(u)==='デックアールヴ'&&luck<=40?30*k1(u):name(u)==='樹氷の精'&&i===0?-20*k1(u):name(u)==='ヴァンパイア'?30*k1(u):name(u)==='ラミア'&&members.some(x=>maxEnergy(x)<100)?8*k1(u):name(u)==='ドラゴン娘'?5*k1(u)*u.energy/maxEnergy(u):0;
   const fraction=u.energy/maxEnergy(u), same=members.filter(x=>x.uid!==u.uid&&anyTribe(x,tribes(u))).length;
   const unity=cv(u,'unity'),careful=cv(u,'careful');
   const customEP=cv(u,'ep')+4*cv(u,'full')*fraction+5*cv(u,'low')*(1-fraction)+(unity?(unity+1)*same:0)+(same?0:3*cv(u,'solo'))+([0,3,5,8][careful]||0)*Math.max(0,-netShorten)*10;
   const newEP=(mistOuter(members,u)?-50:mistDisabled(members,u)?50*num2('ミストドラゴン')*amp:0)+(name(u)!=='パンドラ'?(rate<=.2+1e-10?20:rate<=.5+1e-10?8:0)*num2('パンドラ')*amp:0)+(name(u)==='ピンクスライム娘'?pinkBonus*copies2(members,u)*amp:0)+(name(u)==='ヘルハウンド'&&i===0?10*k1(u)*amp:0)+(name(u)==='ヴリトラ'?20*lowMaxCount*k1(u)*amp:0)-(maxEnergy(u)<100?10*num('ヴリトラ'):0)+(name(u)==='クィーンハーピー'&&duration===30*minute?50*copies2(members,u)*amp:0)+(luck>=100?10*(num('ファンガスタ')-(name(u)==='ファンガスタ'?k1(u):0))*amp:0)-(i===minervaTarget?50*lead1:0)+(name(u)==='テンタクル'&&tentacleActive?50*copies2(members,u)*amp:0)+(name(u)==='プレジャーウィッチ'&&recruit>=1-1e-10?50*copies2(members,u)*amp:0)+(raw[i][1]<=Math.min(...raw[i])?10*(num('上級妖狐')-(name(u)==='上級妖狐'?k1(u):0))*amp:0)
     +10*extraHits(u.uid,'ファイアフォックス')*amp+5*raEvents[i]*raCopies*amp
     -(name(u)==='レサト'&&i===0?10*k1(u):0)
     - (name(u)==='メイドドラゴン'&&i!==0?15*k1(u):0)+15*extraHits(u.uid,'ドミネーター')*amp+(name(u)==='緋角鬼'?(rate>=1-1e-10?40*k1(u):rate>=.75-1e-10?20*k1(u):0)*amp:0)+(duration!==120*minute&&has(u,'虫')?10*num2('大和蜘蛛')*amp:0)+(queenHasOther[i]?30*copies2(members,u)*amp:0)
     +(name(u)==='レッドドラゴン'?((members.every(x=>x===u||!has(x,'有鱗'))?5*k1(u):0)+(u.energy===maxEnergy(u)?10*copies2(members,u):0))*amp:0);
   const templeEP=(has(u,'物質')?8*fraction*num('アーティファクト'):0)
     +(name(u)==='モルガナイト'?((recruit>=1-1e-10?30*k1(u):0)+(rate>=1-1e-10?30*copies2(members,u):0)):0)
     +(species<=2?8*(num2('ローレライ')-(name(u)==='ローレライ'?copies2(members,u):0)):0)
     +(name(u)==='ダークナイト'?(thresholdFactor>=1.5-1e-10?100*k1(u):thresholdFactor>=1.2-1e-10?50*k1(u):0):0)
     +(name(u)==='ヴァルキリー'?Math.max(0,valkyrieGreatRate-1)*200*copies2(members,u):0)
     +sheepBonus[i]+(fraction>=.8?(thresholdFactor>=1.5-1e-10?40:thresholdFactor>=1.1-1e-10?20:0)*num2('アークデーモン'):0);
   const extremeEP=(durgaActive?30:0)+(name(u)==='エンシェント'&&i%2===1?40*copies2(members,u):0)+(name(u)==='フィナーレ'&&i===0&&base.finaleActive?75*copies2(members,u):0)+(name(u)==='サキュバス'&&recruit>=1-1e-10?50*copies2(members,u):0);
   const angelEP=10*mikaCopies+(recoveryNames.has(name(u))?30*num2('ミカエラ'):0)+(i<2?30*amoriCopies:0)+(fraction<=.5?(60-100*fraction)*num2('サナティエラ'):0)+(name(u)==='ヴィクテラ'?200*(base.victorActive?k1(u):0):0)+victorBoost+urdBoost+(rate>=1-1e-10?10*num('ルミア（礼装）'):rate>=.8-1e-10&&name(u)==='ルミア（礼装）'?10*k1(u):0);
   const plusEP=angelEP+(name(u)==='インドラ'&&i===0?10*copies2(members,u):0)+(name(u)==='トラジェディ'&&!base.tragedyShort&&!base.tragedyProbe?30*copies2(members,u):0)+5*lowCount*num2('死神')+painBonus*num2('エターナル・ペイン')+(name(u)==='セラフ'&&i===0?10*k1(u):0)+(i===hydraTarget?hydraBonus*num2('ハイドラ'):0)+(name(u)==='ケツァルコアトル'&&lowMaxCount?10*k1(u):0)+(name(u)==='ファフニール'?(maxTotal>=500?20*k1(u):maxTotal>=450?10*k1(u):0):0)+5*foxBoost+(thresholdFactor>=1.3-1e-10&&(has(u,'虫')||ch(u.cid).subtribe==='妖狐')?30*num('蟲狐'):0)+(thresholdFactor>=1.5-1e-10&&i===0?50*num('蟲狐'):0);
   const researchEP=researchEffects(researchPoints(u.cid)).ep;epBeforeIndividual.push(value);value*=1+((innateEP>0?innateEP*amp:innateEP)+newEP-(name(u)==='トラジェディ'&&[1,2].includes(i)?80:0)+(templeEP+extremeEP+plusEP)*amp+customEP+researchEP)/100;if(researchEP)effects.push(`${name(u)}：研究 実効EP＋${researchEP}%`); iroPreClamp.push(value);value=Math.max(0,value);individualEP.push(value); ep+=value;
  });
  // シーアイドル：全員が同じ変更前スナップショットを参照。移譲分に個別倍率を再適用しない。
  let crystalTarget=-1;const crystalCopies=num2('クリスタルスライム');if(crystalCopies){for(let i=0;i<members.length;i++)if(names[i]!=='クリスタルスライム'&&(crystalTarget<0||individualEP[i]<individualEP[crystalTarget]-1e-10))crystalTarget=i;if(crystalTarget>=0)individualEP[crystalTarget]+=epBeforeIndividual[crystalTarget]*.3*crystalCopies*ampFor(crystalTarget);}
  const preIdolEP=individualEP.slice(),idolActive=members.map(u=>name(u)==='シーアイドル'&&u.energy/maxEnergy(u)>=.5);
  const idolTransfers=members.map((u,i)=>idolActive[i]?Math.min(Math.max(0,preIdolEP[0])*ampFor(0),1.5*Math.max(0,preIdolEP[i]))*k1(u):0);
  if(members.length)individualEP[0]+=idolTransfers.reduce((a,b)=>a+b,0);
  individualEP.forEach((v,i)=>{if(idolActive[i]){individualEP[i]=0;effects.push(`シーアイドル：${i+1}番 EP0、先頭EPに${Math.round(idolTransfers[i]*100)/100}加算${idolActive[0]?'（先頭のEP0を優先）':''}`)}});
  if(names[0]==='泡沫姫'&&copies2(members,members[0]))individualEP[0]=0;
  ep=individualEP.reduce((a,b)=>a+b,0);
  const preSleepEP=individualEP.slice();let sleepTarget=null;
  if(names[0]==='スリーピィ'){sleepTarget=base.frozenSleep??individualEP.indexOf(Math.max(...individualEP));individualEP.forEach((v,i)=>individualEP[i]=i===sleepTarget?0:v*(1+.35*lead1*ampFor(i)));iroDownstream.forEach((v,i)=>iroDownstream[i]=i===sleepTarget?0:1+.35*lead1*ampFor(i));ep=individualEP.reduce((a,b)=>a+b,0);effects.push(`スリーピィ：${sleepTarget+1}番 ${names[sleepTarget]} のEPを0、他のキャラのEP+${35*amp}%`)}
  const maxTarget=individualEP.indexOf(Math.max(...individualEP)),camazotzTarget=num('カマソッツ')?maxTarget:-1,atraTarget=duration===180*minute&&num2('アトラク=ナクア')?maxTarget:-1;
  if(camazotzTarget>=0||atraTarget>=0){const maxMultiplier=1+((camazotzTarget>=0?(thresholdFactor>=1.1-1e-10?.2:.05)*num('カマソッツ'):0)+(atraTarget>=0?.5*num2('アトラク=ナクア'):0))*ampFor(maxTarget);individualEP[maxTarget]*=maxMultiplier;iroDownstream[maxTarget]*=maxMultiplier;ep=individualEP.reduce((a,b)=>a+b,0);}
  const marianneTargets=members.map((u,i)=>{if(name(u)!=='マリアンヌ')return null;let j=-1;for(let k=0;k<members.length;k++)if(k!==i&&(j<0||individualEP[k]>individualEP[j]))j=k;return j<0?null:members[j].uid;});
  const frostMin=members.filter((u,i)=>name(u)==='樹氷の精'&&individualEP[i]<=Math.min(...individualEP)+1e-10);
  const frostReward=25*frostMin.reduce((a,u)=>a+copies2(members,u),0);
  const iroTeamFactor=1+.1*num('ポイズンアラクネ')*amp+(yinAttack?.15*num('陰陽百足')*amp:0)-(names[0]==='土偶娘'?.1*lead1:0)-(names[0]==='セイレーン'&&duration>60*minute?.1*lead1:0);
  ep*=iroTeamFactor;if(item==='support')ep*=1.1;

  const grade=stage.thresholds.reduce((g,t,i)=>ep>=t*thresholdFactor?i:g,-1);
  bossRecruit+=sum('boss')/100+luck*.0001;
  const fisherCount=num2('フィッシャースライム'),normalDropRate=stoneOnly||grade<0?0:clamp(.1*(grade+1)+.3*num('ミミック娘')+.1*num('スコーピオン')+.2*num('ゴールドスライム')+(luck<=20?.4*num('パンドラ'):0)+pirateBonus-(names[0]==='イーター'?lead1:0),0,1),greatRecruit=grade<0?0:clamp(recruit+.2*fisherCount,0,1);
  const iroAdditionalBonus=(grade>=2?.2*num('シルバースライム'):0)+sum('additional')/100+luck*.001+(names[0]==='スキュラ'?.3*lead1:0)+(grade>=2?.05*num2('シーアイドル'):0)+(grade>=2&&insectCount>=2?(insectCount>=3?.30:.15)*num2('テンプハニー'):0)-.3*num('シャグマタンゴ')+.15*num('プレジャーウィッチ')+.05*highLuckCount*num2('ユメミクラゲ')-.5*num('フィナーレ')-victorPenalty+(base.affoActive?.25*num2('アフォガート'):0)+(thresholdFactor>=1.1-1e-10?.1*num('サキュバス'):0);const additionalRecruit=grade<0?0:clamp([0,.05,.1,.15,.2][grade]+(grade>=2?.2*num('シルバースライム'):0)+sum('additional')/100+luck*.001+(names[0]==='スキュラ'?.3*lead1:0)+(grade>=2?.05*num2('シーアイドル'):0)+(grade>=2&&insectCount>=2?(insectCount>=3?.30:.15)*num2('テンプハニー'):0)-.3*num('シャグマタンゴ')+.15*num('プレジャーウィッチ')+.05*highLuckCount*num2('ユメミクラゲ')-.5*num('フィナーレ')-victorPenalty+(base.affoActive?.25*num2('アフォガート'):0)+(thresholdFactor>=1.1-1e-10?.1*num('サキュバス'):0),0,1);
  return {mikaActive,amoriActive:!!base.amoriActive,amoriLuck:base.amoriLuck,victorActive:!!base.victorActive,victorFailures:base.victorFailures||0,victorFailureSlots:base.victorFailureSlots||[],victorBoost,urdConditions:base.urdConditions||[],urdBoost,urdReward:names[0]==='ウルズ'?.3*lead1:0,unclampedShorten:shorten,iroGreatRaw:great,iroRecruitRaw:recruit,iroAdditionalBonus,iroBossRaw:bossDown-bossUp*riseAmp,iroBaseEP:epBeforeIndividual,iroPreClamp,iroDownstream,iroTeamFactor:iroTeamFactor*(item==='support'?1.1:1),quetzalRecovery:duration<=60*minute,slot1Copies:members.map(k1),tragedyShort:!!base.tragedyShort,bubbleZero:base.bubbleZero,warriorActive:!!base.warriorActive,ampPer:members.map((u,i)=>ampFor(i)),foxBoost,fafnirCopies,hydraTarget,hydraBonus,atraTarget,gemActive,gemMagic,morriganRef:base.morriganRef,morriganShort:base.morriganShort||0,hellDealerDouble,hellDealerCopies,painBonus,lowCount,crystalGreat,crystalTarget,basicPaid,riseAmp,recoveryBlocked,durgaActive,durgaRecover,cosmosActive,cosmosHigh,arcanaGreat,arcanaDrops:num('アルカナデビル'),affoActive:!!base.affoActive,affoRef:base.affoRef,arcanaRef:base.arcanaRef,finaleActive:!!base.finaleActive,finaleRateRef:base.finaleRateRef,rawGreatRate,valkyrieGreatRate,itemGreatBonus,artifactFired:[...artifactFired],artifactRefunds,arcTarget,highMagic,highLuckCount,sheepBonus,morganCostActive:!!base.morganCostActive,morganThresholdActive:!!base.morganThresholdActive,morganCostRef:base.morganCostRef,morganGreatRef:base.morganGreatRef,slot2Copies:members.map(u=>copies2(members,u)),cookCopies,dominatorTargets,timeAmp,innateShorten,fireTargets,extraPeople,raEvents,raCopies,raRefunds,grossExtraCosts,sorcererBonus,nobleActive,camazotzTarget,inariFoxActive:!!base.inariFoxActive,inariFoxRef:base.inariFoxRef,inariCopies:(species>=4||foxOnly(members))?num2('花仙妖狐'):0,yinAttack,yinMagic,lowMagic,barbarianActive,barbarianTimeRef,tentacleActive,amp,minervaTarget,eternityHigh,cosmoTribeCount,luckValues,fungastaRecovery,fungastaActive:!!base.fungastaActive,fungastaLuckRef:base.fungastaLuckRef,tropicalActive:!!base.tropicalActive,tropicalGreatRef:base.tropicalGreatRef,recruitBeforeGrade:clamp(recruit,0,1),pinkBonus,hellBonus,dropRef:base.dropRef||0,topazActive,topazGreatRef:base.topazGreatRef,maxTotal,lowMaxCount,marianneTargets,roseTargets,roseActive,metalActive,dullahanTarget,maidTargets,zeroDef,defCheck,pirateActive,idolActive,idolTransfers,preIdolEP,bossReduction,extraEvents,extraCount,extraActive,sandTargets,magmaTargets,scorpionActive,ep:Math.floor(ep),rawEp:ep,individualEP,preSleepEP,sleepTarget,silkyActive,richActive,carmillaActive,baseLuck,luck,fisherCount,greatRecruit,grade,thresholdFactor,rate,additionalRecruit,stoneOnly,recruit:grade<0?0:clamp(recruit,0,1),bossRecruit:clamp(bossRecruit,0,1),greatBossRecruit:clamp(bossRecruit+.03*num2('ホワイトバニー'),0,1),frostReward,stoneMod,greatStoneMod,resourceMod:totalResourceMod,normalDropRate,normalDropBonus:.3*num('ミミック娘')+.1*num('スコーピオン')+.2*num('ゴールドスライム')+(luck<=20?.4*num('パンドラ'):0)+pirateBonus-(names[0]==='イーター'?lead1:0),materialMod:0,greatMultiplier:1.5+((sculiteCount>=3?40*num('スキュライト'):0)+sum('greatReward')+30*richActive.length+30*num("マリンゴースト")+25*num2("ナイトローズ")+50*num('シスターサキュバス')+frostReward+(night(ts)?25*num2('ミネルヴァ'):0)+(item==='inari'?25:0)+sorcererBonus+(names[0]==='ミツバチコック'?25*lead1:0)+25*num2('ゴールドスライム')+(cosmosActive?(cosmosHigh?60:30)*num2('コスモス'):0)+50*(whiteCopies+(recoveryBlocked?lead1:0))+30*num('サニーハニィ')+(duration<=60*minute?30*num2('ケツァルコアトル'):0)+30*num2('ルミア（礼装）'))/100,item,customRecovery:members.map(u=>({uid:u.uid,normal:cv(u,'recover'),great:cv(u,'greatRecover')})),
   shorten:netShorten,duration,rawTotals:totals,adjusted,raw,basicCosts,extraCosts,costs:allCosts,
   alrauneTargets:actualAl,alrauneCandidates:allowedAl,silphyActive,silphySources,canStart,abilityLog:effects};
 }
 function statuses(members,stage,ts,info){
  const actual=info;if(info.iroBefore)info={...info,...info.iroBefore};
  const raw=info.raw||members.map(baseStats),total=info.rawTotals||[0,0,0];
  const species=new Set(members.flatMap(tribes)).size,lead=members[0],energy=members.reduce((sum,u)=>sum+u.energy,0);
  const names=members.map(name),n=x=>count(members,x),tribeCount=t=>members.filter(u=>has(u,t)).length;
  const result=[];let syl=0,al=0;
  for(let i=0;i<members.length;i++){
   const u=members[i],nm=name(u),first=i===0;
   const add=(slot,active,effect,condition='',noEffect='')=>{const copies=slot===2?(info.slot2Copies?.[i]??copies2(members,u)):(info.slot1Copies?.[i]??1);
    // 常時補正の適用先・報酬枠がないだけなら、条件不成立ではない。
    if(active===false&&unconditionalNoEffect.has(nm+':'+slot)){active=true;noEffect=nm==='モス娘'?'追加消費なし（軽減対象なし）':['ウサギ娘','キラールビー'].includes(nm)?'ボスなし':'対象となる通常抽選なし';}
    result.push({uid:u.uid,name:nm,position:i+1,slot,copies,status:copies===0?'disabled':active,effect,condition:copies===0?(['シープ','ドゥルガー'].includes(nm)&&!mistDisabled(members,u)?'同名固有②は部隊で1回まで':'ミストドラゴン②により無効'):condition,...(copies>0&&active===true&&noEffect?{noEffect}: {})});};
   const A=(active,effect,condition,noEffect)=>add(1,active,effect,condition,noEffect), B=(active,effect,condition,noEffect)=>add(2,active,effect,condition,noEffect);
   const blocked2=j=>forbidden2.has(names[j])||['シープ','ドゥルガー'].includes(names[j])?'対象の固有②は追加適用不可':info.slot2Copies?.[j]===0?'対象の固有②は無効':'';
   switch(nm){
    case 'ミカエラ':A(info.mikaActive,'全員EP +10%／大成功率 +40pt','種族重複なし');B(true,'固有回復能力所持者EP +30%','',members.some(x=>recoveryNames.has(name(x)))?'':'対象者なし');break;
    case 'アモリエラ':A(info.amoriActive,'先頭・2番のEP +30%／幸運 +20','全アモリエラ①なしの仮幸運100以上');B(true,'先頭・2番の正の固有補正増幅','幸運20〜50で1〜2倍・加算');break;
    case 'グラディエラ':A(isTop(total,0),'自身攻撃 +100%／防御 +50%');B(true,`自身攻撃 +${Math.round(Math.max(0,info.thresholdFactor-1)*400)}%`,'最終到達度要求EPの100%からの増加量に比例',info.thresholdFactor>1+1e-10?'':'増加量なし');break;
    case 'サナティエラ':A(true,'自然回復停止／全員通常消費 −5');B(members.some(x=>x.energy/maxEnergy(x)<=.5),'各個体の低元気に応じEP +10〜60%');break;
    case 'ヴィクテラ':A(info.victorActive,'自身EP +200%／基本・追加勧誘・大成功率 各−100pt','仮討伐要求EP130%以上');B(info.victorFailures>0,`不成立${info.victorFailures}枠／全員EP・通常消費 +${20*info.victorFailures}%`,'固有②適用前の仮計算：'+((info.victorFailureSlots||[]).map(x=>x.name+'固有'+x.slot).join('、')||'不成立なし'));break;
    case 'ルミア':A(true,'大成功率 +15pt');B('end','大成功時全員元気 +5');break;
    case 'ルミア（礼装）':A(true,`大成功率 +15pt${info.rate>=1-1e-10?'／全員EP +10%':info.rate>=.8-1e-10?'／自身EP +10%':''}`);B(true,'大成功報酬 +30pt／大成功時全員元気 +6');break;
    case 'ウルズ':A(first,'探索報酬 +30%（限定報酬・返却等除外）');B(u.level>=99&&info.urdConditions?.some(Boolean),`成立${(info.urdConditions||[]).filter(Boolean).length}条件／全員EP +${15*(info.urdConditions||[]).filter(Boolean).length}%`,'実Lv99以上・固有②なしの仮計算');break;
    case 'スキュライト':{const k=members.filter(x=>anyTribe(x,['水棲','天使'])).length;A(true,`大成功率 +${k*10}pt${k>=3?'／大成功報酬 +40pt':''}`);B(info.defCheck[i]===Math.min(...info.defCheck),'他の全員の防御 +30%');break;}
    case 'キラービー':A(info.thresholdFactor>=1.3-1e-10,'討伐要求EP −10%');B(true,'キラービー以外の虫1体につき自身攻撃 +20%','',members.some(x=>has(x,'虫')&&name(x)!=='キラービー')?'':'対象0体');break;
    case '泡沫姫':A(!!info.bubbleZero?.[i],'討伐要求EP −10%／他の全員の幸運 +10');B(first,'自身EP0／大成功率 +50pt');break;
    case '魔戦士':A('end','大成功時全員元気 −5／非大成功時 +7');B(info.warriorActive,'自身攻撃・防御 +50%／全員幸運 −10');break;
    case 'インドラ':A(true,`自身の正の固有補正 ×${info.ampPer?.[i]??2}`);B(first,'自身EP +10%');break;
    case 'トラジェディ':A([1,2].includes(i),'自身EP −80%／直前の固有①・②適用回数 +1');B(!info.tragedyShort||(i!==3&&members.length===4),info.tragedyShort?'4番目の固有②適用回数 +1':'自身EP +30%','追加適用前の仮探索時間で判定',info.tragedyShort&&i!==3&&members.length===4?blocked2(3):'');break;
    case 'ジェネラル':A(first,'到達度要求EP +40%／討伐要求EP −10%');B(info.thresholdFactor>=1.5-1e-10,'補正前攻撃＞魔法の全員の攻撃・防御 +25%','最終到達度要求EP150%以上',raw.some(v=>v[0]>v[2])?'':'対象者なし');break;
    case 'ハイドラ':A(true,'他者通常消費 +100%／大成功率 +40pt');B(info.hydraTarget>=0,`${info.hydraTarget+1}番の個別EP +${info.hydraBonus}%`,'軽減後通常消費最大者40以上・80で上限');break;
    case 'イロディオン':A(true,`時間反転 ${Math.round(actual.iroBeforeDuration/72000)}% → ${Math.round(actual.duration/72000)}%${actual.iroShort?'／大成功率 +40pt':actual.iroLong?'／全員個別EP +20%':''}`,'部隊1回・他能力は反転前の条件');B(actual.iroFullLong||actual.iroFullShort,actual.iroFullLong?'討伐要求EP −10%／自身EP +30%':'基本勧誘 +30pt／追加勧誘 +15pt','反転後150%または50%以下');break;
    case 'アトラク=ナクア':A(first,'探索時間 −50%／大成功率 −20pt');B(info.duration===30*minute||info.duration===180*minute,info.duration===180*minute?`${info.atraTarget+1}番のEP +50%`:'到達度・討伐要求EP 各−10%','最終時間30分または180分');break;
    case 'ケツァルコアトル':A(info.lowMaxCount>0,'自身EP +10%','最大元気100未満の個体');B(info.duration<=60*minute,'大成功報酬倍率 +30pt／大成功時全員回復10','最終時間60分以下');break;
    case 'ファフニール':A(info.maxTotal>=450,`自身EP +${info.maxTotal>=500?20:10}%`,'最大元気合計450・500');B(u.energy===maxEnergy(u),'自身通常消費 +100%／基本資源 +50%','出発前元気満タン');break;
    case '蟲狐':A(true,`到達度要求EP +${species*10}%${info.thresholdFactor>=1.3-1e-10?'／虫・妖狐EP +30%':''}${info.thresholdFactor>=1.5-1e-10?'／先頭EP +50%':''}`,'種族数・最終到達度要求EP');B(species>=5||foxOnly(members),'全員個別EP +5%／通常消費 −5','5種族以上または獣族（妖狐）4体');break;
    case 'ヘルディーラー':A(first,`全員の幸運を${info.baseLuck>=88?22:11}に上書き後、他の増減を適用`);B('end',info.hellDealerDouble?'大成功率 +50pt／大成功報酬倍率 +25〜50pt（抽選）':'大成功報酬倍率 −50〜+50pt（抽選）',`最終幸運 ${info.luck}・下2桁のゾロ目`);break;
    case 'スプレマシージェム':A(info.gemActive,'自身の通常消費 −5／魔法 +20%','最大元気120以上の個体');B(info.gemMagic,'全員の幸運 +10','補正前魔法割合40%以上');break;
    case 'ジェノサイダー':A(true,'大成功率 −100pt／討伐要求EP +20%／時間 −30%／到達度要求EP −20%');B(first,'自身攻撃 +50%／他者魔法 −10%','先頭');break;
    case 'モリガン':A(info.morriganShort>0,`時間 −${info.morriganShort*100}%`,`全モリガン①なし仮幸運 ${info.morriganRef??'—'}`);B(info.duration<=96*minute,`全員攻撃 +20%${info.duration<=60*minute?'／全員魔法 +20%':''}`,'最終時間80%以下・50%以下');break;
    case '死神':A(first,'自身の通常元気不足分免除（元気0でも出発可能）');B(info.lowCount>0,`全員個別EP +${5*info.lowCount}%／大成功率 +${10*info.lowCount}pt`,'出発前元気50%以下の人数');break;
    case 'クリスタルスライム':A(info.crystalGreat,'大成功率 +50pt','最終到達度または討伐要求EP120%以上');B(true,`到達度・討伐要求EP 各+10%${info.crystalTarget>=0?`／${info.crystalTarget+1}番 ${names[info.crystalTarget]} の個別EP +30%`:''}`,'同名以外の個別EP最小者（移譲・0化前）');break;
    case 'セラフ':A(first,'自身の個別EP +10%');B('end','大成功時、自身の元気 +10');break;
    case 'エターナル・ペイン':A(first,'全員の幸運 −10（個別下限0）／通常消費 −5');B(info.painBonus>0,`全員個別EP +${info.painBonus}%`,`最終幸運 ${info.luck}`);break;
    case 'コスモス':A(true,`正の時間・要求EP上昇量 ×${info.riseAmp}`);B(info.cosmosActive,`大成功率 +40pt／大成功報酬倍率 +${info.cosmosHigh?60:30}pt`,'最終3倍率の最大120%以上、150%で強化');break;
    case 'エンシェント':A(i%2===0,'大成功率 −50pt／到達度要求EP −20%','奇数番');B(i%2===1,'探索時間 +20%／自身EP +40%','偶数番');break;
    case 'アンタレス':A(true,'基本資源獲得量 +20%');B(info.duration<=96*minute,`自身攻撃 +30%${info.duration<=60*minute?'／他者攻撃 +10%':''}`,'最終時間80%以下・50%以下');break;
    case 'ドゥルガー':A(info.durgaRecover?'end':false,'終了時全員元気 +6','3倍率全て100%');B(info.durgaActive,'全員個別EP +30%／大成功率 +30pt','補正前3能力各40%以下・部隊1回');break;
    case '白ノ不浄':A(first,'アビリティ回復無効／大成功率 +20pt／報酬倍率 +50pt');B(true,'他者通常消費 +100%／大成功率 +20pt／報酬倍率 +50pt');break;
    case 'アフォガート':A(true,'到達度要求EP +10%／基本勧誘 +15pt');B(info.affoActive,'到達度要求EP +30%／基本勧誘 +15pt／追加 +25pt',`固有②なしの仮要求EP ${Math.round((info.affoRef||0)*100)}%`);break;
    case 'サキュバス':A(info.thresholdFactor>=1.1-1e-10,`基本勧誘 +15pt／追加 +10pt${info.thresholdFactor>=1.5-1e-10?'／討伐要求EP −10%／ボス勧誘 +3pt':''}`);B(info.recruitBeforeGrade>=1-1e-10,'自身EP +50%','基本勧誘100%');break;
    case 'アルカナデビル':A('end','大成功時、追加アイテム1個');B(info.arcanaGreat>0,`大成功率 +${Math.round(info.arcanaGreat*100)}pt`,'仮通常ドロップ60%以上・基本資源110%以上');break;
    case 'フィナーレ':A(true,'基本・追加勧誘／基本資源／大成功率 各−50');B(first&&info.finaleActive,'自身EP +75%','先頭・仮大成功率10%以下・幸運20以下');break;
    case 'サニーハニィ':A(true,'討伐要求EP +20%／時間 −20%／大成功率 +30pt／報酬倍率 +30pt');B('end','大成功時、全員元気 +10');break;
    case 'アストラ':A(true,'到達度要求EP +20%／時間 +20%／大成功率 +40pt');B(info.duration>=180*minute,'補正前攻撃・防御最大者に各 +60%','180分');break;

    case 'スライム娘': A('end','自身と部隊内の他の1人を各10回復（均等抽選）'); B(energy>=300,`大成功率 +${energy>=400?20:10}ポイント`,`部隊元気合計 ${energy} / 300・400以上`);break;
    case 'ゴブリン娘': A(raw[i][0]>=Math.max(...raw.map(x=>x[0])),'自身の攻撃力 +10%','補正前の部隊内攻撃力が最大');B(true,'強化の石獲得量 +5%');break;
    case 'マイコニド':A(true,'部隊全員の防御力 +5%');B(['森林','洞窟'].includes(stage.area),'自身の通常消費元気 −10','森林・洞窟限定');break;
    case '犬娘':A('end','追加報酬を1回抽選：拠点資材1（50%）、強化の石10（40%）、交易pt20（8%）、ご褒美チケット1（2%）');B(true,`自身の攻撃力 +${species}（固定値）`,`部隊の種族数 ${species}`);break;
    case 'フェアリー':A('end','部隊内の他の元気20以下の1人を50回復。対象なしなら不発');B(true,`大成功率 +${tribeCount('神秘')*4}ポイント`,`神秘族 ${tribeCount('神秘')}人`);break;
    case 'スライムベス娘':A(true,`自身の攻撃力 +${tribeCount('スライム')*5}%`,`スライム族 ${tribeCount('スライム')}人`);B(isTop(total,0),'大成功率 +10ポイント','補正前の部隊攻撃力合計が最大');break;
    case 'アルラウネ':{A(true,'部隊全員の攻撃力 −5%／終了時、全員の元気 +5');const targets=(info.alrauneTargets||[]).slice(al,al+(info.slot2Copies?.[i]??copies2(members,u))).map(id=>members.find(x=>x.uid===id)).filter(Boolean);al+=info.slot2Copies?.[i]??copies2(members,u);B(true,'最低Lvの1人の通常消費元気 −10',targets.length?`この計算例の対象：${targets.map(target=>`${members.indexOf(target)+1}番 ${name(target)}（Lv.${effectiveLevel(target)}）`).join('、')}。出発時に抽選`:'最低Lvの対象を出発時に抽選');break;}
    case 'ウサギ娘':A(true,'基本勧誘率 +5ポイント');B(!!stage.boss,'ボス基本勧誘率 +2ポイント','ボスのいる探索先');break;
    case 'ハーピー':A(true,'探索時間 −10%');B(u.energy>=50,'探索時間 −10%',`開始前元気 ${u.energy} / 50以上`);break;
    case 'モス娘':A(info.extraActive||info.silphyActive>0||info.richActive?.length>0||info.carmillaActive?.length>0?true:names[0]==='フォレストリッチ'?'end':false,'アビリティ追加消費 −50%','シルフィ・フォレストリッチ・カーミラ・熱砂の触手・マグマスラッグの追加消費に適用。複数でも半減は一度');B(members.some(x=>name(x)!=='モス娘'&&has(x,'虫')),'自身の防御力 +10%','モス娘以外の虫族がいる');break;
    case 'エルフ':A(isTop(total,0),'探索時間 −10%','補正前の部隊攻撃力合計が最大');B(isTop(total,2)?'end':false,'終了時、自身の元気 +10','補正前の部隊魔法力合計が最大');break;
    case 'フクロウ娘':A(members.some(x=>x.energy/maxEnergy(x)<=.5),'対象の攻撃・防御・魔法 +10%',`開始前元気50%以下：${members.filter(x=>x.energy/maxEnergy(x)<=.5).map(x=>`${members.indexOf(x)+1}番 ${name(x)}`).join('、')||'なし'}`);B(night(ts),'自身の攻撃・防御・魔法 +10%','18:00以上・翌06:00未満');break;
    case 'シルフィ':A(info.silphySources?info.silphySources.includes(u.uid):syl++<info.silphyActive,`先頭の元気 −${Math.ceil((n('モス娘')?10:20)*(1-cv(members[0]||{},'extra')/100))}（追加）／攻撃・魔法 +20%、防御 −20%`,'通常消費を確保した後、追加元気が足りる場合');B(true,'探索時間 −10%');break;
    case 'ドリアード':A(stage.area==='森林','大成功率 +20ポイント','森林限定');B(stage.area==='森林','部隊内の植物族の魔法力 +20%','森林限定');break;
    case 'ナメクジ娘':A('end','50%の確率で自身の元気 +20');B(u.energy===maxEnergy(u),'自身の防御力 +30%',`開始前元気 ${u.energy} / ${maxEnergy(u)}（満タン条件）`);break;
    case 'ワーバット':A(stage.area==='洞窟','自身の魔法力 +50%','洞窟限定');B(tribeCount('アンデッド')>0,'自身の魔法力 +20%','部隊にアンデッド族がいる');break;
    case 'アラクネ':A(true,'部隊全員の通常消費元気 +30%／探索時間 −15%');B(true,'部隊内の虫族の防御力 +5%');break;
    case 'ゴーレム娘':A(first,'自身の防御力 +10%','先頭配置');B(true,'部隊内の物質族の防御力 +5%');break;
    case 'デーモン':A(true,`先頭の${['攻撃力','防御力','魔法力'][raw[0].indexOf(Math.max(...raw[0]))]} +10%`,'先頭の補正前最大ステータス（同率は攻撃→防御→魔法）');B('end','部隊内の元気0の1人を20回復（自身も対象）');break;
    case 'ロイド':A('end','部隊全員の元気 +10','個体・能力別12時間制限');B('end','自身の元気 +20','終了時元気50以下、個体・能力別12時間制限');break;
    case '妖狐':A(first,'強化の石獲得量 −10%／基本勧誘率 +10ポイント','先頭配置');B(species>=4||foxOnly(members),'大成功率 +10ポイント',`4種族以上（現在${species}）または獣族（妖狐）4体`);break;
    case 'ゴースト娘':A(true,'部隊全員の通常消費元気 +30%／探索時間 −15%');B(first,'基本勧誘率 −10ポイント／探索時間 −15%','先頭配置');break;
    case '土偶娘':A(first,'部隊実効EP −10%／大成功率 +15ポイント','先頭配置');B(true,'部隊内の物質・アンデッド族の防御力 +5%');break;
    case 'ラミア':A(members.some(x=>maxEnergy(x)<100),'自身の実効EP +8%','最大元気100未満の仲間がいる');B(u.energy>=100,'自身の攻撃力 +10%',`開始前元気 ${u.energy} / 100以上`);break;
    case 'メイドデビル':A(true,`強化の石獲得量 +${species*3}%`,`部隊の種族数 ${species}`);B('end','他のランダムな1人を15回復','大成功時');break;
    case 'ノーブルローズ':A(true,'部隊全員の防御力 −5%／強化の石獲得量 +10%');B(first,'強化の石 +20%／他の通常報酬を無効化','先頭配置。固有能力・ボス報酬は対象外');break;
    case 'ミツバチ娘':A('end','20%で甘い蜜1個');B(tribeCount('虫')>=2,'探索時間 −10%',`虫族 ${tribeCount('虫')}人 / 2人以上`);break;
    case 'ポダルゲ':{const luck=info.luck??members.reduce((sum,x)=>sum+luckOf(x),0);A(luck>=60,'大成功率 +20ポイント',`合計幸運 ${luck} / 60以上`);B(info.duration<=96*minute,'大成功率 +15ポイント','最終探索時間96分以下');break;}
    case 'シルバースライム':A(info.grade>=2,'追加勧誘率 +20ポイント','到達度B以上');B(true,'探索時間 −20%');break;
    case 'メイドミノタウロス':A(info.grade>=4?'end':false,'10%でおいしいミルク1個','到達度S');B('end','部隊全員の元気 +7','大成功時');break;
    case 'グリーンバット':A(stage.area==='森林','大成功率 +15ポイント','森林限定');B(tribeCount('アンデッド')>0,'大成功率 +15ポイント','アンデッド族がいる');break;
    case 'シルキー':A('end','先頭の元気 +10（自身も対象）');B(info.silkyActive,'大成功率 +15ポイント','全シルキーの固有②を除いた大成功率50%以上');break;
    case 'フォレストメイジ':A('end','元気最小の1人を50回復（自身含む・同率抽選）','大成功時・回復前の元気実数');B(true,'部隊全員の固有・カスタムによる回復量 +20%','アイテム・自然回復は対象外、複数加算');break;
    case 'スリーピィ':A(first,'最大EPの1人を0にし、他のキャラのEP +35%',first&&info.sleepTarget!=null?`対象：${info.sleepTarget+1}番 ${names[info.sleepTarget]}（同率は編成順優先）`:'先頭配置');B(info.individualEP?.some(v=>v===0)?'end':false,'実効EP0のキャラの元気 +50','出発時の確定EPを参照');break;
    case 'フォレストリッチ':A(info.richActive?.includes(u.uid)||false,`自身の元気 −${extraCost(members,u)}（追加）／大成功時報酬倍率 +30ポイント`,'通常消費とシルフィ分を確保した後に判定');B(first?'end':false,'他の1人から元気20（軽減可）を消費、自身の元気 +20','先頭・回復前元気50以下・軽減後の消費を支払える対象のみ');break;
    case 'エビルアルラウネ':A(true,'大成功率 −5ポイント／到達度要求EP −5%','ボス条件は軽減しない');B(first,'全員の防御力 −5%／自身の攻撃力 +20%','先頭配置');break;
    case 'フィッシャースライム':A('end','固有追加アイテム1個（探索セット50%、チケット20%、メダル20%、時計10%）','大成功時、通常ドロップと独立');B(info.grade>=0?'end':false,'基本勧誘率 +20ポイント','大成功時・D以上');break;
    case 'ポイズンスライム娘':A(true,'他の全員の通常消費+50%／到達度要求EP−5%');B((info.luck??members.reduce((a,x)=>a+luckOf(x),0))<=40,'自身の防御・魔法 +20%','合計幸運40以下');break;
    case 'モモイロナメクジ':A('end','全員元気+5（通常50%・大成功確定）');B(members.every(x=>x.energy/maxEnergy(x)>=.8),'自身の防御 +40%','開始前全員元気80%以上');break;
    case 'ポイズンアラクネ':A(true,'他の全員の通常消費+50%／部隊EP+10%');B(members.filter(x=>x.energy/maxEnergy(x)<=.5).length>=2,'大成功率 +15ポイント','開始前元気50%以下が2人以上');break;
    case 'ハンマーゴブリン':A(true,'先頭の攻撃 +10%');B('end','強化の石獲得量 +15%','大成功時・通常資源のみ');break;
    case 'マッドゴーレム娘':A(first,'自身の防御 +10%','先頭配置');B(true,'物質族全員の攻撃 +5%');break;
    case 'サキュバット':A(!!(info.extraActive||info.silphyActive||info.richActive?.length||info.carmillaActive?.length),'基本勧誘率 +20ポイント','開始時の追加元気消費型能力が発動');B(tribeCount('アンデッド')>0,'基本勧誘率 +15ポイント','アンデッド族がいる');break;
    case 'ミミック娘':A(info.grade>=0&&!info.stoneOnly,'通常アイテム獲得率 +30ポイント','D以上・通常アイテム枠');B(true,'基本勧誘率 −50ポイント／基本資源 +30%');break;
    case 'テーラーアラクネ':A(true,`先頭の${['攻撃力','防御力','魔法力'][raw[0].indexOf(Math.max(...raw[0]))]} +30%`,'補正前最大・同率は攻撃→防御→魔法');B(!first,'先頭キャラ本人の固有②を追加適用','固有①・カスタムは対象外',!first?blocked2(0):'');break;
    case 'レイヴン':{const h=tribeCount('ハーピー');A(h>=2,`探索時間 −${h>=3?20:15}%`,`ハーピー族 ${h}人`);B(info.duration<=96*minute,'自身の攻撃・魔法 +10%','最終探索時間96分以下');break;}
    case 'オーパーツ':A(u.energy>=100,'自身の攻撃・防御 +6%',`開始前元気 ${u.energy} / 100以上`);B(true,'物質族全員の防御 +5%');break;
    case '中級妖狐':{const target=raw.findIndex(v=>v[2]===Math.max(...raw.map(x=>x[2])));A(true,`${target+1}番 ${names[target]} の魔法 +10%`,'補正前最大・同率は編成順');B(species>=4||foxOnly(members),'到達度要求EP −5%','4種族以上または獣族（妖狐）4体（ボス条件は軽減しない）');break;}
    case '黒土偶':A(first,'探索時間 +20%／自身の攻撃・防御 +15%','先頭配置');B(info.duration>=120*minute,`大成功率 +${info.duration>=180*minute?25:5}ポイント`,'最終探索時間120分以上／180分で最大');break;
    case '枯木の精':A(info.rate<=.4+1e-10,'自身の魔法 +100%',`最終大成功率 ${Math.round(info.rate*10000)/100}% / 40%以下`);B((info.luck??members.reduce((a,x)=>a+luckOf(x),0))<=40,'自身の攻撃 +50%','探索中合計幸運40以下');break;
    case 'カーミラ':A(info.carmillaActive?.includes(u.uid)||false,`自身の元気 −${extraCost(members,u)}（追加）／全員の幸運 +5`,'通常消費・シルフィ・フォレストリッチ分を確保後');B('end','自身の元気 +20','1体以上加入（通常・救済・特殊・ボス）、探索につき1回');break;
    case 'シスターサキュバス':A(true,'全員の通常消費 +50%／大成功率 +20ポイント／大成功報酬倍率 +50ポイント');B('end','元気50%以下の1人を最大まで回復','大成功時・終了時回復前・自身含む・均等抽選');break;
    case 'デザートドッグ':A(info.item?'end':false,'自身の元気 +10','探索アイテムを使用した回のみ');B(!!info.item,'自身の攻撃力 +15%','探索アイテムを使用');break;
    case 'プロミネンス':A(total[1]*5<total.reduce((a,b)=>a+b,0),'自身の攻撃・魔法 +15%','補正前防御力が基本EP合計の20%未満');B(u.energy/maxEnergy(u)<=.5,'探索時間 −10%','開始前元気50%以下');break;
    case '熱砂の触手':{const target=members.find(x=>x.uid===info.sandTargets?.[u.uid]);A(!!target,'対象の元気 −20（軽減可）／攻撃・魔法 +15%',target?`対象：${members.indexOf(target)+1}番 ${name(target)}`:'開始前元気実数最大、同率は編成順。追加消費不足時は不発');B((info.extraCount||0)>0,`大成功率 +${10*(info.extraCount||0)}ポイント`,`実際の開始時追加消費 ${info.extraCount||0}回`);break;}
    case 'マグマスラッグ':{const targets=info.magmaTargets?.[u.uid]||[];A(targets.length>0,'対象の元気 −10（軽減可）／攻撃 +8%',`開始前元気60以上・支払可能な対象：${targets.map(id=>members.findIndex(x=>x.uid===id)+1+'番').join('、')||'なし'}`);B(u.energy/maxEnergy(u)<=.4,'自身の攻撃・防御 +8%','開始前元気40%以下');break;}
    case 'スコーピオン':A(info.grade>=0&&!info.stoneOnly,'通常アイテム獲得率 +10ポイント');B(!!info.scorpionActive,'探索時間 −15%','全スコーピオン②・ヘルハウンド②を除いた仮計算で通常アイテム獲得率70%以上');break;
    case 'ドラゴン娘':A(true,`自身の実効EP +${Math.round(500*u.energy/maxEnergy(u))/100}%`,'開始前元気割合×5%');B(u.energy===maxEnergy(u),'ボス討伐要求EP −5%','開始前元気満タン、通常S基準は軽減しない',stage.boss?'':'ボスなし');break;
    case 'フェンリル':A(true,'獣族全員の基本消費元気 −2');B(first&&tribeCount('獣')>=3,'大成功率 +40ポイント','先頭・獣族3人以上（自身含む）');break;
    case 'カーバンクル娘':A(first,'通常到達度要求EP +5%／ボス討伐要求EP −5%','先頭配置');B(total[2]*5>=total.reduce((a,b)=>a+b,0)*2,'全員の防御力 +8%','補正前魔法力割合40%以上');break;
    case 'ヴィーラ':A(isTop(total,0),'通常到達度要求EP −5%','補正前の攻撃力合計が最大（同率可）');B(isTop(total,2),'ボス討伐要求EP −5%／ボス勧誘率 +2ポイント','補正前の魔法力合計が最大（同率可）');break;
    case 'ホワイトバニー':A(info.luck>=60,`大成功率 +${info.luck>=100?30:20}ポイント`,`探索中合計幸運 ${info.luck} / 60・100以上`);B(stage.boss?'end':false,'ボス勧誘・再勧誘率 +3ポイント','大成功かつ討伐成功時');break;
    case '樹氷の精':A(first,'自身の実効EP −20%／大成功率 +15ポイント','先頭配置');B(info.individualEP?.[i]<=Math.min(...(info.individualEP||[]))+1e-10,'大成功時報酬倍率 +25ポイント','スリーピィ適用後の個別EPが最低（同率可）');break;
    case 'アイアンオウル':A(members.some(x=>x.energy/maxEnergy(x)<=.5),'自身の攻撃力 +15%','開始前元気50%以下のキャラがいる');B(members.some(x=>x!==u&&anyTribe(x,['ハーピー','物質'])),'自身の防御力 +10%','自身以外にハーピー・物質族がいる');break;
    case 'スノーラミア':A(anyTribe(u,stage.tribes),'自身の種族適性補正 +5ポイント','自身が適性種族の地域のみ');B(info.duration>=132*minute,'通常到達度要求EP −5%','最終探索時間132分以上');break;
    case 'ユキヒョウ娘':A(stage.boss?'end':false,'自身の元気 +30','ボス討伐成功時');B(info.duration<=96*minute,`自身の攻撃力 +${info.duration<=60*minute?30:15}%`,'最終探索時間96分以下／60分以下で最大');break;
    case 'スキュラ':A(first,'自身の防御力×0%／追加勧誘率 +30ポイント','先頭配置');B(info.defCheck?.[i]===Math.min(...(info.defCheck||[])),'自身の攻撃・防御 +10%','防御力0化のみ反映した基礎防御力が最低（同率可、0は復活しない）');break;
    case 'マーメイド':A(anyTribe(u,stage.tribes),'自身の魔法力 +20%','自身が適性種族の地域');B(info.grade>=0,`基本勧誘率 +${tribeCount('水棲')>=2?10:5}ポイント`,'水棲族2人以上で効果増加（自身含む）');break;
    case 'マリンゴースト':A(true,'大成功率 −10ポイント／大成功時報酬倍率 +30ポイント');B(tribeCount('水棲')>0,'全員の防御力 +8%','水棲族がいる');break;
    case 'パイレーツ':A(first,'自身の攻撃力 +20%／通常到達度要求EP +10%','先頭配置');B(!!info.pirateActive?.[i],'通常アイテム獲得率 +20ポイント','補正後攻撃力が最大（同率可）');break;
    case 'シーアイドル':A(!!info.idolActive?.[i],`先頭EP +${Math.round((info.idolTransfers?.[i]||0)*100)/100}／自身のEP×0%`,'開始前元気50%以上。先頭の変更前EPの100%と自身の変更前EPの150%の小さい方を加算。先頭がEP0の場合は0を優先');B(info.grade>=2,'追加勧誘率 +5ポイント','最終到達度B以上');break;
    case 'セイレーン':A(first,`全員の基本消費元気 −4／部隊EP ${info.duration<=60*minute?'減少なし':'−10%'}`,'先頭配置・最終探索時間60分以下ならEP減少なし');B(members.some(x=>x!==u&&anyTribe(x,['ハーピー','水棲'])),'探索時間 −10%／大成功率 +10ポイント','自身以外にハーピー・水棲族がいる');break;
    case 'ウミウシヒメ':A(first,'他のキャラの防御力×0%／自身の防御力 +300%','先頭配置');B(info.duration>=132*minute,`基本資源獲得量 +${info.duration>=180*minute?60:30}%`,'最終探索時間132分以上／180分以上で最大。ボス固定報酬・固有追加報酬は対象外');break;
    case 'デュラハン':A(info.dullahanTarget>=0,`${(info.dullahanTarget??-1)+1}番 ${names[info.dullahanTarget]||''} の攻撃力 +10%`,'防御力0化反映後の基礎防御最大・同率は編成順');B(info.thresholdFactor>=1.1-1e-10,'大成功率 +20ポイント','最終通常到達度要求EP110%以上');break;
    case 'デックアールヴ':A(info.luck<=40,'自身の実効EP +30%','探索中合計幸運40以下');B(true,'通常到達度要求EP +10%／探索時間 +10%');break;
    case 'キラールビー':A(!!stage.boss,'ボス討伐要求EP −5%','ボス討伐条件のみ');B(u.energy/maxEnergy(u)<=.4,'自身の攻撃力 +60%','開始前元気40%以下');break;
    case 'メタルゴーレム娘':A(info.duration>=132*minute,'自身の防御力 +30%','最終探索時間132分以上');B(!!info.metalActive?.[i],'自身の基本消費元気 −5','固有による正の防御補正あり・防御力0化時は不発');break;
    case 'メイドスキュラ':{const j=info.maidTargets?.[i]??-1;A(j>=0,j>=0?`${j+1}番 ${names[j]} の${raw[j][0]>=raw[j][2]?'攻撃力':'魔法力'} +12%`:'対象なし','自身以外の防御力0化反映後の基礎防御最低・同率は編成順');B(members.length>1?'end':false,'他の1人の元気 +2 ×8回','大成功時・毎回独立抽選');break;}
    case 'フレイルナイト':A(true,'探索時間 +20%／通常到達度要求EP −8%');B(info.duration>=180*minute,'自身の攻撃力 +40%','最終探索時間180分以上');break;
    case 'ナイトローズ':A(!!info.roseActive&&first,`自身の元気 −${extraCost(members,u)}（追加）／自身のEP +${15*(info.roseTargets?.[i]?.length||0)}%`,'先頭・基礎EPが低い他のキャラ1体以上・追加消費可能');B('end','自身の元気 +20／対象の仲間の元気 +5／大成功報酬倍率 +25ポイント','大成功時・基礎EPが低い他のキャラ');break;
    case 'ピンクスライム娘':A(true,'基本勧誘率 +15ポイント');B(info.pinkBonus>0,`自身のEP +${info.pinkBonus}%`,'通常時の基本勧誘率80%／100%以上（D未満判定前）');break;
    case 'ヘルハウンド':A(first,'自身のEP +10%','先頭配置');B(info.hellBonus>0,`自身の攻撃力 +${Math.round(info.hellBonus*10000)/100}%`,`共通仮計算の通常アイテム率 ${Math.round(info.dropRef*10000)/100}%、50%超過分`);break;
    case 'トパーズ':A(info.topazActive,'自身の通常消費元気 −50%','全トパーズ①なしの仮計算で大成功率70%以上');B(info.maxTotal<=250,'基本3資源 +50%',`最大元気合計 ${info.maxTotal} / 250以下`);break;
    case 'テンプハニー':A(info.luck>=60,'到達度要求EP −5%','探索中合計幸運60以上');B(info.grade>=2&&tribeCount('虫')>=2,`追加勧誘率 +${tribeCount('虫')>=3?30:15}ポイント`,'虫族2／3体以上・B以上');break;
    case 'ヴリトラ':A(info.lowMaxCount>0,`対象のEP −10%／自身のEP +${info.lowMaxCount*20}%`,'最大元気100未満の人数');B(u.energy>=100,'大成功率 +15ポイント','開始前元気100以上');break;
    case 'マリアンヌ':{const j=members.findIndex(x=>x.uid===info.marianneTargets?.[i]);A(true,'全員の攻撃力 −10%／大成功率 +30ポイント');B(j>=0?'end':false,`${j+1}番 ${names[j]||''} の元気 +15（大成功時30）`,'出発時の他者の補正後個別EP最大');break;}
    case 'クィーンハーピー':A(first,'探索時間 −40%／到達度要求EP +10%','先頭配置');B(info.duration===30*minute,'自身のEP +50%','最終探索時間30分');break;
    case 'ランスリザード':A(u.energy/maxEnergy(u)<=.5,'自身の基本元気消費 −5','開始前元気50%以下');B(u.energy/maxEnergy(u)<=.5,'自身の攻撃力 +40%','開始前元気50%以下');break;
    case 'ティターニア': A(!!info.extraEvents?.length,'追加消費したキャラの魔法力 +20%','実際に正の追加元気消費が発生した対象');B('end','全員の元気 +6','終了時の全員が元気50%以下');break;
    case 'トロピカル': A(info.tropicalActive,'全員の探索中幸運 +8','全トロピカル①なしの仮大成功率100%');B(info.recruitBeforeGrade>=1-1e-10,'自身の魔法力 +80%','通常時基本勧誘率100%');break;
    case 'ファンガスタ': A(info.fungastaActive||info.luck>=100,`自身の通常消費 ${info.fungastaActive?'−10':'変化なし'}／他の全員のEP ${info.luck>=100?'+10%':'変化なし'}`,'消費軽減は仮幸運60以上、EP支援は確定幸運100以上');B(info.fungastaRecovery?.[i]>0?'end':false,`自身以外の全員の元気 +${info.fungastaRecovery?.[i]||0}`,'自身以外の探索中幸運20以上の人数×3');break;
    case 'エメラルド': A(first?false:'end','自身の追加消費20（軽減可）／他の元気最小1人 +20','先頭以外、終了時自身元気50%以上、同名は対象外');B(true,'通常消費の増加を無効化','独立した追加消費は対象外');break;
    case 'ミネルヴァ': A(first&&info.minervaTarget>=0,`${(info.minervaTarget??-1)+1}番の通常消費0・個別EP −50%`,'開始前の他の元気実数最小（同率編成順）');B(night(ts),'大成功率 +20ポイント／大成功報酬倍率 +25ポイント','18時以上・翌6時未満');break;
    case 'エタニティ': A('end','全員の元気を最大まで回復','終了時元気20未満の仲間がいる・個体ごとに24時間');B(info.eternityHigh,'大成功率 +25ポイント／ボス討伐要求EP −5%','開始前の合計元気が合計最大元気の80%以上');break;
    case 'コスモノーム': A(true,'正の固有ステータス・EP上昇量 ×1.5','固定加算も対象、負補正・カスタム・研究等は対象外');B(info.cosmoTribeCount>=2,'ボス勧誘率 +3ポイント','虫族または神秘族の実人数2人以上');break;
    case 'テンタクル': A(true,'他の全員の通常消費 +50%／大成功率 +25ポイント');B(info.tentacleActive,'自身のEP +50%','軽減後の通常消費40以上のキャラがいる（追加消費を除く）');break;
    case 'バーバリアン': A(first,'強化の石 −20%／自身の攻撃 +40%','先頭配置');B(info.barbarianActive,'探索時間 +20%／自身の攻撃 +30%',`全バーバリアン②なしの仮時間 ${Math.round((info.barbarianTimeRef||0)*100)}% / 110%以上`);break;
    case 'シャグマタンゴ': A(true,'他の全員の通常消費 +50%／基本・追加勧誘率 −30ポイント／ボス討伐要求EP −12%');B(info.luck<=40&&members.some(x=>name(x)!=='シャグマタンゴ')?'end':false,'シャグマタンゴ以外の全員の元気 +10',`探索中合計幸運 ${info.luck} / 40以下`);break;
    case 'アシュラ': A(info.lowMagic,'全員の攻撃 +12%','補正前魔法力が基本EP合計の20%以下');B(info.thresholdFactor>=1.1-1e-10,'大成功率 +20ポイント','最終到達度要求EP110%以上');break;
    case 'クラッシャー': A(info.thresholdFactor>=1.5-1e-10,'自身の攻撃 +50%','最終到達度要求EP150%以上');B(first,'到達度要求EP +20%／探索時間 +20%／自身の攻撃 +50%','先頭配置');break;
    case 'イーター': A(first,'通常アイテム獲得率 −100ポイント／到達度要求EP −10%','先頭配置');B(true,'基本資源 −50%／大成功率 +50ポイント');break;
    case '排除機構': A(true,'大成功率 −20ポイント／到達度要求EP −10%');B(first,'基本資源 −30%／到達度要求EP −10%','先頭配置');break;
    case 'カマソッツ': A(info.camazotzTarget>=0,`${info.camazotzTarget+1}番の個別EP +${info.thresholdFactor>=1.1-1e-10?20:5}%`,'シーアイドル・スリーピィ処理後の最大個別EP');B(tribeCount('アンデッド')>0?'end':false,'全員の元気 +5','アンデッド族がいる');break;
    case '怨霊娘': A(true,'ボス討伐要求EP +10%／探索時間 −30%／到達度要求EP −5%');B(members.some(x=>x.energy/maxEnergy(x)<=.5),`探索時間 −${10*members.filter(x=>x.energy/maxEnergy(x)<=.5).length}%`,'開始前元気50%以下の人数');break;
    case '上級妖狐': A(members.some((x,j)=>j!==i&&raw[j][1]<=Math.min(...raw[j])),'他の防御力が基礎3能力の最小のキャラのEP +10%');B(species>=4||foxOnly(members)?'end':false,'ランダム1人の元気 +20','4種族以上または獣族（妖狐）4体');break;
    case 'プレジャーウィッチ': A(true,'大成功率 −40ポイント／基本勧誘率 +30ポイント／追加勧誘率 +15ポイント');B(info.recruitBeforeGrade>=1-1e-10,'自身のEP +50%','通常時基本勧誘率100%');break;
    case 'ノーブルブラッド': A(info.nobleActive?.includes(u.uid)||false,`自身の元気 −${extraCost(members,u)}（追加）／到達度要求EP +10%／大成功率 +30ポイント`);B(!members.some(x=>x!==u&&has(x,'アンデッド'))?'end':false,'他の全員の元気 −5（大成功時−2）／自身の元気 +20','他にアンデッド族がおらず全員が支払える');break;
    case '花仙妖狐': A(info.inariFoxActive,'ボス討伐要求EP −9%／全員の幸運 +9','花仙妖狐①なしの仮要求EP120%以上');B(info.inariCopies>0?'end':false,'お稲荷さんセット1個を30%（大成功時60%）で獲得','4種族以上または獣族（妖狐）4体');break;
    case '陰陽百足': A(info.yinAttack,'探索時間 +50%／部隊EP +15%','補正前攻撃力合計＞魔法力合計');B(info.yinMagic,'探索時間 −50%／ボス討伐要求EP +15%','補正前魔法力合計＞攻撃力合計');break;
    case 'スイーパー': A(true,`固有の探索時間短縮量 ×${info.timeAmp||1.5}`,'延長・カスタム・アイテムは対象外');B(info.duration<=96*minute,`到達度要求EP −5%${info.duration<=60*minute?'／ボス討伐要求EP −5%':''}`,'最終探索時間80%以下・50%以下');break;
    case 'ファイアフォックス': {const target=members.find(x=>x.uid===info.fireTargets?.[u.uid]);A(!!target,'対象の元気 −10（軽減可）／EP +10%',target?`対象：${members.indexOf(target)+1}番 ${name(target)}`:'開始前元気最大の対象が追加消費可能');B(u.energy/maxEnergy(u)<=.4,'自身の攻撃・魔法 +30%','開始前元気40%以下');break;}
    case 'レサト': A(first,'自身のEP −10%／探索時間 −25%');B(info.duration<=60*minute,'基本資源 +25%／大成功率 +10ポイント','最終探索時間50%以下');break;
    case 'レッドドラゴン': A(members.every(x=>x===u||!has(x,'有鱗')),'自身のEP +5%','他に有鱗族なし');B(u.energy===maxEnergy(u),'自身のEP +10%','開始前元気最大');break;
    case 'ソーサラー': A(first,'攻撃力最大のキャラの攻撃力 +8%／魔法力最大のキャラの魔法力 +8%','補正前の値・同率は編成順');B((info.extraPeople||0)>0,`大成功率・大成功時報酬倍率 各+${10*(info.extraPeople||0)}ポイント`,`開始時に追加消費した人数：${info.extraPeople||0}`);break;
    case 'クリムゾン': A(u.energy/maxEnergy(u)<=.5&&members.every(x=>x===u||!has(x,'有鱗')),'自身の通常消費元気 −10','開始前元気50%以下かつ他に有鱗族なし');B(info.duration>=132*minute,`自身の攻撃力 +15%${info.duration>=180*minute?'／防御力 +15%':''}`,'最終探索時間110%以上・150%以上');break;
    case 'ラー': A('end','自身の元気を最低30まで回復','終了時の回復前元気20未満');B((info.extraCount||0)>0,'追加消費ごとに半分即時回復／対象のEP +5%',`実際の追加消費 ${info.extraCount||0}回（通常消費は対象外）`);break;
    case '緋角鬼': A(info.rate>=.75-1e-10,`自身のEP +${info.rate>=1-1e-10?40:20}%`,'最終大成功率75%以上・100%');B(first,'基本資源 −10%／大成功率 +20ポイント','先頭配置');break;
    case 'ミツバチコック': A(first,'到達度要求EP +20%／大成功率 +30ポイント／大成功時報酬倍率 +25ポイント','先頭配置');B(info.thresholdFactor>=1.3-1e-10?'end':false,'全員の元気 +10／大成功時 甘い蜜 +1','最終到達度要求EP130%以上');break;
    case '大和蜘蛛': A('end','全虫族の元気 +8','大成功時');B(info.duration!==120*minute,'全虫族のEP +10%','最終探索時間100%以外');break;
    case 'メイドドラゴン': A(!first,'自身のEP −15%／全員の通常消費元気 −4','先頭以外');B(info.eternityHigh,'基本資源 +30%','開始前元気合計が最大合計の80%以上');break;
    case 'ドミネーター': {const target=members.find(x=>x.uid===info.dominatorTargets?.[u.uid]);A(!!target,'対象の元気 −20（軽減可）／EP +15%',target?`対象：${members.indexOf(target)+1}番 ${name(target)}`:'補正前の基本EP最大の他者が追加消費可能');B(true,'到達度要求EP +10%／ボス討伐要求EP +10%／ボス勧誘率 +4ポイント');break;}
    case 'ゴールドスライム': A(true,'通常アイテム獲得率 +20ポイント');B(true,'基本資源 +30%／大成功時報酬倍率 +25ポイント');break;
    case 'クィーンスライム': A(first,'他の全スライム族の通常消費元気 +50%／固有②を追加適用','先頭配置',first&&!members.some(x=>x!==u&&has(x,'スライム'))?'対象者なし':'');B(members.some(x=>x!==u&&has(x,'スライム')),'自身の通常消費元気 +50%／EP +30%','他にスライム族');break;
    case 'パンドラ': A(info.luck<=40,`基本資源 +30%${info.luck<=20?'／通常アイテム獲得率 +40ポイント':''}`,'探索中合計幸運40以下・20以下');B(info.rate<=.5+1e-10,`パンドラ以外の全員のEP +${info.rate<=.2+1e-10?20:8}%`,'最終大成功率50%以下・20%以下');break;
    case 'ミストドラゴン': A(members.some(x=>mistOuter(members,x)),'先頭・4番目（自身除く）のEP −50%／固有②追加1回');B(members.some(x=>mistDisabled(members,x)),'2・3番目（自身除く）のEP +50%／固有②無効');break;
    case 'アーティファクト':A(true,'物質族全員のEP +元気割合×8%');B(info.artifactFired?.includes(u.uid)?true:'end','固有回復を受けた時、全員の元気 +5（探索中1回）');break;
    case 'モルガナイト':A(info.morganCostActive||info.recruitBeforeGrade>=1-1e-10,`自身の通常消費元気 ${info.morganCostActive?'−10':'補正なし'}${info.recruitBeforeGrade>=1-1e-10?'／EP +30%':''}`,'仮基本勧誘率80%以上・最終100%');B(info.morganThresholdActive||info.rate>=1-1e-10,`${info.morganThresholdActive?'到達度要求EP −5%':'要求EP補正なし'}${info.rate>=1-1e-10?'／自身のEP +30%':''}`,'仮大成功率80%以上・最終100%');break;
    case 'ローレライ':A(true,'ボス討伐要求EP +5%／基本勧誘率 +15ポイント');B(species<=2,'大成功率 +25ポイント／他の全員のEP +8%','種族数2以下');break;
    case 'ダークナイト':A(info.thresholdFactor>=1.2-1e-10,`自身のEP +${info.thresholdFactor>=1.5-1e-10?100:50}%`,'最終要求EP120%以上・150%以上');B(true,'到達度要求EP +10%／探索時間 +10%');break;
    case 'ナイトメア':A(info.maxTotal<400,'自身の魔法力 +60%','最大元気合計400未満');B(info.highMagic,'自身の魔法力 +60%','補正前魔法力割合50%以上');break;
    case 'カーリー':A(info.duration>=132*minute,`自身の攻撃力 +${info.duration>=180*minute?40:20}%`,'探索時間110%以上・150%以上');B(info.thresholdFactor>=1.1-1e-10,`自身の攻撃力 +${info.thresholdFactor>=1.5-1e-10?40:20}%`,'到達度要求EP110%以上・150%以上');break;
    case 'ヴァルキリー':{const ref=info.valkyrieGreatRate??info.rawGreatRate;A(first,'大成功率 +50ポイント');B(ref>1+1e-10,`自身のEP +${Math.round(Math.max(0,ref-1)*20000)/100}%`,`上限適用前 ${Math.round(info.rawGreatRate*10000)/100}% ／ EP変換用 ${Math.round(ref*10000)/100}%（アイテム直接加算除外）`);break;}
    case 'ユメミクラゲ':A(info.highLuckCount>0,`大成功率 +${8*info.highLuckCount}ポイント`,'探索中幸運20以上の人数');B(info.highLuckCount>0,`基本・追加勧誘率 各+${5*info.highLuckCount}ポイント`,'探索中幸運20以上の人数');break;
    case 'シープ':A(first,'到達度要求EP +10%／自身の探索中幸運 +20');B(info.sheepBonus?.some(v=>v>0),'幸運に応じた全員のEP強化（最大+50%）','同名・複製を含め部隊全体1回まで');break;
    case 'アークデーモン':A(info.arcTarget>=0,'対象の通常消費元気 −20',info.arcTarget>=0?`対象：${info.arcTarget+1}番 ${names[info.arcTarget]}`:'対象なし');B(info.thresholdFactor>=1.1-1e-10&&members.some(x=>x.energy/maxEnergy(x)>=.8),`開始前元気80%以上のキャラのEP +${info.thresholdFactor>=1.5-1e-10?40:20}%`,'最終要求EP110%以上・150%以上');break;
    case 'ヴァンパイア':A(true,'自身の通常消費元気 +100%／自身の実効EP +30%');B('end','自身の元気 +20','大成功時のみ');break;
   }
  }return result;
 }
 function recoverAtEnd(members,info,ts,great,rng=Math.random,recruited=[],bossWon=false){
  const endExtraCost=(u,amount=20)=>info.endExtraReduction&&Object.hasOwn(info.endExtraReduction,u.uid)?Math.ceil(amount*(count(members,'モス娘')?.5:1)*(1-info.endExtraReduction[u.uid]/100)):extraCost(members,u,amount);
  const end1=u=>info.slot1Copies?.[members.indexOf(u)]??1;
  const energyBefore=Object.fromEntries(members.map(u=>[u.uid,u.energy]));const effects=[],outcomes=[],costs=[];
  const pick=a=>a[Math.floor(rng()*a.length)];const add=(u,n,source)=>effects.push({uid:u.uid,amount:n,source});const miss=(u,reason)=>outcomes.push(`${members.indexOf(u)+1}番 ${name(u)}：${reason}`);
  if(info.recoveryBlocked){if(great){const loss=5*members.reduce((a,u)=>a+(name(u)==='魔戦士'?end1(u):0),0);if(loss)members.forEach(u=>add(u,-loss,'魔戦士①'));}if(['rest','luxRest','inari'].includes(info.item))members.forEach(u=>add(u,info.item==='luxRest'?20:10,ITEMS[info.item].name));for(const u of members){u.energy=Math.max(0,Math.min(maxEnergy(u),u.energy+effects.filter(e=>e.uid===u.uid).reduce((a,e)=>a+e.amount,0)));u.regenAt=ts;}return {effects,outcomes:['白ノ不浄①：アビリティによる回復無効'],energyBefore,energyAfter:Object.fromEntries(members.map(u=>[u.uid,u.energy]))};}
  const statsTotal=info.rawTotals||members.reduce((v,u)=>{baseStats(u).forEach((x,i)=>v[i]+=x);return v},[0,0,0]);
  for(const u of members){const n=name(u),k2=info.slot2Copies?.[members.indexOf(u)]??copies2(members,u);
   if(n==='ドゥルガー'&&info.durgaRecover)members.forEach(x=>add(x,6*end1(u),n+'①'));
   if(n==='魔戦士')members.forEach(x=>add(x,(great?-5:7)*end1(u),n+'①'));
   if(n==='サニーハニィ'&&k2&&great)members.forEach(x=>add(x,10*k2,n+'②'));
   if(k2&&great&&(n==='ルミア'||n==='ルミア（礼装）'))members.forEach(x=>add(x,(n==='ルミア'?5:6)*k2,n+'②'));
   if(n==='セラフ'&&k2&&great)add(u,10*k2,n+'②');
   if(n==='ケツァルコアトル'&&k2&&great&&(info.quetzalRecovery??info.duration<=30*minute))members.forEach(x=>add(x,10*k2,n+'②'));
   if(n==='スライム娘')for(let rep=0;rep<end1(u);rep++){add(u,10,n);const others=members.filter(x=>x.uid!==u.uid);if(others.length)add(pick(others),10,n)}
   if(n==='フェアリー')for(let rep=0;rep<end1(u);rep++){const eligible=members.filter(x=>x.uid!==u.uid&&energyBefore[x.uid]<=20);if(eligible.length)add(pick(eligible),50,n);else miss(u,'固有① 対象者なし')}
   if(n==='アルラウネ')members.forEach(x=>add(x,5*end1(u),n));
   if(k2&&n==='エルフ'){if(isTop(statsTotal,2))add(u,10*k2,n);else miss(u,'固有② 条件不成立')}
   if(n==='ナメクジ娘')for(let rep=0;rep<end1(u);rep++){if(rng()<.5)add(u,20,n);else miss(u,'固有① 50%抽選不成立')}
   if(k2&&n==='デーモン')for(let k=0;k<k2;k++){const eligible=members.filter(x=>energyBefore[x.uid]===0);if(eligible.length)add(pick(eligible),20,n);else miss(u,'固有② 対象者なし')}
   if(n==='ロイド'){
    u.cooldowns ||= {};
    if(u.cooldowns.a==null||ts-u.cooldowns.a>=12*3600000){members.forEach(x=>add(x,10*end1(u),n+'①'));u.cooldowns.a=ts}else miss(u,'固有① 12時間制限中')
    if(k2&&energyBefore[u.uid]<=50&&(u.cooldowns.b==null||ts-u.cooldowns.b>=12*3600000)){add(u,20*k2,n+'②');u.cooldowns.b=ts}else if(k2)miss(u,energyBefore[u.uid]>50?'固有② 元気50以下の条件不成立':'固有② 12時間制限中')
   }
   if(k2&&n==='メイドデビル')for(let k=0;k<k2;k++){const others=members.filter(x=>x.uid!==u.uid);if(great&&others.length)add(pick(others),15,n);else miss(u,'固有② 大成功条件不成立')}
   if(k2&&n==='メイドミノタウロス'){if(great)members.forEach(x=>add(x,7*k2,n));else miss(u,'固有② 大成功条件不成立')}
   if(n==='シルキー'&&members.length)add(members[0],10*end1(u),n);
   if(n==='フォレストメイジ')for(let rep=0;rep<end1(u);rep++){if(great){const min=Math.min(...members.map(x=>energyBefore[x.uid]));add(pick(members.filter(x=>energyBefore[x.uid]===min)),50,n+'①')}else miss(u,'固有① 大成功条件不成立')}
   if(k2&&n==='スリーピィ'){const zero=members.filter((x,i)=>info.individualEP?.[i]===0);if(zero.length)zero.forEach(x=>add(x,50*k2,n));else miss(u,'固有② 実効EP0の対象なし')}
   if(k2&&n==='フォレストリッチ'&&u===members[0])for(let k=0;k<k2;k++){if(energyBefore[u.uid]<=50){const eligible=members.filter(x=>x!==u&&energyBefore[x.uid]+costs.filter(e=>e.uid===x.uid).reduce((a,e)=>a+e.amount,0)>=endExtraCost(x));if(eligible.length){const x=pick(eligible),cost=endExtraCost(x);costs.push({uid:x.uid,amount:-cost,source:n+'②'});add(u,20,n+'②')}else miss(u,'固有② 追加元気を支払える対象なし')}else miss(u,'固有② 元気50以下の条件不成立')}
   if(n==='モモイロナメクジ')for(let rep=0;rep<end1(u);rep++){if(great||rng()<.5)members.forEach(x=>add(x,5,n));else miss(u,'固有① 50%抽選不成立')}
   if(k2&&n==='カーミラ'){if(recruited.length)add(u,20*k2,n+'②');else miss(u,'固有② 勧誘成功なし');}
   if(k2&&n==='シスターサキュバス')for(let k=0;k<k2;k++){const eligible=members.filter(x=>energyBefore[x.uid]/maxEnergy(x)<=.5);if(great&&eligible.length){const x=pick(eligible);add(x,maxEnergy(x)-energyBefore[x.uid],n+'②')}else miss(u,great?'固有② 対象者なし':'固有② 大成功条件不成立');}
   if(n==='デザートドッグ'&&info.item)add(u,10*end1(u),n+'①');
   if(n==='ユキヒョウ娘'){if(bossWon)add(u,30*end1(u),n+'①');else miss(u,'固有① ボス討伐成功なし');}
   if(k2&&n==='メイドスキュラ'){const others=members.filter(x=>x!==u);if(great&&others.length){for(let k=0;k<8*k2;k++)add(pick(others),2,n+'②');}else miss(u,great?'固有② 対象なし':'固有② 大成功条件不成立');}
   if(k2&&n==='マリアンヌ'){const target=members.find(x=>x.uid===info.marianneTargets?.[members.indexOf(u)]);if(target)add(target,(great?30:15)*k2,n+'②');else miss(u,'固有② 対象なし');}
   if(k2&&n==='ナイトローズ'){if(great){add(u,20*k2,n+'②');const ids=info.roseTargets?.[members.indexOf(u)]||[];members.filter(x=>ids.includes(x.uid)).forEach(x=>add(x,5*k2,n+'②'));}else miss(u,'固有② 大成功条件不成立');}
   if(k2&&n==='ティターニア'){if(members.every(x=>energyBefore[x.uid]/maxEnergy(x)<=.5))members.forEach(x=>add(x,6*k2,n+'②'));else miss(u,'固有② 全員元気50%以下の条件不成立');}
   if(k2&&n==='シャグマタンゴ'){if(info.luck<=40)members.filter(x=>name(x)!=='シャグマタンゴ').forEach(x=>add(x,10*k2,n+'②'));else miss(u,'固有② 探索中合計幸運40以下の条件不成立');}
   if(k2&&n==='ファンガスタ'){const amount=info.fungastaRecovery?.[members.indexOf(u)]??0;if(amount)members.filter(x=>x!==u).forEach(x=>add(x,amount*k2,n+'②'));}
   if(n==='エメラルド'&&u!==members[0])for(let rep=0;rep<end1(u);rep++){const cost=endExtraCost(u);const eligible=members.filter(x=>name(x)!=='エメラルド');if(energyBefore[u.uid]/maxEnergy(u)>=.5&&eligible.length&&energyBefore[u.uid]+costs.filter(e=>e.uid===u.uid).reduce((a,e)=>a+e.amount,0)>=cost){const min=Math.min(...eligible.map(x=>energyBefore[x.uid]));costs.push({uid:u.uid,amount:-cost,source:n+'①'});add(pick(eligible.filter(x=>energyBefore[x.uid]===min)),20,n+'①');}else miss(u,'固有① 条件不成立または対象なし');}
   if(n==='エタニティ'){u.cooldowns||={};if(members.some(x=>energyBefore[x.uid]<20)&&(u.cooldowns.eternity==null||ts-u.cooldowns.eternity>=24*3600000)){members.forEach(x=>add(x,maxEnergy(x)-energyBefore[x.uid],n+'①'));u.cooldowns.eternity=ts;}else miss(u,'固有① 元気20未満の対象なし、または24時間制限中');}
   if(k2&&n==='カマソッツ'&&members.some(x=>has(x,'アンデッド')))members.forEach(x=>add(x,5*k2,n+'②'));
   if(k2&&n==='上級妖狐'&&(new Set(members.flatMap(tribes)).size>=4||foxOnly(members)))for(let k=0;k<k2;k++)add(pick(members),20,n+'②');
   if(k2&&n==='ノーブルブラッド'&&!members.some(x=>x!==u&&has(x,'アンデッド'))){const others=members.filter(x=>x!==u);for(let k=0;k<k2;k++){const due=others.map(x=>({uid:x.uid,amount:-endExtraCost(x,great?2:5),source:n+'②'}));if(due.every(e=>energyBefore[e.uid]+costs.filter(c=>c.uid===e.uid).reduce((a,c)=>a+c.amount,0)>=-e.amount)){costs.push(...due);add(u,20,n+'②');}else miss(u,'固有② 元気を支払えない仲間がいる');}}
   if(k2&&n==='ミツバチコック'&&info.thresholdFactor>=1.3-1e-10)members.forEach(x=>add(x,10*k2,n+'②'));
   if(n==='大和蜘蛛'&&great)members.filter(x=>has(x,'虫')).forEach(x=>add(x,8*end1(u),n+'①'));
   if(k2&&n==='ヴァンパイア'){if(great)add(u,20*k2,n);else miss(u,'固有② 大成功条件不成立')}
  }
  // 終了時の固有回復は従来の共通スナップショットで集計し、実回復が生じる個体から連鎖。
  // カスタム・アイテム回復のみでは発動しない。開始時発動済みの個体は除外する。
  const fired=new Set(info.artifactFired||[]);
  const artifactEligible=u=>name(u)==='アーティファクト'&&!fired.has(u.uid)&&(info.slot2Copies?.[members.indexOf(u)]??copies2(members,u))>0;
  if(members.some(artifactEligible)){
   const pending=Object.fromEntries(members.map(u=>[u.uid,effects.filter(e=>e.uid===u.uid&&e.amount>0).reduce((a,e)=>a+e.amount,0)]));
   const room=u=>maxEnergy(u)-energyBefore[u.uid]-costs.filter(e=>e.uid===u.uid).reduce((a,e)=>a+e.amount,0);
   let next;while((next=members.find(u=>artifactEligible(u)&&room(u)>0&&pending[u.uid]>0))){
    fired.add(next.uid);const k=info.slot2Copies?.[members.indexOf(next)]??copies2(members,next);
    members.forEach(x=>{add(x,5*k,'アーティファクト②');pending[x.uid]+=5*k;});
   }
  }
  for(const c of info.customRecovery||[]){const u=members.find(x=>x.uid===c.uid);if(u){if(c.normal)add(u,c.normal,"カスタム：終了時回復");if(great&&c.great)add(u,c.great,"カスタム：大成功時回復")}}
  // 全回復対象は、同時に発生した吸収消費も含めて最大まで戻す。
  for(const uid of new Set(effects.filter(e=>['シスターサキュバス②','エタニティ①'].includes(e.source)).map(e=>e.uid))){const spent=-costs.filter(e=>e.uid===uid).reduce((a,e)=>a+e.amount,0);if(spent)effects.find(e=>e.uid===uid&&['シスターサキュバス②','エタニティ①'].includes(e.source)).amount+=spent;}
  const mageCount=members.reduce((a,u,i)=>a+(name(u)==='フォレストメイジ'?(info.slot2Copies?.[i]??copies2(members,u)):0),0);
  if(mageCount){for(const u of members){const total=effects.filter(e=>e.uid===u.uid&&e.amount>0).reduce((a,e)=>a+e.amount,0);const bonus=Math.floor(total*mageCount/5);if(bonus)add(u,bonus,'フォレストメイジ②（回復量強化）')}}
  effects.push(...costs);
  if(["rest","luxRest","inari"].includes(info.item))members.forEach(u=>add(u,info.item==="luxRest"?20:10,ITEMS[info.item].name));
  const sums={};effects.forEach(e=>sums[e.uid]=(sums[e.uid]||0)+e.amount);
  // ラー①は固定値の下限保証。回復増幅対象外で、他の回復を減らさない。
  for(const u of members)if(name(u)==='ラー'&&energyBefore[u.uid]<20){const amount=Math.max(0,30-energyBefore[u.uid]-(sums[u.uid]||0));if(amount){add(u,amount,'ラー①');sums[u.uid]=(sums[u.uid]||0)+amount;}}
  members.forEach(u=>{u.energy=Math.max(0,Math.min(maxEnergy(u),u.energy+(sums[u.uid]||0)));u.regenAt=ts});
  return {effects,outcomes,energyBefore,energyAfter:Object.fromEntries(members.map(u=>[u.uid,u.energy]))};
 }
 return {evaluate,recoverAtEnd,targetsForAlraune,statuses};
})();
