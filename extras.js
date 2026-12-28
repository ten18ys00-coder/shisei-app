/* 姿勢分析アプリ：追加機能（姿勢の結果に「重心の位置」「おすすめの商品」「施術の候補（先生向け）」を出す）
 * tools/inject_motion.py で本体スクリプトの中に入れる。 */
(function(){
'use strict';
if(typeof st==='undefined'||typeof XV!=='object')return;
const jp=s=>s==='R'?'右':s==='L'?'左':'';

/* ===== 1. 姿勢の写真から重心（推定） ===== */
const BSP={m:{head:.069,trunk:.489,ua:.027,fa:.016,hand:.006,th:.110,sk:.051,ft:.011,cua:.529,cfa:.415,cth:.475,csk:.406,cft:.595},
 f:{head:.075,trunk:.457,ua:.026,fa:.015,hand:.006,th:.123,sk:.053,ft:.010,cua:.523,cfa:.423,cth:.458,csk:.410,cft:.594}};
const MP={nose:0,ear:[7,8],sh:[11,12],el:[13,14],wr:[15,16],hip:[23,24],kn:[25,26],an:[27,28],he:[29,30],ft:[31,32]};
const mid=(a,b)=>a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null,lerp=(a,b,t)=>a&&b?{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}:null;
function bsp(c){const s=(c&&c.sex)||(st.patient&&st.patient.sex);if(s==='m'||s==='f')return BSP[s];const o={};for(const k in BSP.m)o[k]=(BSP.m[k]+BSP.f[k])/2;return o}
function vpts(v){if(!v||!v.lm)return null;const P=j=>{try{return pt(v,j)}catch(e){return null}};// 本体と同じ基準（見えにくい点・写真の外の点は使わない）
 const o={R:{},L:{},nose:P(0)};for(const j in MP){if(j==='nose')continue;const l=P(MP[j][0]),r=P(MP[j][1]);if(r)o.R[j]=r;if(l)o.L[j]=l}return o}
function com(p,B,sides,side){let wx=0,wy=0,w=0;const add=(q,m)=>{if(q&&m){wx+=q.x*m;wy+=q.y*m;w+=m}};const one=sides[0]===sides[1],S0=p[sides[0]];
 const shm=one?S0.sh:mid(p.R.sh,p.L.sh),hpm=one?S0.hip:mid(p.R.hip,p.L.hip);if(!shm||!hpm)return null;
 const ear=one?S0.ear:mid(p.R.ear,p.L.ear),head=side?(ear&&p.nose?lerp(ear,p.nose,0.2):ear||p.nose):(p.nose||ear);
 add(head?lerp(head,shm,0.15):null,B.head);add(lerp(shm,hpm,0.5),B.trunk);
 for(const sd of sides){const S=p[sd];add(lerp(S.sh,S.el,B.cua),B.ua);add(lerp(S.el,S.wr,B.cfa),B.fa);add(S.wr,B.hand);add(lerp(S.hip,S.kn,B.cth),B.th);add(lerp(S.kn,S.an,B.csk),B.sk);add(S.he&&S.ft?lerp(S.he,S.ft,B.cft):S.an,B.ft)}
 return w>0.75?{x:wx/w,y:wy/w}:null}
/* 左右：足の幅が狭いと「何%」は少しのずれで大きく変わってしまうため、両足の真ん中から何cmずれているかで出す */
const footC=S=>{const a=[S.an,S.he].filter(Boolean);return a.length?{x:a.reduce((s,q)=>s+q.x,0)/a.length,y:a.reduce((s,q)=>s+q.y,0)/a.length}:null};
function cmPer(p,c){const an=p.R.an&&p.L.an?mid(p.R.an,p.L.an):(p.R.an||p.L.an),top=p.nose||(p.R.ear||p.L.ear);if(!an||!top)return null;const stat=(an.y-top.y)/0.88;return stat>0.1?((c&&c.height)||160)/stat:null}
function postureCOM(c){if(!c||!c.views)return null;const B=bsp(c),out={};
 const f=vpts(c.views.front);if(f&&f.R.an&&f.L.an){const cc=com(f,B,['R','L']),fR=footC(f.R),fL=footC(f.L),k=cmPer(f,c);
  if(cc&&fR&&fL&&k&&Math.abs(fL.x-fR.x)>0.005){const toL=Math.sign(fL.x-fR.x),d=(cc.x-(fR.x+fL.x)/2)*toL*k;// ＋なら左足寄り
   out.lr={cm:Math.round(Math.abs(d)*10)/10,side:d>=0?'L':'R',half:Math.round(Math.abs(fL.x-fR.x)/2*k*10)/10,d}}}
 for(const [kk,sd] of [['right','R'],['left','L']]){const p=vpts(c.views[kk]);if(!p)continue;const S=p[sd];if(!S.he||!S.ft||!S.an)continue;const dir=Math.sign(S.ft.x-S.he.x)||1,L=dir*(S.ft.x-S.he.x);if(L<0.01)continue;
  const cc=com(p,B,[sd,sd],1),k=cmPer({R:{an:S.an},L:{an:S.an},nose:p.nose,R2:0},c);if(!cc)continue;(out.ap=out.ap||[]).push(dir*(cc.x-S.he.x)/L*100);if(k)(out.an=out.an||[]).push(dir*(cc.x-S.an.x)*k)}
 const av=a=>a.reduce((x,y)=>x+y,0)/a.length;if(out.ap)out.ap=Math.round(av(out.ap));if(out.an)out.an=Math.round(av(out.an)*10)/10;
 return out.lr||out.ap!=null?out:null}
const stLR=cm=>cm<=1?'ok':cm<=2.5?'wn':'ng',stAP=v=>v>=30&&v<=55?'ok':v>=20&&v<=65?'wn':'ng';
function comCard(c){const o=postureCOM(c);if(!o)return '';const ap=o.ap!=null?o.ap:null;
 const bar=(pct,lab1,lab2)=>'<div class="xbar"><i style="left:'+Math.max(2,Math.min(98,pct))+'%"></i></div><div class="xbarl"><span>'+lab1+'</span><span>'+lab2+'</span></div>';
 const lr=o.lr,lrPct=lr?50+Math.max(-1,Math.min(1,lr.d/Math.max(lr.half,3)))*50:50;
 return '<div class="card"><h2>重心の位置（推定）</h2>'+
 (lr?'<div class="xcom"><b>左右：'+(lr.cm<=1?'両足のほぼ真ん中':'両足の真ん中から'+jp(lr.side)+'へ '+lr.cm+'cm')+'</b>'+(lr.cm>1?'<span class="badge b-'+stLR(lr.cm)+'">'+jp(lr.side)+'足寄り</span>':'<span class="badge b-ok">ほぼ真ん中</span>')+bar(lrPct,'右足','左足')+'</div>':'')+
 (ap!=null?'<div class="xcom"><b>前後：かかとから '+ap+'%'+(o.an!=null?'（くるぶしの'+(o.an>=0?'前 ':'後ろ ')+Math.abs(o.an)+'cm）':'')+'</b><span class="badge b-'+stAP(ap)+'">'+(ap<30?'かかと寄り':ap>55?'つま先寄り':'足首の少し前')+'</span>'+bar(ap,'かかと','つま先')+'</div>':'')+
 '<p class="note">写真の骨格と、日本人の体の部分ごとの重さの割合（阿江ほか 1992）から計算した推定値です（cmは身長'+((c&&c.height)?'':'160cmとして')+'から換算）。足の裏の圧（足圧計）とは同じではありません。前後は、くるぶしの少し前（かかとから3〜5割）が一般的な位置です。</p></div>'}

/* ===== 体重と体の負担：BMI・年代の目標範囲・膝への負担・前回からの変化・筋力の記録 =====
   体重だけでは筋肉量は分からない。10代以下は大人の基準を当てはめない。減量の話は BMI 25 以上の時だけ出す（範囲内・やせには出さない）。 */
const WT_KNEE=4;// 体重1kgの減少で、歩く時に膝にかかる力が約4kg分減る（Messierほか 2005：60歳以上・過体重・変形性膝関節症の142人）
const wr1=v=>Math.round(v*10)/10;
const WT_CLINICS=['hosaka','hissho'];// 「体重と体の負担」を出す院（院の設定 settings.wt が true なら出す・false なら出さない）
XV.wtOn=()=>{try{if(isDemo())return false;if(Store.mode!=='cloud')return true;const q=CL.clinic;if(!q)return false;const s=(q.settings||{}).wt;return s===false?false:s===true||WT_CLINICS.includes(q.code)}catch(e){return false}};
function bodyInfo(c){if(!c||!XV.wtOn())return null;const p=st.patient||{},h=c.height||p.height,w=c.weight;if(!h||!w)return {need:1,h:h||null,w:w||null};
 const age=c.ageBand||p.ageBand||'',a=parseInt(age)||0,teen=a===10,m2=h*h/10000,bmi=w/m2,lo=a>=70?21.5:a>=50?20:18.5;
 const o={h,w,age,a,teen,m2,bmi:wr1(bmi),lo,loKg:wr1(Math.ceil(lo*m2*10)/10),hiKg:wr1(Math.floor(24.9*m2*10)/10)};
 o.cls=teen?null:bmi>=25?'hi':bmi<lo?'lo':'ok';
 if(o.cls==='hi'){o.pct=bmi>=35?5:3;o.goal=wr1(w*o.pct/100);o.max=Math.max(1,Math.min(Math.floor(w*0.1),Math.ceil(w-o.hiKg)))}
 const pv=(st.sessions||[]).filter(s=>s.id!==c.id&&s.weight&&String(s.date)<String(c.date)).sort((x,y)=>String(y.date).localeCompare(String(x.date)))[0];
 if(pv){o.pv={w:+pv.weight,date:pv.date,d:wr1(w-pv.weight)};o.pv.days=(new Date(c.date)-new Date(pv.date))/864e5}
 const ml=st.motionList||[],find=k=>{for(const s of ml){const r=((s.sum&&s.sum.rows)||[]).filter(x=>x.key===k&&x.val!=null&&x.st);if(r.length)return {date:s.date,r}}return null};
 o.cs=find('cs30Reps');o.heel=find('heelReps');o.weak=[o.cs,o.heel].some(x=>x&&x.r.some(q=>q.st!=='ok'));o.str=!!(o.cs||o.heel);return o}
const wtCls=o=>o.teen?'':o.cls==='hi'?(o.bmi>=35?'高度肥満にあたる範囲':'目標の範囲より高い'):o.cls==='lo'?(o.bmi<18.5?'やせの範囲':'目標の範囲より低い'):'目標の範囲';
function wtMsg(o){if(o.teen)return '成長期のため、大人のBMIの基準は当てはめません。体重を減らすことより、食事・睡眠・運動がそろっているかを見ていきましょう。';
 if(o.cls==='hi')return '最初の目標は、今の体重の'+o.pct+'%（約'+o.goal+'kg）です。食事だけで減らすと筋肉も落ちやすいため、下半身の筋力の運動と組み合わせましょう。';
 if(o.cls==='lo')return '体重を減らす必要はありません。体を支える筋肉を保つために、食事をしっかりとることと、筋力の運動を続けることを優先しましょう。';
 return '今の体重を保ちながら、体を支える筋力をつけていきましょう。'}
function wtStr(o){if(!o.str)return '';const t=[];if(o.cs)t.push('30秒いす立ち上がり '+o.cs.r[0].val+'回');if(o.heel)t.push('片脚かかと上げ '+o.heel.r.map(x=>jp(x.side)+x.val+'回').join('・'));
 return t.join('、')+'。'+(o.weak?(o.cls==='hi'?'体重に対して脚の筋力が足りていない可能性があります。減量と筋力の運動を一緒に進めましょう。':'脚の筋力が目安より低めです。体重よりも、筋力をつけることを優先しましょう。'):'脚の筋力は目安に届いています。')}
const wtKnee=k=>'体重が'+k+'kg減ると、歩くとき1歩ごとに膝にかかる力は約'+wr1(k*WT_KNEE)+'kg分軽くなる計算です';
function wtPv(o){if(!o.pv)return '';const d=o.pv.d;return '前回（'+fmtDate(o.pv.date)+'）'+o.pv.w+'kg → 今回 '+o.w+'kg（'+(d>0?'+':d<0?'−':'±')+Math.abs(d)+'kg）'}
const wtDrop=o=>o.pv&&o.pv.d<0&&-o.pv.d/o.pv.w>=0.05&&o.pv.days<=366;
function weightCard(c){const o=bodyInfo(c);if(!o)return '';
 if(o.need)return '<div class="card"><h2>体重と体の負担</h2><p class="mut">身長と体重を入れると、BMI、年代の目標の範囲、膝への負担の目安が出ます。</p><div class="hrow"><label for="wtH">身長</label><input id="wtH" inputmode="decimal" placeholder="例 165" value="'+(o.h||'')+'"><span>cm</span><label for="wtW" style="margin-left:6px">体重</label><input id="wtW" inputmode="decimal" placeholder="例 60" value="'+(o.w||'')+'"><span>kg</span><button class="btn" data-act="wtSet">計算する</button></div></div>';
 const pos=Math.max(1,Math.min(99,(o.bmi-15)/20*100)),L=(o.lo-15)/20*100,R=(25-15)/20*100,b=o.cls==='ok'?'ok':o.teen?'':'wn';
 return '<div class="card"><h2>体重と体の負担</h2><div class="xcom"><b>BMI '+o.bmi+'</b>'+(b?'<span class="badge b-'+b+'">'+wtCls(o)+'</span>':'')+'<small class="mut">　身長 '+o.h+'cm・体重 '+o.w+'kg</small>'+
  (o.teen?'':'<div class="xbar wtbar"><u style="left:'+L+'%;width:'+(R-L)+'%"></u><i style="left:'+pos+'%"></i></div><div class="xbarl"><span>低い</span><span>緑＝目標の範囲</span><span>高い</span></div><p>この身長'+(o.a?'・'+esc(o.age):'')+'の目標の範囲：<b>'+o.loKg+'〜'+o.hiKg+'kg</b></p>')+'</div>'+
  '<p>'+wtMsg(o)+'</p>'+
  (o.cls==='hi'?'<h3>体重が変わると、膝の負担は</h3><label class="wtsim">減らす量 <b id="wtK">'+Math.min(o.max,Math.max(1,Math.round(o.goal)))+'kg</b><input type="range" id="wtSim" min="1" max="'+o.max+'" step="1" value="'+Math.min(o.max,Math.max(1,Math.round(o.goal)))+'" aria-label="減らす量（kg）"></label><p id="wtOut" class="wtout" aria-live="polite">'+wtKnee(Math.min(o.max,Math.max(1,Math.round(o.goal))))+'。</p>':'')+
  (o.pv?'<h3>体重の変化</h3><p>'+wtPv(o)+'</p>'+(wtDrop(o)?'<div class="warn">前回から5%以上減っています。本人が減らそうとしていない場合は、病気が隠れていることがあるため、医療機関の受診をすすめてください。</div>':''):'')+
  '<h3>筋力とあわせて見る</h3><p>'+(o.str?wtStr(o):'体重だけでは筋肉の量は分かりません。動作分析の「30秒いす立ち上がり」や「片脚かかと上げ」を記録すると、脚の筋力とあわせた見方がここに出ます。')+'</p>'+
  '<p class="note">'+(o.a?'':'年代が未入力のため、18〜49歳の範囲で表示しています。')+(o.a===60?'65歳以上の方は、目標の範囲の下限が BMI 21.5（'+wr1(Math.ceil(21.5*o.m2*10)/10)+'kg）になります。':'')+'BMIは筋肉と脂肪を区別できません。目標の範囲は「日本人の食事摂取基準（2025年版）」'+(o.cls==='hi'?'、減らす目標は肥満症診療ガイドライン2022、膝の力は過体重で変形性膝関節症のある60歳以上の研究（Messierほか 2005）を当てはめた目安':'')+'です。妊娠中の方には使いません。'+(o.cls==='hi'?'糖尿病・腎臓病・心臓病などで治療中の方は、主治医に相談してから始めてください。':'')+'</p></div>'}
// レポート・LINE文章に入れる行（「体重を載せる」を選んだ時だけ）
XV.bodyLines=c=>{const o=bodyInfo(c);if(!o||o.need)return [];const a=['BMI '+o.bmi+(o.teen?'':'（'+wtCls(o)+'）　目標の範囲 '+o.loKg+'〜'+o.hiKg+'kg')];if(o.pv)a.push(wtPv(o));a.push(wtMsg(o));if(o.cls==='hi')a.push(wtKnee(o.goal)+'（目安）。');if(o.str)a.push(wtStr(o));return a};
document.addEventListener('input',e=>{if(e.target.id!=='wtSim')return;const k=+e.target.value,a=$('#wtK'),b=$('#wtOut');if(a)a.textContent=k+'kg';if(b)b.textContent=wtKnee(k)+'。'});
Object.assign(ACT,{wtSet:()=>{const c=st.cur;if(!c)return;const h=parseFloat($('#wtH').value),w=parseFloat($('#wtW').value);if(!(h>80&&h<230)||!(w>15&&w<250)){toast('身長（cm）と体重（kg）を入れてください');return}c.height=h;c.weight=w;const y=window.scrollY;render();window.scrollTo(0,y);if(c.saved){c.dirty=false;markDirty()}},
 repWt:b=>{st.repWt=b.dataset.w==='1'&&st.cur?st.cur.id:null;openReport()}});

/* ===== 2. おすすめの商品（院で扱っているもの） ===== */
const TAGS=[
 ['catback','猫背・頭が前に出る'],['sit','座り姿勢・骨盤が後ろに倒れる'],['lordosis','反り腰'],['sway','スウェイバック（骨盤が前に出る）'],['pelvis','骨盤の左右差・ねじれ'],['neck','首・肩の左右差・こり'],
 ['knee','O脚・X脚・膝の負担'],['hyperext','膝が伸びきる（反張膝）'],['heel','重心がかかと寄り・かかとの衝撃'],['kneeIn','動作：膝が内側に入る'],['land','動作：かたい着地・足首'],['balance','動作：片脚で不安定'],
 ['upperStiff','可動域：首・肩が硬い'],['lowerStiff','可動域：腰・股関節・足首が硬い'],['hallux','足：外反母趾（親指の曲がり）']];
// 外反母趾角を使っていない院では「外反母趾」の札を出さない
const tagsOn=()=>TAGS.filter(([k])=>k!=='hallux'||(window.MOTION&&MOTION.hvOn&&MOTION.hvOn()));
const TAGL=Object.fromEntries(TAGS);
const DEF_PRODUCTS=[
 {id:'swl',name:'すわルンバ',price:'6,000円',note:'座った時に骨盤を立てて、背中が丸まりにくい座り方を助けます。',tags:['sit','catback']},
 {id:'sorbo',name:'ソルボヒールカップ',price:'',note:'かかとの衝撃を吸収するカップ型の中敷き。足の内側・外側への倒れこみも支え、膝や腰への衝撃をやわらげます。',tags:['heel','knee','hyperext','land']},
 {id:'pelvis',name:'ペルヴィス',price:'',note:'骨盤まわりを支える骨盤ベルト・インナー。骨盤の左右差やぐらつきをおさえ、腰への負担をへらします。',tags:['pelvis','lordosis','sway','sit']},
 {id:'mogu',name:'Mogu枕',price:'',note:'寝ている間の頭と首を支え、首・肩の負担をへらします。',tags:['neck','catback','upperStiff']},
 {id:'dline',name:'Dライン（ダイヤ工業 D-LINE）',price:'',note:'ダイヤ工業のスポーツ向けシリーズ。背中が丸まりやすい方には胸椎をピンポイントで伸ばすストレッチバンド、スポーツ中の膝・足首にはサポーター。',tags:['catback','upperStiff','kneeIn','land']},
 {id:'yokihi',name:'YOKIHI',price:'',note:'骨盤まわりを支える骨盤ベルト・インナー。毎日つけて、骨盤が安定した姿勢をくせづけます。',tags:['pelvis','lordosis','sway','sit']},
 {id:'daiya_lb',name:'ダイヤ工業 骨盤ベルト・腰サポーター',price:'',note:'骨盤まわりを支えて、腰への負担をへらします。',tags:['pelvis','lordosis','sway']},
 {id:'daiya_kn',name:'ダイヤ工業 膝サポーター',price:'',note:'日常生活での膝のぐらつき・負担をへらします。',tags:['knee','hyperext']},
 {id:'zamst_kn',name:'ザムスト 膝サポーター',price:'',note:'スポーツ中の膝のぐらつき（膝が内側に入る動き）を抑えます。',tags:['kneeIn','knee']},
 {id:'zamst_an',name:'ザムスト 足首サポーター',price:'',note:'着地や切り返しでの足首のねじれを抑えます。',tags:['land','balance']},
 {id:'zamst_lb',name:'ザムスト 腰サポーター',price:'',note:'スポーツ中の腰を支えます。',tags:['lordosis','lowerStiff']}];
const isHosaka=()=>{try{return isDemo()||!CL.clinic||CL.clinic.code==='hosaka'}catch(e){return true}};
function products(){let a=null;try{a=CL.clinic&&CL.clinic.settings&&CL.clinic.settings.products}catch(e){}if(Array.isArray(a))return a;return isHosaka()?DEF_PRODUCTS:[]}
/* 姿勢の結果 → 商品の札（重みつき） */
function postureTags(c,A){const w={},add=(t,v,why)=>{const o=w[t]||(w[t]={w:0,why:[]});o.w+=v;if(why&&!o.why.includes(why))o.why.push(why)};
 const tn=A.type?A.type.name:'';
 for(const r of A.rows){if(r.st==='ok')continue;const v=100-r.score,d=r.dir;switch(r.key){
  case 'headFwd':if(r.val>0){add('catback',v,d);add('neck',v*0.6,d)}break;
  case 'trunkFwd':if(r.val>0){add('catback',v,d);add('sit',v*0.8,d)}else add('sway',v*0.7,d);break;
  case 'pelvisFwd':if(r.val>0)add('sway',v,d);else add('lordosis',v,d);break;
  case 'kneeFwd':if(r.val<0)add('hyperext',v,d);break;
  case 'bodyFwd':if(r.val<0)add('heel',v,d);break;
  case 'pelvisTilt':case 'pelvisRot':case 'twist':case 'trunkLean':add('pelvis',v,d);break;
  case 'shoulderTilt':case 'headTilt':case 'headRot':add('neck',v,d);break;
  case 'kneeAlign':add('knee',v,d);break}}
 if(/猫背|頭が前/.test(tn))add('catback',30,tn);if(/反り腰/.test(tn))add('lordosis',30,tn);if(/スウェイ/.test(tn))add('sway',30,tn);if(/反張/.test(tn))add('hyperext',30,tn);
 try{const pa=pelSum(c,A);if(pa&&pa.ant&&pa.ant.st&&pa.ant.st!=='ok'){if(/前傾が強い/.test(pa.ant.d))add('lordosis',40,pa.ant.d);else if(/後傾/.test(pa.ant.d))add('sit',40,pa.ant.d)}}catch(e){}
 const cm=postureCOM(c);if(cm&&cm.ap!=null&&cm.ap<25)add('heel',30,'重心がかかと寄り');if(cm&&cm.lr&&cm.lr.cm>2.5)add('pelvis',20,'重心が'+jp(cm.lr.side)+'足寄り');
 return w}
/* 動作分析の結果 → 札 */
function motionTags(rows){const w={},add=(t,v,why)=>{const o=w[t]||(w[t]={w:0,why:[]});o.w+=v;if(why&&!o.why.includes(why))o.why.push(why)};
 for(const r of rows||[]){if(!r.st||r.st==='ok')continue;const v=100-(r.sc==null?60:r.sc),lab=(MS_LABEL(r.key));switch(r.key){
  case 'kneeIn':add('kneeIn',v,lab);break;case 'icFlex':case 'absorb':case 'trunkAbs':case 'sym':add('land',v,lab);add('heel',v*0.5,lab);break;
  case 'holdTime':case 'sway':case 'pelDrop':add('balance',v,lab);break;case 'ankDF':case 'ankPF':add('land',v*0.6,lab);add('lowerStiff',v*0.8,lab);break;
  case 'shAbd':case 'shFlex':case 'shExt':case 'shER':case 'shIR':case 'neckLat':case 'neckFlex':case 'neckExt':case 'neckRot':add('upperStiff',v,lab);break;
  case 'trunkFlex':case 'trunkExt':case 'trunkLat':case 'trunkRot':case 'hipFlex':case 'hipExt':case 'hipAbd':case 'hipAdd':case 'hipIR':case 'hipER':add('lowerStiff',v,lab);break;
  case 'loadLR':case 'pelTilt':add('pelvis',v*0.6,lab);break;case 'hva':add('hallux',v,lab);break;case 'comAP':if(r.val!=null&&r.val<25)add('heel',30,'重心がかかと寄り');break}}
 return w}
const MS_LABEL=k=>{try{return (MOTION.MS[k]||{}).l||k}catch(e){return k}};
function pickProducts(w,n){const list=products().filter(p=>p&&p.name&&Array.isArray(p.tags)&&p.tags.length);
 // 同じ悩み向けの商品ばかり並ばないよう、1つ選ぶたびに、その商品でカバーした項目の重みを下げて次を選ぶ
 const k={};for(const t in w)k[t]=1;const out=[],left=list.slice();
 while(out.length<(n||3)&&left.length){let best=null;
  for(const p of left){let s=0;const why=[];p.tags.forEach(t=>{if(w[t]){s+=w[t].w*k[t];w[t].why.forEach(x=>{if(!why.includes(x))why.push(x)})}});if(s>0&&(!best||s>best.s))best={p,s,why}}
  if(!best)break;out.push(best);left.splice(left.indexOf(best.p),1);best.p.tags.forEach(t=>{if(k[t])k[t]*=0.25})}
 return out}
function productCard(w){const a=pickProducts(w,3),edit=!isDemo()&&typeof Store==='object'&&Store.mode==='cloud';
 if(!a.length)return edit&&!products().length?'<div class="card"><h2>おすすめの商品</h2><p class="mut">院で扱っている商品を登録すると、結果に合うものをここに出します。</p><button class="btn" data-act="prodEdit">商品を登録する</button></div>':'';
 return '<div class="card"><h2>おすすめの商品<small class="mut" style="font-weight:500;font-size:13px;margin-left:8px">院で扱っているもの</small></h2><ul class="xprod">'+a.map(x=>'<li><div><b>'+esc(x.p.name)+'</b>'+(x.p.price?'<span class="xprice">'+esc(x.p.price)+'</span>':'')+'</div>'+(x.p.note?'<p>'+esc(x.p.note)+'</p>':'')+'<small>この結果から：'+esc(x.why.slice(0,3).join('・'))+'</small></li>').join('')+'</ul>'+(edit?'<p class="note"><button class="link" data-act="prodEdit">商品の登録・変更</button></p>':'')+'</div>'}
function productText(w){const a=pickProducts(w,3);return a.length?'おすすめの商品：\n'+a.map(x=>'・'+x.p.name+(x.p.price?'（'+x.p.price+'）':'')).join('\n')+'\n':''}
function prodEdit(){const list=JSON.parse(JSON.stringify(products().length?products():DEF_PRODUCTS));
 const row=(p,i)=>'<fieldset class="xpe" data-i="'+i+'"><label>商品名<input name="name" value="'+esc(p.name||'')+'"></label><label>値段<input name="price" value="'+esc(p.price||'')+'" placeholder="例 6,000円"></label><label>説明（患者さんに見せる一言）<input name="note" value="'+esc(p.note||'')+'"></label><div class="xtags">'+tagsOn().map(([k,l])=>'<label><input type="checkbox" name="tag" value="'+k+'"'+((p.tags||[]).includes(k)?' checked':'')+'> '+l+'</label>').join('')+'</div><button type="button" class="link danger" data-act="prodDel" data-i="'+i+'">この商品を消す</button></fieldset>';
 openModal('<h2>おすすめの商品</h2><p class="mut">院で扱っている商品と、どんな結果の人にすすめるかを登録します。チェックした項目に当てはまる人の結果画面に出ます。</p><form id="prodForm" class="form">'+list.map(row).join('')+'<button type="button" class="btn" data-act="prodAdd">＋ 商品を追加</button><div class="macts"><button class="btn pri" type="submit">保存</button><button class="btn" type="button" data-act="closeModal">閉じる</button></div></form>');
 const f=$('#prodForm');f.onsubmit=async e=>{e.preventDefault();const out=[...f.querySelectorAll('fieldset.xpe')].map(fs=>({id:'p'+Math.random().toString(36).slice(2,8),name:fs.querySelector('[name=name]').value.trim(),price:fs.querySelector('[name=price]').value.trim(),note:fs.querySelector('[name=note]').value.trim(),tags:[...fs.querySelectorAll('[name=tag]:checked')].map(x=>x.value)})).filter(p=>p.name);
  const b=f.querySelector('[type=submit]');b.disabled=true;b.textContent='保存中…';try{await CL.saveSettings({products:out});closeModal();toast('商品を保存しました');render()}catch(err){toast('保存できませんでした：'+msg(err));b.disabled=false;b.textContent='保存'}};
 f.__list=list}
Object.assign(ACT,{prodEdit:()=>prodEdit(),
 prodAdd:()=>{const f=$('#prodForm');if(!f)return;const i=f.querySelectorAll('fieldset.xpe').length,fs=document.createElement('div');fs.innerHTML='<fieldset class="xpe" data-i="'+i+'"><label>商品名<input name="name"></label><label>値段<input name="price" placeholder="例 6,000円"></label><label>説明（患者さんに見せる一言）<input name="note"></label><div class="xtags">'+tagsOn().map(([k,l])=>'<label><input type="checkbox" name="tag" value="'+k+'"> '+l+'</label>').join('')+'</div></fieldset>';f.insertBefore(fs.firstChild,f.querySelector('[data-act=prodAdd]'))},
 prodDel:b=>{const fs=b.closest('fieldset');if(fs)fs.remove()}});

/* ===== 3c. 見る場所（オステオパシーの視点）と、院ごとの書きかえ ===== */
// 結果の札（悩みの種類）ごとに、評価・アプローチで見る場所の初期の候補。院の設定（clinics.settings.tech）で書きかえられる
const LOOK={
 catback:'上位胸椎〜頸胸移行部の動き、胸郭（肋骨）と横隔膜の動き、後頭下の緊張、胸の前（小胸筋・大胸筋）の筋膜',
 sit:'腰仙部と仙骨の動き、仙腸関節、ハムストリングス〜仙結節靱帯の緊張、腹部の筋膜',
 lordosis:'胸腰移行部〜腰椎の動き、横隔膜（脚部）と腸腰筋の緊張、腹部前面の筋膜、股関節の前面',
 sway:'股関節の前面（腸腰筋・前方の関節包）、胸腰移行部、足関節の背屈',
 pelvis:'仙腸関節と恥骨結合、腰方形筋、股関節の動き、脚の機能的な長さの差',
 neck:'上位頸椎・第1肋骨・胸郭上口、斜角筋・肩甲挙筋、顎関節',
 knee:'脛骨の回旋と腓骨頭の動き、距骨下関節、股関節の回旋、脚の外側・内側の筋膜',
 hyperext:'膝窩部・後方の関節包、足関節の背屈、ハムストリングスと腓腹筋',
 heel:'足部（距骨下関節・立方骨・楔状骨）の動き、足底筋膜、下腿の後面',
 kneeIn:'股関節の外旋・外転の働き、足部アーチ（舟状骨）、脛骨の回旋',
 land:'足関節（距骨）の動き、下腿の筋膜、膝で衝撃を吸収する力（大腿四頭筋）',
 balance:'足部・足関節の感覚と動き、股関節、体幹（横隔膜・骨盤底）の安定',
 upperStiff:'胸椎・肋骨の動き、肩甲胸郭関節、頸椎',
 lowerStiff:'腰椎・骨盤・股関節の動き、脚の筋膜の連なり',
 hallux:'親指の付け根の関節（第1中足趾節関節）と種子骨の動き、第1列（第1中足骨〜内側楔状骨）の動き、内側縦アーチ（舟状骨の高さ）と距骨下関節の回内、母趾外転筋・母趾内転筋の緊張、すねの内側（後脛骨筋）'};
function techSet(){try{const t=CL.clinic&&CL.clinic.settings&&CL.clinic.settings.tech;return t&&typeof t==='object'?t:{}}catch(e){return {}}}
const lookTxt=k=>{const t=techSet();return Object.prototype.hasOwnProperty.call(t,k)?String(t[k]||''):(LOOK[k]||'')};
const canEditTech=()=>{try{return !isDemo()&&typeof Store==='object'&&Store.mode==='cloud'}catch(e){return false}};
function lookList(w,n){return Object.keys(w).filter(k=>w[k].w>0&&lookTxt(k)).sort((a,b)=>w[b].w-w[a].w).slice(0,n||3)}
function lookHtml(w){const ks=lookList(w,3);if(!ks.length)return '';const custom=Object.keys(techSet()).length>0;
 return '<li><b>見る場所（'+(isHosaka()?'オステオパシーの視点':'全身のつながりから')+'）</b><span>'+ks.map(k=>'<i class="xlk">'+esc(TAGL[k]||k)+'</i>'+esc(lookTxt(k))).join('<br>')+'</span></li>'+
  (canEditTech()?'<li class="xedit"><button class="link" data-act="techEdit">'+(custom?'院の施術メモを編集':'院のやり方に書きかえる')+'</button></li>':'')}
function techEdit(){const t=techSet();
 openModal('<h2>施術の候補（見る場所）を書きかえる</h2><p class="mut">結果に出る「見る場所」を、院のやり方に合わせて書きかえられます。空にした項目は出しません。先生向けのカードだけに出て、レポートには出ません。</p><form id="techForm" class="form">'+
  tagsOn().map(([k,l])=>'<label>'+esc(l)+'<textarea name="'+k+'" rows="2">'+esc(lookTxt(k))+'</textarea></label>').join('')+
  '<div class="macts"><button class="btn pri" type="submit">保存</button><button class="btn" type="button" data-act="techReset">初期の内容に戻す</button><button class="btn" type="button" data-act="closeModal">閉じる</button></div></form>');
 const f=$('#techForm');f.onsubmit=async e=>{e.preventDefault();const out=Object.assign({},techSet());tagsOn().forEach(([k])=>{const v=f.querySelector('[name='+k+']').value.trim();if(v!==(LOOK[k]||''))out[k]=v;else delete out[k]});
  const b=f.querySelector('[type=submit]');b.disabled=true;b.textContent='保存中…';try{await CL.saveSettings({tech:out});closeModal();toast('保存しました');render()}catch(err){toast('保存できませんでした：'+msg(err));b.disabled=false;b.textContent='保存'}}}
Object.assign(ACT,{techEdit:()=>techEdit(),techReset:()=>{const f=$('#techForm');if(!f)return;tagsOn().forEach(([k])=>{const a=f.querySelector('[name='+k+']');if(a)a.value=LOOK[k]||''})}});

/* ===== 3. 施術の候補（先生向け） ===== */
const JNT={
 headFwd:['上位頸椎（後頭下）','頸胸移行部（C7〜T1）','上位胸椎の伸展'],trunkFwd:['胸椎の伸展','肋椎関節・胸郭','肩甲胸郭関節'],
 pelvisFwd:['腰仙部','股関節の前方','仙腸関節'],kneeFwd:['膝関節','足関節（背屈）','脛腓関節'],bodyFwd:['足関節','足部（距骨下関節）'],
 shoulderTilt:['肩甲帯（肩鎖・胸鎖関節）','上位胸椎','第1肋骨'],pelvisTilt:['仙腸関節','腰仙部','股関節'],trunkLean:['胸腰椎（側屈）','肋骨','腰仙部'],
 headTilt:['頸椎（側屈）','上位胸椎'],kneeAlign:['膝関節（脛骨の回旋）','足部（距骨下関節）','股関節（回旋）'],
 shoulderRot:['胸椎（回旋）','肩甲帯'],pelvisRot:['仙腸関節','股関節（回旋）','胸腰移行部'],twist:['胸腰移行部','胸椎（回旋）','仙腸関節'],headRot:['上位頸椎（環軸関節）','頸椎（回旋）']};
const EMS_OK=['gmed','gmax','tva','extobl','obl','iliopsoas','hams','quads','adductor','erector','midtrap','serratus','dnf'];
function techCard(c,A){let C;try{C=careFrom(A)}catch(e){return ''}const finds=A.rows.filter(r=>r.st!=='ok').sort((a,b)=>a.score-b.score);if(!finds.length&&!C.tight.length&&!C.weak.length)return '';
 const nm=e=>(e.side&&e.side!=='B'?jp(e.side)+'・':'')+((MUS[e.m]||[e.m])[0]);
 const joints=[];finds.forEach(r=>(JNT[r.key]||[]).forEach(j=>{if(!joints.includes(j))joints.push(j)}));
 const soft=C.tight.slice(0,6),weak=C.weak.slice(0,5),ems=weak.filter(e=>EMS_OK.includes(e.m)),H=isHosaka(),US=H?'超音波（Cm-G）':'超音波治療器',EM=H?'JOYとれ・EMS':'EMS';
 const li=(t,d)=>'<li><b>'+t+'</b><span>'+d+'</span></li>';
 return '<details class="card xtech"><summary><b>施術の候補（先生向け）</b><span class="mut">レポートには出ません・タップで開く</span></summary>'+
  (A.type?'<p class="mut">姿勢タイプ：'+esc(A.type.name)+'</p>':'')+'<ol class="xtl">'+
  (joints.length?li('動きを出す関節（整復操作）',esc(joints.slice(0,6).join('、'))):'')+
  (soft.length?li('ゆるめる筋肉（軟部組織・筋膜へのアプローチ）',esc(soft.map(nm).join('、'))):'')+
  (soft.length?li(US+'を使う候補',esc(soft.slice(0,2).map(nm).join('、'))+'：関節の動く範囲を広げてから整復・運動へ'):'')+
  (ems.length?li('働かせる筋肉（'+EM+'）',esc(ems.map(nm).join('、'))):'')+
  (weak.length?li('運動療法・セルフケアで定着',esc(weak.map(nm).join('、'))+'。卒業できる方には自宅のセルフケアを中心に'):'')+
  lookHtml(postureTags(c,A))+'</ol><p class="note">痛みのある場所を直接ではなく、原因になっている場所から全身を整える順番の目安です：①関節の動き（整復）→ ②硬い筋肉をゆるめる（'+US+'・軟部組織）→ ③弱い筋肉を働かせる（'+EM+'・運動療法）→ ④姿勢を再撮影して変化を確認。最終的な判断は、問診・視診・触診とエコーでの確認を優先してください。</p></details>'}

/* ===== 3b. 筋力検査の結果 → 施術の候補（先生向け） ===== */
// MMTのキー → EMS（JOYとれ）で働かせやすい筋か
const EMS_MMT=['trF','trE','trR','hF','hE','hA','hAd','kE','kF','aP'];
function motionTech(mc,C){let MSx;try{MSx=MOTION.MS}catch(e){return ''}
 if(!['mmt','cs30','heel'].includes(mc.test)){const lk=lookHtml(motionTags(C.rows));if(!lk)return '';
  return '<details class="card xtech"><summary><b>施術の候補（先生向け）</b><span class="mut">レポートには出ません・タップで開く</span></summary><ol class="xtl">'+lk+'</ol><p class="note">最終的な判断は、問診・視診・触診とエコーでの確認を優先してください。</p></details>'}
 const weak=C.rows.filter(x=>x.st&&x.st!=='ok'&&MSx[x.key]&&MSx[x.key].mmt&&x.key!=='mmt_grip');
 const nm=x=>(x.side?jp(x.side)+'・':'')+MSx[x.key].l.replace(/^.*（|）$/g,'');
 const extra=[];C.rows.forEach(x=>{if(x.st&&x.st!=='ok'){if(x.key==='cs30Reps')extra.push('大腿四頭筋','大殿筋');if(x.key==='heelReps')extra.push((x.side?jp(x.side)+'・':'')+'下腿三頭筋')}});
 if(!weak.length&&!extra.length)return '';const H=isHosaka(),EM=H?'JOYとれ・EMS':'EMS';
 const ems=weak.filter(x=>EMS_MMT.includes(x.key.replace('mmt_',''))).map(nm).concat(extra.filter(m=>/大腿四頭筋|大殿筋|下腿三頭筋/.test(m)));
 const all=[...new Set(weak.map(nm).concat(extra))];
 const li=(t,d)=>'<li><b>'+t+'</b><span>'+esc(d)+'</span></li>';
 return '<details class="card xtech"><summary><b>施術の候補（先生向け）</b><span class="mut">レポートには出ません・タップで開く</span></summary><ol class="xtl">'+
  (ems.length?li('働かせる筋肉（'+EM+'）',[...new Set(ems)].join('、')):'')+
  li('運動療法・セルフケアで定着',all.join('、')+'。自分でできる方は、結果の画面の「おすすめのセルフケア」を中心に')+
  lookHtml(motionTags(C.rows))+li('筋力が出にくい原因も確認',"痛み・関節の動きの悪さ（可動域チェック）・姿勢のくずれがあると、筋が働きにくくなります。整復や軟部組織へのアプローチで動きを出してから、もう一度測ると変化が分かります")+
  '</ol><p class="note">最終的な判断は、問診・視診・触診とエコーでの確認を優先してください。</p></details>'}
/* ===== 4. 本体へ登録 ===== */
XV.postureExtra=(c,A)=>{let h='';try{h+=comCard(c)}catch(e){console.error(e)}try{h+=weightCard(c)}catch(e){console.error(e)}try{h+=productCard(postureTags(c,A))}catch(e){console.error(e)}try{h+=techCard(c,A)}catch(e){console.error(e)}return h};
XV.motionTech=(mc,C)=>{try{return motionTech(mc,C)}catch(e){console.error(e);return ''}};
XV.motionProducts=rows=>{try{return productCard(motionTags(rows))}catch(e){return ''}};
XV.motionProductText=rows=>{try{return productText(motionTags(rows))}catch(e){return ''}};
if(typeof lineText==='function'&&!lineText.__x){const _lt=lineText;lineText=function(){const t=_lt();let add='';try{const c=st.cur,A=analyze(c),o=postureCOM(c);if(o&&o.lr)add+='重心（推定）：'+(o.lr.cm<=1?'両足のほぼ真ん中':'両足の真ん中から'+jp(o.lr.side)+'へ'+o.lr.cm+'cm')+'\n';add+=productText(postureTags(c,A))}catch(e){}if(!add)return t;const i=t.lastIndexOf('\n\n');return i>0?t.slice(0,i)+'\n'+add+t.slice(i):t+'\n'+add};lineText.__x=1}
const css=document.createElement('style');css.textContent=
 '.wtbar{background:var(--soft)}.wtbar u{position:absolute;top:0;bottom:0;background:var(--ok);opacity:.45;border-radius:99px}.wtsim{display:block;font-weight:700}.wtsim b{font-size:20px}.wtsim input{display:block;width:100%;min-height:44px;accent-color:var(--g)}.wtout{font-weight:700}'+
 '.xcom{margin:8px 0 12px}.xcom b{font-size:16px;margin-right:8px}.xbar{position:relative;height:10px;border-radius:99px;background:linear-gradient(90deg,var(--soft),var(--line),var(--soft));margin:8px 0 2px}.xbar i{position:absolute;top:-4px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--g);border:2px solid var(--card)}.xbarl{display:flex;justify-content:space-between;font-size:12px;color:var(--mut)}'+
 '.xprod{list-style:none;margin:0;padding:0;display:grid;gap:10px}.xprod li{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.xprod li>div{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.xprod b{font-size:16px}.xprice{font-weight:700;color:var(--g)}.xprod p{margin:4px 0;font-size:14px}.xprod small{color:var(--mut);font-size:12px}'+
 '.xpe{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 10px;display:grid;gap:6px}.xtags{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px}.xtags label{display:flex;gap:4px;align-items:center;font-weight:500}.xtags input{width:auto}'+
 '.xlk{display:inline-block;font-style:normal;font-weight:700;font-size:12px;background:var(--soft);border-radius:6px;padding:1px 6px;margin:4px 6px 2px 0}.xtl li.xedit{list-style:none;margin-left:-1.4em}'+
 '.xtech summary{cursor:pointer;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.xtl{margin:10px 0;padding-left:1.4em;display:grid;gap:8px}.xtl b{display:block}.xtl span{font-size:14px}';
document.head.appendChild(css);
window.XTRA={postureCOM,products,pickProducts,postureTags,motionTags,techCard,techEdit,LOOK,DEF_PRODUCTS};
})();
