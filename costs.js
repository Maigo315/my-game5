"use strict";
// Lv.n→n+1に必要な強化の石（n=1..99）。alpha.7: Lv.80以降を緩和。
const LEVEL_COSTS=[15,16,18,19,21,23,26,29,33,39,49,59,68,77,85,94,102,110,117,137,168,197,223,247,269,290,308,323,338,366,411,454,496,536,575,613,648,684,717,766,834,904,976,1051,1129,1208,1292,1376,1464,1566,1694,1843,2015,2208,2421,2657,2913,3192,3491,4044,4835,5627,6417,7207,7996,8786,9575,10362,11151,12451,14417,16606,19022,21664,24531,27624,30942,34487,38256,40000,44000,49000,54000,59000,65000,71000,78000,86000,94000,130000,160000,200000,240000,270000,310000,350000,395000,445000,500000];
const LEVEL_COST_VERSION=2;
const LEGACY_LEVEL_COSTS_80_PLUS=[47846,63439,79530,96121,113210,130798,148886,167472,186557,206141,302421,464426,610479,740577,854721,952912,1035147,1101429,1151757,1186131];
function levelCostDifference(level){const count=Math.max(0,Math.min(20,Math.floor(Number(level)||1)-80));let refund=0;for(let i=0;i<count;i++)refund+=LEGACY_LEVEL_COSTS_80_PLUS[i]-LEVEL_COSTS[79+i];return refund;}
function migrateLevelCosts(s){if(s.levelCostVersion===LEVEL_COST_VERSION)return s;const refund=s.units.reduce((sum,u)=>sum+levelCostDifference(u.level),0);s.levelCostVersion=LEVEL_COST_VERSION;if(refund>0){s.resources[0]+=refund;s.levelCostRefundNotice=refund;s.history||=[];s.history.unshift(`育成費用の改定：強化の石 ${num(refund)} 個を還元（所持個体の実レベルに基づく差額）`);}return s;}
