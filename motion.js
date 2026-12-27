/* 姿勢分析アプリ：動作分析（可動域・重心・動作テスト）
 * index.html / demo.html の本体スクリプトのあとに読み込む。
 * 本体の部品（AIエンジン・動画の読み込み・撮影画面・骨格の描画・保存・印刷）をそのまま使う。
 * 角度・重心は、1台のカメラの動画（2D）から求めた推定値。 */
(function(){
'use strict';
if(typeof st==='undefined'||typeof ACT==='undefined'||typeof render!=='function')return;

/* ===== 1. 体の目印（MediaPipe Pose の番号） ===== */
const MK=[0,2,5,7,8,11,12,13,14,15,16,23,24,25,26,27,28,29,30,31,32];
const MI={};MK.forEach((k,i)=>MI[k]=i);
const MJ={ear:[7,8],eye:[2,5],sh:[11,12],el:[13,14],wr:[15,16],hip:[23,24],kn:[25,26],an:[27,28],he:[29,30],ft:[31,32]};// [左, 右]
const MJK=Object.keys(MJ);
const SIDES=['R','L'];
const jp=s=>s==='R'?'右':s==='L'?'左':'';
const op=s=>s==='R'?'L':'R';
const f0=v=>v==null?'-':String(Math.round(v));
const f1x=v=>v==null?'-':(Math.round(v*10)/10).toFixed(1);

function mPack(cl){const p=[];cl.P.forEach(fr=>fr.forEach(q=>{if(q&&q[0]>=0&&q[1]>=0)p.push(Math.round(q[0]*1000),Math.round(q[1]*1000));else p.push(-1,-1)}));
 return {v:cl.v,ar:Math.round(cl.ar*1e4)/1e4,t:cl.t.map(x=>Math.round(x*1000)),p,nb:cl.nb||null,roll:Math.round((cl.roll||0)*100)/100,src:cl.src||null,seqT:cl.seqT||null,go:cl.go==null?null:cl.go}}
function mUnpack(c){const n=c.t.length,K=MK.length,P=[];for(let i=0;i<n;i++){const fr=[];for(let j=0;j<K;j++){const o=(i*K+j)*2,x=c.p[o],y=c.p[o+1];fr.push(x<0||y<0?null:[x/1000,y/1000])}P.push(fr)}
 return {v:c.v,ar:c.ar,t:c.t.map(x=>x/1000),P,nb:c.nb||null,roll:c.roll||0,src:c.src||null,seqT:c.seqT||null,go:c.go==null?null:c.go}}

/* 画像上の位置（x は 縦横比をかけて、角度がそのまま測れる単位にする） */
function mRaw(cl,i){const fr=cl.P[i]||[],ar=cl.ar,sw=!!cl.sw,o={R:{},L:{},nose:null,near:null};const pt=q=>q?{x:q[0]*ar,y:q[1]}:null;
 o.nose=pt(fr[MI[0]]);
 for(const j of MJK){const l=pt(fr[MI[MJ[j][0]]]),r=pt(fr[MI[MJ[j][1]]]),R=sw?l:r,L=sw?r:l;if(R)o.R[j]=R;if(L)o.L[j]=L}
 const nb=cl._nb||cl.nb;if(nb){const c=nb[i];o.near=c==='R'||c==='L'?c:(cl.near||null)}else o.near=cl.near||null;
 return o}
/* 撮影したときのスマホの傾き（水平器）を補正する。姿勢分析の骨盤と同じ向き */
function mRot(o,roll){if(!roll)return o;const ph=roll/D,cs=Math.cos(ph),sn=Math.sin(ph),rt=p=>p?{x:p.x*cs+p.y*sn,y:-p.x*sn+p.y*cs}:p;
 const r={R:{},L:{},nose:rt(o.nose),near:o.near};for(const s of SIDES)for(const j in o[s])r[s][j]=rt(o[s][j]);return r}
/* 正面の動画：カメラに向いている前提で、AIの左右ラベルを整える */
/* 正面の動画：AIがしゃがんだ時などに左右の脚（や腕）を1コマだけ取り違えることがあるので、コマごとに直す。
   腰・肩は「左右の並び順」で、脚は「膝と足首の並び順」と「前のコマからのつながり」で判断する */
function mFixLR(cl){if(cl._fx)return;cl._fx=1;const P=cl.P,g=(fr,k)=>fr?fr[MI[k]]:null;
 const PR={sh:[11,12],el:[13,14],wr:[15,16],hip:[23,24],kn:[25,26],an:[27,28],he:[29,30],ft:[31,32],eye:[2,5],ear:[7,8]};
 const swap=(fr,keys)=>{for(const k of keys){const [l,r]=PR[k],a=fr[MI[l]];fr[MI[l]]=fr[MI[r]];fr[MI[r]]=a}};
 const dxOf=(fr,k)=>{const l=g(fr,PR[k][0]),r=g(fr,PR[k][1]);return l&&r?r[0]-l[0]:null};
 const sgn=k=>{const a=P.map(fr=>dxOf(fr,k)).filter(v=>v!=null).sort((x,y)=>x-y);return a.length?Math.sign(a[a.length>>1])||1:0};
 const sH=sgn('hip')||sgn('sh'),sS=sgn('sh')||sH;if(!sH)return;
 const LEG=['kn','an','he','ft'],ARM=['el','wr'];let prev=null;
 for(const fr of P){if(!fr)continue;
  const dh=dxOf(fr,'hip'),hw=dh==null?null:Math.abs(dh);if(dh!=null&&Math.sign(dh)===-sH&&hw>0.004)swap(fr,['hip']);
  const ds=dxOf(fr,'sh');if(ds!=null&&Math.sign(ds)===-sS&&Math.abs(ds)>0.006)swap(fr,['sh','el','wr','eye','ear']);
  // 脚：膝と足首の並び順（腰と同じ向きか）
  const dk=dxOf(fr,'kn'),da=dxOf(fr,'an'),w=(hw||0.05);let v=0;if(dk!=null)v+=dk;if(da!=null)v+=da*0.7;
  // まず「前のコマからのつながり」で判断（AIの取り違えは一瞬で左右が飛ぶので分かる。脚を交差させる動きは少しずつなので入れかえない）
  let leg=null;if(prev){let keep=0,sw=0,n=0;for(const k of LEG){const [l,r]=PR[k],L=g(fr,l),R=g(fr,r),pL=prev[k][0],pR=prev[k][1];if(!L||!R||!pL||!pR)continue;n++;
    keep+=Math.hypot(L[0]-pL[0],L[1]-pL[1])+Math.hypot(R[0]-pR[0],R[1]-pR[1]);sw+=Math.hypot(R[0]-pL[0],R[1]-pL[1])+Math.hypot(L[0]-pR[0],L[1]-pR[1])}
   if(n>=2){if(sw<keep*0.6)leg=true;else if(keep<sw*0.6)leg=false}}
  // つながりで決まらない時（最初のコマ・脚がくっついている時）は、膝と足首の並び順で
  if(leg==null)leg=Math.abs(v)>0.35*w?Math.sign(v)===-sH:false;
  if(leg)swap(fr,LEG);
  const pv={};for(const k of LEG){const [l,r]=PR[k];pv[k]=[g(fr,l)||(prev&&prev[k][0]),g(fr,r)||(prev&&prev[k][1])]}prev=pv}}
function mOrient(cl){mFixLR(cl);let nose=0,n=0;const dx=[];
 for(const fr of cl.P){if(!fr)continue;const r=fr[MI[24]],l=fr[MI[23]];if(!r&&!l)continue;n++;if(fr[MI[0]]||fr[MI[2]]||fr[MI[5]])nose++;if(r&&l)dx.push(r[0]-l[0])}
 // 顔（鼻か目）が2割以上のコマで見えていれば、こちら向き。前かがみやしゃがみで顔が見えにくいコマがあっても、後ろ向きと間違えないようにする
 const facing=!n||nose/n>=0.2,m=gMed(dx);cl.face=facing?'front':'back';cl.sw=m!=null&&(facing?m>0:m<0);
 cl.plus=facing?'L':'R'}// 画像の右（x が大きい方）が体のどちら側か
/* 横からの動画：手前の手足（AIの奥行きで判定）を1コマずつ選ぶ。少しのちらつきは多数決でならす */
function mNear(cl){const a=(cl.nb||'').split('');let r=0,l=0;a.forEach(c=>{if(c==='R')r++;else if(c==='L')l++});cl.near=r||l?(r>=l?'R':'L'):null;
 const o=a.slice();for(let i=0;i<a.length;i++){let R=0,L=0;for(let j=i-3;j<=i+3;j++){if(a[j]==='R')R++;else if(a[j]==='L')L++}o[i]=R>L?'R':L>R?'L':(a[i]==='R'||a[i]==='L'?a[i]:cl.near||'-')}cl._nb=o.join('')}
function mPrep(cl,view){if(cl._pts)return;if(view==='front')mOrient(cl);else mNear(cl);cl._pts=cl.P.map((_,i)=>mRot(mRaw(cl,i),cl.roll||0))}

/* ===== 2. 計算の道具 ===== */
const mid=(a,b)=>a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:null;
const dst=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.y-b.y):null;
const vec=(a,b)=>a&&b?{x:b.x-a.x,y:b.y-a.y}:null;
const lerp=(a,b,t)=>a&&b?{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}:null;
function angV(u,v){if(!u||!v)return null;const d=Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y);return d?Math.acos(clamp((u.x*v.x+u.y*v.y)/d,-1,1))*D:null}
function sgnAng(u,v){return u&&v?Math.atan2(u.x*v.y-u.y*v.x,u.x*v.x+u.y*v.y)*D:null}// 画像の座標で、u から v へ回す角度
const fpsOf=cl=>{const t=cl.t;return t.length>1?(t.length-1)/Math.max(0.01,t[t.length-1]-t[0]):10};
function mSig(cl,fn,sm){const a=cl._pts.map((p,i)=>{let v=null;try{v=fn(p,i)}catch(e){}return v==null||!isFinite(v)?null:v});
 const g=Math.max(2,Math.round(fpsOf(cl)*0.3));let b=gFill(gMedFilt(a,3),g);for(let k=0;k<(sm==null?1:sm);k++)b=gSmooth(b,5);return b}
function mSegs(a,pred,minLen,gap){const raw=[];let s=-1;for(let i=0;i<=a.length;i++){const on=i<a.length&&a[i]!=null&&pred(a[i],i);if(on&&s<0)s=i;if(!on&&s>=0){raw.push([s,i-1]);s=-1}}
 const out=[];for(const r of raw){const L=out[out.length-1];if(L&&gap&&r[0]-L[1]-1<=gap)L[1]=r[1];else out.push(r.slice())}return out.filter(r=>r[1]-r[0]+1>=(minLen||1))}
function argMax(a,s,e){let b=-1,v=-Infinity;for(let i=Math.max(0,s);i<=Math.min(a.length-1,e);i++)if(a[i]!=null&&a[i]>v){v=a[i];b=i}return b}
function argMin(a,s,e){let b=-1,v=Infinity;for(let i=Math.max(0,s);i<=Math.min(a.length-1,e);i++)if(a[i]!=null&&a[i]<v){v=a[i];b=i}return b}
const avgAt=(a,i,w)=>{const W=w==null?1:w;return gMean(a.slice(Math.max(0,i-W),i+W+1))};
/* いちばん大きく動いたところ：外れ値を避けて上位2%の値。そのコマも返す */
function peak(a,ok){let best=-1,bv=-Infinity;const vals=[];a.forEach((v,i)=>{if(v!=null&&(!ok||ok(i)))vals.push(v)});if(vals.length<3)return null;
 const q=gPct(vals,0.98);a.forEach((v,i)=>{if(v!=null&&(!ok||ok(i))&&Math.abs(v-q)<Math.abs(bv-q)){bv=v;best=i}});return {v:q,i:best}}
const legLen=p=>{const a=dst(p.R.hip,p.R.an),b=dst(p.L.hip,p.L.an);return a&&b?(a+b)/2:(a||b||null)};
function mScale(cl){const L=gPct(cl._pts.map(legLen),0.9);return L&&L>0.05?L:null}
/* 膝の内側への入り（前額面投影角 FPPA）：股関節‐膝‐足首の曲がり。膝が体の中心側へ入ると＋ */
function fppa(p,sd){const S=p[sd],H=S.hip,K=S.kn,A=S.an,m=mid(p.R.hip,p.L.hip);if(!H||!K||!A||!m)return null;
 // ももがカメラの方へ向いて短く写っている時（深くしゃがんだ・座った）は角度があてにならない
 if(dst(H,K)<0.4*dst(K,A))return null;
 const dev=angV(vec(H,K),vec(K,A));if(dev==null)return null;const dy=A.y-H.y;if(Math.abs(dy)<1e-4)return null;
 const lx=H.x+(A.x-H.x)*(K.y-H.y)/dy,d=K.x-lx,med=Math.sign(m.x-H.x)||1;return d*med>=0?dev:-dev}
/* すねの内側への傾き：足首から見て膝が体の中心側へ入ると＋。深くしゃがむ動き（ももが短く写る）で使う */
function shankIn(p,sd){const S=p[sd],K=S.kn,A=S.an,m=mid(p.R.hip,p.L.hip);if(!K||!A||!m)return null;const med=Math.sign(m.x-A.x)||1;return Math.atan2((K.x-A.x)*med,A.y-K.y)*D}
function trunkLat(p){const s=mid(p.R.sh,p.L.sh),h=mid(p.R.hip,p.L.hip);return s&&h?Math.atan2(s.x-h.x,h.y-s.y)*D:null}// ＋：画像の右へ
const toSide=(cl,v,sd)=>v==null?null:(cl.plus===sd?v:-v);// 画像の右向きの角度を、体の sd 側へ向かう角度に
const pelTilt=p=>p.R.hip&&p.L.hip?Math.atan2(p.R.hip.y-p.L.hip.y,Math.abs(p.R.hip.x-p.L.hip.x))*D:null;// ＋：右が低い
const footC=S=>{const a=[S.an,S.he,S.ft].filter(Boolean);return a.length?{x:gMean(a.map(q=>q.x)),y:gMean(a.map(q=>q.y))}:null};

/* ===== 3. 重心（身体部分係数：阿江ほか 1992 の日本人の値） ===== */
const BSP={m:{head:.069,trunk:.489,ua:.027,fa:.016,hand:.006,th:.110,sk:.051,ft:.011,cua:.529,cfa:.415,cth:.475,csk:.406,cft:.595},
 f:{head:.075,trunk:.457,ua:.026,fa:.015,hand:.006,th:.123,sk:.053,ft:.010,cua:.523,cfa:.423,cth:.458,csk:.410,cft:.594}};
function bsp(){const s=st.patient&&st.patient.sex;if(s==='m'||s==='f')return BSP[s];const o={};for(const k in BSP.m)o[k]=(BSP.m[k]+BSP.f[k])/2;return o}
function mCOM(p,o){const B=bsp(),sides=(o&&o.sides)||SIDES;let wx=0,wy=0,w=0;const add=(q,m)=>{if(q&&m){wx+=q.x*m;wy+=q.y*m;w+=m}};
 const S0=p[sides[0]],shm=sides[0]===sides[1]?S0.sh:mid(p.R.sh,p.L.sh)||p.R.sh||p.L.sh,hpm=sides[0]===sides[1]?S0.hip:mid(p.R.hip,p.L.hip)||p.R.hip||p.L.hip;
 if(!shm||!hpm)return null;
 const ear=sides[0]===sides[1]?S0.ear:mid(p.R.ear,p.L.ear);const head=o&&o.side?(ear&&p.nose?lerp(ear,p.nose,0.2):ear||p.nose):(p.nose||ear);
 add(head?lerp(head,shm,0.15):null,B.head);add(lerp(shm,hpm,0.5),B.trunk);
 for(const sd of sides){const S=p[sd];add(lerp(S.sh,S.el,B.cua),B.ua);add(lerp(S.el,S.wr,B.cfa),B.fa);add(S.wr,B.hand);add(lerp(S.hip,S.kn,B.cth),B.th);add(lerp(S.kn,S.an,B.csk),B.sk);add(S.he&&S.ft?lerp(S.he,S.ft,B.cft):S.an,B.ft)}
 return w>0.75?{x:wx/w,y:wy/w}:null}
/* 左右の足にかかる体重の割合（重心が両足のあいだのどこにあるか）。右足の割合 0〜1 */
function loadR(p,c){const fR=footC(p.R),fL=footC(p.L);if(!c||!fR||!fL)return null;const w=fL.x-fR.x;if(Math.abs(w)<0.02)return null;return clamp((fL.x-c.x)/w,0,1)}
/* 縦横の単位 → cm（身長が分からなければ160cmとして目安） */
function cmPer(L){const h=+(st.patient&&st.patient.height)||160;return L?h*0.49/L:null}

/* ===== 4. 検査の種類 ===== */
const SEQ_F=['気をつけで3秒立つ（重心を測ります）','両腕を横から真上まで上げる（バンザイ）','首を右へ倒す → 左へ倒す（肩は上げない）','体を右へ倒す → 左へ倒す（手は太ももの横をすべらせる）','右脚を横へ上げる → 左脚を横へ上げる（体は傾けない）','右脚を左脚の前へ交差させるように内側へ → 左脚も同じように（体は傾けない）'];
const SEQ_SEAT=['椅子に深く座り、膝を90°に曲げて3秒止まる（足が床から少し浮く高さだと測りやすい）','顔を右へ向ける → 左へ向ける（肩は動かさない）','右の足先を外へ開く → 内へ入れる（ももは動かさない）','左の足先を外へ開く → 内へ入れる'];
const seqS=sd=>['気をつけで3秒立つ（重心を測ります）',jp(sd)+'腕を前から真上まで上げる → 後ろへ引く',jp(sd)+'肘を曲げる → まっすぐ伸ばす（腕は体の横、手のひらは前）','下を向く → 上を向く','体を前にかがむ（膝は伸ばす）→ 後ろに反る',jp(sd)+'ももを上げる（膝は曲げる）→ '+jp(sd)+'脚を後ろへ伸ばす',jp(sd)+'のかかとをお尻へ近づける（手で足首を持ってもOK）',jp(sd)+'足を一歩前に出して膝を前へ（かかとは浮かさない）','つま先立ち'];
const MT={
 rom:{name:'可動域チェック',grp:'rom',sub:'正面・右横・左横・座って正面から撮って、関節の動く範囲と重心を測る',lim:60,fps:8,need:1,
  clips:[{k:'front',label:'正面から',view:'front'},{k:'sideR',label:'右横から',view:'side',sd:'R'},{k:'sideL',label:'左横から',view:'side',sd:'L'},{k:'seat',label:'座って正面から',view:'seat'}],
  tips:{front:['スマホを縦にして、胸の高さで2.5〜3m前に置く（両手を上げても指先まで入るように）','録画を始めたら、下の順に動かします。いちばん大きく動いたところで1秒止めてください'],
   sideR:['スマホを縦にして、体の右側の真横2.5〜3mに置く（腕を上げても、前にかがんでも入るように）','録画を始めたら、下の順に動かします。いちばん大きく動いたところで1秒止めてください'],
   sideL:['スマホを縦にして、体の左側の真横2.5〜3mに置く（腕を上げても、前にかがんでも入るように）','録画を始めたら、下の順に動かします。いちばん大きく動いたところで1秒止めてください'],
   seat:['背もたれのない椅子（または施術台の端）に座る。スマホを縦にして、ひざの高さで2m前に置く（頭から足先まで入るように）','録画を始めたら、下の順に動かします。いちばん大きく動いたところで1秒止めてください']},
  seq:{front:SEQ_F,sideR:seqS('R'),sideL:seqS('L'),seat:SEQ_SEAT}},
 squat:{name:'スクワット',grp:'sport',sub:'両脚でしゃがんで立つ（3〜5回）',lim:25,fps:15,
  clips:[{k:'front',label:'正面から',view:'front',req:1},{k:'side',label:'横から',view:'side'}],
  tips:{front:['スマホを縦にして、腰の高さで2.5〜3m前に置く（頭から足先まで入るように）','足を腰幅に開き、つま先は少し外向き。腕は胸の前で組む','録画を始めたら、ゆっくり3〜5回しゃがんで立つ（できるところまで）'],
   side:['体の真横2.5〜3mにスマホを置く（かかとからつま先まで入るように）','正面と同じように、ゆっくり3〜5回しゃがんで立つ']}},
 ssq:{name:'片脚スクワット',grp:'sport',sub:'片脚で浅くしゃがむ（左右3回ずつ）',lim:20,fps:15,need:1,
  clips:[{k:'R',label:'右脚で',view:'front',sd:'R'},{k:'L',label:'左脚で',view:'front',sd:'L'}],
  tips:{R:['スマホを縦にして、腰の高さで2.5〜3m前に置く','右脚で立ち、左足は床から浮かせる（膝を軽く曲げて後ろへ）。手は腰に','録画を始めたら、膝が少し曲がるくらいまで、ゆっくり3回しゃがんで戻る'],
   L:['スマホを縦にして、腰の高さで2.5〜3m前に置く','左脚で立ち、右足は床から浮かせる（膝を軽く曲げて後ろへ）。手は腰に','録画を始めたら、膝が少し曲がるくらいまで、ゆっくり3回しゃがんで戻る']}},
 land:{name:'ジャンプの着地',grp:'sport',sub:'台から降りて両足で着地',lim:10,fps:30,
  clips:[{k:'front',label:'正面から',view:'front',req:1},{k:'side',label:'横から',view:'side'}],
  tips:{front:['スマホを縦にして、腰の高さで3m前に置く（ジャンプしても頭が切れないように）','高さ20〜30cmの台に乗る（なければ、その場で真上にジャンプでもOK）','録画を始めたら、台から前に降りて両足で着地 → すぐ真上にジャンプして着地（10秒以内）'],
   side:['体の真横3mにスマホを置く','正面と同じように、台から降りて着地 → 真上にジャンプして着地']}},
 sts:{name:'椅子からの立ち上がり',grp:'adl',sub:'椅子から5回立って座る（できるだけ速く）',lim:30,fps:12,
  clips:[{k:'front',label:'正面から',view:'front',req:1}],
  tips:{front:['ひじ掛けのない椅子（座面の高さ40cmくらい）を用意する','スマホを縦にして、椅子の正面2.5〜3mに置く（立った時も全身が入るように）','腕は胸の前で組み、録画を始めて「はじめ」の合図で、できるだけ速く5回立って座る（立つ時は膝と腰をしっかり伸ばす）']}},
 stand:{name:'片脚立ち',grp:'adl',sub:'目を開けて片脚で立つ（左右）',lim:40,fps:10,need:1,
  clips:[{k:'R',label:'右脚で',view:'front',sd:'R'},{k:'L',label:'左脚で',view:'front',sd:'L'}],
  tips:{R:['スマホを縦にして、腰の高さで2.5〜3m前に置く','手は腰に当て、目を開けたまま前を見る','録画を始めたら、左足を床から5cmほど上げて右脚で立つ。足がついたら、または30秒たったら録画を止める（そばで見守ってください）'],
   L:['スマホを縦にして、腰の高さで2.5〜3m前に置く','手は腰に当て、目を開けたまま前を見る','録画を始めたら、右足を床から5cmほど上げて左脚で立つ。足がついたら、または30秒たったら録画を止める（そばで見守ってください）']}}
};
const MGRP=[['rom','可動域と重心','関節がどこまで動くか、体重がどこにかかっているか'],['adl','日常生活動作','立つ・座る・バランス'],['sport','スポーツ動作','しゃがむ・片脚・着地（膝のケガの予防に）']];

/* ===== 5. 判定の目安 ===== */
const MS={
 shAbd:{l:'肩の外転（横から上げる）',u:'°',ref:180,good:160,bad:140,hi:1,rom:1,ex:['wall','pecS','towel']},
 shFlex:{l:'肩の屈曲（前から上げる）',u:'°',ref:180,good:160,bad:140,hi:1,rom:1,ex:['wall','towel','openbook']},
 shExt:{l:'肩の伸展（後ろへ引く）',u:'°',ref:50,good:45,bad:30,hi:1,rom:1,ex:['pecS']},
 neckLat:{l:'首の側屈（横に倒す）',u:'°',ref:50,good:40,bad:30,hi:1,rom:1,ex:['neckSide']},
 neckFlex:{l:'首の前屈（下を向く）',u:'°',ref:60,good:50,bad:35,hi:1,rom:1,ex:['neckS']},
 neckExt:{l:'首の後屈（上を向く）',u:'°',ref:50,good:45,bad:30,hi:1,rom:1,ex:['chin','towel']},
 trunkLat:{l:'体の側屈（横に倒す）',u:'°',ref:50,good:30,bad:20,hi:1,rom:1,ex:['sideS']},
 trunkFlex:{l:'体の前屈（股関節を含む）',u:'°',ref:null,good:90,bad:60,hi:1,rom:1,ex:['hamS','calfS']},
 trunkExt:{l:'体の後屈（後ろに反る）',u:'°',ref:30,good:25,bad:15,hi:1,rom:1,ex:['psoasS','towel']},
 hipFlex:{l:'股関節の屈曲（ももを上げる）',u:'°',ref:125,good:95,bad:75,hi:1,rom:1,ex:['hamS','kneeup']},
 hipExt:{l:'股関節の伸展（脚を後ろへ）',u:'°',ref:15,good:15,bad:8,hi:1,rom:1,ex:['psoasS','bridge']},
 hipAbd:{l:'股関節の外転（脚を横へ）',u:'°',ref:45,good:35,bad:25,hi:1,rom:1,ex:['addS','clam']},
 hipAdd:{l:'股関節の内転（脚を内側へ）',u:'°',ref:20,good:15,bad:10,hi:1,rom:1,ex:['itbS','sideS']},
 hipIR:{l:'股関節の内旋（座って足先を外へ）',u:'°',ref:45,good:35,bad:25,hi:1,rom:1,ex:['glutS','hipRot']},
 hipER:{l:'股関節の外旋（座って足先を内へ）',u:'°',ref:45,good:35,bad:25,hi:1,rom:1,ex:['addS','hipRot']},
 elbowFlex:{l:'肘の屈曲（曲げる）',u:'°',ref:145,good:135,bad:120,hi:1,rom:1,ex:['elbS']},
 elbowExt:{l:'肘の伸展（伸ばす）',u:'°',ref:5,good:-5,bad:-15,hi:1,rom:1,ex:['elbS']},
 neckRot:{l:'首の回旋（横を向く）',u:'°',ref:60,good:55,bad:40,hi:1,rom:1,ex:['neckRot']},
 shER:{l:'肩の外旋（角度計）',u:'°',ref:60,good:55,bad:40,hi:1,rom:1,man:1,ex:['shRot','pecS']},
 shIR:{l:'肩の内旋（角度計）',u:'°',ref:80,good:70,bad:50,hi:1,rom:1,man:1,ex:['shRot']},
 trunkRot:{l:'体の回旋（角度計）',u:'°',ref:40,good:35,bad:25,hi:1,rom:1,man:1,ex:['openbook']},
 kneeFlex:{l:'膝の屈曲（かかとをお尻へ）',u:'°',ref:130,good:115,bad:95,hi:1,rom:1,ex:['quadS']},
 ankDF:{l:'足首の背屈（すねを前へ倒す）',u:'°',ref:20,good:20,bad:10,hi:1,rom:1,ex:['calfS']},
 ankPF:{l:'足首の底屈（つま先立ち）',u:'°',ref:45,good:35,bad:25,hi:1,rom:1,ex:['calfR']},
 loadLR:{l:'体重のかかり方（左右・推定）',u:'%',good:5,bad:10,ex:['shift']},
 comAP:{l:'重心の前後の位置（推定）',u:'%',info:1},
 kneeIn:{l:'膝の内側への入り（ニーイン）',u:'°',good:8,bad:15,ex:['clam','squatK','sls']},
 trunkSide:{l:'上半身の横への傾き',u:'°',good:3,bad:6,ex:['deadbug','sideS']},
 pelDrop:{l:'骨盤の落ち込み',u:'°',good:4,bad:7,ex:['clam','sls','sidewalk']},
 pelTilt:{l:'骨盤の左右の傾き',u:'°',good:3,bad:5,ex:['shift','sideS']},
 depth:{l:'しゃがむ深さ（膝の曲がり）',u:'°',good:90,bad:60,hi:1,ex:['calfS','hamS']},
 lean:{l:'上半身とすねの傾きの差',u:'°',good:10,bad:20,ex:['calfS','squatK']},
 heel:{l:'かかとの浮き',u:'',flag:1,ex:['calfS']},
 sym:{l:'左右の足の着地のずれ',u:'秒',good:0.04,bad:0.1,dec:2,ex:['shift','landsoft']},
 icFlex:{l:'着地の瞬間の膝の曲がり',u:'°',good:30,bad:15,hi:1,ex:['landsoft']},
 absorb:{l:'着地後に膝が曲がる量',u:'°',good:45,bad:30,hi:1,ex:['landsoft','squatK']},
 trunkAbs:{l:'着地後に上半身が前へ倒れる量',u:'°',good:5,bad:0,hi:1,ex:['landsoft']},
 stsTime:{l:'5回立ち上がりにかかった時間',u:'秒',good:10,bad:12,dec:1,ex:['chairst','bridge']},
 holdTime:{l:'片脚で立っていられた時間',u:'秒',good:30,bad:15,hi:1,dec:1,ex:['sls']},
 sway:{l:'重心の揺れ（左右の幅・推定）',u:'cm',good:3,bad:6,dec:1,ex:['sls']}
};
const MXT={
 shAbd:'腕を横から上げられる範囲です。小さいと、肩甲骨・胸の筋肉の硬さや、肩の痛みをかばう動きが考えられます。',
 shFlex:'腕を前から上げられる範囲です。背中（胸椎）の丸まりや、肩甲骨の動きの悪さで小さくなります。',
 shExt:'腕を後ろへ引ける範囲です。胸の前・肩の前の筋肉の硬さで小さくなります。',
 neckLat:'首を横に倒せる範囲です。首の横の筋肉の硬さで小さくなります。',
 neckRot:'横を向ける範囲です（カメラ1台で測った目安）。首の横・後ろの筋肉の硬さや、首の関節の動きの悪さで小さくなります。',
 elbowFlex:'肘を曲げられる範囲です。腕の後ろの筋肉の硬さや、以前のけが（骨折・脱臼）の影響で小さくなります。',
 elbowExt:'肘をまっすぐ伸ばせるかです。マイナスは伸びきらない角度、プラスは反りすぎ（過伸展）です。',
 hipAdd:'脚を内側へ動かせる範囲です。お尻の横〜太ももの外側の筋肉の硬さで小さくなります。',
 hipIR:'股関節を内側へねじる範囲です（座って足先を外へ開く）。お尻の奥の筋肉の硬さで小さくなり、腰や膝の負担につながりやすいポイントです。',
 hipER:'股関節を外側へねじる範囲です（座って足先を内へ入れる）。内ももや股関節の前の硬さで小さくなります。',
 shER:'肩を外へねじる範囲です（先生が角度計で測った値）。胸の前・肩の前の硬さで小さくなります。',
 shIR:'肩を内へねじる範囲です（先生が角度計で測った値）。肩の後ろの硬さで小さくなり、投球や結帯動作に関わります。',
 trunkRot:'体をひねる範囲です（先生が角度計で測った値）。胸椎の硬さで小さくなりやすいポイントです。',
 neckFlex:'下を向ける範囲です。首の後ろの筋肉の硬さで小さくなります。',
 neckExt:'上を向ける範囲です。首の前の筋肉の硬さや、背中の丸まりで小さくなります。',
 trunkLat:'体を横に倒せる範囲です。わき腹・腰の横の筋肉の硬さで小さくなります。',
 trunkFlex:'前にかがんだ時の体の倒れです（股関節の動きを含みます）。太もも裏・腰・ふくらはぎの硬さで小さくなります。',
 trunkExt:'後ろに反れる範囲です。股関節の前・お腹の筋肉の硬さで小さくなります。',
 hipFlex:'ももを上げられる範囲です。立ったまま自分で上げた値なので、仰向けで測る基準値より小さく出ます。',
 hipExt:'脚を後ろへ伸ばせる範囲です。股関節の前（腸腰筋）の硬さで小さくなり、反り腰の原因にもなります。',
 hipAbd:'脚を横に開ける範囲です。内ももの筋肉の硬さで小さくなります。',
 kneeFlex:'膝を曲げられる範囲です。太もも前の筋肉の硬さや、膝の腫れで小さくなります。',
 ankDF:'すねを前へ倒せる（足首を曲げられる）範囲です。ふくらはぎが硬いと小さくなり、しゃがむ・階段・着地の負担が膝や腰に移ります。',
 ankPF:'つま先立ちで足首を伸ばせる範囲です。',
 loadLR:'立った時に、体重が左右どちらの足に多くかかっているかの推定です（重心が両足のあいだのどこにあるか）。',
 comAP:'立った時の重心が、足のどのあたりの真上にあるかの推定です（かかと0%・つま先100%）。足首の少し前（かかとから4割前後）が一般的です。',
 kneeIn:'膝がつま先より内側に入る動きです。膝の内側・お皿まわりの痛みや、前十字靱帯のケガにつながりやすい動きとされています。',
 trunkSide:'動きの中で上半身が横に倒れる量です。お尻の横の筋肉の弱さを、上半身を倒してかばっていることがあります。',
 pelDrop:'片脚で支えた時に、反対側の骨盤が下がる量です。お尻の横の筋肉（中殿筋）の弱さのサインです。',
 pelTilt:'しゃがんだ時の骨盤の左右の傾きです。左右どちらかの脚に頼っている時に大きくなります。',
 depth:'いちばん深くしゃがんだ時の膝の曲がりです。',
 lean:'しゃがんだ時の上半身とすねの傾きの差です。差が大きいと、太もも前か腰に負担がかたよります。足首の硬さが関係することが多い動きです。',
 heel:'しゃがんだ時にかかとが床から浮く動きです。ふくらはぎ・足首の硬さのサインです。',
 sym:'左右の足が床につくタイミングの差です。片脚で先に着地すると、その脚に衝撃が集まります。',
 icFlex:'足が床についた瞬間の膝の曲がりです。膝が伸びたまま着地すると、衝撃が膝に集まりやすくなります。',
 absorb:'着地してから膝がさらに曲がる量です。少ないと「かたい着地」になり、膝への負担が大きくなります。',
 trunkAbs:'着地してから上半身が前へ倒れる量です。上半身が起きたままの着地は膝への負担が大きいとされています。',
 stsTime:'椅子から5回立ち上がるのにかかった時間です。脚の筋力と、転びやすさの目安になります。',
 holdTime:'目を開けたまま片脚で立っていられた時間です。バランスと、転びやすさの目安になります。',
 sway:'片脚で立っている間の、重心の左右の揺れの幅（推定）です。'
};
const MSO={};// 学習機能で反映した基準値の上書き（learn.js が入れる）
function mSpec(key,test){const s=Object.assign({},MS[key]||{});const a=(st.patient&&st.patient.ageBand)||'';
 if(key==='kneeIn'&&(test==='ssq'||test==='land'))Object.assign(s,{good:10,bad:16});
 if(key==='kneeIn'&&test==='squat')Object.assign(s,{good:5,bad:10,shank:1});
 if(key==='trunkSide'&&(test==='ssq'||test==='land'))Object.assign(s,{good:5,bad:10});
 if(key==='stsTime'){const n={'60代':11.4,'70代':12.6,'80代以上':14.8}[a];if(n)Object.assign(s,{good:n,bad:15,age:a})}
 if(key==='holdTime'&&(a==='70代'||a==='80代以上'))Object.assign(s,{good:20});
 if(key==='cs30Reps'){const t=typeof cs30Row==='function'?cs30Row():null;if(t)Object.assign(s,{good:t[2],bad:t[3],age:a});else s.info=1}
 if(key==='heelReps'){const n=parseInt(a)||0;if(n>=60)Object.assign(s,{good:12,bad:6,age:a});else if(!n)s.info=1}
 // 学習機能で先生が反映した基準値（年代・性別の条件つき）
 const sx=st.patient&&st.patient.sex;(MSO[key]||[]).forEach(o=>{const w=o.when||{};if((!w.age||w.age===a)&&(!w.sex||w.sex===sx)){Object.assign(s,o.set);if(s.info&&(o.set.good!=null))delete s.info}});
 return s}
function mJudge(v,s){if(v==null||s.info)return null;if(s.flag)return v?'wn':'ok';if(s.hi)return v>=s.good?'ok':v>=s.bad?'wn':'ng';return v<=s.good?'ok':v<=s.bad?'wn':'ng'}
function mScore(v,s){if(v==null||s.info||s.flag)return null;const g=s.good,b=s.bad,r=Math.abs(b-g)||1,x=s.hi?(g-v)/r:(v-g)/r;if(x<=0)return 100;if(x<=1)return Math.round(100-40*x);return Math.max(20,Math.round(60-40*(x-1)))}
function row(test,key,side,val,extra){const s=mSpec(key,test),d=s.dec==null?1:Math.pow(10,s.dec);const r={key,side:side||null,val:val==null?null:Math.round(val*d)/d};r.st=mJudge(r.val,s);r.sc=mScore(r.val,s);if(extra)Object.assign(r,extra);return r}
const mFmt=(r,s)=>{s=s||MS[r.key]||{};if(r.val==null)return '-';if(s.flag)return r.val?'あり':'なし';const d=s.dec==null?0:s.dec;return (d?r.val.toFixed(d):String(Math.round(r.val)))+(s.u||'')};
const newRes=()=>({ok:false,warn:[],rows:[],kf:[]});
const fail=(r,w)=>{r.warn.push(w);return r};
/* 決めのコマ：画像に描く線の指定 */
const KN=sd=>({line:[[sd,'hip'],[sd,'kn'],[sd,'an']],dash:[[sd,'hip'],[sd,'an']],at:[sd,'kn']});
const TR=()=>({line:[['mid','hip'],['mid','sh']],ref:'v',at:['mid','sh']});
const PL=()=>({line:[['R','hip'],['L','hip']],ref:'h',at:['mid','hip']});

/* ===== 6. 可動域：正面 ===== */
function quietFront(cl,ex){// 気をつけの場面（最初の、腕を下ろしてまっすぐ立っているところ）
 const n=cl._pts.length,ok=i=>ex.eR[i]!=null&&ex.eR[i]<35&&ex.eL[i]!=null&&ex.eL[i]<35&&Math.abs(ex.tl[i]||0)<5&&(ex.aR[i]==null||ex.aR[i]<15)&&(ex.aL[i]==null||ex.aL[i]<15);
 const segs=mSegs(Array.from({length:n},(_,i)=>ok(i)?1:null),v=>v,Math.max(3,Math.round(fpsOf(cl)*0.8)),1);return segs.length?segs[0]:null}
function aRomFront(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts;if(!mScale(cl))return fail(r,'体がうまく写っていません。頭から足先まで入るように、正面から撮ってください');
 const elev=sd=>mSig(cl,p=>{const S=p[sd];return angV(vec(S.sh,S.hip),vec(S.sh,S.el||S.wr))});
 const eR=elev('R'),eL=elev('L');
 // 首：両耳（なければ両目）の線と両肩の線の傾きの差。＋＝右へ倒した
 const tilt=(a,b)=>a&&b?Math.atan2(a.y-b.y,Math.abs(a.x-b.x))*D:null;
 const nk=mSig(cl,p=>{const e=p.R.ear&&p.L.ear?[p.R.ear,p.L.ear]:p.R.eye&&p.L.eye?[p.R.eye,p.L.eye]:null;const t1=e?tilt(e[0],e[1]):null,t2=tilt(p.R.sh,p.L.sh);return t1!=null&&t2!=null?t1-t2:null});
 const tl=mSig(cl,p=>trunkLat(p)),tR=tl.map(v=>toSide(cl,v,'R'));
 // 股関節の外転：骨盤の線に直角な下向きと、ももの線の角度。膝が外へ開くと＋
 const abd=sd=>mSig(cl,p=>{const H=p[sd].hip,K=p[sd].kn,O=p[op(sd)].hip;if(!H||!K||!O)return null;const u=vec(O,H);let pd={x:-u.y,y:u.x};if(pd.y<0)pd={x:u.y,y:-u.x};const a=angV(pd,vec(H,K));if(a==null)return null;const lat=(K.x-H.x)*(H.x-O.x)>0;return lat?a:-a});
 const aR=abd('R'),aL=abd('L');
 const add=(key,sd,pk,cap,mark)=>{if(!pk||pk.i<0)return;r.rows.push(row(test,key,sd,pk.v));r.kf.push({i:pk.i,cap:cap+' '+f0(pk.v)+'°',key,side:sd,marks:[Object.assign({st:mJudge(pk.v,mSpec(key,test)),lab:f0(pk.v)+'°'},mark)]})};
 const arm=sd=>({line:[[sd,'hip'],[sd,'sh'],[sd,'el'],[sd,'wr']],at:[sd,'el']});
 // 両腕のバンザイは、両方がいちばん上がったコマを1枚に
 const pR=peak(eR),pL=peak(eL);
 if(pR)r.rows.push(row(test,'shAbd','R',pR.v));if(pL)r.rows.push(row(test,'shAbd','L',pL.v));
 if(pR||pL){const s=eR.map((v,i)=>v!=null&&eL[i]!=null?v+eL[i]:null),pk=peak(s);if(pk&&pk.i>=0)r.kf.push({i:pk.i,cap:'肩の外転 右 '+f0(pR&&pR.v)+'°・左 '+f0(pL&&pL.v)+'°',key:'shAbd',marks:[Object.assign({st:pR?mJudge(pR.v,mSpec('shAbd',test)):null,lab:'右 '+f0(pR&&pR.v)+'°'},arm('R')),Object.assign({st:pL?mJudge(pL.v,mSpec('shAbd',test)):null,lab:'左 '+f0(pL&&pL.v)+'°'},arm('L'))]})}
 const head=()=>({line:[['R','ear'],['L','ear']],ref:'h',at:['mid','ear']});
 add('neckLat','R',peak(nk),'首を右へ倒す',head());add('neckLat','L',peak(nk.map(v=>v==null?null:-v)),'首を左へ倒す',head());
 add('trunkLat','R',peak(tR),'体を右へ倒す',TR());add('trunkLat','L',peak(tR.map(v=>v==null?null:-v)),'体を左へ倒す',TR());
 add('hipAbd','R',peak(aR),'右脚を横へ',KN('R'));add('hipAbd','L',peak(aL),'左脚を横へ',KN('L'));
 add('hipAdd','R',peak(aR.map(v=>v==null?null:-v)),'右脚を内側へ',KN('R'));add('hipAdd','L',peak(aL.map(v=>v==null?null:-v)),'左脚を内側へ',KN('L'));
 // 重心（気をつけの場面）
 const q=quietFront(cl,{eR,eL,tl,aR,aL});
 if(q){const sh=[];for(let i=q[0];i<=q[1];i++){const p=P[i],c=mCOM(p),l=loadR(p,c);if(l!=null)sh.push(l)}const pr=gMed(sh);
  if(pr!=null){const hv=pr>=0.5?'R':'L',off=Math.abs(pr-0.5)*100,i=Math.round((q[0]+q[1])/2);r.rows.push(row(test,'loadLR',hv,off,{pR:Math.round(pr*100)}));
   r.kf.push({i,cap:'立った姿勢の重心（推定）',key:'loadLR',marks:[{com:1,st:mJudge(off,mSpec('loadLR',test)),lab:'右 '+Math.round(pr*100)+'%・左 '+(100-Math.round(pr*100))+'%'}]})}}
 else r.warn.push('最初の「気をつけ」の場面が見つからなかったため、重心は測れませんでした（録画を始めたら3秒止まってから動いてください）');
 r.ok=r.rows.length>0;if(!r.ok)r.warn.push('動きを読み取れませんでした。全身が入るように撮り直してください');return r}

/* ===== 7. 可動域：横から ===== */
function aRomSide(cl,test,want){mPrep(cl,'side');const r=newRes(),P=cl._pts,n=P.length;if(!mScale(cl))return fail(r,'体がうまく写っていません。頭から足先まで入るように、真横から撮ってください');
 const N=cl.near||want||'R';const upright=i=>tF[i]!=null&&Math.abs(tF[i])<20;if(want&&cl.near&&cl.near!==want)r.warn.push(jp(want)+'横からの動画ですが、'+jp(cl.near)+'側がカメラに近いようです。'+jp(cl.near)+'側として測りました');
 const S=p=>p[p.near||N];
 // 体の向き（つま先の向き）
 const dir=Math.sign(gMed(P.map(p=>{const s=S(p);return s.ft&&s.he?s.ft.x-s.he.x:null}))||gMed(P.map(p=>{const s=S(p);return p.nose&&s.ear?p.nose.x-s.ear.x:null}))||1);
 const tF=mSig(cl,p=>{const s=S(p);return s.sh&&s.hip?Math.atan2(dir*(s.sh.x-s.hip.x),s.hip.y-s.sh.y)*D:null});// 体の前への倒れ
 const shA=mSig(cl,p=>{const s=S(p),a=sgnAng(vec(s.sh,s.hip),vec(s.sh,s.el||s.wr));if(a==null)return null;let v=-dir*a;if(v<-110)v+=360;return v});// ＋前・－後ろ
 const hipA=mSig(cl,p=>{const s=S(p),a=sgnAng(vec(s.sh,s.hip),vec(s.hip,s.kn));return a==null?null:-dir*a});// ＋：ももが前
 const knF=mSig(cl,p=>{const s=S(p),a=angV(vec(s.kn,s.hip),vec(s.kn,s.an));return a==null?null:180-a});
 const ank=mSig(cl,p=>{const s=S(p),a=angV(vec(s.an,s.kn),vec(s.he,s.ft));return a==null?null:90-a});// ＋背屈
 const hd=mSig(cl,p=>{const s=S(p);if(!s.ear||!p.nose||!s.sh||!s.hip)return null;const a=sgnAng(vec(s.hip,s.sh),vec(s.ear,p.nose));return a==null?null:dir*a});// ＋下を向く
 // 気をつけの場面
 const qok=i=>tF[i]!=null&&Math.abs(tF[i])<8&&shA[i]!=null&&Math.abs(shA[i])<30&&(knF[i]==null||knF[i]<15)&&(hipA[i]==null||Math.abs(hipA[i])<15);
 const qs=mSegs(Array.from({length:n},(_,i)=>qok(i)?1:null),v=>v,Math.max(3,Math.round(fpsOf(cl)*0.8)),1),q=qs.length?qs[0]:null;
 const base=a=>{if(!q)return null;return gMed(a.slice(q[0],q[1]+1))};
 const hd0=base(hd),an0=base(ank);
 const add=(key,sd,pk,cap,mark)=>{if(!pk||pk.i<0)return;r.rows.push(row(test,key,sd,pk.v));r.kf.push({i:pk.i,near:P[pk.i].near||N,cap:cap+' '+f0(pk.v)+'°',key,side:sd,marks:[Object.assign({st:mJudge(pk.v,mSpec(key,test)),lab:f0(pk.v)+'°'},mark)]})};
 const J=j=>['near',j];
 add('shFlex',N,peak(shA),jp(N)+'肩の屈曲',{line:[J('hip'),J('sh'),J('el'),J('wr')],at:J('el')});
 add('shExt',N,peak(shA.map(v=>v==null||v>0?null:-v)),jp(N)+'肩の伸展',{line:[J('hip'),J('sh'),J('el'),J('wr')],at:J('el')});
 // 肘：腕を体の横に下ろしている場面だけで測る（肩を上げている時やかかとを持つ時の肘は使わない）
 const elF=mSig(cl,p=>{const s=S(p),a=angV(vec(s.el,s.sh),vec(s.el,s.wr));return a==null?null:180-a}),hang=i=>shA[i]!=null&&Math.abs(shA[i])<35&&upright(i);
 const elOK=i=>{if(!hang(i))return false;const s=S(P[i]);return !!(s.wr&&s.el&&s.wr.y<s.el.y)};// 曲げた時は手が肘より上にくる
 add('elbowFlex',N,peak(elF,elOK),jp(N)+'肘の屈曲',{line:[J('sh'),J('el'),J('wr')],at:J('el')});
 add('elbowExt',N,peak(elF.map(v=>v==null?null:-v),hang),jp(N)+'肘の伸展',{line:[J('sh'),J('el'),J('wr')],at:J('el')});
 if(hd0!=null){add('neckFlex',null,peak(hd.map(v=>v==null?null:v-hd0)),'首の前屈',{line:[J('sh'),J('ear'),['nose']],at:J('ear')});add('neckExt',null,peak(hd.map(v=>v==null?null:hd0-v)),'首の後屈',{line:[J('sh'),J('ear'),['nose']],at:J('ear')})}
 add('trunkFlex',null,peak(tF),'体の前屈',{line:[J('hip'),J('sh')],ref:'v',at:J('sh')});
 add('trunkExt',null,peak(tF.map(v=>v==null?null:-v)),'体の後屈',{line:[J('hip'),J('sh')],ref:'v',at:J('sh')});
 add('hipFlex',N,peak(hipA,upright),jp(N)+'股関節の屈曲',{line:[J('sh'),J('hip'),J('kn')],at:J('hip')});
 add('hipExt',N,peak(hipA.map(v=>v==null?null:-v),upright),jp(N)+'股関節の伸展',{line:[J('sh'),J('hip'),J('kn')],at:J('hip')});
 add('kneeFlex',N,peak(knF),jp(N)+'膝の屈曲',{line:[J('hip'),J('kn'),J('an')],at:J('kn')});
 const a0=an0==null?0:an0,L=mScale(cl);
 // 足首は、足が床についている場面だけで測る（脚を上げている時は足首の向きが自由になるため）
 const toeY=mSig(cl,p=>{const s=S(p);return s.ft?s.ft.y:null},0),heY=mSig(cl,p=>{const s=S(p);return s.he?s.he.y:null},0),fT=gPct(toeY,0.95),fH=gPct(heY,0.95);
 const toeDown=i=>toeY[i]!=null&&fT!=null&&toeY[i]>=fT-0.03*L,flat=i=>toeDown(i)&&heY[i]!=null&&fH!=null&&heY[i]>=fH-0.03*L;
 add('ankDF',N,peak(ank.map(v=>v==null?null:v-a0),flat),jp(N)+'足首の背屈',{line:[J('kn'),J('an'),J('he'),J('ft')],at:J('an')});
 add('ankPF',N,peak(ank.map(v=>v==null?null:a0-v),toeDown),jp(N)+'足首の底屈',{line:[J('kn'),J('an'),J('he'),J('ft')],at:J('an')});
 if(!q){r.warn.push('最初の「気をつけ」の場面が見つからなかったため、首と足首は基準の姿勢から測れず、重心も測れませんでした');}
 else{const ap=[];for(let i=q[0];i<=q[1];i++){const p=P[i],s=S(p),c=mCOM(p,{sides:[p.near||N,p.near||N],side:1});if(c&&s.he&&s.ft){const L=dir*(s.ft.x-s.he.x);if(L>0.01)ap.push(dir*(c.x-s.he.x)/L*100)}}
  const v=gMed(ap);if(v!=null){const i=Math.round((q[0]+q[1])/2);r.rows.push(row(test,'comAP',null,v,{from:N}));r.kf.push({i,near:P[i].near||N,cap:'立った姿勢の重心（前後・推定）',key:'comAP',marks:[{com:1,side:1,lab:'かかとから '+Math.round(v)+'%'}]})}}
 r.dir=dir;r.near=N;r.ok=r.rows.length>0;if(!r.ok)r.warn.push('動きを読み取れませんでした。全身が入るように、真横から撮り直してください');return r}

/* ===== 8. 動作テスト ===== */
function bottoms(cl,hy,th,minS,rel){const base=gPct(hy,0.1);if(base==null)return {base:null,reps:[]};const f=fpsOf(cl);
 if(rel){const top=gPct(hy,0.95);if(top!=null)th=Math.max(th,rel*(top-base))}// 小さな揺れを1回と数えないよう、しゃがんだ深さの割合でも区切る
 const segs=mSegs(hy,v=>v>base+th,Math.max(2,Math.round(f*(minS||0.3))),Math.round(f*0.2));return {base,reps:segs.map(([s,e])=>argMax(hy,s,e)).filter(i=>i>=0)}}
function aSquatFront(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。頭から足先まで入るように、正面から撮ってください');
 const hy=mSig(cl,p=>{const m=mid(p.R.hip,p.L.hip);return m?m.y/L:null}),{reps}=bottoms(cl,hy,0.15);
 if(!reps.length)return fail(r,'しゃがむ動きが見つかりませんでした。正面から、3〜5回しゃがんで立つところを撮ってください');
 const kR=mSig(cl,p=>shankIn(p,'R')),kL=mSig(cl,p=>shankIn(p,'L')),tl=mSig(cl,p=>trunkLat(p)),pt=mSig(cl,p=>pelTilt(p)),ld=mSig(cl,p=>loadR(p,mCOM(p)));
 const M=a=>gMed(reps.map(i=>avgAt(a,i)));
 const vR=M(kR),vL=M(kL),vT=M(tl.map(v=>toSide(cl,v,'R'))),vP=M(pt),vLd=M(ld);
 r.rows.push(row(test,'kneeIn','R',vR),row(test,'kneeIn','L',vL));
 if(vLd!=null){const hv=vLd>=0.5?'R':'L';r.rows.push(row(test,'loadLR',hv,Math.abs(vLd-0.5)*100,{pR:Math.round(vLd*100)}))}
 if(vT!=null)r.rows.push(row(test,'trunkSide',vT>=0?'R':'L',Math.abs(vT)));
 if(vP!=null)r.rows.push(row(test,'pelTilt',vP>=0?'R':'L',Math.abs(vP),{low:1}));
 const worst=reps.reduce((b,i)=>{const v=Math.max(kR[i]||-99,kL[i]||-99);return v>b.v?{i,v}:b},{i:reps[0],v:-99}).i;
 const sR=mJudge(vR,mSpec('kneeIn',test)),sL=mJudge(vL,mSpec('kneeIn',test));
 const SH=sd=>({line:[[sd,'an'],[sd,'kn']],ref:'v',at:[sd,'kn']});
 r.kf.push({i:worst,cap:'いちばん深くしゃがんだところ',key:'kneeIn',marks:[Object.assign({st:sR,lab:'右 '+f0(kR[worst])+'°'},SH('R')),Object.assign({st:sL,lab:'左 '+f0(kL[worst])+'°'},SH('L')),ld[worst]!=null?{com:1,lab:'右 '+Math.round(ld[worst]*100)+'%・左 '+(100-Math.round(ld[worst]*100))+'%'}:null].filter(Boolean)});
 r.reps=reps.length;r.ok=true;return r}
function aSquatSide(cl,test){mPrep(cl,'side');const r=newRes(),P=cl._pts,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。真横から、頭から足先まで入るように撮ってください');
 const N=cl.near||'R',S=p=>p[p.near||N];const dir=Math.sign(gMed(P.map(p=>{const s=S(p);return s.ft&&s.he?s.ft.x-s.he.x:null}))||1);
 const hy=mSig(cl,p=>{const s=S(p);return s.hip?s.hip.y/L:null}),{reps}=bottoms(cl,hy,0.15);
 if(!reps.length)return fail(r,'しゃがむ動きが見つかりませんでした。真横から、3〜5回しゃがんで立つところを撮ってください');
 const knF=mSig(cl,p=>{const s=S(p),a=angV(vec(s.kn,s.hip),vec(s.kn,s.an));return a==null?null:180-a});
 const tF=mSig(cl,p=>{const s=S(p);return s.sh&&s.hip?Math.atan2(dir*(s.sh.x-s.hip.x),s.hip.y-s.sh.y)*D:null});
 const sk=mSig(cl,p=>{const s=S(p);return s.kn&&s.an?Math.atan2(dir*(s.kn.x-s.an.x),s.an.y-s.kn.y)*D:null});
 const heY=mSig(cl,p=>{const s=S(p);return s.he?s.he.y:null}),fl=gMed(P.map(p=>{const s=S(p);return dst(s.he,s.ft)}));
 const deep=reps.reduce((b,i)=>knF[i]!=null&&knF[i]>(knF[b]||-1)?i:b,reps[0]);
 const dep=gMed(reps.map(i=>avgAt(knF,i))),ln=gMed(reps.map(i=>{const a=avgAt(tF,i),b=avgAt(sk,i);return a!=null&&b!=null?a-b:null}));
 r.rows.push(row(test,'depth',N,dep));if(ln!=null)r.rows.push(row(test,'lean',null,Math.abs(ln),{dir:ln>=0?'trunk':'shin'}));
 const hb=gPct(heY,0.9);if(hb!=null&&fl){const lift=(hb-avgAt(heY,deep))/fl;r.rows.push(row(test,'heel',null,lift>0.2?1:0))}
 const c=mCOM(P[deep],{sides:[N,N],side:1}),s=S(P[deep]);let ap=null;if(c&&s.he&&s.ft){const Lf=dir*(s.ft.x-s.he.x);if(Lf>0.01)ap=dir*(c.x-s.he.x)/Lf*100}
 if(ap!=null)r.rows.push(row(test,'comAP',null,ap,{from:N,squat:1}));
 const J=j=>['near',j];
 r.kf.push({i:deep,near:P[deep].near||N,cap:'いちばん深くしゃがんだところ',key:'depth',marks:[{line:[J('hip'),J('kn'),J('an')],at:J('kn'),st:mJudge(dep,mSpec('depth',test)),lab:'膝 '+f0(knF[deep])+'°'},{line:[J('hip'),J('sh')],ref:'v',at:J('sh'),lab:'上半身 '+f0(tF[deep])+'°'},{line:[J('an'),J('kn')],ref:'v',at:J('an'),lab:'すね '+f0(sk[deep])+'°'},ap!=null?{com:1,side:1,lab:'重心 かかとから'+Math.round(ap)+'%'}:null].filter(Boolean)});
 r.near=N;r.reps=reps.length;r.ok=true;return r}
function stanceOf(cl,L){const d=gMed(cl._pts.map(p=>p.R.an&&p.L.an?(p.R.an.y-p.L.an.y)/L:null));return d==null?null:{sd:d>0?'R':'L',gap:Math.abs(d)}}
function aSSQ(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。正面から全身が入るように撮ってください');
 const so=stanceOf(cl,L);let sd=cl.v;if(so&&so.gap>0.04){if(so.sd!==cl.v)r.warn.push('「'+jp(cl.v)+'脚で」の動画ですが、'+jp(so.sd)+'脚で立っているようです。'+jp(so.sd)+'脚として分析しました');sd=so.sd}
 else r.warn.push('上げた足が低く、どちらの脚で立っているか分かりにくい動画でした');
 const sw=op(sd),hy=mSig(cl,p=>{const h=p[sd].hip;return h?h.y/L:null}),{reps}=bottoms(cl,hy,0.05,0.3,0.45);
 if(!reps.length)return fail(r,'しゃがむ動きが見つかりませんでした。片脚で立って、膝を曲げる動きを3回撮ってください');
 const k=mSig(cl,p=>fppa(p,sd)),pd=mSig(cl,p=>{const v=pelTilt(p);return v==null?null:(sw==='R'?v:-v)}),tl=mSig(cl,p=>toSide(cl,trunkLat(p),sd));
 const M=a=>gMed(reps.map(i=>avgAt(a,i)));const vk=M(k),vp=M(pd),vt=M(tl);
 r.rows.push(row(test,'kneeIn',sd,vk),row(test,'pelDrop',sd,vp==null?null:Math.max(0,vp)),row(test,'trunkSide',sd,vt==null?null:Math.max(0,vt),{toward:1}));
 const worst=reps.reduce((b,i)=>(k[i]||-99)>(k[b]||-99)?i:b,reps[0]);
 r.kf.push({i:worst,cap:jp(sd)+'脚でいちばん深くしゃがんだところ',key:'kneeIn',side:sd,marks:[Object.assign({st:mJudge(vk,mSpec('kneeIn',test)),lab:'膝 '+f0(k[worst])+'°'},KN(sd)),Object.assign({st:mJudge(vp,mSpec('pelDrop',test)),lab:'骨盤 '+f0(pd[worst])+'°'},PL()),Object.assign({st:mJudge(vt,mSpec('trunkSide',test)),lab:'上半身 '+f0(tl[worst])+'°'},TR())]});
 r.side=sd;r.reps=reps.length;r.ok=true;return r}
function landIC(cl,ay,floor,thr){const f=fpsOf(cl),air=ay.map(v=>v==null?null:v);// 両足が床から上がっている場面（台の上も含む）
 return {f,air}}
function aLand(cl,test,view){mPrep(cl,view);const r=newRes(),P=cl._pts,L=mScale(cl),T=cl.t;if(!L)return fail(r,'脚がうまく写っていません。全身が入るように撮ってください');
 const f=fpsOf(cl),side=view==='side',N=cl.near||'R',S=p=>p[p.near||N];
 const ayR=mSig(cl,p=>(side?S(p).an:p.R.an)?(side?S(p).an:p.R.an).y/L:null,0),ayL=side?ayR:mSig(cl,p=>p.L.an?p.L.an.y/L:null,0);
 const floor=gPct(ayR.concat(ayL),0.95);if(floor==null)return fail(r,'足元がうまく写っていません');
 const both=ayR.map((v,i)=>v!=null&&ayL[i]!=null?Math.max(v,ayL[i]):null);
 const air=mSegs(both,v=>v<floor-0.08,Math.max(2,Math.round(f*0.07)),1);
 if(!air.length)return fail(r,'ジャンプ（足が床から離れる場面）が見つかりませんでした。台から降りる、またはジャンプして着地するところを撮ってください');
 const e=air[0][1],touch=a=>{for(let j=Math.max(0,e-2);j<a.length;j++)if(a[j]!=null&&a[j]>=floor-0.04)return j;return -1};
 const icR=touch(ayR),icL=side?icR:touch(ayL);if(icR<0||icL<0)return fail(r,'着地の瞬間が見つかりませんでした');
 const ic=Math.min(icR,icL),win=Math.round(f*0.7);
 const hy=mSig(cl,p=>{const m=side?S(p).hip:mid(p.R.hip,p.L.hip);return m?m.y/L:null}),iMax=argMax(hy,ic,ic+win);
 if(air.length>1)r.note='最初の着地を分析しました';
 if(!side){const kR=mSig(cl,p=>fppa(p,'R')),kL=mSig(cl,p=>fppa(p,'L')),tl=mSig(cl,p=>toSide(cl,trunkLat(p),'R'));
  const pR=argMax(kR,ic,iMax+2),pL=argMax(kL,ic,iMax+2),vR=pR>=0?kR[pR]:null,vL=pL>=0?kL[pL]:null;if(vR==null||vL==null)r.warn.push('着地で膝が深く曲がり、膝の向きを正面から測りにくい場面がありました');
  r.rows.push(row(test,'kneeIn','R',vR),row(test,'kneeIn','L',vL));
  const dt=Math.abs(T[icR]-T[icL]);r.rows.push(row(test,'sym',dt>0.001?(T[icR]<T[icL]?'R':'L'):null,dt,{first:1}));
  const it=argMax(tl.map(v=>v==null?null:Math.abs(v)),ic,iMax),vt=it>=0?tl[it]:null;if(vt!=null)r.rows.push(row(test,'trunkSide',vt>=0?'R':'L',Math.abs(vt)));
  r.kf.push({i:ic,cap:'着地の瞬間',key:'sym',marks:[Object.assign({lab:'右 '+f0(kR[ic])+'°'},KN('R')),Object.assign({lab:'左 '+f0(kL[ic])+'°'},KN('L')),Object.assign({lab:'上半身 '+f0(Math.abs(tl[ic]||0))+'°'},TR())]});
  const ik=iMax>=0?iMax:ic;r.kf.push({i:ik,cap:'いちばん深く曲がったところ',key:'kneeIn',marks:[Object.assign({st:mJudge(vR,mSpec('kneeIn',test)),lab:'右 '+f0(kR[ik])+'°'},KN('R')),Object.assign({st:mJudge(vL,mSpec('kneeIn',test)),lab:'左 '+f0(kL[ik])+'°'},KN('L'))]})}
 else{const dir=Math.sign(gMed(P.map(p=>{const s=S(p);return s.ft&&s.he?s.ft.x-s.he.x:null}))||1);
  const knF=mSig(cl,p=>{const s=S(p),a=angV(vec(s.kn,s.hip),vec(s.kn,s.an));return a==null?null:180-a},0);
  const tF=mSig(cl,p=>{const s=S(p);return s.sh&&s.hip?Math.atan2(dir*(s.sh.x-s.hip.x),s.hip.y-s.sh.y)*D:null},0);
  const im=argMax(knF,ic,ic+win),fIC=knF[ic],fM=im>=0?knF[im]:null;
  r.rows.push(row(test,'icFlex',N,fIC),row(test,'absorb',N,fM!=null&&fIC!=null?fM-fIC:null));
  if(im>=0&&tF[im]!=null&&tF[ic]!=null)r.rows.push(row(test,'trunkAbs',null,tF[im]-tF[ic]));
  const J=j=>['near',j];
  r.kf.push({i:ic,near:P[ic].near||N,cap:'着地の瞬間',key:'icFlex',marks:[{line:[J('hip'),J('kn'),J('an')],at:J('kn'),st:mJudge(fIC,mSpec('icFlex',test)),lab:'膝 '+f0(fIC)+'°'},{line:[J('hip'),J('sh')],ref:'v',at:J('sh'),lab:'上半身 '+f0(tF[ic])+'°'}]});
  if(im>=0)r.kf.push({i:im,near:P[im].near||N,cap:'いちばん深く曲がったところ',key:'absorb',marks:[{line:[J('hip'),J('kn'),J('an')],at:J('kn'),st:mJudge(fM-fIC,mSpec('absorb',test)),lab:'膝 '+f0(fM)+'°'},{line:[J('hip'),J('sh')],ref:'v',at:J('sh'),lab:'上半身 '+f0(tF[im])+'°'}]});
  r.near=N}
 r.ok=true;return r}
function aSTS(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,T=cl.t,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。立った時も座った時も全身が入るように撮ってください');
 const f=fpsOf(cl),hy=mSig(cl,p=>{const m=mid(p.R.hip,p.L.hip);return m?m.y/L:null}),sit=gPct(hy,0.9),up=gPct(hy,0.1);if(sit==null||sit-up<0.12)return fail(r,'立ち上がる動きが見つかりませんでした。椅子から立って座る動きを撮ってください');
 const rg=sit-up,stands=mSegs(hy,v=>v<up+0.3*rg,Math.max(2,Math.round(f*0.12)),Math.round(f*0.15));if(!stands.length)return fail(r,'立ち上がった場面が見つかりませんでした');
 const pk=stands.map(([s,e])=>argMin(hy,s,e));let i0=stands[0][0];while(i0>0&&hy[i0-1]!=null&&hy[i0-1]<sit-0.1*rg)i0--;
 const n=Math.min(5,pk.length),tEnd=T[pk[n-1]],tt=tEnd-T[i0];
 if(n<5)r.warn.push('立ち上がりを'+pk.length+'回だけ見つけました。5回立つところまで撮ると、時間を正しく測れます（今回は'+n+'回分の時間から5回分を見積もりました）');
 if(pk.length>5)r.warn.push('6回以上の立ち上がりがあったため、はじめの5回で測りました');
 r.rows.push(row(test,'stsTime',null,n>=5?tt:tt*5/n,{est:n<5?1:0,reps:n}));
 const kR=mSig(cl,p=>fppa(p,'R')),kL=mSig(cl,p=>fppa(p,'L')),ld=mSig(cl,p=>loadR(p,mCOM(p))),tl=mSig(cl,p=>toSide(cl,trunkLat(p),'R'));
 const W=Math.round(f*1.0),rise=pk.slice(0,n).map(i=>[Math.max(0,i-W),i]);
 const mx=(a,fn)=>gMed(rise.map(([s,e])=>{let b=null;for(let i=s;i<=e;i++){const v=fn?fn(a[i]):a[i];if(v!=null&&(b==null||Math.abs(v)>Math.abs(b)))b=v}return b}));
 const md=a=>gMed(rise.map(([s,e])=>gMed(a.slice(s,e+1).filter(v=>v!=null))));// 体重のかかり方は、立ち上がる間の真ん中の値（一瞬のぶれを拾わない）
 const vR=mx(kR),vL=mx(kL),vLd0=md(ld),vLd=vLd0==null?null:vLd0-0.5,vT=mx(tl);
 r.rows.push(row(test,'kneeIn','R',vR),row(test,'kneeIn','L',vL));
 if(vLd!=null)r.rows.push(row(test,'loadLR',vLd>=0?'R':'L',Math.abs(vLd)*100,{pR:Math.round((0.5+vLd)*100),rise:1}));
 if(vT!=null)r.rows.push(row(test,'trunkSide',vT>=0?'R':'L',Math.abs(vT)));
 // 決めのコマ：立ち上がりの途中（お尻が椅子から離れて半分くらい上がったところ）
 const [s0,e0]=rise[0];let im=s0;for(let i=s0;i<=e0;i++)if(hy[i]!=null&&Math.abs(hy[i]-(sit-0.5*rg))<Math.abs((hy[im]==null?9:hy[im])-(sit-0.5*rg)))im=i;
 r.kf.push({i:im,cap:'立ち上がりの途中',key:'loadLR',marks:[Object.assign({lab:'右 '+f0(kR[im])+'°'},KN('R')),Object.assign({lab:'左 '+f0(kL[im])+'°'},KN('L')),ld[im]!=null?{com:1,lab:'右 '+Math.round(ld[im]*100)+'%・左 '+(100-Math.round(ld[im]*100))+'%'}:null].filter(Boolean)});
 r.t0=T[i0];r.tEnd=tEnd;r.reps=pk.length;r.ok=true;return r}
function aStand(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,T=cl.t,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。正面から全身が入るように撮ってください');
 const f=fpsOf(cl),so=stanceOf(cl,L);let sd=cl.v;
 const lift=mSig(cl,p=>p.R.an&&p.L.an?(sd==='R'?p.R.an.y-p.L.an.y:p.L.an.y-p.R.an.y)/L:null,0);
 let segs=mSegs(lift,v=>v>0.05,Math.round(f*0.5),Math.round(f*0.3));
 if(!segs.length&&so&&so.sd!==sd){sd=so.sd;r.warn.push('「'+jp(cl.v)+'脚で」の動画ですが、'+jp(sd)+'脚で立っているようです。'+jp(sd)+'脚として分析しました');const l2=lift.map(v=>v==null?null:-v);segs=mSegs(l2,v=>v>0.05,Math.round(f*0.5),Math.round(f*0.3))}
 if(!segs.length)return fail(r,'片脚で立っている場面が見つかりませんでした。上げる足を床から5cmほど上げてください');
 const [s,e]=segs.reduce((b,x)=>x[1]-x[0]>b[1]-b[0]?x:b,segs[0]),hold=T[e]-T[s],toEnd=T[T.length-1]-T[e]<0.4;
 const a=Math.min(e,s+Math.round(f)),w=[a,e];const sw=op(sd);
 const pd=mSig(cl,p=>{const v=pelTilt(p);return v==null?null:(sw==='R'?v:-v)}),tl=mSig(cl,p=>toSide(cl,trunkLat(p),sd));
 const cx=mSig(cl,p=>{const c=mCOM(p);return c?c.x:null},0);
 const seg=x=>x.slice(w[0],w[1]+1);
 const vp=gMed(seg(pd)),vt=gMed(seg(tl)),sx=seg(cx).filter(v=>v!=null);
 const sway=sx.length>4?(gPct(sx,0.95)-gPct(sx,0.05))*cmPer(L):null;
 r.rows.push(row(test,'holdTime',sd,hold,{more:toEnd?1:0}),row(test,'sway',sd,sway,{est:+(st.patient&&st.patient.height)?0:1}),row(test,'pelDrop',sd,vp==null?null:Math.max(0,vp)),row(test,'trunkSide',sd,vt==null?null:Math.max(0,vt),{toward:1}));
 const im=Math.round((w[0]+w[1])/2);
 r.kf.push({i:im,cap:jp(sd)+'脚で立っているところ',key:'holdTime',side:sd,marks:[Object.assign({st:mJudge(vp,mSpec('pelDrop',test)),lab:'骨盤 '+f0(pd[im])+'°'},PL()),Object.assign({st:mJudge(vt,mSpec('trunkSide',test)),lab:'上半身 '+f0(tl[im])+'°'},TR()),{com:1,lab:'重心'}]});
 r.side=sd;r.ok=true;return r}

/* ===== 7b. 可動域：座って正面から（首の回旋・股関節の内旋/外旋） ===== */
function aRomSeat(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,T=cl.t;
 const ok0=P.some(p=>p.R.kn&&p.L.kn&&p.R.an&&p.L.an);if(!ok0)return fail(r,'膝から足首がうまく写っていません。座った状態で、頭から足先まで入るように正面から撮ってください');
 // 最初の3秒（座って止まっているところ）を基準にする
 const t0=T[0]||0,qE=cl.seqT&&cl.seqT[1]?cl.seqT[1]:t0+3,qi=[];for(let i=0;i<P.length;i++)if(T[i]<=qE)qi.push(i);// 音声ガイドの時刻があれば、次の動きの読み上げまでを「止まっている間」とする
 // 股関節の内旋・外旋：すね（膝→足首）の、まっすぐ下からの傾き。足先が外へ（その脚の外側へ）＝内旋
 const shank=sd=>mSig(cl,p=>{const K=p[sd].kn,A=p[sd].an,H=p[sd].hip,O=p[op(sd)].hip;if(!K||!A||!H||!O)return null;const lat=Math.sign(H.x-O.x)||1;return Math.atan2(lat*(A.x-K.x),A.y-K.y)*D});
 const rot=sd=>{const a=shank(sd),b=gMed(qi.map(i=>a[i]));return b==null?a.map(()=>null):a.map(v=>v==null?null:v-b)};
 const sR=rot('R'),sL=rot('L');
 const add=(key,sd,pk,cap,mark,ex)=>{if(!pk||pk.i<0)return;r.rows.push(row(test,key,sd,pk.v,ex));r.kf.push({i:pk.i,cap:cap+' '+f0(pk.v)+'°',key,side:sd,marks:[Object.assign({st:mJudge(pk.v,mSpec(key,test)),lab:f0(pk.v)+'°'},mark)]})};
 const SH=sd=>({line:[[sd,'kn'],[sd,'an']],ref:'v',at:[sd,'kn']});
 // 反対の脚を動かしている時に、つられて少し動くのは拾わない（動かしている脚の方が大きく動いている場面だけ）
 const mine=(a,b)=>i=>a[i]!=null&&(b[i]==null||Math.abs(a[i])>=Math.abs(b[i]));
 add('hipIR','R',peak(sR,mine(sR,sL)),'右股関節の内旋',SH('R'));add('hipER','R',peak(sR.map(v=>v==null?null:-v),mine(sR,sL)),'右股関節の外旋',SH('R'));
 add('hipIR','L',peak(sL,mine(sL,sR)),'左股関節の内旋',SH('L'));add('hipER','L',peak(sL.map(v=>v==null?null:-v),mine(sL,sR)),'左股関節の外旋',SH('L'));
 // 首の回旋：鼻が両肩の真ん中から横へずれた量を、頭の大きさ（両耳の幅）で角度に直す（目安）
 const W0=gMed(qi.map(i=>{const p=P[i];return p.R.ear&&p.L.ear?Math.abs(p.R.ear.x-p.L.ear.x):null}));
 if(W0){const nx=mSig(cl,p=>{const m=mid(p.R.sh,p.L.sh);return p.nose&&m?p.nose.x-m.x:null}),b=gMed(qi.map(i=>nx[i]));
  if(b!=null){const ang=nx.map(v=>v==null?null:Math.asin(clamp((v-b)/(0.76*W0),-1,1))*D),aR=ang.map(v=>toSide(cl,v,'R'));
   const NK=()=>({line:[['mid','sh'],['nose']],at:['nose']});
   add('neckRot','R',peak(aR),'顔を右へ向ける',NK(),{est:1});add('neckRot','L',peak(aR.map(v=>v==null?null:-v)),'顔を左へ向ける',NK(),{est:1})}}
 if(!qi.length)r.warn.push('最初の「座って止まる」場面が見つからなかったため、基準の姿勢を決められませんでした');
 r.ok=r.rows.length>0;if(!r.ok)r.warn.push('動きを読み取れませんでした。座った状態で全身が入るように撮り直してください');return r}

/* 可動域：その動きをしていない（撮っていない）項目は、0°に近い値になるので表に出さない */
function mDropMissing(r){if(!r||!r.ok)return r;const miss=[];
 r.rows=r.rows.filter(x=>{const m=MS[x.key];if(!m||!m.rom||m.man)return true;const ref=m.ref||m.good;if(!ref||ref<30||x.val==null)return true;if(x.val>=0.15*ref)return true;miss.push(x);return false});
 if(miss.length){const has=(k,sd)=>r.rows.some(x=>x.key===k&&(sd==null||x.side===sd));r.kf=r.kf.filter(f=>!f.key||!MS[f.key]||!MS[f.key].rom||has(f.key,f.side));
  const nm=[...new Set(miss.map(x=>MS[x.key].l.replace(/（.*$/,'')+(x.side?'（'+jp(x.side)+'）':'')))];
  r.warn.push(nm.join('・')+'は、その動きが動画に見つからなかったため表に出していません。測る場合は、その動きを入れて撮り直してください')}
 r.ok=r.rows.length>0;if(!r.ok)r.warn.push('関節を動かしているところが見つかりませんでした');return r}
function mAnalyze(test,k,cl){const c=MT[test].clips.find(x=>x.k===k)||{};cl._pts=null;
 try{if(test==='rom')return mDropMissing(mAnalyze0(test,k,c,cl))}catch(e){console.error(e);return fail(newRes(),'解析中にエラーが起きました：'+msg(e))}
 return mAnalyze0(test,k,c,cl)}
function mAnalyze0(test,k,c,cl){
 try{switch(test){
  case 'rom':return c.view==='front'?aRomFront(cl,test):c.view==='seat'?aRomSeat(cl,test):aRomSide(cl,test,c.sd);
  case 'squat':return k==='front'?aSquatFront(cl,test):aSquatSide(cl,test);
  case 'ssq':return aSSQ(cl,test);
  case 'land':return aLand(cl,test,k==='front'?'front':'side');
  case 'sts':return aSTS(cl,test);
  case 'stand':return aStand(cl,test);
  case 'cs30':return aCS30(cl,test);
  case 'heel':return aHeel(cl,test,c.sd)}}
 catch(e){console.error(e);return fail(newRes(),'解析中にエラーが起きました：'+msg(e))}
 return fail(newRes(),'この検査は分析できません')}

/* ===== 8b. 筋力：徒手筋力検査（MMT）の記録・30秒いす立ち上がり（CS-30）・片脚かかと上げ ===== */
MGRP.splice(1,0,['str','筋力','徒手筋力検査（MMT）の記録と、回数で見る脚の筋力']);
Object.assign(MT,{
 mmt:{name:'筋力検査（MMT）',grp:'str',sub:'徒手筋力検査の結果（0〜5）を左右で記録して、前回と比べる',form:1,clips:[]},
 cs30:{name:'30秒いす立ち上がり（CS-30）',grp:'str',sub:'30秒で何回立ち上がれるか（太もも・お尻の筋力）',lim:45,fps:10,
  clips:[{k:'front',label:'正面から',view:'front',req:1}],
  tips:{front:['ひじ掛けのない椅子（座面の高さ40cmくらい）を、動かないよう壁につけて置く','スマホを縦にして、椅子の正面2.5〜3mに置く（立った時も全身が入るように）','腕は胸の前で組む。録画を始めて「はじめ」の合図で、30秒間できるだけ多く立って座るをくり返す（立つ時は膝と腰をしっかり伸ばす）。回数と30秒はアプリが数えます']}},
 heel:{name:'片脚かかと上げ',grp:'str',sub:'片脚で何回かかとを上げられるか（ふくらはぎの筋力と持久力・左右）',lim:90,fps:8,need:1,
  clips:[{k:'R',label:'右脚で',view:'side',sd:'R'},{k:'L',label:'左脚で',view:'side',sd:'L'}],
  tips:{R:['スマホを縦にして、ひざくらいの低い高さで、右脚の真横2〜2.5mに置く。頭から足先まで入れ、足先が切れないように（足が大きく写るほど正確です）','壁に指先を軽く添えて、右脚だけで立つ（左足は床から浮かせる）','録画を始めたら「イチ（上げる）・ニ（下ろす）」のリズムで、かかとをできるだけ高く上げて下ろすをくり返す。高く上げられなくなったら終わり'],
   L:['スマホを縦にして、ひざくらいの低い高さで、左脚の真横2〜2.5mに置く。頭から足先まで入れ、足先が切れないように（足が大きく写るほど正確です）','壁に指先を軽く添えて、左脚だけで立つ（右足は床から浮かせる）','録画を始めたら「イチ（上げる）・ニ（下ろす）」のリズムで、かかとをできるだけ高く上げて下ろすをくり返す。高く上げられなくなったら終わり']}}});
// 徒手筋力検査の項目：[キー, 動き, 主な筋, セルフケア, 左右なし]
const MMTL=[['首',[['neckF','首の屈曲','頸部屈筋群・胸鎖乳突筋',['chin']],['neckE','首の伸展','頸部伸筋群',['chin']]]],
 ['肩甲骨・肩',[['utr','肩甲骨を上げる','僧帽筋上部',['wall']],['scap','肩甲骨を寄せる','菱形筋・僧帽筋中部',['wall']],['shF','肩の屈曲','三角筋前部',['wall']],['shA','肩の外転','三角筋中部・棘上筋',['wall']],['shER','肩の外旋','棘下筋・小円筋',['shRot','wall']],['shIR','肩の内旋','肩甲下筋',['shRot']],['pmc','肩の水平内転（上から）','大胸筋鎖骨部',['wall']],['pms','肩の水平内転（下から）','大胸筋胸肋部',['wall']],['ld','肩の伸展・内転','広背筋',['wall']]]],
 ['肘',[['elF','肘の屈曲','上腕二頭筋',['elbS']],['elE','肘の伸展','上腕三頭筋',['elbS']]]],
 ['体幹',[['trF','体幹の屈曲','腹直筋',['deadbug','drawin'],1],['trE','体幹の伸展','脊柱起立筋',['bridge'],1],['trR','体幹の回旋','腹斜筋',['deadbug','openbook']]]],
 ['股関節',[['hF','股関節の屈曲','腸腰筋',['kneeup']],['hE','股関節の伸展','大殿筋',['bridge']],['hA','股関節の外転','中殿筋',['clam']],['hAd','股関節の内転','内転筋群',['adduct']],['tfl','股関節の屈曲・内旋・外転','大腿筋膜張筋',['clam','sideS']],['pir','股関節の外旋','梨状筋',['clam']],['sar','股関節の屈曲・外旋','縫工筋',['kneeup']],['gra','股関節の内転・膝の屈曲','薄筋',['adduct']]]],
 ['膝・足首',[['kE','膝の伸展','大腿四頭筋',['chairst']],['kF','膝の屈曲','ハムストリングス',['bridge']],['aD','足首の背屈','前脛骨筋',['toeR']],['aP','足首の底屈','下腿三頭筋',['calfR']],['per','足の外がえし','腓骨筋',['calfR','toeR']],['tp','足の内がえし','後脛骨筋',['calfR','toeR']]]]];
MMTL.forEach(([g,a])=>a.forEach(([k,l,m,ex,one])=>{MS['mmt_'+k]={l:l+'（'+m+'）',u:'',ref:5,good:5,bad:4,hi:1,dec:0,mmt:1,man:1,one:!!one,grp:g,ex}}));
Object.assign(MS,{
 mmt_grip:{l:'握力',u:'kg',dec:1,info:1,hi:1,mmt:1,man:1,grp:'握力'},
 cs30Reps:{l:'30秒で立ち上がった回数',u:'回',good:18,bad:14,hi:1,dec:0,ex:['chairst','bridge']},
 heelReps:{l:'片脚かかと上げの回数',u:'回',good:25,bad:15,hi:1,dec:0,ex:['calfR','calfS']},
 heelHt:{l:'かかとの高さ（目安）',u:'cm',dec:1,info:1}});
Object.assign(MXT,{cs30Reps:'太もも（大腿四頭筋）とお尻の筋力の目安です。少ないと、立ち座りや階段がつらくなりやすく、転びやすさにもつながります。',
 heelReps:'ふくらはぎ（下腿三頭筋）の筋力と持久力の目安です。少ないと、歩く時の蹴り出しが弱くなり、疲れやすさやアキレス腱・ふくらはぎのトラブルにつながります。'});
Object.assign(EX,{toeR:['つま先上げ','すねの前の筋肉（前脛骨筋）の筋力','壁に背中をつけて立ち、かかとをつけたまま、つま先をゆっくり上げて2秒止め、ゆっくり下ろす。','15回×2セット']});

// CS-30 の5段階評価（中谷ほか 2003）：年代ごとに [評価5, 4, 3, 2] の下限
const CS30={m:{20:[38,33,28,23],30:[37,31,26,21],40:[36,30,25,20],50:[32,28,22,18],60:[29,24,19,14],70:[23,19,15,11],80:[20,17,14,10]},
 f:{20:[35,29,23,18],30:[34,29,24,18],40:[34,28,23,17],50:[30,25,20,16],60:[28,23,18,13],70:[23,19,14,9],80:[20,17,13,9]}};
function cs30Row(){const p=st.patient||{},a=parseInt(p.ageBand)||(String(p.ageBand||'').startsWith('10')?20:0);if(!a)return null;const d=Math.min(80,Math.max(20,a));
 if(p.sex==='m'||p.sex==='f')return CS30[p.sex][d];return CS30.m[d].map((v,i)=>Math.floor((v+CS30.f[d][i])/2))}
function cs30Grade(v){const t=cs30Row();if(!t||v==null)return null;return v>=t[0]?5:v>=t[1]?4:v>=t[2]?3:v>=t[3]?2:1}
const CSG={5:'優れている',4:'やや優れている',3:'ふつう',2:'やや劣っている',1:'劣っている'};
function aCS30(cl,test){mPrep(cl,'front');const r=newRes(),P=cl._pts,T=cl.t,L=mScale(cl);if(!L)return fail(r,'脚がうまく写っていません。立った時も座った時も全身が入るように撮ってください');
 const f=fpsOf(cl),hy=mSig(cl,p=>{const m=mid(p.R.hip,p.L.hip);return m?m.y/L:null}),sit=gPct(hy,0.9),up=gPct(hy,0.1);if(sit==null||sit-up<0.12)return fail(r,'立ち上がる動きが見つかりませんでした。椅子から立って座る動きを撮ってください');
 const rg=sit-up,stands=mSegs(hy,v=>v<up+0.3*rg,Math.max(2,Math.round(f*0.12)),Math.round(f*0.15));if(!stands.length)return fail(r,'立ち上がった場面が見つかりませんでした');
 let i0=stands[0][0];while(i0>0&&hy[i0-1]!=null&&hy[i0-1]<sit-0.1*rg)i0--;const hm=sit-0.5*rg;
 // 音声ガイドの「はじめ」の合図があれば、その時刻から30秒を数える（なければ、最初に立ち上がり始めた時刻から）
 let t0=T[i0];if(cl.go!=null&&cl.go>=0&&cl.go<T[T.length-1]){t0=cl.go;while(i0<P.length-1&&T[i0]<t0)i0++;while(i0>0&&T[i0-1]>=t0)i0--}
 // 立ち上がりの途中（お尻が半分の高さを通った時）が30秒以内なら1回と数える（30秒の時点で半分以上立っていれば数える、という決まりと同じ）
 const cross=stands.map(([s0])=>{let i=s0;while(i>0&&hy[i-1]!=null&&hy[i-1]<hm)i--;return i});
 const inT=cross.filter(i=>T[i]>=t0-0.2&&T[i]-t0<=30),n=inT.length,dur=T[T.length-1]-t0,short=dur<29.5;
 if(short)r.warn.push('30秒たつ前に動画が終わっています（立ち上がり始めから'+dur.toFixed(1)+'秒）。回数は「'+n+'回以上」として出しています');
 const g=cs30Grade(n);r.rows.push(row(test,'cs30Reps',null,n,{more:short?1:0,grade:g}));
 const ld=mSig(cl,p=>loadR(p,mCOM(p))),W=Math.round(f*1.0),rise=inT.map(i=>[Math.max(0,i-W),Math.min(P.length-1,i+W)]);
 const vLd0=gMed(rise.map(([a,b])=>gMed(ld.slice(a,b+1).filter(v=>v!=null))));if(vLd0!=null){const vLd=vLd0-0.5;r.rows.push(row(test,'loadLR',vLd>=0?'R':'L',Math.abs(vLd)*100,{pR:Math.round(vLd0*100),rise:1}))}
 const im=inT.length?inT[0]:i0;r.kf.push({i:im,cap:'1回目の立ち上がり',key:'cs30Reps',marks:[Object.assign({lab:'右'},KN('R')),Object.assign({lab:'左'},KN('L')),{com:1,lab:'重心'}]});
 if(inT.length>1){const il=inT[inT.length-1];r.kf.push({i:il,cap:n+'回目（30秒以内の最後）',key:'cs30Reps',marks:[{com:1,lab:'重心'}]})}
 r.t0=t0;r.reps=stands.length;r.ok=true;return r}
function aHeel(cl,test,want){mPrep(cl,'side');const r=newRes(),P=cl._pts,T=cl.t,f=fpsOf(cl),L=mScale(cl);
 // 床に着いている方の足を探す。横から撮るとAIが左右の名前を取り違えることがあるので、
 // まず「足首が低い方」でおおよその位置を決め、各コマでその位置に近い方の足を使う
 const low=p=>{const a=p.R.an,b=p.L.an;if(a&&b)return a.y>b.y?p.R:p.L;return a?p.R:b?p.L:null};
 const ax0=gMed(P.map(p=>{const S=low(p);return S&&S.an?S.an.x:null}).filter(v=>v!=null));if(ax0==null)return fail(r,'足首がうまく写っていません。ひざから下と足先が切れないように、真横から撮ってください');
 const foot=p=>{const c=[p.R,p.L].filter(S=>S&&S.an&&S.ft);if(!c.length)return null;return c.reduce((a,b)=>Math.abs(a.an.x-ax0)<=Math.abs(b.an.x-ax0)?a:b)};
 // かかとの点はAIがずれやすいため、つま先から足首までの高さの変化で見る（足首が上がる＝かかとが上がる）
 const fl=[],ta=[],a=mSig(cl,p=>{const S=foot(p);if(!S)return null;if(S.he){fl.push(Math.hypot(S.ft.x-S.he.x,S.ft.y-S.he.y))}ta.push(Math.abs(S.ft.x-S.an.x));return S.ft.y-S.an.y});
 const FL=gPct(fl,0.9),DA=gPct(ta,0.9);if(!FL||!DA)return fail(r,'足（かかと・つま先）がうまく写っていません。ひざから下と足先が切れないように、真横から撮ってください');
 const hn=a.map(v=>v==null?null:v/FL),base=gPct(hn,0.1),top=gPct(hn,0.9);if(base==null||top-base<0.06)return fail(r,'かかとを上げる動きが見つかりませんでした。真横から、足先まで写るように撮ってください');
 const th=base+0.25*(top-base),segs=mSegs(hn,v=>v>th,Math.max(1,Math.round(f*0.2)),Math.round(f*0.15));if(!segs.length)return fail(r,'かかとを上げた場面が見つかりませんでした');
 // 1回ごとの高さは、いちばん高いところの前後のコマの平均（1コマのぶれを拾わない）
 const pk=segs.map(([s0,e0])=>{const i=argMax(hn,s0,e0),w=[hn[i-1],hn[i],hn[i+1]].filter(v=>v!=null);return {i,v:gMean(w)-base}}),H0=gMed(pk.slice(0,Math.max(3,Math.ceil(pk.length/2))).map(x=>x.v));// 基準の高さ：前半の回の真ん中の値
 // 高さがはじめの半分に届かない回が2回続いたら、そこで終わりとみる
 let n=0,miss=0;for(let j=0;j<pk.length;j++){if(pk[j].v>=0.5*H0){n++;miss=0}else{miss++;if(miss>=2)break}}
 // 高さが落ちてきた回：前後3回の真ん中の値が、はじめの6割を下回ったところ
 let drop=null;for(let j=1;j<n;j++){const m3=gMed(pk.slice(Math.max(0,j-1),j+2).map(x=>x.v));if(m3<0.6*H0){drop=j+1;break}}
 // かかとの高さ ≒ 足首の上がった高さ ×（かかと〜つま先の長さ ÷ 足首〜つま先の長さ）
 const ratio=clamp(FL/DA,1.2,1.8),k=L?cmPer(L):null,ht=k?H0*FL*ratio*k:null;
 r.rows.push(row(test,'heelReps',want,n));
 if(drop&&drop<=n)r.note=drop+'回目あたりから、かかとの高さが落ちてきています（はじめの7割未満）。';
 const sdAt=i=>{const p=P[i],S=foot(p);return S===p.L?'L':'R'};
 const i1=pk[0].i,s1=sdAt(i1);r.kf.push({i:i1,cap:'1回目（いちばん上）',key:'heelReps',side:want,near:s1,marks:[{line:[[s1,'an'],[s1,'ft']],at:[s1,'an'],lab:'足首'}]});
 const il=pk[Math.max(0,Math.min(pk.length,n)-1)].i,s2=sdAt(il);if(n>1)r.kf.push({i:il,cap:n+'回目（最後）',key:'heelReps',side:want,near:s2,marks:[{line:[[s2,'an'],[s2,'ft']],at:[s2,'an'],lab:'足首'}]});
 r.side=want;r.reps=pk.length;r.ok=true;return r}

/* アプライドキネシオロジー（AK）：筋反射テストの記録。MMTの判定・点数とは分けて、記録と施術前後の比較だけにする。
   項目と名前は『アプライドキネシオロジー シノプシス 第2版』（ウォルサー著・栗原訳）の章立てに合わせている */
// チェック：[id, 名前, 反応があった時に選ぶ型（複数選べるものは multi）, 型を自由に書く欄, 分類]
const AKC=[
 ['sw','神経学的統合不全（スイッチング）',{opt:['スイッチング','オキュラーロック','潜在性スイッチング','クロスパターン'],multi:1},0,'神経・全身'],
 ['shock','ショックアブソーバーテスト',{opt:['右','左','両側']},1,'神経・全身'],
 ['irt','損傷リコール（IRT）',{opt:[]},1,'神経・全身'],
 ['gait','歩行テスト',{opt:[]},1,'神経・全身'],
 ['pryt','PRYT',{opt:['ピッチ','ロール','ヨー','ティルト'],multi:1},0,'神経・全身'],
 ['react','リアクティブ筋',{opt:[]},1,'神経・全身'],
 ['fix','脊椎・仙骨フィクセーション',{opt:[]},1,'脊柱・骨盤'],
 ['pelv','骨盤のカテゴリー',{opt:['カテゴリーⅠ','カテゴリーⅡ','カテゴリーⅢ']},0,'脊柱・骨盤'],
 ['disc','頸椎椎間板（潜在性を含む）',{opt:[]},1,'脊柱・骨盤'],
 ['dura','硬膜緊張（ダーラルテンション）',{opt:[]},0,'脊柱・骨盤'],
 ['extra','脊柱外関節（チャレンジ）',{opt:[]},1,'脊柱・骨盤'],
 ['cran','頭蓋障害',{opt:['吸気補助','呼気補助','蝶形後頭底（吸気）','蝶形後頭底（呼気）','グラベラ','側頭骨膨隆','頭頂骨下降','内旋前頭骨','外旋前頭骨','鼻蝶形骨','ユニバーサル','縫合','仙骨（吸気補助）','仙骨（呼気補助）'],multi:1},1,'頭蓋・顎'],
 ['tmj','顎関節（TMJ）',{opt:['右','左','両側']},0,'頭蓋・顎'],
 ['icv','回盲弁症候群',{opt:['開放（オープン）','閉鎖（クローズ）']},0,'内臓'],
 ['hiat','横隔膜（裂孔ヘルニア）',{opt:[]},0,'内臓'],
 ['adr','副腎ストレス',{opt:[]},0,'内臓'],
 ['etc','その他',{opt:[]},1,'その他']];
// 筋（シノプシス第8章の筋テスト）：[id, 名前, よく使う＝1]
const AKM=[['首',[['scm','胸鎖乳突筋',1],['nfm','頸部屈筋群（内側）',1],['ned','頸部伸筋群（深部）',1]]],
 ['肩甲帯・肩',[['utr','僧帽筋（上部）',1],['mtr','僧帽筋（中部）'],['ltr','僧帽筋（下部）'],['scl','鎖骨下筋'],['rho','大・小菱形筋'],['lsc','肩甲挙筋'],['ld','広背筋',1],['pmi','小胸筋'],['pmc','大胸筋鎖骨部',1],['pms','大胸筋胸肋部',1],
  ['ssp','棘上筋',1],['dan','三角筋前部'],['dmi','三角筋中部',1],['dpo','三角筋後部'],['tma','大円筋'],['sbs','肩甲下筋',1],['tmi','小円筋'],['isp','棘下筋',1],['sa','前鋸筋'],['cb','烏口腕筋']]],
 ['腕・手',[['bic','上腕二頭筋'],['brr','腕橈骨筋'],['tri','上腕三頭筋'],['sup','回外筋'],['prt','円回内筋'],['prq','方形回内筋'],['opp','母指対立筋'],['odm','小指対立筋']]],
 ['体幹',[['abd','腹筋',1],['ssn','仙棘筋'],['ql','腰方形筋',1]]],
 ['股関節・太もも',[['pso','大腰筋',1],['ili','腸骨筋'],['tfl','大腿筋膜張筋',1],['gme','中殿筋・小殿筋',1],['gma','大殿筋',1],['pir','梨状筋',1],['add','内転筋群',1],['sar','縫工筋',1],['gra','薄筋',1],['ham','ハムストリング筋',1],['qua','大腿四頭筋',1]]],
 ['下腿・足',[['pop','膝窩筋'],['sol','ヒラメ筋'],['gas','腓腹筋'],['ta','前脛骨筋',1],['tp','後脛骨筋',1],['pe3','第3腓骨筋'],['plb','長・短腓骨筋',1],['fhl','長母趾屈筋'],['fhb','短母趾屈筋'],['ehl','長・短母趾伸筋'],['edl','長・短趾伸筋']]]];
const AKMN={};AKM.forEach(([g,a])=>a.forEach(([k,n])=>AKMN[k]=n));
const AKP={pre:'施術前',post:'施術後'};
const akOf=(mc,ph)=>{mc.ak=mc.ak||{};return mc.ak[ph]=mc.ak[ph]||{}};
const akHas=mc=>!!mc.ak&&['pre','post'].some(ph=>mc.ak[ph]&&Object.values(mc.ak[ph]).some(v=>v!==''&&v!=null));
// 記録のキー → 名前（前の版の「m:MMTの項目」も読めるように）
function akName(id){const m=/^([acm]):([^|]+)(?:\|(R|L)?)?$/.exec(id);if(!m)return id;const sd=m[3]?jp(m[3])+'・':'';
 if(m[1]==='a')return sd+(AKMN[m[2]]||m[2]);if(m[1]==='m'){const x=MMTL.flatMap(g=>g[1]).find(z=>z[0]===m[2]);return sd+(x?x[2]:m[2])}const c=AKC.find(z=>z[0]===m[2]);return c?c[1]:m[2]}
// チップ：押すたびに切りかわる（筋は 未→強→弱→未、チェックは 未→反応あり→反応なし→未）
function akChip(ph,id,v,kind){const lab=kind==='m'?(v==='S'?'強':v==='W'?'弱':'－'):(v==='+'?'反応あり':v==='-'?'反応なし':'－');
 const cls=v==='W'||v==='+'?' ng':v==='S'||v==='-'?' ok':'';return '<button type="button" class="akc'+cls+'" data-act="akTap" data-ph="'+ph+'" data-id="'+esc(id)+'" data-k="'+kind+'" aria-label="'+esc(akName(id))+'">'+lab+'</button>'}
const akW=v=>v==='S'?'強':v==='W'?'弱':v==='+'?'反応あり':v==='-'?'反応なし':String(v||'');
function vAkForm(mc,ph){const a=akOf(mc,ph),pre=(mc.ak&&mc.ak.pre)||{},post=ph==='post',all=!!st.akAll;
 const prev=id=>post&&pre[id]?'<small class="mut">前 '+esc(akW(pre[id]))+(pre[id+':t']?'（'+esc(pre[id+':t'])+'）':'')+'</small>':'';
 let g0='';const chk=AKC.map(([id,l,ty,free,grp])=>{const k='c:'+id,v=a[k],t=a[k+':t']||'',sel=ty.multi?t.split('・').filter(Boolean):[t];
   const head=grp!==g0?(g0=grp,'<tr class="mgrp"><th colspan="2">'+grp+'</th></tr>'):'';
   return head+'<tr><th>'+esc(l)+'</th><td>'+akChip(ph,k,v,'c')+prev(k)+
   (v==='+'?(ty.opt.length?'<div class="akty">'+ty.opt.map(x=>'<button type="button" class="akc sm'+(sel.includes(x)?' on':'')+'" data-act="akType" data-ph="'+ph+'" data-id="'+k+'" data-v="'+esc(x)+'"'+(ty.multi?' data-multi="1"':'')+'>'+esc(x)+'</button>').join('')+'</div>':'')+
    (free?'<input class="akt" data-akt="'+ph+'|'+k+':n" value="'+esc(a[k+':n']||'')+'" placeholder="'+(id==='fix'?'例：L4-5・仙骨':id==='irt'?'例：右足首（以前の捻挫）':id==='gait'?'例：右肩屈筋と左股関節屈筋':id==='react'?'例：大腰筋→腹筋':id==='disc'?'例：C5-6':id==='cran'?'例：左側':'内容（場所など）')+'">':''):'')+'</td></tr>'}).join('');
 const mus=AKM.map(([g,arr])=>{const rows=arr.filter(([k,n,c])=>all||c||a['a:'+k+'|R']||a['a:'+k+'|L']||pre['a:'+k+'|R']||pre['a:'+k+'|L']);if(!rows.length)return '';
   return '<tr class="mgrp"><th colspan="3">'+g+'</th></tr>'+rows.map(([k,n])=>{const id=R=>'a:'+k+'|'+R;return '<tr><th>'+esc(n)+'</th><td>'+akChip(ph,id('R'),a[id('R')],'m')+prev(id('R'))+'</td><td>'+akChip(ph,id('L'),a[id('L')],'m')+prev(id('L'))+'</td></tr>'}).join('')}).join('');
 return '<div class="card"><h2>AK（筋反射テスト）・'+AKP[ph]+'</h2><p class="mut">押すたびに切りかわります（筋：－→強→弱、チェック：－→反応あり→反応なし）。調べたところだけ押してください。'+(post?'「前」は施術前の記録です。':'')+'</p>'+
  '<h3>チェック</h3><table class="mtbl akt-t"><tbody>'+chk+'</tbody></table>'+
  '<h3>筋'+(all?'（すべて）':'（よく使う筋）')+'</h3><table class="mtbl akt-t"><thead><tr><th>筋</th><th>右</th><th>左</th></tr></thead><tbody>'+mus+'</tbody></table>'+
  '<p><button class="link" data-act="akAll">'+(all?'よく使う筋だけにする':'ほかの筋も出す（シノプシス第8章の筋テスト）')+'</button></p>'+
  '<p class="note">名前と項目は『アプライドキネシオロジー シノプシス 第2版』に合わせています。AKの筋反射テストは、研究では診断としての正確さが確かめられていないため、MMTの判定・点数とは分けて、記録と施術前後の比較だけにしています。</p></div>'}
// 記録の一覧（チェック→筋の順）
function akIds(mc){const pre=mc.ak&&mc.ak.pre||{},post=mc.ak&&mc.ak.post||{},has=k=>pre[k]||post[k],out=[];
 AKC.forEach(([id])=>{if(has('c:'+id))out.push('c:'+id)});AKM.forEach(([g,a])=>a.forEach(([k])=>['R','L'].forEach(sd=>{if(has('a:'+k+'|'+sd))out.push('a:'+k+'|'+sd)})));
 Object.keys(pre).concat(Object.keys(post)).forEach(k=>{if(/^m:/.test(k)&&!out.includes(k))out.push(k)});return out}
const akDet=(a,k)=>[a[k+':t'],a[k+':n']].filter(Boolean).join('・');
// 結果の画面のカード：施術前→施術後
function mAkCard(mc){if(!akHas(mc))return '';const pre=mc.ak.pre||{},post=mc.ak.post||{};
 const cv=v=>v==='+'?'<b class="s-ng">反応あり</b>':v==='-'?'<span class="s-ok">反応なし</span>':v==='W'?'<b class="s-ng">弱</b>':v==='S'?'<span class="s-ok">強</span>':'<span class="mut">－</span>';
 const ids=akIds(mc),ck=ids.filter(k=>/^c:/.test(k)),ms=ids.filter(k=>!/^c:/.test(k));
 const row=k=>{const d=[akDet(pre,k),akDet(post,k)].filter(Boolean);return '<tr><th>'+esc(akName(k))+(d.length?'<small>'+esc([...new Set(d)].join(' → '))+'</small>':'')+'</th><td>'+cv(pre[k])+'</td><td>'+cv(post[k])+'</td></tr>'};
 const S=akSum(mc);
 return '<div class="card"><h2>AK（筋反射テスト）</h2>'+(S.txt?'<p><b>'+esc(S.txt)+'</b></p>':'')+'<table class="mtbl akr"><thead><tr><th>項目</th><th>施術前</th><th>施術後</th></tr></thead><tbody>'+(ck.length?'<tr class="mgrp"><th colspan="3">チェック</th></tr>'+ck.map(row).join(''):'')+(ms.length?'<tr class="mgrp"><th colspan="3">筋</th></tr>'+ms.map(row).join(''):'')+'</tbody></table>'+
  '<p class="note">AKの記録です（MMTの判定・点数には入れていません）。<button class="link" data-act="mToMotion">記録を直す</button></p></div>'}
function akSum(mc){const pre=mc.ak&&mc.ak.pre||{},post=mc.ak&&mc.ak.post||{},ids=akIds(mc);
 const bad=v=>v==='W'||v==='+',nPre=ids.filter(k=>bad(pre[k])).length,fixed=ids.filter(k=>bad(pre[k])&&post[k]&&!bad(post[k])).length,still=ids.filter(k=>bad(pre[k])&&bad(post[k])).length,newb=ids.filter(k=>!bad(pre[k])&&bad(post[k])).length;
 const hasPost=ids.some(k=>post[k]);return {nPre,fixed,still,newb,txt:nPre?'施術前に反応があった '+nPre+'か所'+(hasPost?' → 施術後 '+fixed+'か所が改善'+(still?'・'+still+'か所は残る':''):''):(hasPost&&newb?'施術後に反応が出た '+newb+'か所':'')}}
function akLines(mc){const pre=mc.ak&&mc.ak.pre||{},post=mc.ak&&mc.ak.post||{};
 return akIds(mc).filter(k=>pre[k]==='+'||post[k]==='+'||pre[k]==='W'||post[k]==='W').map(k=>{const d=akDet(pre,k)||akDet(post,k);return akName(k)+(d?'（'+d+'）':'')+'：'+(pre[k]?akW(pre[k]):'－')+(post[k]?' → '+akW(post[k]):'')})}
/* 筋力検査（MMT）の入力画面 */
function vMmtForm(mc){const mode=st.mmtMode||'mmt',tabs='<div class="seg aktabs">'+[['mmt','MMT（0〜5）'],['pre','AK 施術前'],['post','AK 施術後']].map(([k,l])=>'<button class="btn'+(mode===k?' on':'')+'" data-act="mmtMode" data-m="'+k+'">'+l+'</button>').join('')+'</div>';
 if(mode!=='mmt')return tabs+vAkForm(mc,mode);return tabs+vMmtForm0(mc)}
function vMmtForm0(mc){const m=mc.manual||{},pv=mPrev(mc),pr={};if(pv&&pv.sum&&pv.sum.rows)pv.sum.rows.forEach(x=>pr[x.key+'|'+(x.side||'')]=x);
 const sel=(k,sd)=>{const id=k+'|'+(sd||''),v=m[id],p=pr[k+'|'+(sd||'')];return '<select data-mman="'+id+'" aria-label="'+esc(MS[k].l+(sd?' '+jp(sd):''))+'"><option value="">-</option>'+[5,4,3,2,1,0].map(g=>'<option'+(v!=null&&+v===g?' selected':'')+'>'+g+'</option>').join('')+'</select>'+(p&&p.val!=null?'<small class="mut">前回 '+p.val+'</small>':'')};
 const num=(k,sd)=>{const id=k+'|'+sd,v=m[id],p=pr[k+'|'+sd];return '<input type="number" inputmode="decimal" step="0.1" min="0" max="99" data-mman="'+id+'" value="'+esc(v==null?'':String(v))+'" aria-label="握力 '+jp(sd)+'">'+(p&&p.val!=null?'<small class="mut">前回 '+p.val+'</small>':'')};
 return '<div class="card"><h2>徒手筋力検査（MMT）</h2><p class="mut">測った筋だけ入れてください（空欄のままでかまいません）。入れた値は自動で残り、「結果を見る」で判定・前回との比較・セルフケアが出ます。</p>'+
  '<details class="mlegend"><summary>段階の目安</summary><ul><li><b>5</b> 正常：強い抵抗に勝てる</li><li><b>4</b> ある程度の抵抗に勝てる</li><li><b>3</b> 重力に逆らって全範囲を動かせる</li><li><b>2</b> 重力を除けば動かせる</li><li><b>1</b> 筋の収縮だけ見える・ふれる</li><li><b>0</b> 収縮なし</li></ul></details>'+
  '<table class="mtbl mman mmtf"><thead><tr><th>動き（主な筋）</th><th>右</th><th>左</th></tr></thead><tbody>'+
  MMTL.map(([g,a])=>'<tr class="mgrp"><th colspan="3">'+g+'</th></tr>'+a.map(([k,l,mm,ex,one])=>'<tr><th>'+esc(l)+'<small>'+esc(mm)+'</small></th>'+(one?'<td colspan="2">'+sel('mmt_'+k,null)+'</td>':'<td>'+sel('mmt_'+k,'R')+'</td><td>'+sel('mmt_'+k,'L')+'</td>')+'</tr>').join('')).join('')+
  '<tr class="mgrp"><th colspan="3">握力（kg・握力計がある時）</th></tr><tr><th>握力</th><td>'+num('mmt_grip','R')+'</td><td>'+num('mmt_grip','L')+'</td></tr></tbody></table></div>'}

/* ===== 9. まとめ ===== */
const ORDERK=['loadLR','comAP','shFlex','shExt','shAbd','shER','shIR','elbowFlex','elbowExt','neckFlex','neckExt','neckLat','neckRot','trunkFlex','trunkExt','trunkLat','trunkRot','hipFlex','hipExt','hipAbd','hipAdd','hipIR','hipER','kneeFlex','ankDF','ankPF','stsTime','holdTime','sway','kneeIn','pelDrop','pelTilt','trunkSide','depth','lean','heel','sym','icFlex','absorb','trunkAbs'];
function mCombine(mc){const T=MT[mc.test],rows=[];
 for(const c of T.clips){const r=mc.res[c.k];if(r&&r.ok)r.rows.forEach(x=>rows.push(Object.assign({clip:c.k},x)))}
 // 先生が角度計で測って入れた値
 for(const id in (mc.manual||{})){const v=mc.manual[id];if(v==null||v===''||!isFinite(+v))continue;const [k,sd]=id.split('|');if(!MS[k])continue;rows.push(Object.assign({clip:'man'},row(mc.test,k,sd||null,+v,{man:1})))}
 // 左右のない値（首・体の前屈など）が左右両方の動画にあるときは平均
 const out=[],seen={};
 for(const x of rows){const id=x.key+'|'+(x.side||'');if(seen[id]){const o=seen[id];if(x.val!=null&&o.val!=null){o.val=Math.round((o.val+x.val)/2*10)/10;const s=mSpec(o.key,mc.test);o.st=mJudge(o.val,s);o.sc=mScore(o.val,s)}else if(o.val==null)Object.assign(o,x);continue}const o=Object.assign({},x);seen[id]=o;out.push(o)}
 out.sort((a,b)=>ORDERK.indexOf(a.key)-ORDERK.indexOf(b.key)||(a.side==='R'?-1:1));
 // 左右差
 const lr=[];{const by={};out.forEach(x=>{const m=MS[x.key];if(m&&x.side&&!m.info&&(m.rom||m.mmt||x.key==='heelReps'))(by[x.key]=by[x.key]||{})[x.side]=x});
  for(const k in by){const a=by[k],m=MS[k];if(!(a.R&&a.L&&a.R.val!=null&&a.L.val!=null))continue;const d=Math.abs(a.R.val-a.L.val),low=a.R.val<a.L.val?'R':'L';
   if(m.rom){if(d>=10)lr.push({key:k,d:Math.round(d),low,st:d>=20?'ng':'wn',u:'°'})}
   else if(m.mmt){if(d>=1)lr.push({key:k,d,low,st:d>=2?'ng':'wn',u:'段階'})}
   else{const hi=Math.max(a.R.val,a.L.val),q=hi?Math.min(a.R.val,a.L.val)/hi:1;if(q<0.9)lr.push({key:k,d:Math.round(d),low,st:q<0.75?'ng':'wn',u:'回'})}}}
 const main={cs30:'cs30Reps',heel:'heelReps'}[mc.test],noAge=main&&!out.some(x=>x.key===main&&x.st);
 const sc=out.map(x=>x.sc).filter(v=>v!=null),score=sc.length&&!noAge&&!T.noScore?Math.round(gMean(sc)):null;
 const find=out.filter(x=>x.st&&x.st!=='ok').sort((a,b)=>(a.sc==null?99:a.sc)-(b.sc==null?99:b.sc));
 return {rows:out,lr,score,find,noAge}}
function mFindTxt(x,test){const s=MS[x.key]||{},v=mFmt(x,s),sd=x.side?jp(x.side):'';
 switch(x.key){
  case 'loadLR':return '体重が'+sd+'足に多くかかっています（右'+x.pR+'%・左'+(100-x.pR)+'%）';
  case 'kneeIn':return sd+'膝が内側に入っています（'+v+'）';
  case 'trunkSide':return x.toward?'上半身が'+sd+'脚の側へ傾いています（'+v+'）':'上半身が'+sd+'へ傾いています（'+v+'）';
  case 'pelDrop':return sd+'脚で立った時、反対側の骨盤が下がっています（'+v+'）';
  case 'pelTilt':return '骨盤が傾いています（'+sd+'が低い・'+v+'）';
  case 'depth':return 'しゃがむ深さが浅めです（膝 '+v+'）';
  case 'lean':return x.dir==='trunk'?'しゃがむ時に上半身が前へ倒れすぎています（すねとの差 '+v+'）':'しゃがむ時に膝が前に出すぎています（上半身とすねの差 '+v+'）';
  case 'heel':return 'しゃがんだ時にかかとが浮いています';
  case 'sym':return (x.side?sd+'足が先に':'左右の足が')+'着地しています（ずれ '+v+'）';
  case 'icFlex':return '膝が伸びたまま着地しています（'+v+'）';
  case 'absorb':return '着地後の膝の曲がりが少なく、かたい着地です（'+v+'）';
  case 'trunkAbs':return '着地後に上半身が前へ倒れていません（'+v+'）';
  case 'stsTime':return '5回の立ち上がりに'+v+'かかっています'+(x.est?'（見積もり）':'');
  case 'holdTime':return sd+'脚で立っていられたのは'+v+(x.more?'以上':'')+'です';
  case 'sway':return sd+'脚で立った時の重心の揺れが大きめです（左右に約'+v+'）';
  case 'cs30Reps':return '30秒で立ち上がれたのは'+v+(x.more?'以上':'')+'です'+(x.grade?'（同年代の5段階評価で'+x.grade+'：'+CSG[x.grade]+'）':'');
  case 'heelReps':return sd+'脚のかかと上げは'+v+'でした（目安 '+mSpec('heelReps',test).good+'回）';
  case 'neckRot':return '顔を'+sd+'へ向ける動きが小さめです（'+v+'・参考 60°）';
  case 'neckLat':return '首を'+sd+'へ倒す動きが小さめです（'+v+'・参考 50°）';
  case 'trunkLat':return '体を'+sd+'へ倒す動きが小さめです（'+v+'・参考 50°）';
  case 'trunkRot':return '体を'+sd+'へひねる動きが小さめです（'+v+'・参考 40°）';
  case 'elbowExt':return sd+'の肘が伸びきっていません（'+v+'）';
  case 'hva':return sd+'足の親指が'+(x.st==='wn'?'やや':'')+'外側へ曲がっています（'+v+'・'+hvGrade(x.val)+'）';
  default:if(s.mmt)return (sd?sd+'の':'')+s.l+'が弱めです（MMT '+v+'）';if(s.rom)return (sd?sd+'の':'')+s.l.replace(/（.*$/,'')+'が小さめです（'+v+(s.ref?'・参考 '+s.ref+'°':'')+'）'}
 return s.l+'：'+v}
/* 可動域の制限と重心の偏りをつなぐ一言 */
function mLinkTxt(C){const ld=C.rows.find(x=>x.key==='loadLR'&&x.st&&x.st!=='ok');if(!ld)return '';const hv=ld.side,lt=op(hv);
 const lim=C.rows.filter(x=>MS[x.key]&&MS[x.key].rom&&x.side&&x.st&&x.st!=='ok'&&['hipFlex','hipExt','hipAbd','hipAdd','hipIR','hipER','kneeFlex','ankDF','ankPF'].includes(x.key));
 if(!lim.length)return '';const same=lim.filter(x=>x.side===hv),other=lim.filter(x=>x.side===lt);
 const nm=a=>a.map(x=>MS[x.key].l.replace(/（.*$/,'')).join('・');
 if(other.length)return '重心が'+jp(hv)+'に寄っています。'+jp(lt)+'の'+nm(other)+'の動きが小さいため、'+jp(lt)+'脚に体重をのせにくくなっている可能性があります。';
 if(same.length)return '重心が'+jp(hv)+'に寄っていて、'+jp(hv)+'の'+nm(same)+'の動きも小さめです。体重をかけ続けている側が硬くなっている可能性があります。';return ''}
/* おすすめのセルフケア */
Object.assign(EX,Object.assign({
 glutS:['お尻のストレッチ（4の字）','股関節を内側へねじる範囲を広げる','椅子に座り、片方の足首を反対の膝にのせる。背すじを伸ばしたまま、胸をゆっくり前へ倒す。お尻の奥が伸びるところで止める。','左右30秒×2回'],
 hipRot:['股関節のひねり運動（座って）','股関節を内・外にねじる動きを広げる','椅子に座って膝を90°に曲げ、ももは動かさずに足先をゆっくり外へ・内へ動かす。痛みのない範囲で大きく。','左右10往復×2セット'],
 itbS:['お尻の横〜太もも外側のストレッチ','脚を内側へ動かす範囲を広げる','立って、伸ばしたい側の脚を反対の脚の後ろへ交差させ、体を反対側へゆっくり倒す。お尻の横〜太もも外側が伸びるところで止める。','左右30秒×2回'],
 neckRot:['首のひねりストレッチ','横を向く動きを広げる','背すじを伸ばして座り、あごを軽く引いたまま顔をゆっくり横へ向ける。いちばん向いたところで10秒止める。','左右3回ずつ'],
 elbS:['肘の曲げ伸ばし','肘の動く範囲を広げる','腕を前に伸ばし、手のひらを上に向けて反対の手で指先をゆっくり下へ引いて10秒。次に肘をしっかり曲げて、手を肩に近づけて5秒。','10回×2セット'],
 shRot:['肩のひねり運動（タオル）','肩を内・外にねじる動きを広げる','背中でタオルの上と下を持ち、上の手で引き上げる・下の手で引き下げるを交互にゆっくり行う。','10往復×2セット'],
 landsoft:['やわらかく着地する練習','膝と股関節を曲げて衝撃を吸収する','10〜20cmの台から降りて両足で着地し、膝とお尻を曲げて2秒止まる。膝はつま先と同じ向きに。','10回×2セット'],
 chairst:['椅子からの立ち座り','太もも・お尻の筋力をつける','椅子に浅く座り、腕を胸の前で組んで、ゆっくり立って座る。膝はつま先と同じ向きに。','10回×2セット'],
 calfR:['かかと上げ（カーフレイズ）','ふくらはぎの筋力と足首の動き','壁に手を添えて立ち、かかとをゆっくり上げて2秒止め、ゆっくり下ろす。','15回×2セット']},
 Object.fromEntries(Object.entries({}).filter(()=>0))));
function mCare(mc,C){const w={};const add=(id,v)=>{if(EX[id])w[id]=(w[id]||0)+v};
 C.find.forEach(x=>{const s=MS[x.key];if(!s||!s.ex)return;s.ex.forEach((id,j)=>add(id,(100-(x.sc==null?60:x.sc))*(j===0?1:0.7)))});
 C.lr.forEach(x=>{const s=MS[x.key];if(s&&s.ex&&s.ex[0])add(s.ex[0],x.st==='ng'?40:20)});
 const auto=Object.keys(w).sort((a,b)=>w[b]-w[a]).slice(0,4);return mc.care&&Array.isArray(mc.care.ex)?mc.care.ex.filter(id=>EX[id]):auto}

/* ===== 10. 画面 ===== */
const MV=v=>MT[st.mc&&st.mc.test]&&MT[st.mc.test].clips.find(c=>c.k===v);
function newMC(){return {id:uid('m'),test:null,date:new Date().toISOString(),clips:{},res:{},manual:{},ak:null,hv:null,comment:null,care:null,saved:false,dirty:false,fromHistory:false}}
function mReady(mc){const T=MT[mc.test];if(!T)return false;if(T.form)return Object.values(mc.manual||{}).some(v=>v!==''&&v!=null)||akHas(mc);const ok=k=>mc.res[k]&&mc.res[k].ok;const req=T.clips.filter(c=>c.req);if(req.length)return req.every(c=>ok(c.k));return T.clips.filter(c=>ok(c.k)).length>=(T.need||1)}
function vPick(){const p=st.patient;
 return '<div class="wrap"><div class="crumb"><button class="back" data-act="back">← 戻る</button><b>'+esc(p.name)+' さん</b><span class="mut">動作分析</span></div><h1>何を調べますか？</h1><p class="lead">動画をスマホで撮ると、AIが体の目印を読み取って、角度・重心・動きのクセを出します。動画は端末の中で解析し、保存はしません（決めのコマの写真だけ暗号化して保存します）。</p>'+
 MGRP.map(([g,t,s])=>{const ks=Object.keys(MT).filter(k=>MT[k].grp===g&&(!MT[k].on||MT[k].on()));if(!ks.length)return '';return '<h2 class="mgh">'+t+'<small>'+s+'</small></h2><div class="mpick">'+ks.map(k=>{const T=MT[k];return '<button class="mpc" data-act="mPick" data-t="'+k+'"><b>'+T.name+'</b><span>'+T.sub+'</span><small>'+(T.photo?'撮る写真：足を上から（両足）':T.form?'動画なし（先生が入力）':'撮る動画：'+T.clips.map(c=>c.label).join('・'))+'</small></button>'}).join('')+'</div>'}).join('')+'</div>'}
function vMotion(){const mc=st.mc;if(!mc||!mc.test)return vPick();const T=MT[mc.test];
 if(T.form)return '<div class="wrap"><div class="crumb"><button class="back" data-act="back">← 戻る</button><b>'+esc(st.patient.name)+' さん</b><span class="mut">'+T.name+'</span>'+(mc.fromHistory?'':'<button class="link" data-act="mRepick" style="margin-left:auto">検査を選び直す</button>')+'</div><p class="lead">'+esc(T.sub)+'。</p>'+(T.view?T.view(mc):vMmtForm(mc))+'</div><div class="actbar"><button class="btn pri big" data-act="mToRes"'+(mReady(mc)?'':' disabled')+'>結果を見る</button></div>';if(!T.clips.find(c=>c.k===st.mtab))st.mtab=T.clips[0].k;const k=st.mtab,c=MV(k),cl=mc.clips[k],r=mc.res[k];
 const tabs='<div class="tabs mtabs" role="tablist" style="grid-template-columns:repeat('+T.clips.length+',minmax(0,1fr))">'+T.clips.map(o=>{const rr=mc.res[o.k];return '<button role="tab" aria-selected="'+(k===o.k)+'" class="tab'+(k===o.k?' on':'')+(rr&&rr.ok?' done':'')+'" data-act="mTab" data-k="'+o.k+'"><b>'+o.label+'</b><small>'+(st.mbusy[o.k]?'解析中…':rr?(rr.ok?'✓ 解析済み':'撮り直しが必要'):(o.req?'未撮影（必須）':'未撮影'))+'</small></button>'}).join('')+'</div>';
 let stage;
 if(st.mbusy[k])stage='<div class="busy"><div><div class="spin"></div><span id="mprog">'+esc(st.mbusy[k].txt)+'</span><div class="gbar"><i id="mbar" style="width:'+Math.round((st.mbusy[k].p||0)*100)+'%"></i></div><p class="note">解析が終わるまで、この画面のままお待ちください。</p><button class="btn" data-act="mCancel">中止する</button></div></div>';
 else if(!cl){const seq=T.seq&&T.seq[k];stage='<div class="card mguide"><h2>'+c.label+'の撮り方</h2><ul>'+(T.tips[k]||[]).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+(seq?'<ol class="mseqlist">'+seq.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'')+
  '<div class="gbtns">'+(gCanRec()?'<button class="btn pri big" data-act="mRec">動画を撮影する</button><label class="btn big" for="mfile">撮った動画を選ぶ</label></div><p class="note"><label class="link" for="mfileCam">うまく撮影できないときは、スマホのカメラで撮る</label></p>':'<label class="btn pri big" for="mfileCam">動画を撮影する</label><label class="btn big" for="mfile">撮った動画を選ぶ</label></div>')+(st.merr[k]?'<div class="warn">'+esc(st.merr[k])+'</div>':'')+'</div>'}
 else{const next=T.clips.find(o=>o.k!==k&&!mc.clips[o.k]);
  stage=(r&&r.ok?'<div class="mkfs">'+r.kf.map((f,j)=>mKFHtml(k,j,f)).join('')+'</div>'+mQuick(r):'')+(r?r.warn.map(w=>'<div class="warn">'+esc(w)+'</div>').join(''):'')+(r&&r.note?'<p class="note">'+esc(r.note)+'</p>':'')+(st.merr[k]?'<div class="warn">'+esc(st.merr[k])+'</div>':'')+
  '<div class="edbar">'+(gCanRec()?'<button class="btn" data-act="mRec">撮り直す</button>':'<label class="btn" for="mfileCam">撮り直す</label>')+'<label class="btn" for="mfile">別の動画を選ぶ</label>'+(next?'<button class="btn pri" data-act="mTab" data-k="'+next.k+'">次へ：'+next.label+' →</button>':'')+'</div>'}
 const ready=mReady(mc)&&!Object.values(st.mbusy).some(Boolean);
 return '<div class="wrap"><div class="crumb"><button class="back" data-act="back">← 戻る</button><b>'+esc(st.patient.name)+' さん</b><span class="mut">'+T.name+'</span>'+(mc.fromHistory?'':'<button class="link" data-act="mRepick" style="margin-left:auto">検査を選び直す</button>')+'</div>'+
 '<div class="eng" id="eng"></div><p class="lead">'+esc(T.sub)+'。'+(T.need&&!T.clips.some(x=>x.req)?'どれか1本からでも分析できます。':'')+'</p>'+tabs+stage+
 '<input type="file" id="mfileCam" accept="video/*" capture="environment" class="vh" tabindex="-1"><input type="file" id="mfile" accept="video/*" class="vh" tabindex="-1"></div>'+
 '<div class="actbar"><button class="btn pri big" data-act="mToRes"'+(ready?'':' disabled')+'>結果を見る</button></div>'}
function mQuick(r){if(!r.rows.length)return '';return '<ul class="mquick">'+r.rows.map(x=>'<li class="'+(x.st||'')+'"><span>'+esc((x.side?jp(x.side)+'・':'')+(MS[x.key]||{}).l)+'</span><b>'+esc(mFmt(x))+(x.more?'以上':'')+'</b></li>').join('')+'</ul>'}
function mKFHtml(k,j,f){return '<figure class="mkf"><canvas data-mkf="'+k+'|'+j+'" width="10" height="10" role="img" aria-label="'+esc(f.cap)+'"></canvas><figcaption>'+esc(f.cap)+'</figcaption></figure>'}
const SC={ok:'#22a86a',wn:'#f0a020',ng:'#ff4d3a'};
function mRef(p,ref,cl,kf){if(!ref)return null;if(ref[0]==='com'){return null}if(ref[0]==='nose')return p.nose;if(ref[0]==='mid')return mid(p.R[ref[1]],p.L[ref[1]]);if(ref[0]==='near'){const s=p[kf.near||p.near||'R'];return s&&s[ref[1]]}return p[ref[0]]&&p[ref[0]][ref[1]]}
function mDrawKF(cv,cl,kf){const img=kf.img,W0=img?img.width:Math.round(540*cl.ar),H0=img?img.height:540;
 const box=cv.parentElement,cw=Math.max(120,Math.min((box&&box.clientWidth)||300,560)),k=cw/W0,ch=Math.round(H0*k),dpr=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.width=cw+'px';cv.style.height=ch+'px';const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 if(img)ctx.drawImage(img,0,0,cw,ch);else{ctx.fillStyle='#24302b';ctx.fillRect(0,0,cw,ch)}
 mOverlay(ctx,cl,kf,cw,ch)}
function mOverlay(ctx,cl,kf,W,H){const p=mRaw(cl,kf.i),M=q=>[q.x/cl.ar*W,q.y*H],lw=Math.max(2,W/150);
 let pts=p;if(kf.near){const o={R:{},L:{},nose:p.nose};o[kf.near]=p[kf.near];pts=o}
 ctx.save();ctx.globalAlpha=0.5;try{gDrawSkel(ctx,pts,M,lw*0.8,null,kf.i,true)}catch(e){}ctx.restore();
 const fs=Math.max(11,Math.round(W/24));ctx.font='700 '+fs+'px system-ui,sans-serif';ctx.textBaseline='middle';
 const labels=[];
 for(const m of kf.marks||[]){const col=SC[m.st]||'#ffffff';
  if(m.com){const c=m.side?mCOM(p,{sides:[kf.near||p.near||'R',kf.near||p.near||'R'],side:1}):mCOM(p);if(c){const q=M(c),fy=Math.max(...['R','L'].map(s=>{const f=footC(p[s]);return f?M(f)[1]:0}),q[1]);
    ctx.save();ctx.setLineDash([lw*2,lw*2]);ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0],fy+lw*4);ctx.stroke();ctx.restore();
    ctx.beginPath();ctx.arc(q[0],q[1],lw*3.2,0,7);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=lw;ctx.strokeStyle='#111';ctx.stroke();
    labels.push({x:q[0],y:Math.min(H-fs,fy+fs*1.2),t:m.lab,col})}continue}
  const pts2=(m.line||[]).map(r=>mRef(p,r,cl,kf)).filter(Boolean).map(M);
  if(m.ref&&pts2.length){const a=pts2[0],L=Math.max(W,H)*0.18;ctx.save();ctx.setLineDash([lw*2,lw*2]);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=lw*0.8;ctx.beginPath();if(m.ref==='v'){ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0],a[1]-L)}else{ctx.moveTo(a[0]-L*0.6,a[1]);ctx.lineTo(a[0]+L*0.6,a[1])}ctx.stroke();ctx.restore()}
  if(m.dash){const d=m.dash.map(r=>mRef(p,r,cl,kf));if(d[0]&&d[1]){const a=M(d[0]),b=M(d[1]);ctx.save();ctx.setLineDash([lw*1.5,lw*1.5]);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=lw*0.8;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.restore()}}
  if(pts2.length>1){ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();pts2.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=lw*2.6;ctx.stroke();ctx.strokeStyle=col;ctx.lineWidth=lw*1.6;ctx.stroke();
   pts2.forEach(q=>{ctx.beginPath();ctx.arc(q[0],q[1],lw*1.4,0,7);ctx.fillStyle=col;ctx.fill()})}
  const at=m.at&&mRef(p,m.at,cl,kf);if(at&&m.lab){const q=M(at);labels.push({x:q[0]+lw*4,y:q[1],t:m.lab,col})}}
 // ラベルは重ならないように少しずつずらす
 labels.sort((a,b)=>a.y-b.y);let lastY=-1e9;for(const L of labels){const tw=ctx.measureText(L.t).width,ph=fs*0.35,bw=tw+ph*2,bh=fs*1.35;let x=Math.min(Math.max(2,L.x),W-bw-2),y=Math.max(bh/2+2,L.y);if(y-lastY<bh+2)y=lastY+bh+2;if(y>H-bh/2-2)y=H-bh/2-2;lastY=y;
  ctx.fillStyle='rgba(0,0,0,.7)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y-bh/2,bw,bh,bh/2);else ctx.rect(x,y-bh/2,bw,bh);ctx.fill();ctx.fillStyle=L.col;ctx.fillText(L.t,x+ph,y+1)}}
function mDrawAll(){$$('canvas[data-mkf]').forEach(cv=>{const [k,j]=cv.dataset.mkf.split('|'),mc=st.mc,cl=mc&&mc.clips[k],r=mc&&mc.res[k],kf=r&&r.kf&&r.kf[+j];if(cl&&kf)try{mDrawKF(cv,cl,kf)}catch(e){console.error(e)}});try{hvDrawAll()}catch(e){console.error(e)}}

/* 結果の画面 */
function mPrev(mc){const a=(st.motionList||[]).filter(s=>s.test===mc.test&&s.id!==mc.id&&String(s.date)<String(mc.date)&&s.sum);return a.length?a[0]:null}
/* ===== 前回との比較：これまでの記録の変化（グラフ） ===== */
// 同じ検査の過去の記録（最大7回）と今回を、日付の古い順に並べる
function mHist(mc,C){const L=(st.motionList||[]).filter(x=>x.test===mc.test&&x.id!==mc.id&&x.sum&&x.sum.rows&&String(x.date)<String(mc.date)).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date))).slice(-7);
 const ses=L.map(x=>({date:x.date,rows:x.sum.rows})).concat([{date:mc.date,rows:C.rows,cur:1}]),by={};
 ses.forEach((x,j)=>x.rows.forEach(r=>{if(r.val==null||!isFinite(r.val)||(MS[r.key]||{}).flag)return;let id=r.key+'|'+(r.side||''),v=+r.val;
  if(r.key==='loadLR'){id='loadLR|';v=r.pR!=null?r.pR:(r.side==='R'?50+r.val:50-r.val)}// 左右の体重は「右足にかかる割合」で1本の線に
  (by[id]=by[id]||Array(ses.length).fill(null))[j]=v}));
 return {ses,by}}
const MDIFF={'°':5,'':1,'回':2,'秒':0.5,'cm':1,'%':3,'kg':2};
// 今回と前回の差（意味のある大きさのものだけ）。better：良い方向か
function mDiff(key,a,b){const s=MS[key]||{},u=key==='loadLR'?'%':(s.u||''),d=a-b;if(a==null||b==null||Math.abs(d)<(MDIFF[u]||0))return null;
 let better=null;if(!s.info||s.hi){if(key==='loadLR')better=Math.abs(a-50)<Math.abs(b-50);else better=s.hi?d>0:d<0}
 const dec=s.dec==null?0:s.dec;return {d,u,better,txt:(d>0?'+':'−')+(dec?Math.abs(d).toFixed(dec):Math.round(Math.abs(d)))+u}}
function mTrendItems(mc,C){const H=mHist(mc,C);if(H.ses.length<2)return {H,items:[]};const seen={},items=[];
 const name=k=>k==='loadLR'?'右足にかかる体重の割合':(MS[k]||{}).l||k;
 ORDERK.concat(Object.keys(MS)).forEach(k=>{if(seen[k])return;seen[k]=1;const ids=['|','|R','|L'].map(x=>k+x).filter(id=>H.by[id]&&H.by[id].filter(v=>v!=null).length>=2);if(!ids.length)return;
  const ser=ids.map(id=>({side:id.split('|')[1]||null,v:H.by[id]}));const last=H.ses.length-1;
  const ch=ser.map(x=>{let j=last-1;while(j>=0&&x.v[j]==null)j--;return j>=0&&x.v[last]!=null?Object.assign({side:x.side},mDiff(k,x.v[last],x.v[j])||{}):null}).filter(x=>x&&x.txt);
  items.push({key:k,name:name(k),ser,ch,bad:C.rows.some(r=>r.key===k&&r.st&&r.st!=='ok')})});
 return {H,items}}
// 小さな折れ線グラフ（右＝青・左＝オレンジ。線の終わりに「右」「左」と値を書く）
function mTrendSVG(it,H){const W=320,Hh=118,pl=34,pr=58,pt=12,pb=24,n=H.ses.length,s=MS[it.key]||{},u=it.key==='loadLR'?'%':(s.u||''),dec=s.dec==null?0:s.dec;
 const all=it.ser.flatMap(x=>x.v).filter(v=>v!=null),g=(s.hi||s.foot)&&s.good!=null&&!s.info&&it.key!=='loadLR'?s.good:null;let lo=Math.min(...all,g==null?Infinity:g),hi=Math.max(...all,g==null?-Infinity:g);
 if(hi-lo<(MDIFF[u]||1)*2){const m=(hi+lo)/2,h=(MDIFF[u]||1);lo=m-h;hi=m+h}const pad=(hi-lo)*0.12;lo-=pad;hi+=pad;
 const X=j=>pl+(n===1?0:j*(W-pl-pr)/(n-1)),Y=v=>pt+(hi-v)/(hi-lo)*(Hh-pt-pb),f=v=>(dec?v.toFixed(dec):Math.round(v))+u,dt=d=>{const x=new Date(d);return (x.getMonth()+1)+'/'+x.getDate()};
 let h='<svg viewBox="0 0 '+W+' '+Hh+'" class="mtr-svg" role="img" aria-label="'+esc(it.name)+'の変化">';
 [lo+pad,hi-pad].forEach(v=>{h+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" class="mtr-grid"/><text x="'+(pl-6)+'" y="'+(Y(v)+4).toFixed(1)+'" class="mtr-ax" text-anchor="end">'+f(v)+'</text>'});
 if(g!=null)h+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+Y(g).toFixed(1)+'" y2="'+Y(g).toFixed(1)+'" class="mtr-goal"/><text x="'+(pl+4)+'" y="'+(Y(g)-4).toFixed(1)+'" class="mtr-ax">良好の目安</text>';
 H.ses.forEach((x,j)=>{if(n<=5||j===0||j===n-1)h+='<text x="'+X(j).toFixed(1)+'" y="'+(Hh-6)+'" class="mtr-ax" text-anchor="middle">'+(x.cur?'今回':dt(x.date))+'</text>'});
 const lab=[];it.ser.forEach(x=>{const cls=x.side==='L'?'mtr-L':'mtr-R',pts=[];x.v.forEach((v,j)=>{if(v!=null)pts.push([X(j),Y(v),v,j])});
  if(pts.length>1)h+='<polyline class="'+cls+'" points="'+pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')+'"/>';
  pts.forEach(q=>{h+='<circle class="'+cls+'" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="4.5" data-tip="'+esc((H.ses[q[3]].cur?'今回':fmtDate(H.ses[q[3]].date))+'　'+(x.side?jp(x.side)+' ':'')+f(q[2]))+'"/>'});
  const L=pts[pts.length-1];if(L)lab.push({y:L[1],t:(x.side?jp(x.side)+' ':'')+f(L[2])})});
 lab.sort((a,b)=>a.y-b.y);for(let i=1;i<lab.length;i++)if(lab[i].y-lab[i-1].y<14)lab[i].y=lab[i-1].y+14;// 右と左の文字が重ならないように
 lab.forEach(l=>{h+='<text x="'+(W-pr+8)+'" y="'+(l.y+4).toFixed(1)+'" class="mtr-lab">'+esc(l.t)+'</text>'});
 return h+'</svg>'}
function mTrendCard(mc,C){const {H,items}=mTrendItems(mc,C);if(!items.length)return '';
 // 先に「変化が大きいもの」「気になる項目」を出し、残りは「すべて表示」で
 const sc=it=>(it.ch.length?Math.max(...it.ch.map(c=>Math.abs(c.d)/(MDIFF[c.u]||1))):0)+(it.bad?0.5:0),ord=items.slice().sort((a,b)=>sc(b)-sc(a)),all=st.mtrAll,show=all?ord:ord.slice(0,4);
 const two=items.some(it=>it.ser.length>1);
 return '<div class="card mtr"><h2>これまでの変化<small class="mut" style="font-weight:500;font-size:13px;margin-left:8px">'+H.ses.length+'回分</small></h2>'+
  (two?'<p class="mtr-key"><span class="mtr-sw R"></span>右　<span class="mtr-sw L"></span>左　<span class="mtr-sw G"></span>良好の目安</p>':'')+
  '<div class="mtr-grid2">'+show.map(it=>'<div class="mtr-it"><b>'+esc(it.name)+'</b>'+(it.ch.length?'<small>前回より '+it.ch.map(c=>(c.side?jp(c.side)+' ':'')+c.txt+(c.better==null?'':c.better?'<span class="s-ok">（改善）</span>':'<span class="s-wn">（低下）</span>')).join('・')+'</small>':'<small class="mut">前回とほぼ同じ</small>')+mTrendSVG(it,H)+'</div>').join('')+'</div>'+
  (items.length>4?'<button class="link" data-act="mTrAll">'+(all?'少なく表示':'すべて表示（'+items.length+'項目）')+'</button>':'')+
  '<div class="mtr-tip" hidden></div></div>'}
// レポート・LINE用：前回からの変化（大きいものから）
function mChanges(mc,C,n){const {items}=mTrendItems(mc,C),out=[];items.forEach(it=>it.ch.forEach(c=>out.push({it,c})));out.sort((a,b)=>Math.abs(b.c.d)/(MDIFF[b.c.u]||1)-Math.abs(a.c.d)/(MDIFF[a.c.u]||1));
 return out.slice(0,n||5).map(({it,c})=>it.name.replace(/（.*$/,'')+(c.side?'（'+jp(c.side)+'）':'')+' '+c.txt+(c.better==null?'':c.better?'（改善）':'（低下）'))}

function mTable(mc,C,pv){if(!C.rows.length)return '<p class="mut">'+(mc.test==='mmt'?'MMTの入力はありません（AKの記録だけです）。':'測った値がありません。')+'</p>';const rom=mc.test==='rom'||mc.test==='mmt'||mc.test==='hv',pr={};if(pv&&pv.sum&&pv.sum.rows)pv.sum.rows.forEach(x=>pr[x.key+'|'+(x.side||'')]=x);
 const keys=[];C.rows.forEach(x=>{if(!keys.includes(x.key))keys.push(x.key)});
 const cell=x=>{if(!x)return '<td class="mut">-</td>';const p=pr[x.key+'|'+(x.side||'')];let d='';if(p&&p.val!=null&&x.val!=null&&!MS[x.key].flag){const dv=x.val-p.val;if(Math.abs(dv)>=1)d='<small class="mdelta">前回 '+mFmt(p)+'</small>'}
  return '<td><b class="'+(x.st?'s-'+x.st:'')+'">'+esc(mFmt(x))+(x.more?'以上':'')+(x.est?'<small>（目安）</small>':'')+'</b>'+(x.key==='hva'&&x.val!=null?'<small>'+esc(hvGrade(x.val))+'</small>':'')+d+'</td>'};
 const hasSide=k=>C.rows.some(x=>x.key===k&&x.side&&(MS[k].rom||['kneeIn','holdTime','sway','pelDrop','heelReps','heelHt'].includes(k)));
 let h='<table class="mtbl"><thead><tr><th>項目</th>'+(rom?'<th>右</th><th>左</th><th>参考</th>':'<th>結果</th><th>判定</th>')+'</tr></thead><tbody>';
 for(const k of keys){const s=MS[k],xs=C.rows.filter(x=>x.key===k);
  if(rom&&(s.rom||s.mmt||s.foot)){const R=xs.find(x=>x.side==='R'),L=xs.find(x=>x.side==='L'),one=xs.find(x=>!x.side);
   if(one)h+='<tr><th>'+esc(s.l)+'</th><td colspan="2"><b class="'+(one.st?'s-'+one.st:'')+'">'+esc(mFmt(one))+'</b></td><td class="mut">'+(s.ref!=null?s.ref+(s.u==='°'?'°':''):'-')+'</td></tr>';
   else{const lr=C.lr.find(z=>z.key===k);h+='<tr><th>'+esc(s.l)+(lr?'<small class="s-'+lr.st+'">左右差 '+lr.d+(lr.u||'°')+'</small>':'')+'</th>'+cell(R)+cell(L)+'<td class="mut">'+(s.refTxt?s.refTxt:s.ref!=null?s.ref+(s.u==='°'?'°':''):'-')+'</td></tr>'}}
  else if(hasSide(k)&&!rom){xs.forEach(x=>{h+='<tr><th>'+esc(s.l)+'<small>'+jp(x.side)+'</small></th>'+cell(x)+'<td>'+(x.st?'<span class="badge b-'+x.st+'">'+({ok:'良好',wn:'注意',ng:'要改善'})[x.st]+'</span>':'')+'</td></tr>'})}
  else xs.forEach(x=>{const extra=k==='cs30Reps'&&x.grade?'<small>5段階評価 '+x.grade+'（'+CSG[x.grade]+'）</small>':k==='loadLR'?'<small>右 '+x.pR+'%・左 '+(100-x.pR)+'%'+(x.rise?'（立ち上がる時）':'')+'</small>':k==='comAP'?'<small>かかとから'+Math.round(x.val)+'%</small>':'';
   h+='<tr><th>'+esc(s.l)+extra+'</th>'+(rom?'<td colspan="2">'+cell(x).replace(/^<td>|<\/td>$/g,'')+'</td><td class="mut">'+(k==='comAP'?'40%前後':'-')+'</td>':cell(x)+'<td>'+(x.st?'<span class="badge b-'+x.st+'">'+({ok:'良好',wn:'注意',ng:'要改善'})[x.st]+'</span>':'')+'</td>')+'</tr>'})}
 return h+'</tbody></table>'}
const MANK=['shER','shIR','trunkRot'];
function mManCard(mc){const m=mc.manual||{},inp=(k,sd)=>'<input type="number" inputmode="numeric" step="1" min="-30" max="200" data-mman="'+k+'|'+sd+'" value="'+esc(m[k+'|'+sd]==null?'':String(m[k+'|'+sd]))+'" aria-label="'+esc(MS[k].l+' '+jp(sd))+'">';
 return '<div class="card"><h2>角度計で測る項目</h2><p class="mut">肩の内旋・外旋と体のひねりは、カメラ1台では奥行きの動きになるため正確に測れません。先生が角度計で測った値を入れると、上の表と判定・レポートに入ります（空欄のままでもかまいません）。</p><table class="mtbl mman"><thead><tr><th>項目</th><th>右</th><th>左</th><th>参考</th></tr></thead><tbody>'+
  MANK.map(k=>'<tr><th>'+esc(MS[k].l.replace('（角度計）',''))+'<small>'+(k==='shER'?'肩90°外転・肘90°で':k==='shIR'?'肩90°外転・肘90°で':'座って骨盤を固定して')+'</small></th><td>'+inp(k,'R')+'°</td><td>'+inp(k,'L')+'°</td><td class="mut">'+MS[k].ref+'°</td></tr>').join('')+'</tbody></table></div>'}
function vMotionRes(){const mc=st.mc,T=MT[mc.test],C=mCombine(mc),pv=mPrev(mc),care=mCare(mc,C),link=mc.test==='rom'?mLinkTxt(C):'';st.mC=C;
 const kfs=[];T.clips.forEach(c=>{const r=mc.res[c.k];if(r&&r.ok)r.kf.forEach((f,j)=>kfs.push(mKFHtml(c.k,j,f)))});
 const sc=C.score;
 return '<div class="wrap"><div class="crumb"><button class="back" data-act="back">← '+(mc.fromHistory?'患者さんの画面':T.form?'入力に戻る':'撮影に戻る')+'</button><b>'+esc(st.patient.name)+' さん</b><span class="mut">'+T.name+'・'+fmtDT(mc.date)+'</span></div>'+
 '<div class="card mhead"><div><h1>'+T.name+'の結果</h1><p class="mut">'+esc(T.sub)+'</p></div>'+(sc!=null?'<div class="mscore s-'+band(sc)+'"><b>'+sc+'</b><small>点</small>'+(pv&&pv.sum&&pv.sum.score!=null?'<span>前回 '+pv.sum.score+'点</span>':'')+'</div>':'')+'</div>'+
 (C.find.length||C.lr.length||link?'<div class="card"><h2>気になったポイント</h2><ul class="mfind">'+C.find.map(x=>'<li class="'+x.st+'"><b>'+esc(mFindTxt(x,mc.test))+'</b><small>'+esc(MXT[x.key]||'')+'</small></li>').join('')+C.lr.map(x=>'<li class="'+x.st+'"><b>'+esc(MS[x.key].l.replace(/（.*$/,''))+'に左右差があります（'+jp(x.low)+'が'+(x.u==='段階'?x.d+'段階低い':x.u==='回'?x.d+'回少ない':x.d+'°小さい')+'）</b></li>').join('')+(link?'<li class="info"><b>'+esc(link)+'</b></li>':'')+'</ul></div>':'<div class="card"><p>大きく気になるポイントはありませんでした。</p></div>')+
 '<div class="card"><h2>'+(mc.test==='rom'?'関節の動く範囲と重心':mc.test==='mmt'?'筋力検査（MMT）':mc.test==='hv'?'外反母趾角（足の写真）':'測った値')+'</h2>'+mTable(mc,C,pv)+(C.noAge?'<p class="warn">年代'+(mc.test==='cs30'?'と性別':'')+'を患者さんの情報に入れると、同年代の基準で判定と点数が出ます。</p>':'')+(mc.test==='mmt'?'<p class="note">5＝正常、4＝ある程度の抵抗に勝てる、3＝重力に逆らって動かせる、2＝重力を除けば動かせる、1＝収縮だけ、0＝収縮なし。<button class="link" data-act="mToMotion">値を直す</button></p>':'')+(mc.test==='rom'?'<p class="note">参考は、日本整形外科学会・日本リハビリテーション医学会の「関節可動域表示ならびに測定法」の参考可動域です。このアプリの値は、自分で動かした範囲を動画から測ったもので、測り方が同じではありません。判定はこのアプリの目安です。</p>':'')+(mc.test==='hv'?'<p class="note">レントゲンでは20〜30°が軽度、30〜40°が中等度、40°以上が重度です。写真の値は目安です（レントゲンと10°ほど違うことがあります）。<button class="link" data-act="mToMotion">点を直す</button></p></div>'+hvPhotoCard(mc):'</div>')+(mc.test==='mmt'?mAkCard(mc):'')+mTrendCard(mc,C)+(mc.test==='rom'?mManCard(mc):'')+
 (kfs.length?'<div class="card"><h2>決めのコマ</h2><div class="mkfs">'+kfs.join('')+'</div><p class="note">線の色：<b class="s-ok">緑＝良好</b>・<b class="s-wn">黄＝注意</b>・<b class="s-ng">赤＝要改善</b>。数字はそのコマで測った角度です。</p></div>':'')+
 (care.length?'<div class="card"><h2>おすすめのセルフケア</h2><ol class="mcare">'+care.map(id=>{const e=EX[id];return '<li><b>'+esc(e[0])+'</b><small>'+esc(e[1])+'</small><p>'+esc(e[2])+'</p><span class="mut">'+esc(e[3])+'</span></li>'}).join('')+'</ol></div>':'')+
 (XV.motionProducts?XV.motionProducts(C.rows):'')+(XV.motionTech?XV.motionTech(mc,C):'')+'<div class="card"><h2>先生のコメント</h2><textarea id="mcomment" rows="3" placeholder="患者さんに伝えたいこと（レポートに載ります）">'+esc(mc.comment||'')+'</textarea></div>'+mRefCard(mc.test)+
 '</div><div class="actbar">'+(st.patient.id?'<button class="btn pri big" id="mSaveBtn" data-act="mSave"'+(mc.saved&&!mc.dirty?' disabled':'')+'>'+(mc.saved?(mc.dirty?'変更を保存':'保存済み ✓'):'結果を保存')+'</button>':(isDemo()?'':'<button class="btn pri big" data-act="mTrialSave">患者さんに保存</button>'))+'<button class="btn big" data-act="mReport">レポート・印刷</button></div>'}
const MREF=[
 ['関節の動く範囲（参考可動域）','日本整形外科学会・日本リハビリテーション医学会「関節可動域表示ならびに測定法」の参考値を並べています。このアプリは自分で動かした範囲（立って・座って）を1台のカメラで測るため、ゴニオメーターで測る値とは同じになりません。左右差と、前回からの変化を見るのに向いています。首の回旋は鼻の動きから計算した目安です。肩の内旋・外旋と体の回旋はカメラでは測れないため、先生が角度計で測った値を入れる欄にしています。'],
 ['重心の位置（推定）','体を頭・胴体・腕・脚などに分け、日本人の身体部分の重さの割合と重心の位置（阿江ほか 1992）を使って、体全体の重心を計算しています。足の裏の圧（足圧計で測る値）とは同じではありません。'],
 ['膝の内側への入り（ニーイン）','片脚スクワットと着地では、股関節・膝・足首を結ぶ線の曲がり（前額面投影角：FPPA）で見ています。2Dの動画で測る方法として広く使われ、女性は男性より大きく出やすいことが分かっています（Munroほか 2012）。10°以下を良好の目安にしています。両脚のスクワットは深くしゃがむと太ももが短く写って角度があてにならないため、すねの内側への傾き（5°以下を良好）で見ています。'],
 ['着地','着地の評価法（Landing Error Scoring System）では、着地の瞬間の膝の曲がりが30°未満、着地から膝がさらに曲がる量が45°未満、左右の足が同時に着地しない、などを「よくない着地」としています（Paduaほか）。'],
 ['5回立ち上がり','60〜69歳 11.4秒・70〜79歳 12.6秒・80〜89歳 14.8秒を超えると、同年代の平均より遅いとされます（Bohannon 2006）。15秒を超えると転倒をくり返しやすいという報告があります（Buatoisほか 2008）。'],
 ['片脚立ち','目を開けた片脚立ちが15秒未満は、日本整形外科学会の「運動器不安定症」の目安のひとつです。']];
// 筋力検査の項目の並び順と、判定の根拠（筋力の項目は MREF の 6〜8 番目）
ORDERK.push(...MMTL.flatMap(([g,a])=>a.map(x=>'mmt_'+x[0])),'mmt_grip','cs30Reps','heelReps','heelHt');
MREF.push(['徒手筋力検査（MMT）','DanielsとWorthinghamの徒手筋力検査法の6段階（5＝正常、4＝ある程度の抵抗に勝てる、3＝重力に逆らって全範囲を動かせる、2＝重力を除けば動かせる、1＝筋の収縮だけ、0＝収縮なし）で記録します。このアプリでは5を良好、4を注意、3以下を要改善とし、左右で1段階以上の差があるものを左右差として出します。'],
 ['30秒いす立ち上がり（CS-30）','中谷敏昭ほか（2003）の年代・性別ごとの5段階評価を使っています。「ふつう（評価3）」以上を良好、「やや劣っている（評価2）」を注意、「劣っている（評価1）」を要改善としています。60代・70代は、前半（60〜64歳など）と後半の基準の平均です。年代を入れていない時は、判定を出しません。'],
 ['片脚かかと上げ','健康な成人では約25回が目安とされます（Lunsford & Perry 1995。Sleeswijk Visserほか 2025の500人の中央値も25回）。60歳以上の平均は約12回というまとめがあります（Bohannon 2022）。このアプリでは、60歳未満は25回、60歳以上は12回を良好の目安にし、左右で1割以上の差がある時を左右差としています。研究では10°の傾斜台の上で、1秒に1回のペースで測ります。']);
function mRefCard(test){const show0=test==='hv'?[HV_REF]:test==='mmt'?[6]:test==='cs30'?[7,1]:test==='heel'?[8]:test==='rom'?[0,1]:test==='land'?[2,3,1]:test==='sts'?[4,2,1]:test==='stand'?[5,1]:[2,1];
 // 学習機能で追加した根拠（対象の検査が書いてあるもの）も出す
 const show=show0.concat(MREF.map((m,i)=>m[2]&&m[2].includes(test)&&!show0.includes(i)?i:-1).filter(i=>i>=0));
 return '<details class="card gref"><summary><b>判定の基準と根拠</b><span class="mut">（タップで開く）</span></summary><ul class="mlist">'+show.map(i=>'<li><div><b>'+MREF[i][0]+'</b><small>'+MREF[i][1]+'</small></div></li>').join('')+'</ul></details>'}

/* ===== 16. 外反母趾角：足を上から撮った写真に点を打って、親指の曲がりの角度を測る =====
   足の内側のふちの線（① 舟状骨の出っ張り → ② 親指の付け根の出っ張り）と、親指の内側のふちの線（② → ③ 親指の関節の内側）のなす角。
   スマホの写真で測る方法（Cakarほか 2023 の margo medialis pedis 法）。くり返し測った値の一致度は高いが、
   レントゲンの外反母趾角とは1人ずつでは±9°ほどの差が出ることがあるため、ふるい分けと経過を見る目安として使う。 */
const HV_CLINICS=['hosaka','hissho'];// 外反母趾角を出す院（院の設定 settings.hv が true なら出す・false なら出さない）
const hvOn=()=>{try{if(isDemo())return false;if(Store.mode!=='cloud')return true;const c=CL.clinic;if(!c)return false;const s=(c.settings||{}).hv;if(s===false)return false;return s===true||HV_CLINICS.includes(c.code)}catch(e){return false}};
MGRP.splice(MGRP.findIndex(g=>g[0]==='str')+1,0,['foot','足','足の写真から、外反母趾の角度を測る']);
MT.hv={name:'外反母趾角',grp:'foot',sub:'足を上から撮った写真に点を打って、親指の曲がりの角度を左右で測る',form:1,photo:1,noScore:1,clips:[],on:hvOn,view:mc=>vHvForm(mc)};
MS.hva={l:'外反母趾角（足の写真）',u:'°',good:15,bad:19,dec:0,foot:1,refTxt:'〜15°',ex:['toeAbd','hohmann','toeJank','towelG']};
MXT.hva='親指の付け根から先が、小指の側へ曲がっている角度です（足の写真で測った目安）。レントゲンでは20°以上が外反母趾とされ、20〜30°が軽度、30〜40°が中等度、40°以上が重度です。写真の値はレントゲンと10°ほど違うことがあるため、同じ撮り方で変化を追う目安にしてください。';
ORDERK.push('hva');
Object.assign(EX,{
 toeAbd:['親指を開く運動（母趾外転筋）','親指をまっすぐの位置へ戻す筋力','椅子に座って足を床につける。ほかの指は動かさずに、親指だけを内側（もう片方の足の方）へ開いて5秒止める。できない時は、手で親指を開いた位置に持っていき、手をはなして5秒保つ。','10回×2セット'],
 hohmann:['ホーマン体操','親指をまっすぐに戻す動きと、付け根の関節のやわらかさ','両足の親指に太めの輪ゴム（ゴムバンド）をかける。かかとをつけたまま、つま先を外へ開いてゴムを引っぱり、5秒止めてゆっくり戻す。','10回×2セット'],
 toeJank:['足指じゃんけん','足の指を動かす力と、指のあいだを広げる','座って、足の指でグー（指を丸める）・チョキ（親指を上げて、ほかの指を下げる）・パー（指を大きく開く）を、それぞれ5秒ずつ。','5回×2セット'],
 towelG:['タオルギャザー','足の指と土踏まずの筋力','椅子に座り、床に広げたタオルを足の指でたぐり寄せる。かかとは床につけたまま。','左右10回ずつ']});
const HV_REF=MREF.push(['外反母趾角（足の写真）','日本整形外科学会・日本足の外科学会の外反母趾診療ガイドラインでは、立った状態のレントゲンで、親指の骨（基節骨）と付け根の骨（第1中足骨）のなす角が20°以上を外反母趾とし、20〜30°を軽度、30〜40°を中等度、40°以上を重度としています。正常はおおむね15°未満とされるため、このアプリでは15°以下を良好、16〜19°を注意、20°以上を要改善の目安にしています。角度は、立った状態の足を上から撮った写真で、足の内側のふち（舟状骨の出っ張り〜親指の付け根の出っ張り）と親指の内側のふちのなす角として測ります（Cakarほか 2023 の方法）。この方法は、同じ人・別の人がくり返し測っても値がよく一致し、平均はレントゲンとほぼ同じでしたが、1人ずつでは±9°ほどの差が出ることがあります。診断ではなく、ふるい分けと、同じ撮り方での経過を見る目安として使ってください。'])-1;
const HVP=['舟状骨の出っ張り（内くるぶしの前下）','親指の付け根の出っ張り（内側でいちばん出ているところ）','親指の内側のふち（指の関節の横）'];
const HVN=['①','②','③'];
const HVC={R:'#257de0',L:'#f47230'};
function hvGrade(v){if(v==null||!isFinite(v))return '';if(v<-5)return '内反';if(v<=15)return '正常';if(v<20)return '境界';if(v<30)return '軽度';if(v<40)return '中等度';return '重度'}
// 点：[①舟状骨, ②親指の付け根, ③親指の内側]（写真の幅・高さに対する割合）。ar＝写真の横÷縦
// 上から見た右足は、足先の向きを時計回りに90°回すと小指側になる（左足は反対）。親指が小指側へ曲がるほどプラス
function hvAngle(pts,sd,ar){if(!pts||pts.length<3||!ar)return null;const P=pts.map(q=>[q[0]*ar,q[1]]),d1=[P[1][0]-P[0][0],P[1][1]-P[0][1]],d2=[P[2][0]-P[1][0],P[2][1]-P[1][1]];
 if(Math.hypot(d1[0],d1[1])<0.01||Math.hypot(d2[0],d2[1])<0.01)return null;
 const a=Math.atan2(d1[0]*d2[1]-d1[1]*d2[0],d1[0]*d2[0]+d1[1]*d2[1])*180/Math.PI;return sd==='L'?-a:a}
const hvAr=mc=>mc.hv&&mc.hv.ar?mc.hv.ar:(mc.hvImg?mc.hvImg.width/mc.hvImg.height:null);
function hvApply(mc){const H=mc.hv;if(!H)return;mc.manual=mc.manual||{};['R','L'].forEach(sd=>{const a=hvAngle(H.pts[sd],sd,hvAr(mc));if(a==null)delete mc.manual['hva|'+sd];else mc.manual['hva|'+sd]=Math.round(a)});if(mc.saved)mc.dirty=true}
const hvDone=(H,sd)=>!!(H&&H.pts&&H.pts[sd]&&H.pts[sd].length>=3);
// 線と点を描く（編集画面・結果の写真・レポートで共通）。toScr：写真の割合 → 画面の座標
function hvPaint(ctx,H,toScr,o){o=o||{};const u=o.scale||1,lw=Math.max(2,2.6*u),pr=(o.pr||9)*u,fs=Math.round(13*u);
 ['R','L'].forEach(sd=>{const a=(H.pts[sd]||[]);if(!a.length)return;const P=a.map(toScr),col=HVC[sd];ctx.save();ctx.globalAlpha=o.cur&&o.cur!==sd?0.55:1;ctx.lineCap='round';
  const seg=(p,q,dash)=>{ctx.setLineDash(dash?[lw*2.2,lw*2]:[]);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=lw+2.5*u;ctx.stroke();ctx.strokeStyle=dash?'#ffffff':col;ctx.lineWidth=lw;ctx.stroke()};
  if(P.length>=2)seg(P[0],P[1]);
  if(P.length>=3){const v1=[P[1][0]-P[0][0],P[1][1]-P[0][1]],n1=Math.hypot(v1[0],v1[1])||1,v2=[P[2][0]-P[1][0],P[2][1]-P[1][1]],n2=Math.hypot(v2[0],v2[1])||1,L=n2*1.15;
   seg(P[1],[P[1][0]+v1[0]/n1*L,P[1][1]+v1[1]/n1*L],true);seg(P[1],P[2]);
   const a1=Math.atan2(v1[1],v1[0]),a2=Math.atan2(v2[1],v2[0]);let da=a2-a1;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;const R=Math.min(n2*0.55,46*u);
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(P[1][0],P[1][1],R,a1,a1+da,da<0);ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(1.5,1.8*u);ctx.stroke();
   const ang=hvAngle(a,sd,o.ar);if(ang!=null){const t=jp(sd)+' '+Math.round(ang)+'°';
    ctx.font='700 '+fs+'px system-ui,sans-serif';ctx.textBaseline='middle';const tw=ctx.measureText(t).width+fs*0.9,th=fs*1.6,ux=v2[0]/n2,uy=v2[1]/n2,dd=pr+Math.abs(ux)*tw/2+Math.abs(uy)*th/2+4*u;let lx=P[2][0]+ux*dd,ly=P[2][1]+uy*dd;
    if(o.box){lx=clamp(lx,tw/2+2,o.box[0]-tw/2-2);ly=clamp(ly,th/2+2,o.box[1]-th/2-2)}const bx=lx-tw/2,by=ly-th/2;
    ctx.fillStyle='rgba(0,0,0,.72)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,by,tw,th,th/2);else ctx.rect(bx,by,tw,th);ctx.fill();ctx.fillStyle='#ffffff';ctx.fillText(t,bx+fs*0.45,ly+0.5)}}
  P.forEach((q,i)=>{ctx.setLineDash([]);ctx.beginPath();ctx.arc(q[0],q[1],pr,0,7);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=Math.max(1.5,2*u);ctx.strokeStyle='#ffffff';ctx.stroke();
   ctx.fillStyle='#ffffff';ctx.font='700 '+Math.round(pr*1.15)+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),q[0],q[1]+0.5);ctx.textAlign='start'});
  ctx.restore()})}
// 撮り方の図（右足を上から見たところ）
function hvDiagram(){const N=[70,150],M=[50,94],H=[64,46],v1=[M[0]-N[0],M[1]-N[1]],n1=Math.hypot(v1[0],v1[1]),E=[M[0]+v1[0]/n1*52,M[1]+v1[1]/n1*52];
 return '<svg class="hvdia" viewBox="0 0 200 258" role="img" aria-label="点を打つ場所：右足を上から見た図。①舟状骨の出っ張り、②親指の付け根の出っ張り、③親指の内側のふち">'+
  '<path class="hvft" d="M62,62 C52,70 47,82 50,94 C53,106 60,118 64,132 C67,142 70,150 70,158 C70,180 66,205 74,226 C82,244 112,246 122,230 C132,212 140,180 150,140 C158,110 162,88 160,70 C156,58 140,50 120,48 C100,46 78,50 62,62 Z"/>'+
  '<ellipse class="hvft" cx="77" cy="36" rx="13" ry="24" transform="rotate(20 77 36)"/><ellipse class="hvft" cx="104" cy="34" rx="8" ry="13"/><ellipse class="hvft" cx="121" cy="40" rx="7.5" ry="12"/><ellipse class="hvft" cx="137" cy="49" rx="7" ry="11"/><ellipse class="hvft" cx="151" cy="62" rx="6.5" ry="10"/>'+
  '<line class="hvdl" x1="'+N[0]+'" y1="'+N[1]+'" x2="'+M[0]+'" y2="'+M[1]+'"/><line class="hvdl hvdd" x1="'+M[0]+'" y1="'+M[1]+'" x2="'+E[0].toFixed(1)+'" y2="'+E[1].toFixed(1)+'"/><line class="hvdl" x1="'+M[0]+'" y1="'+M[1]+'" x2="'+H[0]+'" y2="'+H[1]+'"/>'+
  [N,M,H].map((p,i)=>'<circle class="hvdp" cx="'+p[0]+'" cy="'+p[1]+'" r="7"/><text class="hvdn" x="'+p[0]+'" y="'+(p[1]+0.5)+'">'+(i+1)+'</text>').join('')+
  (()=>{const u=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],n=Math.hypot(d[0],d[1]);return [d[0]/n,d[1]/n]},u1=u(N,M),u2=u(M,H),r=24,A=[M[0]+u1[0]*r,M[1]+u1[1]*r],B=[M[0]+u2[0]*r,M[1]+u2[1]*r];return '<path class="hvda" d="M'+A[0].toFixed(1)+','+A[1].toFixed(1)+' A'+r+','+r+' 0 0 1 '+B[0].toFixed(1)+','+B[1].toFixed(1)+'"/>'})()+'<text class="hvdt" x="6" y="54">角度</text><text class="hvdt" x="4" y="254">右足（上から見たところ）</text></svg>'}
const HV_TIPS=['素足で、足を腰幅（こぶし1つ分）に開いて、まっすぐ立ってもらう（体重は両足に均等に）','足の正面にしゃがみ、スマホを足の甲と平行になるように持って、真上に近い角度から撮る。両足の指先から、くるぶしの前まで入るように','舟状骨の出っ張りを指でさわって確かめ、シールやペンで印をつけておくと、写真で点を打ちやすくなります','床は無地のところで。足のふちに影がかからないよう、明るい場所で撮る'];
function vHvForm(mc){const H=mc.hv,img=mc.hvImg,m=mc.manual||{},pv=mPrev(mc),pr={};if(pv&&pv.sum&&pv.sum.rows)pv.sum.rows.forEach(x=>pr[x.key+'|'+(x.side||'')]=x);
 const files='<input type="file" id="hvCam" accept="image/*" capture="environment" class="vh" tabindex="-1"><input type="file" id="hvFile" accept="image/*" class="vh" tabindex="-1">';
 const val=sd=>{const v=m['hva|'+sd],p=pr['hva|'+sd];return (v!=null&&v!==''?'<b class="s-'+(mJudge(+v,MS.hva)||'')+'">'+esc(String(v))+'°</b><small>'+esc(hvGrade(+v))+'</small>':'<span class="mut">－</span>')+(p&&p.val!=null?'<small class="mut">前回 '+Math.round(p.val)+'°</small>':'')};
 const guide='<div class="hvguide">'+hvDiagram()+'<div class="hvlegend"><ol>'+HVP.map((t,i)=>'<li>'+esc(t)+'</li>').join('')+'</ol><p class="mut">左足は左右反対の形で、同じ順に打ちます</p></div></div>';
 if(img&&H){const neg=['R','L'].some(sd=>{const a=hvAngle(H.pts[sd],sd,hvAr(mc));return a!=null&&a<-5});
  return files+'<div class="card"><h2>足の写真</h2><canvas class="hvprev" data-hvprev="1" width="10" height="10" role="img" aria-label="足の写真と、測った線"></canvas>'+
   '<table class="mtbl hvval"><thead><tr><th>外反母趾角</th><th>右足</th><th>左足</th></tr></thead><tbody><tr><th>写真から<small>目安 15°以下</small></th><td>'+val('R')+'</td><td>'+val('L')+'</td></tr></tbody></table>'+
   (neg?'<div class="warn">親指が内側へ曲がる形（内反）になっています。右足と左足の点を取り違えていないか確認してください（点を打つ画面の「右と左を入れかえる」で直せます）。</div>':'')+
   (!hvDone(H,'R')||!hvDone(H,'L')?'<p class="mut">'+(['R','L'].filter(sd=>!hvDone(H,sd)).map(jp).join('・'))+'足の点がまだです（片足だけでも結果は出せます）。</p>':'')+
   '<div class="edbar"><button class="btn pri" data-act="hvEdit">点を打つ・直す</button><button class="btn" data-act="hvShoot">撮り直す</button><label class="btn" for="hvFile">別の写真を選ぶ</label><button class="btn" data-act="hvDelPhoto">写真を消す</button></div></div>'+
   '<details class="card"><summary><b>点を打つ場所</b><span class="mut">（タップで開く）</span></summary>'+guide+'</details>'}
 const inp=sd=>'<input type="number" inputmode="numeric" step="1" min="-30" max="80" data-mman="hva|'+sd+'" value="'+esc(m['hva|'+sd]==null?'':String(m['hva|'+sd]))+'" aria-label="外反母趾角 '+jp(sd)+'足">°'+(pr['hva|'+sd]&&pr['hva|'+sd].val!=null?'<small class="mut">前回 '+Math.round(pr['hva|'+sd].val)+'°</small>':'');
 return files+'<div class="card mguide"><h2>足の撮り方</h2><ul>'+HV_TIPS.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+guide+
  '<div class="gbtns"><button class="btn pri big" data-act="hvShoot">足の写真を撮る</button><label class="btn big" for="hvFile">撮った写真を選ぶ</label></div>'+
  '<p class="note">写真を撮ると、点を打つ画面が開きます。右足 ①→②→③、左足 ①→②→③ の順にタップすると、角度が出ます。</p></div>'+
  (H&&(H.pts.R.length||H.pts.L.length)?'<p class="note">この記録の写真は、この端末では開けません（測った値はそのまま残っています）。</p>':'')+
  '<details class="card"'+(m['hva|R']!=null||m['hva|L']!=null?' open':'')+'><summary><b>写真を使わずに値を入れる</b><span class="mut">（角度計やレントゲンで測った時）</span></summary><table class="mtbl mman"><thead><tr><th>項目</th><th>右</th><th>左</th></tr></thead><tbody><tr><th>外反母趾角</th><td>'+inp('R')+'</td><td>'+inp('L')+'</td></tr></tbody></table></details>'}
// 結果の画面の写真のカード
function hvPhotoCard(mc){if(!mc.hv)return '';const has=['R','L'].some(sd=>(mc.hv.pts[sd]||[]).length);if(!has)return '';
 return '<div class="card"><h2>足の写真</h2>'+(mc.hvImg?'<canvas class="hvprev" data-hvprev="1" width="10" height="10" role="img" aria-label="足の写真と、測った線"></canvas>':'<p class="mut">'+(canPhoto()&&(mc.kfn||[]).includes('hv')?'写真を読み込んでいます…':'この記録の写真は、この端末では開けません（測った値だけ表示しています）。')+'</p>')+
  '<p class="note"><b style="color:'+HVC.R+'">青＝右足</b>・<b style="color:'+HVC.L+'">オレンジ＝左足</b>。① 舟状骨の出っ張り、② 親指の付け根の出っ張り、③ 親指の内側のふち。白い点線は足の内側のふちの延長で、親指のふちとの開きが外反母趾角です。<button class="link" data-act="mToMotion">点を直す</button></p></div>'}
// 点のまわり（足の内側半分〜親指）を切り出す範囲（写真のピクセル）。点がない時は写真全体
function hvCrop(mc){const img=mc.hvImg,W=img.width,H=img.height,a=['R','L'].flatMap(sd=>(mc.hv&&mc.hv.pts[sd])||[]).map(q=>[q[0]*W,q[1]*H]);if(a.length<2)return {x:0,y:0,w:W,h:H};
 let x0=Math.min(...a.map(q=>q[0])),x1=Math.max(...a.map(q=>q[0])),y0=Math.min(...a.map(q=>q[1])),y1=Math.max(...a.map(q=>q[1]));const m=Math.max(x1-x0,y1-y0,Math.min(W,H)*0.25)*0.6;
 x0=Math.max(0,x0-m);x1=Math.min(W,x1+m);y0=Math.max(0,y0-m);y1=Math.min(H,y1+m);// 縦横比は 3:4〜4:3 におさめる
 let w=x1-x0,h=y1-y0;if(w/h>4/3){const nh=Math.min(H,w*3/4),c=(y0+y1)/2;y0=clamp(c-nh/2,0,H-nh);h=nh}else if(h/w>4/3){const nw=Math.min(W,h*3/4),c=(x0+x1)/2;x0=clamp(c-nw/2,0,W-nw);w=nw}return {x:x0,y:y0,w,h}}
function hvDrawCrop(x,mc,px,py,w,h,o){const img=mc.hvImg,c=hvCrop(mc),W=img.width,H=img.height;x.drawImage(img,c.x,c.y,c.w,c.h,px,py,w,h);hvPaint(x,mc.hv,q=>[px+(q[0]*W-c.x)/c.w*w,py+(q[1]*H-c.y)/c.h*h],Object.assign({ar:hvAr(mc)},o))}
function hvDrawAll(){const mc=st.mc;if(!mc||!mc.hvImg||!mc.hv)return;$$('canvas[data-hvprev]').forEach(cv=>{const c=hvCrop(mc),ar=c.w/c.h,box=cv.parentElement;let w=Math.max(160,Math.min((box&&box.clientWidth)||320,560)),h=w/ar;if(h>520){h=520;w=h*ar}
 const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=Math.round(w)+'px';cv.style.height=Math.round(h)+'px';const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
 hvDrawCrop(x,mc,0,0,w,h,{scale:Math.max(0.85,w/380),pr:8,box:[w,h]})})}
// 点を打つ画面（全画面）。1本指：タップで点を打つ・点をドラッグで動かす（拡大中は写真を動かす）。2本指：拡大・移動
const HVE={el:null,sd:'R',lay:null,draw:null};
const hvNext=H=>['R','L'].find(sd=>!hvDone(H,sd))||null;
function hvEdOpen(sd){hvEdClose();const mc=st.mc;if(!mc||!mc.hvImg||!mc.hv)return;const H=mc.hv,img=mc.hvImg,ar=img.width/img.height;HVE.sd=sd||hvNext(H)||'R';
 const el=document.createElement('div');el.className='grec hved';el.setAttribute('role','dialog');el.setAttribute('aria-label','外反母趾角：足の写真に点を打つ');
 el.innerHTML='<div class="grtop"><span><b>外反母趾角</b>　足の写真に点を打つ</span><button class="grx" type="button" data-act="hvEdDone">✓ 決定</button></div>'+
  '<div class="grstage"><canvas id="hvCv" style="display:block;touch-action:none"></canvas></div>'+
  '<div class="grbot"><p id="hvInfo" class="hvinfo" aria-live="polite"></p><div class="hvbtns"><div class="hvseg" role="group" aria-label="点を打つ足"><button class="grx" type="button" data-act="hvSide" data-s="R">右足</button><button class="grx" type="button" data-act="hvSide" data-s="L">左足</button></div>'+
  '<button class="grx" type="button" data-act="hvRedo">この足を打ち直す</button><button class="grx" type="button" data-act="hvFit" id="hvFitB" hidden>全体を表示</button><button class="grx" type="button" data-act="hvSwap" id="hvSwapB" hidden>右と左を入れかえる</button></div></div>';
 document.body.appendChild(el);HVE.el=el;document.documentElement.classList.add('grlock');setTimeout(()=>NAV.arm(),0);
 const cv=el.querySelector('#hvCv'),sg=el.querySelector('.grstage'),V={W:1,H:1,r:1,k0:1,s:1,ox:0,oy:0};
 const iw=()=>img.width*V.k0*V.s,ih=()=>img.height*V.k0*V.s;
 const fit=()=>{V.ox=(V.W-iw())/2;V.oy=(V.H-ih())/2};
 const clampV=()=>{V.ox=iw()<=V.W?(V.W-iw())/2:clamp(V.ox,V.W-iw(),0);V.oy=ih()<=V.H?(V.H-ih())/2:clamp(V.oy,V.H-ih(),0)};
 const toImg=(x,y)=>[(x-V.ox)/iw(),(y-V.oy)/ih()],toScr=q=>[V.ox+q[0]*iw(),V.oy+q[1]*ih()];
 const draw=lp=>{const x=cv.getContext('2d');x.setTransform(V.r,0,0,V.r,0,0);x.fillStyle='#000';x.fillRect(0,0,V.W,V.H);x.drawImage(img,V.ox,V.oy,iw(),ih());
  const o={cur:HVE.sd,ar,scale:1,box:[V.W,V.H]};hvPaint(x,H,toScr,o);
  if(lp){const R=Math.min(70,V.W*0.22),z=2.5,cx=(lp.x<V.W/2&&lp.y<V.H*0.45)?V.W-R-10:R+10,cy=R+10;
   x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle='#000';x.fillRect(cx-R,cy-R,R*2,R*2);x.translate(cx,cy);x.scale(z,z);x.translate(-lp.x,-lp.y);x.drawImage(img,V.ox,V.oy,iw(),ih());hvPaint(x,H,toScr,Object.assign({},o,{scale:1/z,box:null}));x.restore();
   x.beginPath();x.arc(cx,cy,R,0,7);x.lineWidth=3;x.strokeStyle=HVC[HVE.sd];x.stroke();x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(cx-10,cy);x.lineTo(cx+10,cy);x.moveTo(cx,cy-10);x.lineTo(cx,cy+10);x.stroke()}};
 const lay=()=>{V.W=Math.max(1,sg.clientWidth);V.H=Math.max(1,sg.clientHeight);V.r=Math.min(2,window.devicePixelRatio||1);const k=Math.min(V.W/img.width,V.H/img.height),c0=[V.W/2,V.H/2],q=V.k0?toImg(c0[0],c0[1]):[0.5,0.5];V.k0=k;
  cv.style.width=V.W+'px';cv.style.height=V.H+'px';cv.width=Math.round(V.W*V.r);cv.height=Math.round(V.H*V.r);if(V.s===1)fit();else{V.ox=c0[0]-q[0]*iw();V.oy=c0[1]-q[1]*ih();clampV()}draw();hvInfo()};
 HVE.lay=lay;HVE.draw=draw;HVE.fit=()=>{V.s=1;fit();draw();hvInfo()};HVE.zoomed=()=>V.s>1.01;
 const pos=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
 const ptrs=new Map();let drag=null,tap=null,pin=null,gest=false;
 const place=p=>{const q=toImg(p.x,p.y);if(q[0]<0||q[0]>1||q[1]<0||q[1]>1)return;let sd=HVE.sd;if(hvDone(H,sd)){const o=hvNext(H);if(!o){toast('点は指で動かせます。打ち直す時は「この足を打ち直す」を押してください');return}sd=o;HVE.sd=o}
  H.pts[sd].push([q[0],q[1]]);if(mc.saved)mc.dirty=true;
  if(hvDone(H,sd)){const a=hvAngle(H.pts[sd],sd,ar),o=hvNext(H);if(o){HVE.sd=o;toast(jp(sd)+'足 '+(a==null?'-':Math.round(a)+'°')+'。次は'+jp(o)+'足です')}else toast(jp(sd)+'足 '+(a==null?'-':Math.round(a)+'°')+'。点は指で動かせます')}};
 cv.addEventListener('pointerdown',e=>{const p=pos(e);ptrs.set(e.pointerId,p);try{cv.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();
  if(ptrs.size>=2){gest=true;drag=null;tap=null;const [a,b]=[...ptrs.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y)||1,m:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},s:V.s,ox:V.ox,oy:V.oy};draw();return}
  let best=null,bd=30;['R','L'].forEach(sd=>H.pts[sd].forEach((q,i)=>{const s=toScr(q),d=Math.hypot(s[0]-p.x,s[1]-p.y);if(d<bd){bd=d;best={sd,i}}}));
  if(best){drag=best;HVE.sd=best.sd;draw(p);hvInfo();return}
  tap={x:p.x,y:p.y,ox:V.ox,oy:V.oy,moved:false};draw(p)});
 cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const p=pos(e);ptrs.set(e.pointerId,p);
  if(pin&&ptrs.size>=2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,m={x:(a.x+b.x)/2,y:(a.y+b.y)/2},s=clamp(pin.s*d/pin.d,1,6);
   V.ox=m.x-(pin.m.x-pin.ox)*s/pin.s;V.oy=m.y-(pin.m.y-pin.oy)*s/pin.s;V.s=s;clampV();draw();return}
  if(gest)return;
  if(drag){const q=toImg(p.x,p.y);H.pts[drag.sd][drag.i]=[clamp(q[0],0,1),clamp(q[1],0,1)];if(mc.saved)mc.dirty=true;draw(p);hvInfo();return}
  if(tap){if(Math.hypot(p.x-tap.x,p.y-tap.y)>10)tap.moved=true;if(tap.moved&&V.s>1.01){V.ox=tap.ox+(p.x-tap.x);V.oy=tap.oy+(p.y-tap.y);clampV();draw();return}draw(p)}});
 const up=e=>{const p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);
  if(gest){if(!ptrs.size){gest=false;pin=null}draw();hvInfo();return}
  if(drag){drag=null;draw();hvInfo();return}
  if(tap&&!tap.moved&&p&&e.type==='pointerup')place(p);tap=null;draw();hvInfo()};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 window.addEventListener('resize',lay);requestAnimationFrame(lay)}
function hvInfo(){const el=HVE.el,mc=st.mc;if(!el||!mc||!mc.hv)return;const H=mc.hv,sd=HVE.sd,n=(H.pts[sd]||[]).length,ar=hvAr(mc);
 const ang=s=>{const a=hvAngle(H.pts[s],s,ar);return a==null?'－':Math.round(a)+'°（'+hvGrade(a)+'）'},neg=['R','L'].some(s=>{const a=hvAngle(H.pts[s],s,ar);return a!=null&&a<-5});
 const inf=el.querySelector('#hvInfo');if(inf)inf.innerHTML=(n<3?'<b style="color:'+HVC[sd]+'">'+jp(sd)+'足</b>：'+HVN[n]+' '+esc(HVP[n])+'をタップ':'<b style="color:'+HVC[sd]+'">'+jp(sd)+'足</b>は打てました。点は指で動かせます')+
  '<br><span class="hvsum">右 '+ang('R')+'　左 '+ang('L')+'</span>'+(neg?'<br><small class="hvwarn">親指が内側へ曲がる形になっています。右と左を取り違えていませんか？</small>':'<br><small>2本の指で広げると拡大できます</small>');
 el.querySelectorAll('[data-act=hvSide]').forEach(b=>{const s=b.dataset.s;b.classList.toggle('on',s===sd);b.setAttribute('aria-pressed',String(s===sd));b.textContent=jp(s)+'足'+(hvDone(H,s)?' ✓':'')});
 const fb=el.querySelector('#hvFitB');if(fb)fb.hidden=!(HVE.zoomed&&HVE.zoomed());const sb=el.querySelector('#hvSwapB');if(sb)sb.hidden=!neg}
function hvEdClose(){if(!HVE.el)return;try{window.removeEventListener('resize',HVE.lay)}catch(e){}HVE.el.remove();HVE.el=null;if(!PE.el&&!gRecOpen()&&!pcOpen())document.documentElement.classList.remove('grlock')}
function hvEdDone(){const mc=st.mc;hvEdClose();if(!mc||!mc.hv)return;hvApply(mc);const m=mc.manual||{},t=['R','L'].filter(sd=>m['hva|'+sd]!=null).map(sd=>jp(sd)+' '+m['hva|'+sd]+'°').join('・');if(t)toast('外反母趾角：'+t);render()}
async function hvLoad(f){const mc=st.mc;if(!mc)return;try{const cv=await loadImg(f);mc.hvImg=cv;mc.hv={pts:{R:[],L:[]},ar:cv.width/cv.height};mc.hvSaved=false;mc.manual=mc.manual||{};delete mc.manual['hva|R'];delete mc.manual['hva|L'];if(mc.saved)mc.dirty=true;render();hvEdOpen('R')}catch(e){toast(msg(e))}}
document.addEventListener('change',e=>{const t=e.target;if(!t||(t.id!=='hvCam'&&t.id!=='hvFile'))return;const f=t.files&&t.files[0];t.value='';if(f&&st.mc&&st.mc.test==='hv')hvLoad(f)});
Object.assign(ACT,{
 hvShoot:()=>{hvEdClose();const i=$('#hvCam');if(i)i.click()},
 hvEdit:()=>hvEdOpen(),
 hvEdDone:()=>hvEdDone(),
 hvSide:b=>{HVE.sd=b.dataset.s;if(HVE.draw)HVE.draw();hvInfo()},
 hvRedo:()=>{const mc=st.mc;if(!mc||!mc.hv)return;mc.hv.pts[HVE.sd]=[];if(mc.saved)mc.dirty=true;if(HVE.draw)HVE.draw();hvInfo()},
 hvFit:()=>{if(HVE.fit)HVE.fit()},
 hvSwap:()=>{const mc=st.mc;if(!mc||!mc.hv)return;const p=mc.hv.pts;mc.hv.pts={R:p.L,L:p.R};if(mc.saved)mc.dirty=true;if(HVE.draw)HVE.draw();hvInfo();toast('右足と左足の点を入れかえました')},
 hvDelPhoto:()=>confirmBox('足の写真と、打った点を消しますか？','消す',async()=>{const mc=st.mc;if(!mc)return;mc.hvImg=null;mc.hv=null;mc.hvSaved=false;if(mc.manual){delete mc.manual['hva|R'];delete mc.manual['hva|L']}if(mc.saved)mc.dirty=true;render()})});
// 戻る操作（スマホの戻る・画面の戻る）で、点を打つ画面を先に閉じる
{const gb=goBack;goBack=function(){if(HVE.el){hvEdDone();return}return gb.apply(this,arguments)}}

/* 患者さんの画面のカード */
function mPatientCard(){const a=st.motionList;
 return '<div class="card"><h2>動作分析の記録</h2>'+(a==null?'<p class="mut">読み込み中…</p>':a.length?'<ul class="slist">'+a.map(s=>{const T=MT[s.test]||{name:s.test},sc=s.sum&&s.sum.score,hx=s.test==='hv'?hvMax(s):null;return '<li><button class="srow" data-act="mOpen" data-id="'+esc(s.id)+'"><span class="sd">'+fmtDT(s.date)+'</span>'+(hx?'<span class="sv n s-'+(hx.st||'')+'">'+hx.v+'<small>°</small></span>':'<span class="sv n s-'+band(sc)+'">'+(sc!=null?sc:'-')+'<small>点</small></span>')+'<span class="st">'+esc(T.name)+'</span><span class="ss">'+esc(mSumTxt(s))+'</span></button><button class="x" data-act="mDel" data-id="'+esc(s.id)+'">削除</button></li>'}).join('')+'</ul>':'<p class="empty">まだ記録がありません。「動作を分析する」から始めましょう。</p>')+'</div>'}
function hvMax(s){const r=((s.sum&&s.sum.rows)||[]).filter(x=>x.key==='hva'&&x.val!=null);if(!r.length)return null;const m=r.reduce((a,b)=>b.val>a.val?b:a);return {v:Math.round(m.val),st:m.st}}
function mSumTxt(s){const rows=(s.sum&&s.sum.rows)||[];if(s.test==='hv'){const t=['R','L'].map(sd=>{const r=rows.find(x=>x.key==='hva'&&x.side===sd);return r&&r.val!=null?jp(sd)+' '+Math.round(r.val)+'°（'+hvGrade(r.val)+'）':''}).filter(Boolean).join('・');if(t)return t}const bad=rows.filter(x=>x.st==='ng').length,wn=rows.filter(x=>x.st==='wn').length;return bad||wn?'要改善 '+bad+'・注意 '+wn:'気になるポイントなし'}
async function mLoadList(pid){st.motionList=null;try{st.motionList=pid?await Store.listMotion(pid):[]}catch(e){st.motionList=[];console.warn(e)}if(st.view==='patient'&&st.patient&&st.patient.id===pid)render()}

/* ===== 11. 撮影と解析 ===== */
let mCancelTok=null;
function mProg(k){if(st.view!=='motion'||st.mtab!==k)return;const b=st.mbusy[k],t=$('#mprog'),bar=$('#mbar');if(b&&t){t.textContent=b.txt;if(bar)bar.style.width=Math.round((b.p||0)*100)+'%'}}
/* ===== 撮影中の音声ガイド ===== */
// 録画中に、次の動きを読み上げる（画面にも大きく出す）。かかと上げはリズム音、CS-30は「はじめ」「おわり」の合図
const VG={on:(()=>{try{return localStorage.getItem('mvoice')!=='0'}catch(e){return true}})(),tm:[],ac:null,beat:null,voice:null};
function vgSay(t){if(!VG.on||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=1.05;
 if(!VG.voice){const vs=speechSynthesis.getVoices();VG.voice=vs.find(v=>/^ja/i.test(v.lang))||null}if(VG.voice)u.voice=VG.voice;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function vgBeep(hi){if(!VG.on)return;try{const ac=VG.ac||(VG.ac=new (window.AudioContext||window.webkitAudioContext)()),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hi?880:520;g.gain.setValueAtTime(0.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(0.25,ac.currentTime+0.01);g.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+0.18);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+0.2)}catch(e){}}
function vgStop(){VG.tm.forEach(clearTimeout);VG.tm=[];clearInterval(VG.beat);VG.beat=null;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
// 読み上げ用に、かっこの中を省き「→」を「、そのあと」にする
const vgTxt=t=>t.replace(/（[^）]*）/g,'').replace(/\s*→\s*/g,'、そのあと、');
// 1つの動きにかける時間（秒）：止まる場面は4秒、動きは「→」の数に合わせて長く
const vgDur=t=>/止ま|立つ（重心/.test(t)&&!/→/.test(t)?4:3.5+1.8*(t.split('→').length);
function vgAt(sec,fn){VG.tm.push(setTimeout(fn,sec*1000))}
// 録画を始めた時に呼ぶ。戻り値の seqT（各動きを読み上げた時刻）と go（開始の合図の時刻）を動画といっしょに保存する
function vgStart(test,k){vgStop();const T=MT[test],seq=T.seq&&T.seq[k],info={seqT:null,go:null},el=GR.el,hint=el&&el.querySelector('#grHint'),now=()=>(performance.now()-GR.t0)/1000;
 // iPhoneは、ボタンを押したその場で一度音を出さないと、あとで鳴らせないため
 if(VG.on){try{if(window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch(e){}try{const ac=VG.ac||(VG.ac=new (window.AudioContext||window.webkitAudioContext)());ac.resume&&ac.resume()}catch(e){}}
 const show=(i,t)=>{if(!GR.el)return;GR.el.querySelectorAll('.mseq li').forEach((li,j)=>li.classList.toggle('now',j===i));const b=GR.el.querySelector('.vgnow');if(b){b.textContent=t;b.hidden=!t}};
 if(hint&&(seq||test==='cs30'))hint.textContent='最後まで読み上げると、自動で録画が止まります（途中で止める時はボタン）';
 if(seq){info.seqT=[];let t=0.6;seq.forEach((txt,i)=>{vgAt(t,()=>{info.seqT[i]=Math.round(now()*100)/100;show(i,txt);vgSay((i?'次は、':'')+vgTxt(txt))});t+=vgDur(txt)});
  vgAt(t,()=>{show(-1,'おわりです');vgSay('おわりです');});vgAt(t+1.8,()=>{if(GR.rec&&GR.rec.state==='recording')GR.rec.stop()});return info}
 if(test==='cs30'){vgAt(0.5,()=>{show(-1,'腕を胸の前で組んで、準備');vgSay('腕を胸の前で組んで。3、2、1')});
  vgAt(3.6,()=>{info.go=Math.round(now()*100)/100;show(-1,'はじめ！ 30秒間、立って座るをくり返す');vgSay('はじめ')});
  vgAt(23.6,()=>{show(-1,'あと10秒');vgSay('あと10秒')});vgAt(33.6,()=>{show(-1,'おわり');vgSay('おわり')});vgAt(35.4,()=>{if(GR.rec&&GR.rec.state==='recording')GR.rec.stop()});return info}
 if(test==='heel'){vgAt(0.5,()=>{show(-1,'音に合わせて、高い音で上げる・低い音で下ろす');vgSay('高い音で上げて、低い音で下ろします。はじめ')});
  vgAt(4.2,()=>{info.go=Math.round(now()*100)/100;let up=true;vgBeep(true);show(-1,'上げる');VG.beat=setInterval(()=>{up=!up;vgBeep(up);show(-1,up?'上げる':'下ろす')},1000)});return info}
 vgAt(0.5,()=>{show(-1,'はじめてください');vgSay('はじめてください')});return info}

if(typeof gRecClose==='function'&&!gRecClose.__vg){const _g=gRecClose;gRecClose=function(){vgStop();return _g.apply(this,arguments)};gRecClose.__vg=1}
function mRecStart(k){if(GR.el)return;const T=MT[st.mc.test],c=MV(k),seq=T.seq&&T.seq[k];GR.k='m:'+k;
 const el=document.createElement('div');el.className='grec';el.setAttribute('role','dialog');el.setAttribute('aria-label',c.label+'の撮影');
 el.innerHTML='<div class="grtop"><span id="grInfo">カメラを起動しています…</span><button class="grx vgbtn" type="button" data-act="mVoice" aria-pressed="'+VG.on+'">'+(VG.on?'🔊 音声オン':'🔇 音声オフ')+'</button><button class="grx" type="button" data-act="gRecClose">✕ 閉じる</button></div>'+
  '<div class="grstage"><video playsinline muted autoplay></video><div class="grguide" aria-hidden="true"><i class="pcgrid"></i><i class="gv"></i><i class="gh"></i><i class="pch" hidden></i><span>頭から足先まで入るように</span></div><p class="pclv">水平器：スマホの傾きを読み取っています…</p><p class="grwarn" id="grWarn" hidden>スマホを縦向きにしてください</p>'+(seq?'<ol class="mseq">'+seq.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':'')+'<p class="vgnow" hidden></p></div>'+
  '<div class="grbot"><span class="grtime" id="grTime">'+esc(T.name+'・'+c.label)+'</span><button class="grbtn" type="button" data-act="mRecToggle" aria-label="録画を開始"><i></i></button><small id="grHint">'+(seq?'録画を始めたら、上の順に動いてもらいます':'録画を始めたら、動いてもらいます')+'</small></div>';
 document.body.appendChild(el);GR.el=el;lvStart(el);document.documentElement.classList.add('grlock');setTimeout(()=>NAV.arm(),0);
 (async()=>{try{GR.stream=await gCamStream();if(!GR.el){GR.stream.getTracks().forEach(t=>t.stop());return}const v=el.querySelector('video');v.srcObject=GR.stream;await v.play().catch(()=>{});v.onloadedmetadata=v.onresize=()=>gRecInfo();window.addEventListener('resize',gRecInfo);gRecInfo()}
  catch(e){gRecClose();st.merr[k]=msg(e);render()}})()}
function mRecToggle(){if(!GR.stream||!/^m:/.test(GR.k||''))return;const btn=GR.el.querySelector('.grbtn'),k=GR.k.slice(2);
 if(GR.rec&&GR.rec.state==='recording'){GR.rec.stop();return}
 GR.mime=(window.MediaRecorder&&MediaRecorder.isTypeSupported?GMIME.find(m=>MediaRecorder.isTypeSupported(m)):'')||'';
 const tr=GR.stream.getVideoTracks()[0],s2=tr&&tr.getSettings?tr.getSettings():{},px=(s2.width||1280)*(s2.height||720),fps=s2.frameRate||30,bps=Math.round(clamp(px*fps*0.14,3e6,12e6));
 try{GR.rec=new MediaRecorder(GR.stream,GR.mime?{mimeType:GR.mime,videoBitsPerSecond:bps}:{videoBitsPerSecond:bps})}catch(e){try{GR.rec=new MediaRecorder(GR.stream)}catch(e2){toast('この端末では録画できません。「撮った動画を選ぶ」をお使いください');return}}
 const roll=LV.flat||LV.deg==null?0:LV.deg;GR.chunks=[];GR.rec.ondataavailable=e=>{if(e.data&&e.data.size)GR.chunks.push(e.data)};
 GR.rec.onstop=()=>{clearInterval(GR.timer);vgStop();const vi=GR.vg||{};const type=(GR.rec&&GR.rec.mimeType)||GR.mime||'video/mp4',blob=new Blob(GR.chunks,{type}),ext=/webm/.test(type)?'webm':'mp4';gRecClose();
  if(blob.size<2000){st.merr[k]='録画できませんでした。もう一度お試しください';render();return}if(st.mc&&!st.mbusy[k])mExtract(k,new File([blob],'motion_'+k+'.'+ext,{type}),{roll,src:'rec',seqT:vi.seqT&&vi.seqT.length?vi.seqT:null,go:vi.go})};
 GR.rec.start(1000);GR.t0=performance.now();GR.vg=vgStart(st.mc.test,k);btn.classList.add('on');btn.setAttribute('aria-label','録画を止める');const lim=MT[st.mc.test].lim;GR.el.querySelector('#grHint').textContent='終わったら、もう一度押して録画を終了します（最長'+lim+'秒）';
 GR.timer=setInterval(()=>{const t=(performance.now()-GR.t0)/1000,el=GR.el&&GR.el.querySelector('#grTime');if(el)el.textContent='● '+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');if(t>=lim+1&&GR.rec&&GR.rec.state==='recording')GR.rec.stop()},250)}
async function mExtract(k,file,opt){const mc=st.mc;if(!mc||!mc.test)return;const T=MT[mc.test],c=MV(k);opt=opt||{};st.mbusy[k]={p:0,txt:'動画を読み込んでいます…'};st.merr[k]='';render();
 const url=URL.createObjectURL(file),token={stop:false};mCancelTok=token;let V=null;
 try{const eng=ensureEngine();V=await gLoadVideo(url);const v=V.v,dur=V.dur;if(!(dur>1))throw new Error('動画が短すぎます。動きの始めから終わりまで撮ってください');
  const vw=v.videoWidth,vh=v.videoHeight;if(!vw||!vh)throw new Error('動画の大きさを読み取れませんでした');
  const lim=T.lim,win=Math.min(dur,lim),step0=1/T.fps,sc=Math.min(1,720/Math.max(vw,vh)),cv=document.createElement('canvas');cv.width=Math.round(vw*sc);cv.height=Math.round(vh*sc);const cx=cv.getContext('2d');
  if(st.engine!=='ready'){st.mbusy[k]={p:0,txt:'高精度AIモデルを準備しています（初回は約30MBを読み込みます）…'};mProg(k)}
  const p=await eng;let times=[];for(let t=Math.min(0.03,step0/2);t<win-0.02;t+=step0)times.push(t);
  const P=[],TT=[],t0=performance.now(),F=window.__mForce||{},CAL=6,sk=[],inf=[];let mode=F.mode==='play'?'play':'seek',lite=false,nb='';
  const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
  await gRunVideo(p,async send=>{let i=0;
   while(i<times.length){if(token.stop)throw new Error('__cancel');const ta=performance.now();let mt=times[i],snapped=false;const snap=()=>{cx.drawImage(v,0,0,cv.width,cv.height);snapped=true};
    if(mode==='play'){try{mt=await gPlayTo(v,times[i],snap)}catch(e){mode='seek';snapped=false;await gSeek(v,times[i]);mt=times[i]}}else await gSeek(v,times[i]);
    const tb=performance.now();if(!snapped)snap();const res=await send(cv),tc=performance.now();if(i<CAL){sk.push(tb-ta);inf.push(tc-tb)}
    const lm=res&&res.poseLandmarks;P.push(MK.map(j=>{const q=lm&&lm[j];return q&&(q.visibility==null||q.visibility>=0.3)?[q.x,q.y]:null}));TT.push(mt);
    // 横から撮った時、どちらの手足がカメラに近いか（AIの奥行き）
    if(lm){const z=ids=>{const a=ids.map(j=>lm[j]).filter(q=>q&&(q.visibility==null||q.visibility>=0.3));return a.length?a.reduce((s,q)=>s+q.z,0)/a.length:null};const zr=z([12,24,26,28]),zl=z([11,23,25,27]);nb+=zr!=null&&zl!=null?(zr<zl?'R':'L'):'-'}else nb+='-';
    i++;
    if(i===CAL&&i<times.length){const s1=med(sk),s2=med(inf);if(mode==='seek'&&s1>80&&'requestVideoFrameCallback' in v&&!F.noAdapt)mode='play';
     if((s2>(T.grp==='rom'||T.grp==='str'?450:200)&&!F.noAdapt)||F.lite){lite=true;// 可動域・筋力は正確さを優先して、よほど遅い端末でなければ高精度のまま
     try{p.setOptions({modelComplexity:1})}catch(e){lite=false}}
     const per=(mode==='play'?Math.max(40,step0*1000)+30:s1)+(lite?s2*0.45:s2),minStep=1/Math.max(6,T.fps*0.5);
     if(per*(times.length-i)/1000>150&&!F.noAdapt){const last=times[i-1],ns=Math.min(minStep,Math.max(step0,(win-last)/(150000/per)));if(ns>step0){times=times.slice(0,i);for(let t=last+ns;t<win-0.02;t+=ns)times.push(t)}}}
    const el=(performance.now()-t0)/1000,rem=el/i*(times.length-i);
    st.mbusy[k]={p:i/times.length,txt:'AIが動きを解析しています… '+Math.round(i/times.length*100)+'%'+(i>CAL+2?'（あと約'+Math.max(1,Math.round(rem))+'秒）':'')+(lite&&i>CAL?' ・この端末に合わせて軽めの解析にしています':'')};mProg(k)}});
  if(window.__mStat)window.__mStat({mode,lite,frames:times.length,total:(performance.now()-t0)/1000});
  if(!P.some(fr=>fr[MI[23]]&&fr[MI[24]]))throw new Error('人の体を見つけられませんでした。明るい場所で、全身が写るように撮ってください');
  const cl=mUnpack(mPack({v:k,ar:vw/vh,t:TT,P,nb:c.view==='side'?nb:null,roll:opt.roll||0,src:opt.src||'file',seqT:opt.seqT||null,go:opt.go==null?null:opt.go}));
  const r=mAnalyze(mc.test,k,cl);if(dur>lim+0.5)r.warn.push('動画が長いため、はじめの'+lim+'秒だけを分析しました。');
  // 決めのコマの写真
  if(r.ok){st.mbusy[k]={p:1,txt:'決めのコマを切り出しています…'};mProg(k);const H=540,s2=Math.min(1,H/vh);
   for(const f of r.kf){try{await gSeek(v,cl.t[f.i]);const c2=document.createElement('canvas');c2.width=Math.round(vw*s2);c2.height=Math.round(vh*s2);c2.getContext('2d').drawImage(v,0,0,c2.width,c2.height);f.img=c2}catch(e){}}}
  mc.clips[k]=cl;mc.res[k]=r;if(mc.saved)mc.dirty=true;if(!r.ok)st.merr[k]=r.warn[0]||'動きをうまく解析できませんでした。撮り方を確認して撮り直してください'}
 catch(e){if(msg(e)!=='__cancel')st.merr[k]=msg(e)}
 finally{URL.revokeObjectURL(url);if(V&&V.v){try{V.v.removeAttribute('src');V.v.load()}catch(_){}}st.mbusy[k]=null;if(mCancelTok===token)mCancelTok=null}
 if(st.view==='motion')render()}

/* ===== 12. 保存 ===== */
const mErr=e=>{const m=(e&&(e.message||e.code))||String(e);return /motion_sessions|PGRST205|42P01|does not exist|schema cache/i.test(m)?new Error('動作分析の保存先がまだ準備されていません'):e};
Object.assign(CL,{
 async listMotion(pid){let rows;try{rows=await this.pages(()=>this.sb.from('motion_sessions').select('id,test,date,sum:data->sum').eq('clinic_id',this.clinic.id).eq('patient_id',pid).order('date'))}catch(e){throw mErr(e)}return rows.map(r=>({id:r.id,test:r.test,date:r.date,sum:r.sum||null}))},
 async getMotion(sid){const {data,error}=await this.sb.from('motion_sessions').select('id,test,date,data,enc').eq('id',sid).eq('clinic_id',this.clinic.id).maybeSingle();if(error)throw mErr(error);if(!data)throw new Error('記録が見つかりませんでした');
  const e=await this.dec(data.enc);return Object.assign({},data.data,{id:data.id,test:data.test,date:data.date,comment:e._locked?'':(e.comment!=null?e.comment:'')})},
 async saveMotion(pid,sid,b){const data=JSON.parse(JSON.stringify(b)),comment=data.comment||'';delete data.comment;
  const {error}=await this.sb.from('motion_sessions').upsert({id:sid,clinic_id:this.clinic.id,patient_id:pid,test:b.test,date:b.date,data,enc:await this.enc({comment})});if(error)throw mErr(error)},
 async deleteMotion(sid,names){const {error}=await this.sb.from('motion_sessions').delete().eq('id',sid).eq('clinic_id',this.clinic.id);if(error)throw mErr(error);
  if(names&&names.length){try{await this.sb.storage.from('photos').remove(names.map(n=>this.photoPath(sid,n)))}catch(e){}}}});
const byDate=a=>a.sort((x,y)=>String(y.date).localeCompare(String(x.date)));
Object.assign(Store,{
 async listMotion(pid){if(this.mode==='cloud')return byDate(await CL.listMotion(pid));if(this.mode==='gas')return [];return byDate(((MEM.motion||{})[pid]||[]).map(x=>({id:x.id,test:x.test,date:x.date,sum:x.sum||null})))},
 async getMotion(pid,sid){if(this.mode==='cloud')return CL.getMotion(sid);const x=((MEM.motion||{})[pid]||[]).find(s=>s.id===sid);if(!x)throw new Error('記録が見つかりませんでした');return JSON.parse(JSON.stringify(x))},
 async saveMotion(pid,sid,b){if(this.mode==='cloud')return CL.saveMotion(pid,sid,b);if(this.mode==='gas')throw new Error('この環境では動作分析の記録を保存できません');
  const G=MEM.motion||(MEM.motion={}),a=G[pid]||(G[pid]=[]),r=Object.assign({id:sid},JSON.parse(JSON.stringify(b))),i=a.findIndex(x=>x.id===sid);if(i>=0)a[i]=r;else a.push(r);persist()},
 async deleteMotion(pid,sid,names){if(this.mode==='cloud')return CL.deleteMotion(sid,names);const G=MEM.motion||{};G[pid]=(G[pid]||[]).filter(x=>x.id!==sid);persist()}});
// 患者さんを消すときは、動作分析の写真も消す
if(CL.deletePatient&&!CL.deletePatient.__m){const dp=CL.deletePatient;CL.deletePatient=async function(id){let list=[];try{const r=await this.sb.from('motion_sessions').select('id,kfn:data->kfn').eq('clinic_id',this.clinic.id).eq('patient_id',id);list=r.data||[]}catch(e){}
 await dp.call(this,id);const paths=[];list.forEach(s=>(s.kfn||[]).forEach(n=>paths.push(this.photoPath(s.id,n))));if(paths.length){try{await this.sb.storage.from('photos').remove(paths)}catch(e){}}};CL.deletePatient.__m=1}
const canPhoto=()=>!isDemo()&&Store.mode==='cloud'&&!!(CL.sb&&CL.dek&&CL.clinic);
function mPack2(mc,C){const p=st.patient||{},clips={},kf={};
 for(const c of MT[mc.test].clips){const cl=mc.clips[c.k],r=mc.res[c.k];if(!cl||!r||!r.ok)continue;clips[c.k]=mPack(cl);kf[c.k]=r.kf.map(f=>f.i)}
 return {test:mc.test,date:mc.date,ver:1,manual:mc.manual||{},ak:mc.ak||null,hv:mc.hv||null,ageBand:p.ageBand||null,sex:p.sex||null,height:p.height||null,clips,kf,sum:{score:C.score,rows:C.rows.map(x=>({key:x.key,side:x.side,val:x.val,st:x.st,pR:x.pR,more:x.more})),lr:C.lr},care:mc.care||null,comment:mc.comment||'',kfn:mc.kfn||[]}}
async function mSave(){const mc=st.mc,p=st.patient;if(!mc||!p||!p.id)return;const C=mCombine(mc);if(!C.rows.length&&!(mc.test==='mmt'&&akHas(mc))){toast(MT[mc.test].form?'入力した値がありません':'分析できた動画がありません');return}
 const cm=$('#mcomment');if(cm)mc.comment=cm.value;const b=$('#mSaveBtn');if(b){b.disabled=true;b.textContent='保存中…'}
 try{let fail=0;if(canPhoto()){const names=new Set(mc.kfn||[]);for(const c of MT[mc.test].clips){const r=mc.res[c.k];if(!r||!r.ok)continue;for(let j=0;j<r.kf.length;j++){const f=r.kf[j],nm='m_'+c.k+'_'+j;if(!f.img||f.saved)continue;if(b)b.textContent='写真を保存中…';
    try{const blob=await new Promise((res,rej)=>f.img.toBlob(x=>x?res(x):rej(new Error('写真を作れませんでした')),'image/jpeg',0.8));await CL.putPhoto(mc.id,nm,blob);f.saved=true;names.add(nm)}catch(e){fail++}}}
   // 外反母趾角の足の写真
   if(mc.test==='hv'){if(mc.hvImg&&!mc.hvSaved){if(b)b.textContent='写真を保存中…';try{await CL.putPhoto(mc.id,'hv',await photoBlob(mc.hvImg));mc.hvSaved=true;names.add('hv')}catch(e){fail++}}
    else if(!mc.hvImg&&names.has('hv')){try{await CL.sb.storage.from('photos').remove([CL.photoPath(mc.id,'hv')])}catch(e){}names.delete('hv')}}
   mc.kfn=[...names]}
  await Store.saveMotion(p.id,mc.id,mPack2(mc,C));mc.saved=true;mc.dirty=false;
  st.motionList=byDate([{id:mc.id,test:mc.test,date:mc.date,sum:{score:C.score,rows:C.rows.map(x=>({key:x.key,side:x.side,val:x.val,st:x.st}))}}].concat((st.motionList||[]).filter(x=>x.id!==mc.id)));
  toast(fail?'数値は保存しました（写真'+fail+'枚は保存できませんでした）':'保存しました')}
 catch(e){toast('保存できませんでした：'+msg(e))}
 if(st.view==='mres'){const btn=$('#mSaveBtn');if(btn){btn.disabled=mc.saved&&!mc.dirty;btn.textContent=mc.saved?(mc.dirty?'変更を保存':'保存済み ✓'):'結果を保存'}}}
async function mOpenHist(id){const row=await Store.getMotion(st.patient.id,id);if(!MT[row.test])throw new Error('この記録は開けません');
 const mc={id:row.id,test:row.test,date:row.date,clips:{},res:{},manual:row.manual||{},ak:row.ak||null,hv:row.hv||null,comment:row.comment==null?null:row.comment,care:row.care||null,kfn:row.kfn||[],saved:true,dirty:false,fromHistory:true};
 for(const k in (row.clips||{})){const cl=mUnpack(row.clips[k]);mc.clips[k]=cl;mc.res[k]=mAnalyze(row.test,k,cl)}
 st.mc=mc;st.mbusy={};st.merr={};go('mres');
 if(canPhoto()&&mc.kfn.length){for(const k in mc.res){const r=mc.res[k];if(!r.ok)continue;for(let j=0;j<r.kf.length;j++){if(!mc.kfn.includes('m_'+k+'_'+j))continue;try{const blob=await CL.getPhoto(mc.id,'m_'+k+'_'+j);r.kf[j].img=await blobCanvas(blob);r.kf[j].saved=true}catch(e){}}}if(st.mc===mc&&st.view==='mres')mDrawAll()}
 if(mc.test==='hv'&&mc.hv&&canPhoto()&&mc.kfn.includes('hv')){try{mc.hvImg=await blobCanvas(await CL.getPhoto(mc.id,'hv'));mc.hvSaved=true}catch(e){}if(st.mc===mc&&(st.view==='mres'||st.view==='motion')){const y=window.scrollY;render();window.scrollTo(0,y)}}}

/* ===== 13. レポート ===== */
function wrapTxt(ctx,t,maxW){const out=[];let line='';for(const ch of String(t)){if(ch==='\n'){out.push(line);line='';continue}const w=ctx.measureText(line+ch).width;if(w>maxW&&line){out.push(line);line=ch}else line+=ch}if(line)out.push(line);return out}
async function mMakeReport(){const mc=st.mc,T=MT[mc.test],C=mCombine(mc),care=mCare(mc,C),W=1080,M=48,name=st.patient&&st.patient.id?st.patient.name:'';
 const K=Object.assign({paper:'#f7f3ea',card:'#fffdf8',g:'#1f4436',g2:'#2f6a54',gold:'#a8843f',ink:'#1b2420',mut:'#5f675f',line:'#e2dac8',ok:'#2f7a5a',wn:'#a8650f',ng:'#b23b27'},(THEME&&THEME.report)||{});
 const cv=document.createElement('canvas');cv.width=W;cv.height=9000;const x=cv.getContext('2d');x.fillStyle=K.paper;x.fillRect(0,0,W,cv.height);let y=0;
 const F=(s,w)=>(w||400)+' '+s+'px "Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP",system-ui,sans-serif';
 x.fillStyle=K.g;x.fillRect(0,0,W,150);x.fillStyle='#fff';x.font=F(40,700);x.textBaseline='alphabetic';x.fillText((PROFILE.name||'')+'　動作分析レポート',M,70);x.font=F(26);x.fillText(T.name+'　'+fmtDate(mc.date)+(name?'　'+name+' 様':''),M,118);y=180;
 if(C.score!=null){x.fillStyle=K.card;x.fillRect(M,y,W-M*2,120);x.fillStyle=K.ink;x.font=F(28,700);x.fillText(T.name+'のスコア',M+24,y+52);x.font=F(26);x.fillStyle=K.mut;x.fillText(T.sub,M+24,y+92);
  x.fillStyle=K[band(C.score)]||K.g;x.font=F(72,700);const s=String(C.score),tw=x.measureText(s).width;x.fillText(s,W-M-24-tw-40,y+86);x.font=F(28,700);x.fillText('点',W-M-24-36,y+86);y+=148}
 // 決めのコマ
 const kfs=[];T.clips.forEach(c=>{const r=mc.res[c.k];if(r&&r.ok)r.kf.forEach(f=>kfs.push({cl:mc.clips[c.k],f}))});
 if(kfs.length){const cols=kfs.length>=6?3:2,gap=16,cw=Math.floor((W-M*2-gap*(cols-1))/cols);let col=0,rowH=0;x.font=F(22);
  for(const o of kfs){const ar=o.f.img?o.f.img.width/o.f.img.height:o.cl.ar,ch=Math.round(cw/ar),c=document.createElement('canvas');c.width=cw;c.height=ch;const cx=c.getContext('2d');if(o.f.img)cx.drawImage(o.f.img,0,0,cw,ch);else{cx.fillStyle='#24302b';cx.fillRect(0,0,cw,ch)}mOverlay(cx,o.cl,o.f,cw,ch);
   const px=M+col*(cw+gap);x.drawImage(c,px,y);x.fillStyle=K.ink;x.font=F(22,700);wrapTxt(x,o.f.cap,cw).slice(0,2).forEach((l,i)=>x.fillText(l,px,y+ch+28+i*28));rowH=Math.max(rowH,ch+70);col++;if(col===cols){col=0;y+=rowH;rowH=0}}
  if(col)y+=rowH;y+=10}
 // 外反母趾角：足の写真と線
 if(mc.test==='hv'&&mc.hvImg&&mc.hv){const c=hvCrop(mc),ar=c.w/c.h;let w=Math.min(W-M*2,760),h=Math.round(w/ar);if(h>760){h=760;w=Math.round(h*ar)}const px=M+Math.round((W-M*2-w)/2);hvDrawCrop(x,mc,px,y,w,h,{scale:w/380,pr:8});y+=h+12;
  x.font=F(20);x.fillStyle=K.mut;wrapTxt(x,'青＝右足・オレンジ＝左足。①舟状骨の出っ張り ②親指の付け根の出っ張り ③親指の内側のふち。白い点線（足の内側のふちの延長）と親指のふちの開きが外反母趾角です。',W-M*2).forEach(l=>{x.fillText(l,M,y+22);y+=28});y+=16}
 // 表
 x.fillStyle=K.ink;x.font=F(30,700);if(C.rows.length){x.fillText(mc.test==='rom'?'関節の動く範囲と重心':mc.test==='mmt'?'筋力検査（MMT）':mc.test==='hv'?'外反母趾角（足の写真）':'測った値',M,y+30);y+=50}x.font=F(24);
 const pr=mPrev(mc),prv={};if(pr&&pr.sum&&pr.sum.rows)pr.sum.rows.forEach(r=>prv[r.key+'|'+(r.side||'')]=r);
 for(const r of C.rows){const s=MS[r.key]||{},lab=(r.side?jp(r.side)+'・':'')+s.l,v=mFmt(r)+(r.more?'以上':'')+(r.key==='hva'&&r.val!=null?'（'+hvGrade(r.val)+'）':'')+(r.key==='loadLR'?'（右'+r.pR+'%・左'+(100-r.pR)+'%）':''),pp=prv[r.key+'|'+(r.side||'')];
  x.fillStyle=K.card;x.fillRect(M,y,W-M*2,54);x.fillStyle=K.ink;x.font=F(24);const ls=wrapTxt(x,lab,560);x.fillText(ls[0]+(ls.length>1?'…':''),M+16,y+36);
  x.font=F(26,700);x.fillStyle=r.st?K[r.st]:K.ink;x.fillText(v,M+560,y+36);
  const dd=pp&&pp.val!=null&&r.val!=null?mDiff(r.key,r.key==='loadLR'?r.pR:r.val,r.key==='loadLR'?(pp.pR!=null?pp.pR:null):pp.val):null;x.font=F(20);x.fillStyle=K.mut;
  const rt=pp&&pp.val!=null?'前回 '+mFmt(pp)+(dd?'（'+dd.txt+'）':''):(s.refTxt?'目安 '+s.refTxt:s.ref&&s.rom?'参考 '+s.ref+'°':'');if(rt){x.fillStyle=dd&&dd.better!=null?(dd.better?K.ok:K.wn):K.mut;x.fillText(rt,W-M-16-x.measureText(rt).width,y+36)}y+=60}
 y+=10;
 const find=C.find.map(r=>mFindTxt(r,mc.test)).concat(C.lr.map(z=>MS[z.key].l.replace(/（.*$/,'')+'に左右差（'+jp(z.low)+'が'+(z.u==='段階'?z.d+'段階低い':z.u==='回'?z.d+'回少ない':z.d+'°小さい')+'）')),link=mc.test==='rom'?mLinkTxt(C):'';if(link)find.push(link);
 const chg=mChanges(mc,C,6);if(chg.length){x.fillStyle=K.ink;x.font=F(30,700);x.fillText('前回からの変化',M,y+30);y+=46;x.font=F(24);for(const t of chg){x.fillStyle=/（改善）/.test(t)?K.ok:/（低下）/.test(t)?K.wn:K.ink;wrapTxt(x,'・'+t,W-M*2).forEach(l=>{x.fillText(l,M,y+28);y+=34})}y+=12}
 const akl=mc.test==='mmt'?akLines(mc):[];if(akl.length){x.fillStyle=K.ink;x.font=F(30,700);x.fillText('AK（筋反射テスト）',M,y+30);y+=46;x.font=F(24);const sm=akSum(mc).txt;if(sm){x.fillStyle=K.ink;x.fillText(sm,M,y+28);y+=38}for(const t of akl.slice(0,14)){x.fillStyle=/→ (強|反応なし)$/.test(t)?K.ok:K.ink;wrapTxt(x,'・'+t,W-M*2).forEach(l=>{x.fillText(l,M,y+28);y+=34})}y+=12}
 if(find.length){x.fillStyle=K.ink;x.font=F(30,700);x.fillText('気になったポイント',M,y+30);y+=46;x.font=F(24);for(const t of find){wrapTxt(x,'・'+t,W-M*2).forEach(l=>{x.fillText(l,M,y+28);y+=34})}y+=12}
 if(care.length){x.fillStyle=K.ink;x.font=F(30,700);x.fillText('おすすめのセルフケア',M,y+30);y+=46;care.forEach((id,i)=>{const e=EX[id];x.font=F(25,700);x.fillStyle=K.g;x.fillText((i+1)+'. '+e[0]+'（'+e[3]+'）',M,y+28);y+=36;x.font=F(22);x.fillStyle=K.ink;wrapTxt(x,e[2],W-M*2-20).forEach(l=>{x.fillText(l,M+20,y+26);y+=30});y+=8})}
 const cm=($('#mcomment')||{}).value!=null?$('#mcomment').value:mc.comment;if(cm){x.fillStyle=K.ink;x.font=F(30,700);x.fillText('先生から',M,y+30);y+=46;x.font=F(24);wrapTxt(x,cm,W-M*2).forEach(l=>{x.fillText(l,M,y+28);y+=34});y+=10}
 x.font=F(18);x.fillStyle=K.mut;wrapTxt(x,(mc.test==='hv'?'外反母趾角は足の写真から測った目安です（レントゲンの角度とは10°ほど違うことがあります）。レントゲンでは20〜30°が軽度、30〜40°が中等度、40°以上が重度とされます。':'角度・重心は1台のカメラの動画から求めた推定値です。')+(mc.test==='rom'?'参考可動域は日本整形外科学会・日本リハビリテーション医学会の値です。':''),W-M*2).forEach(l=>{x.fillText(l,M,y+24);y+=28});
 y+=20;x.fillStyle=K.g;x.fillRect(0,y,W,90);x.fillStyle='#fff';x.font=F(24,700);x.fillText(PROFILE.name||'',M,y+40);x.font=F(20);x.fillText([PROFILE.addr,PROFILE.tel?'TEL '+PROFILE.tel:''].filter(Boolean).join('　'),M,y+72);y+=90;
 const out=document.createElement('canvas');out.width=W;out.height=y;out.getContext('2d').drawImage(cv,0,0);return out}
async function mOpenReport(){st.repKind='motion';const cm=$('#mcomment');if(cm&&st.mc)st.mc.comment=cm.value;
 openModal('<h2>動作分析のレポート画像</h2><div class="repimg" id="repBox"><div class="spin"></div></div><div class="macts">'+(navigator.share?'<button class="btn pri" data-act="shareReport">共有（LINEなど）</button>':'')+'<button class="btn" data-act="printReport">印刷する</button>'+(isIOS()?'':'<button class="btn" data-act="savePdf">PDFで保存</button>')+'<button class="btn" data-act="mCopyLine">LINE用の文章をコピー</button><button class="btn" data-act="closeModal">閉じる</button></div><p class="hint" id="repHint">'+repHint()+'</p>');
 try{const out=await mMakeReport();st.report=out;const box=$('#repBox');if(box)box.innerHTML='<img src="'+out.toDataURL('image/jpeg',0.9)+'" alt="動作分析レポート">'}catch(e){console.error(e);const box=$('#repBox');if(box)box.innerHTML='<div class="warn">画像を作れませんでした：'+esc(msg(e))+'</div>'}}
function mLineText(){const mc=st.mc,T=MT[mc.test],C=mCombine(mc),care=mCare(mc,C),n=st.patient&&st.patient.id?st.patient.name+'様':'';
 const chg=mChanges(mc,C,4),aks=mc.test==='mmt'?akSum(mc).txt:'';
 return '【動作分析の結果】'+n+'（'+fmtDate(mc.date)+'）\n'+T.name+(C.score!=null?'　'+C.score+'点':'')+'\n'+(chg.length?'前回からの変化：\n'+chg.map(t=>'・'+t).join('\n')+'\n':'')+(aks?'AK（筋反射テスト）：'+aks+'\n':'')+(C.find.length?'気になったポイント：\n'+C.find.map(r=>'・'+mFindTxt(r,mc.test)).join('\n')+'\n':'')+
 (care.length?'おすすめのセルフケア：\n'+care.map((id,i)=>(i+1)+'. '+EX[id][0]+'（'+EX[id][3]+'）').join('\n')+'\n':'')+(XV.motionProductText?XV.motionProductText(C.rows):'')+'\n'+(mc.comment||'')+'\n\n'+(PROFILE.name||'')}
const _repName=repName;repName=function(){if(st.repKind==='motion'&&st.mc){const d=new Date(st.mc.date);return '動作分析_'+(st.patient&&st.patient.id?st.patient.name+'_':'')+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.jpg'}return _repName()};

/* 結果画面から患者さんを選んで保存（お試しで撮ったとき） */
function mTrialSave(){openModal('<h2>どの患者さんの記録として保存しますか？</h2><form id="mtform" class="form">'+(st.patients.length?'<label>登録済みの患者さん<select name="pid"><option value="">選んでください</option>'+st.patients.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select></label><p class="or">または</p>':'')+
 '<label>新しい患者さんのお名前<input name="name" autocomplete="off"></label>'+(typeof consentFields==='function'&&typeof consentOn==='function'&&consentOn()?'<div class="tcons">'+consentFields(null,true)+'</div>':'')+'<div class="macts"><button class="btn pri" type="submit">保存</button><button class="btn" type="button" data-act="closeModal">キャンセル</button></div></form>');
 $('#mtform').onsubmit=async e=>{e.preventDefault();const sb=e.target.querySelector('[type=submit]');if(sb.disabled)return;const fd=new FormData(e.target),pid=fd.get('pid'),name=String(fd.get('name')||'').trim();let p=null;sb.disabled=true;
  try{if(pid)p=st.patients.find(x=>x.id===pid);else if(name){const cs=typeof readConsent==='function'?readConsent(fd,null,true):{};if(!cs){toast('新しい患者さんは、説明をして同意をもらってから保存してください');sb.disabled=false;return}p=Object.assign({id:uid('p'),kind:'patient',name,kana:'',height:null,memo:'',createdAt:new Date().toISOString(),count:0},cs);await Store.savePatient(p);upsertPatient(p)}else{sb.disabled=false;return}}
  catch(err){toast('保存できませんでした：'+msg(err));sb.disabled=false;return}
  st.patient=p;closeModal();mLoadList(p.id);render();await mSave()}}

/* ===== 14. 操作 ===== */
Object.assign(ACT,{
 mStart:()=>{st.mc=newMC();st.mbusy={};st.merr={};st.mtab=null;go('motion');ensureEngine().catch(()=>{})},
 mTrial:()=>{st.patient={id:null,name:'お試し',height:null};st.sessions=[];st.motionList=[];ACT.mStart()},
 mPick:b=>{st.mc.test=b.dataset.t;const c0=MT[st.mc.test].clips[0];st.mtab=c0?c0.k:null;render();window.scrollTo(0,0)},
 mRepick:()=>{const mc=st.mc;if(Object.values(st.mbusy).some(Boolean))return;const go2=()=>{st.mc=newMC();st.merr={};render()};if(mc&&!mc.saved&&mc.hvImg)confirmBox('撮った足の写真と点は消えます。検査を選び直しますか？','選び直す',async()=>go2());else if(mc&&Object.keys(mc.clips).length&&!mc.saved)confirmBox('解析した動画の結果は消えます。検査を選び直しますか？','選び直す',async()=>go2());else go2()},
 mTab:b=>{st.mtab=b.dataset.k;render()},
 mRec:()=>{const k=st.mtab;if(st.mbusy[k])return;st.merr[k]='';mRecStart(k)},
 mRecToggle:()=>mRecToggle(),
 mCancel:()=>{if(mCancelTok)mCancelTok.stop=true},
 mToRes:()=>go('mres'),
 mToMotion:()=>go('motion'),
 mmtMode:b=>{st.mmtMode=b.dataset.m;const y=window.scrollY;render();window.scrollTo(0,y)},
 akAll:()=>{st.akAll=!st.akAll;const y=window.scrollY;render();window.scrollTo(0,y)},
 akTap:b=>{const mc=st.mc;if(!mc)return;const a=akOf(mc,b.dataset.ph),id=b.dataset.id,v=a[id],m=b.dataset.k==='m';
  const nx=m?(v==='S'?'W':v==='W'?null:'S'):(v==='+'?'-':v==='-'?null:'+');if(nx)a[id]=nx;else{delete a[id];delete a[id+':t'];delete a[id+':n']}if(nx!=='+'){delete a[id+':t'];delete a[id+':n']}
  if(mc.saved)mc.dirty=true;const y=window.scrollY;render();window.scrollTo(0,y)},
 akType:b=>{const mc=st.mc;if(!mc)return;const a=akOf(mc,b.dataset.ph),id=b.dataset.id+':t',v=b.dataset.v;if(b.dataset.multi){const L=(a[id]||'').split('・').filter(Boolean),i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v);a[id]=L.join('・')}else a[id]=a[id]===v?'':v;if(mc.saved)mc.dirty=true;const y=window.scrollY;render();window.scrollTo(0,y)},
 mVoice:b=>{VG.on=!VG.on;try{localStorage.setItem('mvoice',VG.on?'1':'0')}catch(e){}if(!VG.on)try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}if(b){b.textContent=VG.on?'🔊 音声オン':'🔇 音声オフ';b.setAttribute('aria-pressed',String(VG.on))}},
 mTrAll:()=>{st.mtrAll=!st.mtrAll;const y=window.scrollY;render();window.scrollTo(0,y)},
 mSave:()=>mSave(),
 mReport:()=>mOpenReport(),
 mTrialSave:()=>mTrialSave(),
 mCopyLine:async()=>{const t=mLineText();try{await navigator.clipboard.writeText(t);toast('LINE用の文章をコピーしました')}catch(e){toast('コピーできませんでした')}},
 mOpen:async b=>{try{await mOpenHist(b.dataset.id)}catch(e){toast(msg(e))}},
 mDel:b=>{const id=b.dataset.id;confirmBox('この動作分析の記録を削除しますか？','削除する',async()=>{try{let names=[];try{const row=await Store.getMotion(st.patient.id,id);names=row.kfn||[]}catch(e){}await Store.deleteMotion(st.patient.id,id,names);st.motionList=(st.motionList||[]).filter(x=>x.id!==id);toast('削除しました')}catch(e){toast(msg(e))}render()})}});
if(ACT.openPatient&&!ACT.openPatient.__m){const o=ACT.openPatient;ACT.openPatient=async b=>{mLoadList(b.dataset.id);return o(b)};ACT.openPatient.__m=1}
if(ACT.shareReport&&!ACT.shareReport.__m){const o=ACT.shareReport;ACT.shareReport=async b=>{if(st.repKind!=='motion')return o(b);if(!st.report)return;const blob=await new Promise(r=>st.report.toBlob(r,'image/jpeg',0.92)),file=new File([blob],repName(),{type:'image/jpeg'});
 try{if(navigator.canShare&&!navigator.canShare({files:[file]}))throw new Error('x');await navigator.share({files:[file],title:'動作分析レポート'})}catch(e){if(!(e&&e.name==='AbortError'))toast('この画面からは共有できませんでした。画像を長押しして保存してください')}};ACT.shareReport.__m=1}
document.addEventListener('change',e=>{const t=e.target;if(!t||(t.id!=='mfile'&&t.id!=='mfileCam'))return;const f=t.files&&t.files[0],k=st.mtab;t.value='';if(f&&st.mc&&!st.mbusy[k])mExtract(k,f,{src:'file'})});
const mTip=e=>{const c=e.target&&e.target.closest?e.target.closest('.mtr circle[data-tip]'):null,card=c&&c.closest('.mtr'),tip=card&&card.querySelector('.mtr-tip');
 document.querySelectorAll('.mtr-tip').forEach(t=>{if(t!==tip)t.hidden=true});if(!c||!tip)return;const r=c.getBoundingClientRect(),cr=card.getBoundingClientRect();tip.textContent=c.dataset.tip;tip.hidden=false;
 tip.style.left=Math.max(8,Math.min(cr.width-tip.offsetWidth-8,r.left-cr.left-tip.offsetWidth/2+r.width/2))+'px';tip.style.top=(r.top-cr.top-tip.offsetHeight-8)+'px'};
document.addEventListener('pointerover',mTip);document.addEventListener('click',mTip);
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.akt&&st.mc){const q=t.dataset.akt,ph=q.slice(0,q.indexOf('|')),id=q.slice(q.indexOf('|')+1);akOf(st.mc,ph)[id]=t.value.trim().slice(0,80);if(st.mc.saved)st.mc.dirty=true;return}
 if(!t||!t.dataset||!t.dataset.mman||!st.mc)return;const mc=st.mc;mc.manual=mc.manual||{};const v=t.value.trim();
 if(v===''||!isFinite(+v))delete mc.manual[t.dataset.mman];else mc.manual[t.dataset.mman]=t.dataset.mman.startsWith('mmt_grip')?Math.round(+v*10)/10:Math.round(+v);
 if(mc.saved)mc.dirty=true;const y=window.scrollY;render();window.scrollTo(0,y)});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='mcomment'&&st.mc){st.mc.comment=e.target.value;if(st.mc.saved&&!st.mc.dirty){st.mc.dirty=true;const b=$('#mSaveBtn');if(b){b.disabled=false;b.textContent='変更を保存'}}}});
let rzT=0;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(st.view==='motion'||st.view==='mres')mDrawAll()},200)});

/* ===== 15. 本体への登録 ===== */
if(typeof XV==='object'){
 XV.motion={v:vMotion,after:()=>{updEngine();mDrawAll()},back:()=>st.patient&&st.patient.id?'patient':'home',
  leave:fn=>{const mc=st.mc;if(mc&&!mc.saved&&mc.hvImg&&!Object.values(st.mbusy).some(Boolean)){confirmBox('撮った足の写真と点は消えます（保存していません）。前の画面に戻りますか？','戻る',async()=>fn());return true}if(mc&&(Object.values(st.mbusy).some(Boolean)||(!mc.saved&&Object.keys(mc.clips).length))){confirmBox(Object.values(st.mbusy).some(Boolean)?'解析を中止して、前の画面に戻りますか？':'解析した動画の結果は消えます。前の画面に戻りますか？','戻る',async()=>{if(mCancelTok)mCancelTok.stop=true;fn()});return true}return false}};
 XV.mres={v:vMotionRes,after:()=>mDrawAll(),back:()=>st.mc&&st.mc.fromHistory?'patient':'motion'}}
const css=document.createElement('style');css.textContent=
 '.mgh{font-size:17px;margin:20px 0 8px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.mgh small{font-size:13px;color:var(--mut);font-weight:500}'+
 '.mpick{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.mpc{appearance:none;text-align:left;background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:14px 16px;color:var(--ink);font:inherit;cursor:pointer;display:grid;gap:4px}.mpc:hover{border-color:var(--gd)}.mpc b{font-size:17px}.mpc span{font-size:14px}.mpc small{font-size:12px;color:var(--mut)}'+
 '.mguide ul{margin:6px 0 10px;padding-left:1.2em}.mseqlist{margin:0 0 12px;padding:10px 12px 10px 2.2em;background:var(--soft);border-radius:12px;font-size:14px}.mseqlist li{margin:3px 0}'+
 '.mkfs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:8px 0}.mkf{margin:0;background:#000;border-radius:12px;overflow:hidden}.mkf canvas{display:block;width:100%;height:auto}.mkf figcaption{background:var(--card);color:var(--ink);font-size:12px;padding:5px 8px;border:1px solid var(--line);border-top:0;border-radius:0 0 12px 12px}'+
 '.mquick{list-style:none;margin:6px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.mquick li{display:flex;justify-content:space-between;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:13px}.mquick li.wn b{color:var(--wn)}.mquick li.ng b{color:var(--ng)}.mquick li.ok b{color:var(--ok)}'+
 '.mhead{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.mhead h1{margin:0}.mscore{text-align:right}.mscore b{font-size:48px;line-height:1}.mscore small{font-size:16px;margin-left:2px}.mscore span{display:block;font-size:13px;color:var(--mut)}'+
 '.mfind{list-style:none;margin:0;padding:0;display:grid;gap:8px}.mfind li{border-left:4px solid var(--line);padding:4px 0 4px 10px}.mfind li.wn{border-color:var(--wn)}.mfind li.ng{border-color:var(--ng)}.mfind li.info{border-color:var(--gd)}.mfind small{display:block;color:var(--mut);font-size:13px;margin-top:2px}'+
 '.mtbl th small,.mtbl td small{display:block;font-weight:500;font-size:12px;color:var(--mut)}.mtbl td b{font-size:16px}.mdelta{color:var(--mut)}'+
 '.mcare{margin:0;padding-left:1.4em;display:grid;gap:10px}.mcare small{display:block;color:var(--mut)}.mcare p{margin:4px 0 2px;font-size:14px}'+
 '.mtr{position:relative;--sR:#257de0;--sL:#f47230}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .mtr{--sR:#338ced;--sL:#e76624}}:root[data-theme=dark] .mtr{--sR:#338ced;--sL:#e76624}'+
 '.mtr-grid2{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.mtr-it b{display:block;font-size:15px}.mtr-it small{display:block;font-size:13px;margin:2px 0 4px}.mtr-svg{width:100%;height:auto;display:block;overflow:visible}'+
 '.mtr-grid{stroke:var(--line);stroke-width:1}.mtr-goal{stroke:var(--mut);stroke-width:1.5;stroke-dasharray:4 4}.mtr-ax{fill:var(--mut);font-size:11px}.mtr-lab{fill:var(--ink);font-size:12px;font-weight:700}'+
 'polyline.mtr-R,polyline.mtr-L{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}polyline.mtr-R{stroke:var(--sR)}polyline.mtr-L{stroke:var(--sL)}circle.mtr-R,circle.mtr-L{stroke:var(--card);stroke-width:2;cursor:pointer}circle.mtr-R{fill:var(--sR)}circle.mtr-L{fill:var(--sL)}'+
 '.mtr-key{font-size:13px;color:var(--mut);margin:0 0 8px}.mtr-sw{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:middle;margin:0 2px 0 6px}.mtr-sw.R{background:var(--sR)}.mtr-sw.L{background:var(--sL)}.mtr-sw.G{background:none;border-top:2px dashed var(--mut);height:0}'+
 '.mtr-tip{position:absolute;z-index:5;background:var(--ink);color:var(--card);font-size:13px;padding:4px 8px;border-radius:8px;white-space:nowrap;pointer-events:none}'+
 '.vgnow{position:absolute;left:12px;right:12px;bottom:12px;margin:0;padding:10px 14px;border-radius:14px;background:rgba(0,0,0,.62);color:#fff;font-size:20px;font-weight:700;line-height:1.4;text-align:center}.mseq li.now{background:rgba(255,255,255,.22);border-radius:8px;font-weight:700}.vgbtn{margin-left:auto}.grtop .grx{white-space:nowrap}'+
 '.aktabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 4px}.akc{min-width:4.2em;min-height:40px;padding:6px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--mut);font:inherit;font-size:15px;font-weight:700;cursor:pointer}.akc.ok{color:var(--ok);border-color:var(--ok)}.akc.ng{color:#fff;background:var(--ng);border-color:var(--ng)}.akc.sm{min-height:34px;min-width:0;font-size:13px;margin:6px 6px 0 0}.akc.on{background:var(--soft);color:var(--ink);border-color:var(--gd)}.akt-t td small{display:block;font-size:12px}.akt{margin-top:6px;min-height:38px;font-size:15px}.akr td{white-space:nowrap}'+
 '.mtbl thead th{white-space:nowrap}.mmtf select{width:4.6em;min-height:40px;padding:6px 8px;font-size:16px}.mmtf td small{display:block;font-size:12px}.mmtf tr.mgrp th{background:var(--soft);font-size:13px;padding:6px 10px}.mlegend{margin:0 0 10px;font-size:14px}.mlegend ul{margin:6px 0;padding-left:1.2em}'+
 '.mman input{width:4.2em;font:inherit;font-size:16px;padding:6px 8px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);text-align:right}.mman td{white-space:nowrap}'+
 '#mcomment{width:100%;box-sizing:border-box;font:inherit;padding:10px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)}'+
 '.grstage .mseq{position:absolute;left:8px;top:8px;right:8px;margin:0;padding:8px 10px 8px 2em;background:rgba(0,0,0,.55);color:#fff;font-size:12px;line-height:1.5;border-radius:10px;pointer-events:none;max-height:40%;overflow:auto}'+
 '.hvguide{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}.hvdia{width:150px;height:auto;flex:none}.hvft{fill:var(--soft);stroke:var(--ink);stroke-width:1.4}.hvdl{stroke:var(--gd);stroke-width:2.4;stroke-linecap:round}.hvdd{stroke:var(--mut);stroke-dasharray:4 4}.hvdp{fill:#257de0;stroke:#fff;stroke-width:1.5}.hvdn{fill:#fff;font-size:9px;font-weight:700;text-anchor:middle;dominant-baseline:middle}.hvdt{fill:var(--mut);font-size:11px}.hvda{fill:none;stroke:var(--ng);stroke-width:2}'+
 '.hvlegend{flex:1;min-width:200px;font-size:14px}.hvlegend ol{margin:0;padding-left:1.4em;display:grid;gap:4px}.hvlegend p{margin:6px 0 0;font-size:13px}.hvprev{display:block;max-width:100%;margin:6px auto 10px;border-radius:12px;background:#000}.hvval td{white-space:nowrap}.hvval td b{font-size:18px}'+
 '.hvinfo{margin:0 0 4px;text-align:center;line-height:1.5;font-size:15px}.hvinfo .hvsum{font-size:14px;opacity:.95}.hvinfo small{opacity:.8}.hvinfo .hvwarn{color:#ffb4a8;opacity:1}.hvbtns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.hvseg{display:flex}.hvseg .grx{border-radius:0}.hvseg .grx:first-child{border-radius:12px 0 0 12px}.hvseg .grx:last-child{border-radius:0 12px 12px 0;border-left:0}.hvseg .grx.on{background:#fff;color:#000}'+
 '.btn.motion{border-color:var(--gd)}';
document.head.appendChild(css);
window.MOTION={K:{MS,MXT,MREF,CS30,MSO,mSpec},ver:'2026.12.27a',hvOn,hv:{angle:hvAngle,grade:hvGrade,apply:hvApply,open:hvEdOpen,done:hvEdDone,draw:()=>HVE.draw&&HVE.draw()},_t:{loadR,fppa,mPrep,mScale,trunkLat,pelTilt},MT,MS,patientCard:mPatientCard,load:mLoadList,analyze:mAnalyze,combine:mCombine,pack:mPack,unpack:mUnpack,com:mCOM,raw:mRaw,extract:mExtract,makeReport:mMakeReport};
})();
