/* 姿勢分析アプリ：トップ選手との動作比較（ダッシュ・ピッチング・バッティング・ゴルフ・ジャンプの着地）
 * tools/inject_motion.py で index.html / demo.html の本体スクリプトの中に入れて使う（本体の部品をそのまま使う）。
 * 角度の基準（お手本）は論文の平均値（MSP・MSRC）。お手本の骨格は、本人の骨格の測った関節だけを基準の角度まで回したもの。 */
(function(){
'use strict';
if(typeof st==='undefined'||typeof ACT==='undefined'||typeof XV==='undefined')return;
/* ---------- 動作比較：トップ選手（論文の平均値）のお手本と比べる ----------
   ダッシュ・ピッチング・バッティング・ゴルフ・ジャンプの着地を、スマホの動画で解析する。
   決めの瞬間（着地・踏み出し・リリース・インパクトなど）を自動で見つけ、関節の角度をトップ選手の平均値（論文）と比べる。
   お手本の骨格＝本人の骨格のうち、測った関節だけをトップ選手の角度に動かしたもの（体の大きさ・位置は本人のまま）。
   保存先：Supabase の sport_sessions（院ごと・名前なし）と、動画は videos バケット（院ごとの鍵で暗号化）。 */
const MOTION_CLINICS=null;// 院コードの配列にすると、その院だけで使える（null＝全院。院の設定で settings.motion=false なら出さない）
const mOn=()=>{try{if(isDemo())return false;if(Store.mode!=='cloud')return true;const c=CL.clinic;if(!c||(c.settings||{}).motion===false)return false;return !MOTION_CLINICS||MOTION_CLINICS.includes(c.code)}catch(e){return false}};
const MVL={side:'横から',front:'正面から'};
const MERR={'°':4,'%':2};// スマホ動画（2D）の計測誤差の目安。判定の幅に足す
const MSRC={
 mattes:{t:'Mattes K, Wolff S, Alizadeh S. Kinematic Stride Characteristics of Maximal Sprint Running of Elite Sprinters. J Hum Kinet. 2021;77:15-24',who:'ドイツのトップレベルの男子短距離選手26人（最高速度 10.1〜11.3m/秒）',u:'https://jhk.termedia.pl/Kinematic-Stride-Characteristics-of-Maximal-Sprint-Running-of-Elite-Sprinters-Verification,158511,0,2.html'},
 clark:{t:'Clark KP, et al. Angular kinematics during top speed sprinting in male intercollegiate track and field and team sport athletes. Front Sports Act Living. 2025',who:'大学の陸上短距離選手のうち速い群（最高速度 約10m/秒）',u:'https://doi.org/10.3389/fspor.2025.1535798'},
 fleisig10:{t:'Fleisig GS. Biomechanics of baseball pitching: implications for injury and performance. ISBS Conference Proceedings',who:'大学・プロの投手（米国スポーツ医学研究所 ASMI のデータ）',u:'https://ojs.ub.uni-konstanz.de/cpa/article/view/4377'},
 asmi:{t:'Fleisig GS. The Biomechanics of Baseball Pitching（ASMI 講演資料：上手な投手の目安）',who:'米国スポーツ医学研究所（ASMI）で計測した投手',u:'https://portal.ksba.org/public/Meeting/Attachments/DisplayAttachment.aspx?AttachmentID=269804'},
 guide:{t:'The Clinician’s Guide to Baseball Pitching Biomechanics（Sports Health）',who:'投球動作の臨床向けまとめ（足が着いた瞬間、ひじは約90°・肩は約90°）',u:'https://pubmed.ncbi.nlm.nih.gov/35465789/'},
 mound:{t:'Fleisig GS, et al. The Influence of Mound Height on Baseball Movement and Pitching Biomechanics',who:'大学の投手（足が着いた瞬間のひじの曲がり 平均 約101〜103°）',u:'https://foreonline.org/wp-content/uploads/2019/12/13.-Fleisig_The-influence-of-Mound-Height-on-Baseball-Movement.pdf'},
 esc09:{t:'Escamilla RF, Fleisig GS, et al. A Comparison of Age Level on Baseball Hitting Kinematics. J Appl Biomech. 2009;25(3):210-218',who:'上手な大人の打者12人',u:'https://doi.org/10.1123/jab.25.3.210'},
 zheng:{t:'Zheng N, Barrentine SW, Fleisig GS, Andrews JR. Swing Kinematics for Male and Female Pro Golfers. Int J Sports Med. 2008;29(12):965-970',who:'米国の男子プロ（PGA）25人・女子プロ（LPGA）25人',u:'https://doi.org/10.1055/s-2008-1038732'},
 kim:{t:'Kim SE, et al. Biomechanical Effects of Ball Position on Address Position Variables of Elite Golfers. J Sports Sci Med. 2018;17(4):589-598',who:'韓国の男子プロ11人（ボールの位置で 約19〜23°）',u:'https://www.jssm.org/jssm-17-589.xml-Fulltext'},
 herr:{t:'Herrington L, Munro A. Drop jump landing knee valgus angle; normative data in a physically active population. Phys Ther Sport. 2010;11(2):56-59',who:'運動習慣のある18〜28歳の男女100人（ビデオの2D計測）',u:'https://doi.org/10.1016/j.ptsp.2009.11.004'},
 less:{t:'Landing Error Scoring System（LESS）の判定基準（Padua DA, et al. J Athl Train. 2015;50(6):589-595 ほか）',who:'前十字靭帯のケガの予防で使われる、着地の評価',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4527442/'}};
Object.assign(EX,{
 aSkip:['Aスキップ（もも上げドリル）','ももを前に引き上げて、真下に踏み下ろす動きを身につける','スキップしながら、ももを腰の高さまで引き上げ、足を体の真下に素早く下ろす。腕は前後に大きく振る。','15m×3本'],
 wallDrill:['壁押しのもも上げ','体をまっすぐ保ったまま、脚を素早く入れ替える','壁に両手をついて体を斜めに倒し、頭からかかとまで一直線に。ももを引き上げ、真下に踏み替える。','左右交互10回×3セット'],
 lunge:['フォワードランジ','踏み出した脚で体を受け止める力をつける','大きく1歩踏み出し、前の膝がつま先と同じ向きのまま腰を落として、元に戻る。上半身はまっすぐ。','左右10回×2セット'],
 hinge:['ヒップヒンジ（股関節から倒す練習）','背中を丸めずに前傾の姿勢をつくる','棒を背中に当て（頭・背中・お尻の3点がつく）、膝を軽く曲げて、お尻を後ろに引きながら上半身を前に倒す。','10回×2セット'],
 landSoft:['やわらかい着地の練習','膝と股関節を曲げて衝撃を吸収する','20〜30cmの台から降り、つま先から静かに着地。膝とつま先を同じ向きにしたまま深く曲げて、3秒止まる。','10回×2セット'],
 towelThrow:['タオルを使ったシャドーピッチング','踏み出しと腕の位置を確かめる','タオルを持って投げる動きをする。足が着いた瞬間に、ひじが肩の高さで約90°に曲がっているかを、鏡や動画で確かめる。','10回×2セット'],
 brake:['前脚で止める練習（ステップ＆ストップ）','踏み出した脚で体の前進を止める','1歩踏み出して着地したら、前脚の膝を伸ばすように地面を押して体を止める。上半身が前に流れないように。','10回×2セット']});

/* --- 角度の計算（画像の座標：x 右、y 下。単位は画像の高さ＝1） --- */
const mMid=(a,b)=>a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:(a||b||null);
const mInc=(a,b,c)=>{if(!a||!b||!c)return null;const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y,d=Math.hypot(ux,uy)*Math.hypot(vx,vy);if(!d)return null;return Math.acos(clamp((ux*vx+uy*vy)/d,-1,1))*D};// bでの角度（180°＝まっすぐ）
const mFlex=(a,b,c)=>{const g=mInc(a,b,c);return g==null?null:180-g};// 曲がり（0°＝まっすぐ）
const mSegV=(p,q,dir)=>p&&q?Math.atan2(dir*(q.x-p.x),q.y-p.y)*D:null;// 下向きの線（腰→膝）：真下0°、前が＋
const mUp=(p,q,dir)=>p&&q?Math.atan2(dir*(q.x-p.x),p.y-q.y)*D:null;// 上向きの線（腰→肩）：真上0°、前が＋
const mFoot=S=>{const a=[S.an,S.he,S.ft].filter(Boolean);return a.length?{x:gMean(a.map(p=>p.x)),y:gMean(a.map(p=>p.y))}:null};
const mLow=S=>{const a=[S.an,S.he,S.ft].filter(Boolean);return a.length?Math.max(...a.map(p=>p.y)):null};// 足のいちばん低いところ
const mHipM=P=>mMid(P.R.hip,P.L.hip),mShM=P=>mMid(P.R.sh,P.L.sh);
const mOpp=s=>s==='R'?'L':'R';
const mKneeAvg=P=>{const a=['R','L'].map(s=>mFlex(P[s].hip,P[s].kn,P[s].an)).filter(v=>v!=null);return a.length?gMean(a):null};
function mFppa(P,s){const H=P[s].hip,K=P[s].kn,A=P[s].an,m=mHipM(P);if(!H||!K||!A||!m)return null;const g=mInc(H,K,A);if(g==null)return null;
 const t=(K.y-H.y)/((A.y-H.y)||1e-6),lx=H.x+(A.x-H.x)*t,med=Math.sign(m.x-H.x)||(s==='R'?1:-1);return (K.x-lx)*med>=0?180-g:-(180-g)}// ＋＝膝が内側（外反）
const MJ=['sh','el','wr','hip','kn','an','he','ft'];
const MLM={sh:[12,11],el:[14,13],wr:[16,15],hip:[24,23],kn:[26,25],an:[28,27],he:[30,29],ft:[32,31]};// [右, 左]

/* --- 骨格の時系列を整える：左右の入れ替わり（横から撮ると起きやすい）を直し、欠けを埋めて、小さく平滑化 --- */
function mPrep(cl,v){if(cl._S)return cl;const n=cl.t.length,J=GK.length,X=[],Y=[];
 for(let j=0;j<J;j++){X.push(cl.P.map(f=>f&&f[j]?f[j][0]*cl.ar:null));Y.push(cl.P.map(f=>f&&f[j]?f[j][1]:null))}
 if(v!=='front'){const G=[{cost:[[25,26],[27,28],[29,30],[31,32]],sw:[[23,24],[25,26],[27,28],[29,30],[31,32]]},{cost:[[13,14],[15,16]],sw:[[11,12],[13,14],[15,16]]}];
  for(const g of G){let last=null;for(let i=0;i<n;i++){const has=g.cost.some(([a,b])=>X[GI[a]][i]!=null&&X[GI[b]][i]!=null);if(!has)continue;if(last==null){last=i;continue}
   let same=0,swp=0,m=0;for(const [a,b] of g.cost){const ia=GI[a],ib=GI[b];if(X[ia][i]==null||X[ib][i]==null||X[ia][last]==null||X[ib][last]==null)continue;const d=(p,q)=>Math.hypot(X[p][i]-X[q][last],Y[p][i]-Y[q][last]);same+=d(ia,ia)+d(ib,ib);swp+=d(ia,ib)+d(ib,ia);m++}
   if(m&&swp<same*0.55&&same-swp>0.03){for(const [a,b] of g.sw){const ia=GI[a],ib=GI[b];let tx=X[ia][i];X[ia][i]=X[ib][i];X[ib][i]=tx;tx=Y[ia][i];Y[ia][i]=Y[ib][i];Y[ib][i]=tx}}
   last=i}}}
 const gap=Math.max(2,Math.round(0.07/((cl.t[n-1]-cl.t[0])/(n-1)||0.033)));
 for(let j=0;j<J;j++){X[j]=gMedFilt(gFill(X[j],gap),3);Y[j]=gMedFilt(gFill(Y[j],gap),3)}
 const g=(j,i)=>X[GI[j]][i]!=null&&Y[GI[j]][i]!=null?{x:X[GI[j]][i],y:Y[GI[j]][i]}:null;
 cl._S=Array.from({length:n},(_,i)=>{const P={nose:g(0,i),R:{},L:{}};for(const k of MJ){P.R[k]=g(MLM[k][0],i);P.L[k]=g(MLM[k][1],i)}return P});
 // 体の大きさ（身長）：太もも＋すね＝身長の約49%（Winter の体節比）
 const th=[],sh=[];cl._S.forEach(P=>['R','L'].forEach(s=>{const S=P[s];if(S.hip&&S.kn)th.push(Math.hypot(S.hip.x-S.kn.x,S.hip.y-S.kn.y));if(S.kn&&S.an)sh.push(Math.hypot(S.kn.x-S.an.x,S.kn.y-S.an.y))}));
 const a=gPct(th,0.75),b=gPct(sh,0.75);cl._H=a&&b?(a+b)/0.491:0.8;return cl}
const mArr=(S,fn)=>S.map(P=>{try{const v=fn(P);return v==null||!isFinite(v)?null:v}catch(e){return null}});
const mDt=cl=>((cl.t[cl.t.length-1]-cl.t[0])/Math.max(1,cl.t.length-1))||1/30;
const mFr=(cl,sec)=>Math.max(1,Math.round(sec/mDt(cl)));
function mVel(a,t){return a.map((v,i)=>{const p=a[i-1],q=a[i+1];if(v==null)return null;if(p!=null&&q!=null)return (q-p)/((t[i+1]-t[i-1])||1e-3);if(q!=null)return (q-v)/((t[i+1]-t[i])||1e-3);if(p!=null)return (v-p)/((t[i]-t[i-1])||1e-3);return null})}
function mSpeed(S,fn,t){const x=mArr(S,P=>{const p=fn(P);return p&&p.x}),y=mArr(S,P=>{const p=fn(P);return p&&p.y}),vx=mVel(gSmooth(x,3),t),vy=mVel(gSmooth(y,3),t);return vx.map((v,i)=>v!=null&&vy[i]!=null?Math.hypot(v,vy[i]):null)}
const mAmax=(a,i0,i1)=>{let b=null,bv=-Infinity;for(let i=Math.max(0,i0);i<=Math.min(a.length-1,i1);i++)if(a[i]!=null&&a[i]>bv){bv=a[i];b=i}return b};
const mAmin=(a,i0,i1)=>mAmax(a.map(v=>v==null?null:-v),i0,i1);

/* --- 決めの瞬間を見つける（あとから先生が1コマずつ合わせられる） --- */
function mDetSprint(cl,ts){const S=cl._S,n=S.length,H=cl._H,t=cl.t,warn=[];
 const hx=mArr(S,P=>{const m=mHipM(P);return m&&m.x}),vx=hx.map((v,i)=>v!=null&&hx[i+1]!=null?hx[i+1]-v:null),dir=Math.sign(gMed(vx)||1)||1;
 const xs=hx.filter(v=>v!=null);if(!xs.length)return {ok:false,warn:['人の体を見つけられませんでした。全身が写るように撮ってください'],base:{dir}};
 if(Math.max(...xs)-Math.min(...xs)<0.25*H)warn.push('走る人がカメラの前を横切っていないようです。カメラの真横を走り抜ける動画にすると正確です。');
 const fy={R:mArr(S,P=>mLow(P.R)),L:mArr(S,P=>mLow(P.L))},w=mFr(cl,0.35*ts),tol=0.025*H;
 const gnd=Array.from({length:n},(_,i)=>{let m=null;for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++)for(const s of ['R','L'])if(fy[s][j]!=null&&(m==null||fy[s][j]>m))m=fy[s][j];return m});
 const on=s=>fy[s].map((v,i)=>v==null||gnd[i]==null?null:v>=gnd[i]-tol),C={R:on('R'),L:on('L')},td=[];
 for(const s of ['R','L'])for(let i=1;i<n;i++)if(C[s][i]===true&&C[s][i-1]===false){const P=S[i];if(P[s].hip&&P[s].kn&&P[s].an)td.push({i,s})}
 if(!td.length)return {ok:false,warn:warn.concat('足が地面に着いた瞬間を見つけられませんでした。足元まで写るように、真横から撮ってください'),base:{dir}};
 const ar=cl.ar,edge=Math.max(2,Math.round(n*0.06));
 td.sort((a,b)=>{const pa=(a.i<edge||a.i>n-1-edge)?1:0,pb=(b.i<edge||b.i>n-1-edge)?1:0;return pa-pb||Math.abs(hx[a.i]-ar/2)-Math.abs(hx[b.i]-ar/2)});
 const T=td[0].i,ww=mFr(cl,0.38*ts),th=s=>mArr(S,P=>mSegV(P[s].hip,P[s].kn,dir));const tR=th('R'),tL=th('L'),fw=tR.map((v,i)=>Math.max(v==null?-1e9:v,tL[i]==null?-1e9:tL[i])).map(v=>v<-1e8?null:v),bw=tR.map((v,i)=>Math.min(v==null?1e9:v,tL[i]==null?1e9:tL[i])).map(v=>v>1e8?null:v);
 const F=mAmax(fw,T-ww,T+ww),E=mAmin(bw,T-ww,T+ww);
 return {ok:true,warn,ph:{TD:T,MKF:F,MKE:E},base:{dir}}}
function mDetPitch(cl,ts){const S=cl._S,n=S.length,H=cl._H,t=cl.t,warn=[];
 const ax={R:mArr(S,P=>P.R.an&&P.R.an.x),L:mArr(S,P=>P.L.an&&P.L.an.x)},rg=s=>{const a=gPct(ax[s],0.95),b=gPct(ax[s],0.05);return a==null?0:a-b},sd=rg('R')>=rg('L')?'R':'L';
 const sx=gSmooth(ax[sd],3),f=sx.findIndex(v=>v!=null),l=sx.length-1-sx.slice().reverse().findIndex(v=>v!=null);if(f<0)return {ok:false,warn:['足首を見つけられませんでした。足元まで写るように撮ってください'],base:{dir:1}};
 const dir=Math.sign(sx[l]-sx[f])||1;if(Math.abs(sx[l]-sx[f])<0.25*H)warn.push('踏み出しがはっきり写っていません。投げる人の胸が見える側から、真横に撮ってください。');
 const vx=mVel(sx,t).map(v=>v==null?null:dir*v),ip=mAmax(vx,0,n-1),pk=ip==null?0:vx[ip];
 const sy=gSmooth(mArr(S,P=>P[sd].an&&P[sd].an.y),3),gnd=gPct(sy,0.9);let FC=null;
 if(ip!=null){for(let i=ip+1;i<n;i++)if(sy[i]!=null&&sy[i]>=gnd-0.03*H&&vx[i]!=null&&vx[i]<0.3*pk){FC=i;break}if(FC==null)for(let i=ip+1;i<n;i++)if(vx[i]!=null&&vx[i]<0.15*pk){FC=i;break}}
 if(FC==null)return {ok:false,warn:warn.concat('踏み出した足が着いた瞬間を見つけられませんでした'),base:{dir}};
 const sp=['R','L'].map(s=>mSpeed(S,P=>P[s].wr,t)),wsp=sp[0].map((v,i)=>Math.max(v||0,sp[1][i]||0)||null),BR=mAmax(wsp,FC+1,FC+mFr(cl,0.45*ts));
 return {ok:BR!=null,warn:BR==null?warn.concat('ボールを離す瞬間を見つけられませんでした'):warn,ph:{FC,BR},base:{dir}}}
function mDetBat(cl,ts){const S=cl._S,n=S.length,H=cl._H,t=cl.t,warn=[];
 const path=s=>{let L=0,p=null;S.forEach(P=>{const a=P[s].an;if(a&&p)L+=Math.hypot(a.x-p.x,a.y-p.y);if(a)p=a});return L},sd=path('R')>=path('L')?'R':'L';
 const v=mSpeed(S,P=>P[sd].an,t),ip=mAmax(v,0,n-1);if(ip==null)return {ok:false,warn:['足首を見つけられませんでした。足元まで写るように撮ってください'],base:{lead:sd}};
 // 足を上げてから下ろして、地面（その足のいちばん低い位置）に戻った瞬間。足をほとんど上げない打ち方は、速さが落ちた瞬間
 const sy=gSmooth(mArr(S,P=>P[sd].an&&P[sd].an.y),3),gnd=gPct(sy,0.9),top=mAmin(sy,0,n-1);let FC=null;
 if(top!=null&&gnd!=null&&gnd-sy[top]>0.03*H){for(let i=top+1;i<n;i++)if(sy[i]!=null&&sy[i]>=gnd-0.02*H){FC=i;break}}
 else for(let i=ip+1;i<n;i++)if(v[i]!=null&&v[i]<0.2*v[ip]){FC=i;break}
 if(FC==null)return {ok:false,warn:['踏み出した足が着いた瞬間を見つけられませんでした'],base:{lead:sd}};
 const ws=mSpeed(S,P=>mMid(P.R.wr,P.L.wr),t),BC=mAmax(ws,FC+1,FC+mFr(cl,0.6*ts));
 if(v[ip]<0.25*H/ts)warn.push('踏み出しの動きが小さいため、足が着いた瞬間の位置がずれているかもしれません。動画で確かめてください。');
 return {ok:BC!=null,warn:BC==null?warn.concat('打つ瞬間を見つけられませんでした'):warn,ph:{FC,BC},base:{lead:sd}}}
function mDetGolf(cl,ts){const S=cl._S,n=S.length,H=cl._H,t=cl.t,warn=[];
 const W=S.map(P=>mMid(P.R.wr,P.L.wr)),wx=gSmooth(W.map(p=>p&&p.x),3),wy=gSmooth(W.map(p=>p&&p.y),3),i0=wx.findIndex(v=>v!=null);if(i0<0)return {ok:false,warn:['手首を見つけられませんでした'],base:{face:1}};
 const k0=mFr(cl,0.2*ts),x0=gMed(wx.slice(i0,i0+k0)),y0=gMed(wy.slice(i0,i0+k0));let bs=null;for(let i=i0;i<n;i++)if(wx[i]!=null&&Math.hypot(wx[i]-x0,wy[i]-y0)>0.12*H){bs=i;break}
 if(bs==null)return {ok:false,warn:['スイングの動きが見つかりませんでした。構えから振り終わりまで撮ってください'],base:{face:1}};
 if(bs-i0<mFr(cl,0.1*ts))warn.push('動画がアドレス（構え）から始まっていないようです。構えて止まっているところから撮ってください。');
 let AD=i0;for(let i=bs;i>=i0;i--)if(wx[i]!=null&&Math.hypot(wx[i]-x0,wy[i]-y0)<0.03*H){AD=i;break}
 // トップ：手が十分に上がったあと、上へ動いていた手が下へ向きを変えるところ（フィニッシュの手の高さに引っぱられないように）
 const vy=mVel(wy,t);let TOP=null;for(let i=bs+1;i<n-1;i++){if(wy[i]==null||vy[i]==null||vy[i-1]==null)continue;if(y0-wy[i]>0.15*H&&vy[i-1]<0&&vy[i]>=0){TOP=mAmin(wy,Math.max(bs,i-mFr(cl,0.05*ts)),Math.min(n-1,i+mFr(cl,0.05*ts)));break}}
 if(TOP==null)TOP=mAmin(wy,bs,Math.min(n-1,bs+mFr(cl,2.2*ts)));
 const d=wx.map((x,i)=>x==null||wy[i]==null||wx[AD]==null?null:-Math.hypot(x-wx[AD],wy[i]-wy[AD])),IMP=TOP==null?null:mAmax(d,TOP+1,Math.min(n-1,TOP+mFr(cl,0.8*ts)));
 const P=S[AD],fc=['R','L'].map(s=>P[s].ft&&P[s].he?P[s].ft.x-P[s].he.x:null).filter(v=>v!=null),hm=mHipM(P);
 let face=Math.sign(gMean(fc)||0);if(!face&&W[AD]&&hm)face=Math.sign(W[AD].x-hm.x);face=face||1;
 return {ok:TOP!=null&&IMP!=null,warn:TOP==null||IMP==null?warn.concat('トップ・インパクトを見つけられませんでした'):warn,ph:{AD,TOP,IMP},base:{face}}}
function mDetJump(cl,ts,v){const S=cl._S,n=S.length,H=cl._H,t=cl.t,p=v==='front'?'f':'s';
 const ay=gSmooth(mArr(S,P=>{const a=[P.R.an,P.L.an].filter(Boolean);return a.length?gMean(a.map(q=>q.y)):null}),3),gnd=gPct(ay,0.85);
 if(gnd==null)return {ok:false,warn:['足首を見つけられませんでした。足元まで写るように撮ってください'],base:{}};
 let f0=null;for(let i=0;i<n;i++)if(ay[i]!=null&&ay[i]<gnd-0.06*H){f0=i;break}
 let IC=null;if(f0!=null)for(let i=f0+1;i<n;i++)if(ay[i]!=null&&ay[i]>=gnd-0.025*H){IC=i;break}
 if(IC==null)return {ok:false,warn:['台から降りて着地した瞬間を見つけられませんでした。台・着地・ジャンプまで全身が写るように撮ってください'],base:{}};
 const hy=mArr(S,P=>{const m=mHipM(P);return m&&m.y}),DEEP=mAmax(hy,IC,Math.min(n-1,IC+mFr(cl,0.5*ts)));
 return {ok:DEEP!=null,warn:[],ph:{[p+'IC']:IC,[p+'DEEP']:DEEP},base:{}}}

/* --- 決めの瞬間ごとの役割（どちらの脚・腕を測るか）：そのコマの形から決める --- */
const mTrunkG=()=>({pivot:'hipM',move:['R.sh','L.sh','R.el','L.el','R.wr','L.wr','nose']});
const mLegG=s=>({pivot:s+'.hip',move:[s+'.kn',s+'.an',s+'.he',s+'.ft']});
const mShankG=s=>({pivot:s+'.kn',move:[s+'.an',s+'.he',s+'.ft']});
const MSP={
 sprint:{label:'ダッシュ',sub:'全力で走る',views:['side'],land:true,win:{side:[1.3,1.3]},detect:mDetSprint,
  tips:{side:['スマホは三脚で横向き（横長）に固定し、走るコースの真横・腰の高さに置く','コースから5〜8m離れ、走る人がカメラの前を横切るように撮る（頭から足元まで入る大きさ）','20〜30m走るうちの後半（スピードに乗ったところ）でカメラの前を通るようにする','明るい場所で。できれば60コマ/秒で撮る（スロー撮影の動画なら、下で速さを選ぶ）']},
  ph:[{k:'TD',v:'side',label:'足が着いた瞬間'},{k:'MKF',v:'side',label:'ももがいちばん上がった瞬間'},{k:'MKE',v:'side',label:'脚がいちばん後ろに流れた瞬間'}],
  roles:(P,k,c)=>{if(k==='TD'){const a=mLow(P.R),b=mLow(P.L);return {st:(a==null?-1:a)>=(b==null?-1:b)?'R':'L'}}const tR=mSegV(P.R.hip,P.R.kn,c.dir),tL=mSegV(P.L.hip,P.L.kn,c.dir);
   if(k==='MKF')return {sw:(tR==null?-1e9:tR)>=(tL==null?-1e9:tL)?'R':'L'};return {bk:(tR==null?1e9:tR)<=(tL==null?1e9:tL)?'R':'L'}},
  metrics:[
   {k:'tdLeg',ph:'TD',label:'着地した足の位置（体よりどれだけ前か）',short:'足の着く位置',unit:'°',val:(P,c)=>mSegV(P[c.st].hip,mFoot(P[c.st]),c.dir),ref:{m:12.7,sd:2.4},src:['clark'],ghost:c=>mLegG(c.st),anchor:c=>c.st+'.an',
    why:'腰と着地した足を結ぶ線が、真下からどれだけ前に傾いているか。大きいほど体の前で着いている',hi:'足を体のかなり前に着いています（オーバーストライド）。ブレーキがかかりやすく、太もも裏の肉離れにもつながりやすい着き方です。',lo:'足を体の真下に近いところに着いています。',ex:{hi:['wallDrill','aSkip','hamS']}},
   {k:'tdKnee',ph:'TD',label:'着地した脚の膝の角度',short:'着地の膝',unit:'°',val:(P,c)=>mInc(P[c.st].hip,P[c.st].kn,P[c.st].an),ref:{m:156,sd:6},src:['mattes'],ghost:c=>mShankG(c.st),anchor:c=>c.st+'.kn',
    why:'180°で膝がまっすぐ。着地の瞬間に膝がどれだけ伸びているか',lo:'着地で膝が曲がりすぎています。膝で衝撃を受け止めすぎて、地面を押す力が逃げやすい形です。',hi:'膝を伸ばしきって着地しています。ブレーキがかかりやすく、膝や太もも裏への負担が増えやすい形です。',ex:{lo:['sls','wallDrill'],hi:['wallDrill','hamS']}},
   {k:'thighF',ph:'MKF',label:'ももの引き上げ（いちばん高いとき）',short:'もも上げ',unit:'°',val:(P,c)=>mSegV(P[c.sw].hip,P[c.sw].kn,c.dir),ref:{m:76,sd:6},src:['clark'],ghost:c=>mLegG(c.sw),anchor:c=>c.sw+'.kn',
    why:'真下を0°として、ももが前にどこまで上がるか（90°で水平）',lo:'ももの引き上げが小さめです。股関節の前の筋肉（腸腰筋）の力や、反対側の股関節の前の柔らかさが関係します。',hi:'ももを高く引き上げています。',ex:{lo:['aSkip','psoasS','wallDrill']}},
   {k:'thighE',ph:'MKE',label:'脚の後ろへの流れ（いちばん後ろのとき）',short:'後ろへの流れ',unit:'°',val:(P,c)=>{const v=mSegV(P[c.bk].hip,P[c.bk].kn,c.dir);return v==null?null:-v},ref:{m:28,sd:7},src:['clark'],ghost:c=>mLegG(c.bk),anchor:c=>c.bk+'.kn',
    why:'地面をけったあと、ももが真下から後ろへどこまで流れるか',hi:'脚が後ろに流れています。けったあとの脚の引き戻しが遅れやすい形です（チームスポーツの選手に多い）。',lo:'けったあと脚が後ろに流れず、素早く前に引き戻せています。',ex:{hi:['psoasS','aSkip','wallDrill']}}]},
 pitch:{label:'ピッチング',sub:'ボールを投げる',views:['side'],land:true,hand:'投げ',win:{side:[2.0,0.8]},detect:mDetPitch,
  tips:{side:['投げる人の胸が見える側から真横に撮る（右投げなら三塁側、左投げなら一塁側）','スマホは横向き（横長）で腰の高さに固定し、4〜6m離れる','足を上げてからボールを離したあとまで、全身が入るように（ネットに向かって投げてOK）','明るい場所で。できれば60コマ/秒で撮る']},
  ph:[{k:'FC',v:'side',label:'踏み出した足が着いた瞬間'},{k:'BR',v:'side',label:'ボールを離す瞬間'}],
  roles:(P,k,c)=>{const xa=s=>P[s].an?c.dir*P[s].an.x:-1e9,ld=xa('R')>=xa('L')?'R':'L',xw=s=>P[s].wr?c.dir*P[s].wr.x:1e9;return {ld,rr:mOpp(ld),th:xw('R')<=xw('L')?'R':'L'}},
  metrics:[
   {k:'stride',ph:'FC',label:'踏み出しの幅（身長に対する割合）',short:'踏み出し',unit:'%',dec:0,val:(P,c)=>{const a=P[c.ld].an,b=P[c.rr].an;return a&&b?Math.abs(a.x-b.x)/c.H*100:null},ref:{m:83,sd:4},src:['fleisig10'],anchor:c=>c.ld+'.an',
    why:'踏み出した足と軸足（足首どうし）の距離が、身長の何%か',lo:'踏み出しが小さめです。下半身の力を使いきれず、腕に頼った投げ方になりやすい形です。',hi:'踏み出しが大きめです。体が沈みやすく、上半身の回転が遅れることがあります。',ex:{lo:['lunge','psoasS','addS'],hi:['lunge']}},
   {k:'fcKnee',ph:'FC',label:'踏み出した脚の膝の曲がり',short:'前の膝',unit:'°',val:(P,c)=>mFlex(P[c.ld].hip,P[c.ld].kn,P[c.ld].an),ref:{m:43,sd:10},src:['asmi','mound'],ghost:c=>mShankG(c.ld),anchor:c=>c.ld+'.kn',
    why:'0°で膝がまっすぐ。足が着いた瞬間の前の膝',lo:'前の膝が伸びたまま着地しています。着地の衝撃を受け止めにくい形です。',hi:'前の膝が深く曲がって着地しています。体が沈んで、前に流れやすくなります。',ex:{lo:['lunge'],hi:['lunge','brake']}},
   {k:'fcAbd',ph:'FC',label:'投げる腕の上がり（ひじの高さ）',short:'ひじの高さ',unit:'°',val:(P,c)=>{const S=P[c.th];return mInc(S.hip,S.sh,S.el)},ref:{m:94,sd:8},src:['asmi','guide'],ghost:c=>({pivot:c.th+'.sh',move:[c.th+'.el',c.th+'.wr']}),anchor:c=>c.th+'.el',
    why:'体の線（肩〜腰）と上腕の角度。90°でひじが肩の高さ',lo:'ひじが肩の高さより下がっています。肩・ひじへの負担が増えやすい「ひじの下がり」です。',hi:'ひじが肩より高く上がっています。',ex:{lo:['towelThrow','wall','openbook']}},
   {k:'fcElbow',ph:'FC',label:'投げる腕のひじの曲がり',short:'ひじの曲がり',unit:'°',val:(P,c)=>{const S=P[c.th];return mFlex(S.sh,S.el,S.wr)},ref:{lo:90,hi:105,sc:15},src:['guide','mound'],ghost:c=>({pivot:c.th+'.el',move:[c.th+'.wr']}),anchor:c=>c.th+'.wr',
    why:'0°でひじがまっすぐ。足が着いた瞬間に約90°（研究の平均は約100°）が目安',lo:'ひじが伸び気味です。腕が遅れて出てきやすく、ひじの内側に負担がかかりやすくなります。',hi:'ひじが深く曲がっています。',ex:{lo:['towelThrow'],hi:['towelThrow']}},
   {k:'brTrunk',ph:'BR',label:'ボールを離すときの上半身の前傾',short:'上半身の前傾',unit:'°',val:(P,c)=>mUp(mHipM(P),mShM(P),c.dir),ref:{m:36,sd:7},src:['asmi','mound'],ghost:()=>mTrunkG(),anchor:()=>'shM',
    why:'真上を0°として、上半身が投げる方向へどれだけ倒れているか',lo:'ボールを離すときの上半身の前傾が小さめです。腕だけで投げる形になりやすく、肩・ひじへの負担が増えます。',hi:'上半身が前に倒れすぎています。',ex:{lo:['hinge','openbook','psoasS']}},
   {k:'brKnee',ph:'BR',label:'ボールを離すときの前の膝の曲がり',short:'前の膝',unit:'°',val:(P,c)=>mFlex(P[c.ld].hip,P[c.ld].kn,P[c.ld].an),ref:{m:35,sd:12},src:['fleisig10'],ghost:c=>mShankG(c.ld),anchor:c=>c.ld+'.kn',
    why:'0°で膝がまっすぐ。前の脚で体の前進を止められているか',hi:'前の膝が曲がったまま（つぶれた状態）でボールを離しています。前の脚で体を止める力が弱く、球に力が伝わりにくい形です。',lo:'前の膝がしっかり伸びています。',ex:{hi:['brake','sls','lunge']}}]},
 bat:{label:'バッティング',sub:'バットを振る（素振りでOK）',views:['side'],hand:'打ち',win:{side:[1.8,0.8]},detect:mDetBat,
  tips:{side:['ピッチャーのいる方向から撮る（打つ人を横から見る形になります）','バットが当たらないよう3〜4m離れ、スマホは腰の高さに固定（縦向きでOK）','構えてから振り終わるまで全身が入るように。素振りでOK','明るい場所で。できれば60コマ/秒で撮る']},
  ph:[{k:'FC',v:'side',label:'踏み出した足が着いた瞬間'},{k:'BC',v:'side',label:'打つ瞬間（インパクト）'}],
  roles:(P,k,c,b)=>{const ld=b.lead||'L';return {ld,rr:mOpp(ld)}},
  metrics:[
   {k:'bfcKnee',ph:'FC',label:'踏み出した脚の膝の曲がり',short:'前の膝',unit:'°',val:(P,c)=>mFlex(P[c.ld].hip,P[c.ld].kn,P[c.ld].an),ref:{m:39,sd:10},src:['esc09'],ghost:c=>mShankG(c.ld),anchor:c=>c.ld+'.kn',
    why:'0°で膝がまっすぐ。踏み出した足が着いた瞬間の前の膝',lo:'前の膝が伸びた状態で踏み出しています。体重を受け止めにくく、体が前に突っ込みやすくなります。',hi:'前の膝が深く曲がって踏み出しています。',ex:{lo:['lunge'],hi:['lunge']}},
   {k:'bcKnee',ph:'BC',label:'打つ瞬間の前の膝の曲がり',short:'前の膝',unit:'°',val:(P,c)=>mFlex(P[c.ld].hip,P[c.ld].kn,P[c.ld].an),ref:{m:11,sd:4},src:['esc09'],ghost:c=>mShankG(c.ld),anchor:c=>c.ld+'.kn',
    why:'0°で膝がまっすぐ。打つ瞬間に前の脚が伸びて「壁」になっているか',hi:'打つ瞬間に前の膝が曲がっています。前の脚で体の前進を止める「壁」ができにくく、力が逃げやすい形です。',lo:'前の膝がしっかり伸びて、体を止められています。',ex:{hi:['brake','sls','lunge']}},
   {k:'bcRear',ph:'BC',label:'打つ瞬間の後ろの膝の曲がり',short:'後ろの膝',unit:'°',val:(P,c)=>mFlex(P[c.rr].hip,P[c.rr].kn,P[c.rr].an),ref:{m:66,sd:10},src:['esc09'],ghost:c=>mShankG(c.rr),anchor:c=>c.rr+'.kn',
    why:'0°で膝がまっすぐ。打つ瞬間の後ろ脚の膝',lo:'後ろの膝が伸び気味です。体が前に突っ込みやすい形です。',hi:'後ろの膝が深く曲がっています。体が沈みやすい形です。',ex:{lo:['hinge','squatK'],hi:['squatK']}}]},
 golf:{label:'ゴルフスイング',sub:'クラブを振る',views:['side'],sexRef:true,win:{side:[2.4,1.0]},detect:mDetGolf,
  tips:{side:['飛球線の後方から撮る（打つ人の背中側、ボールとターゲットを結ぶ線の後ろ）','スマホは手元（腰）の高さで固定し、3〜4m離れる（縦向きでOK）','構えて止まっているところから、振り終わりまで全身が入るように','明るい場所で。できれば60コマ/秒で撮る']},
  ph:[{k:'AD',v:'side',label:'アドレス（構え）'},{k:'TOP',v:'side',label:'トップ'},{k:'IMP',v:'side',label:'インパクト'}],
  roles:()=>({}),
  metrics:[
   {k:'adTrunk',ph:'AD',label:'構えの上半身の前傾',short:'上半身の前傾',unit:'°',val:(P,c)=>mUp(mHipM(P),mShM(P),c.dir),ref:{sex:{m:{m:35,sd:4},f:{m:32,sd:4}}},src:['zheng'],ghost:()=>mTrunkG(),anchor:()=>'shM',
    why:'真上を0°として、上半身がボールの方へどれだけ倒れているか',lo:'構えで上半身が起きています。',hi:'構えで上半身が深く倒れています。腰への負担が増えやすい形です。',ex:{lo:['hinge','hamS'],hi:['hinge']}},
   {k:'adKnee',ph:'AD',label:'構えの膝の曲がり',short:'膝の曲がり',unit:'°',val:P=>mKneeAvg(P),ref:{m:21,sd:7},src:['kim'],ghost:()=>[mShankG('R'),mShankG('L')],anchor:()=>'R.kn',
    why:'0°で膝がまっすぐ。構えたときの膝（左右の平均）',lo:'膝が伸びた構えです。',hi:'膝を深く曲げた構えです。',ex:{lo:['hinge'],hi:['hinge']}},
   {k:'topTrunk',ph:'TOP',label:'トップでの上半身の前傾',short:'上半身の前傾',unit:'°',val:(P,c)=>mUp(mHipM(P),mShM(P),c.dir),ref:{sex:{m:{m:31,sd:4},f:{m:25,sd:4}}},src:['zheng'],ghost:()=>mTrunkG(),anchor:()=>'shM',
    why:'トップで前傾がどれだけ保たれているか',lo:'トップで上半身が起き上がっています。',hi:'トップで上半身が深く倒れています。',ex:{lo:['hinge','openbook']}},
   {k:'impTrunk',ph:'IMP',label:'インパクトでの上半身の前傾',short:'上半身の前傾',unit:'°',val:(P,c)=>mUp(mHipM(P),mShM(P),c.dir),ref:{sex:{m:{m:33,sd:3},f:{m:29,sd:6}}},src:['zheng'],ghost:()=>mTrunkG(),anchor:()=>'shM',
    why:'インパクトで構えの前傾が保たれているか',lo:'インパクトで上半身が起き上がっています（前傾がくずれる）。腰が前に出る動きと一緒に起こりやすく、腰への負担にもつながります。',hi:'インパクトで上半身が深く倒れています。',ex:{lo:['hinge','hamS','openbook']}},
   {k:'impHip',ph:'IMP',info:true,label:'腰の前への出（構え→インパクト）',short:'腰の出',unit:'%',dec:1,val:(P,c)=>{const a=c.at('AD'),h=mHipM(P),h0=a&&mHipM(a);return h&&h0?c.dir*(h.x-h0.x)/c.H*100:null},
    why:'構えのときの腰の位置から、インパクトで腰がボールの方へどれだけ出たか（身長に対する割合）。数値の基準はなく参考です'}]},
 jump:{label:'ジャンプの着地',sub:'台から降りて着地し、すぐ跳ぶ',views:['front','side'],sexRef:true,win:{front:[1.2,1.6],side:[1.2,1.6]},detect:mDetJump,
  tips:{front:['30cmくらいの台から両足で降り、着地したらすぐ真上に高く跳ぶ（ドロップジャンプ）','スマホは正面3〜4m・膝の高さに縦向きで固定する','台の上から、もう一度跳んで着地するまで全身が入るように','膝や足首に痛みがあるときは行わない'],
   side:['正面と同じ動きを、真横から撮る（スマホは膝の高さ、3〜4m離れる）','台の上から、もう一度跳んで着地するまで全身が入るように','正面と横を同時に撮れなければ、1回ずつ撮ってOK']},
  ph:[{k:'fIC',v:'front',label:'着地した瞬間（正面）'},{k:'fDEEP',v:'front',label:'いちばん沈んだ瞬間（正面）'},{k:'sIC',v:'side',label:'着地した瞬間（横）'},{k:'sDEEP',v:'side',label:'いちばん沈んだ瞬間（横）'}],
  roles:()=>({}),
  metrics:[
   {k:'latTrunk',ph:'fIC',label:'着地した瞬間の上半身の横の傾き',short:'上半身の傾き',unit:'°',val:P=>{const v=mUp(mHipM(P),mShM(P),1);return v==null?null:Math.abs(v)},ref:{max:5,sc:5},src:['less'],ghost:()=>mTrunkG(),anchor:()=>'shM',
    why:'正面から見て、上半身がまっすぐか（研究の基準は「まっすぐ」。アプリでは5°までを良好）',hi:'着地で上半身が横に傾いています。片脚に体重がかたよりやすい形です。',lo:'',ex:{hi:['sls','sideS']}},
   {k:'fppaR',ph:'fDEEP',label:'右膝の内側への入り（いちばん沈んだとき）',short:'右膝の入り',unit:'°',val:P=>mFppa(P,'R'),ref:{sex:{m:{max:8,sc:5,lo0:3},f:{max:13,sc:5,lo0:7}}},src:['herr'],ghost:()=>({pivot:'R.hip',move:['R.kn']}),anchor:()=>'R.kn',
    why:'正面から見た、太ももとすねのなす角（膝が内側に入るほど大きい）',hi:'着地で右膝が内側に入っています（ニーイン）。前十字靭帯のケガにつながりやすい動きです。',lo:'',ex:{hi:['landSoft','squatK','clam','sls']}},
   {k:'fppaL',ph:'fDEEP',label:'左膝の内側への入り（いちばん沈んだとき）',short:'左膝の入り',unit:'°',val:P=>mFppa(P,'L'),ref:{sex:{m:{max:8,sc:5,lo0:3},f:{max:13,sc:5,lo0:7}}},src:['herr'],ghost:()=>({pivot:'L.hip',move:['L.kn']}),anchor:()=>'L.kn',
    why:'正面から見た、太ももとすねのなす角（膝が内側に入るほど大きい）',hi:'着地で左膝が内側に入っています（ニーイン）。前十字靭帯のケガにつながりやすい動きです。',lo:'',ex:{hi:['landSoft','squatK','clam','sls']}},
   {k:'icKnee',ph:'sIC',label:'着地した瞬間の膝の曲がり',short:'着地の膝',unit:'°',val:P=>mKneeAvg(P),ref:{min:30,sc:10},src:['less'],ghost:()=>[mShankG('R'),mShankG('L')],anchor:()=>'R.kn',
    why:'0°で膝がまっすぐ。足が着いた瞬間に膝が30°以上曲がっているか',lo:'膝をあまり曲げずに着地しています（かたい着地）。衝撃が膝に集中しやすい形です。',hi:'',ex:{lo:['landSoft','squatK']}},
   {k:'kneeDisp',ph:'sDEEP',label:'着地のあと膝が曲がった量',short:'膝の沈み込み',unit:'°',val:(P,c)=>{const a=c.at('sIC'),x=mKneeAvg(P),y=a&&mKneeAvg(a);return x!=null&&y!=null?x-y:null},ref:{min:45,sc:15},src:['less'],ghost:()=>[mShankG('R'),mShankG('L')],anchor:()=>'R.kn',
    why:'着地した瞬間から、いちばん沈んだときまでに膝が何度曲がったか（45°以上が目安）',lo:'着地のあと膝の曲がりが小さく、衝撃を吸収しきれていません。',hi:'',ex:{lo:['landSoft','squatK','hinge']}}]}};
const MSPK=['sprint','pitch','bat','golf','jump'];
const mPhDef=(sp,k)=>MSP[sp].ph.find(q=>q.k===k);
function mRefOf(m,sex){const r=m.ref;if(!r)return null;if(!r.sex)return r;return r.sex[sex==='f'?'f':'m']}
function mScore(v,r,unit){if(v==null||!r)return null;const e=MERR[unit]||0;let z=0,cap=false;
 if(r.m!=null)z=Math.abs(v-r.m)/Math.hypot(r.sd,e);
 else{let d=0;if(r.lo!=null&&v<r.lo)d=r.lo-v;else if(r.hi!=null&&v>r.hi)d=v-r.hi;else if(r.min!=null&&v<r.min)d=r.min-v;else if(r.max!=null&&v>r.max)d=v-r.max;if(d>0){cap=true;z=d/r.sc}}
 const sc=cap?Math.round(clamp(79-19*z,0,79)):Math.round(clamp(100-20*z,0,100));return {z,sc,st:band(sc)}}
function mSide(v,r){if(v==null||!r)return null;if(r.m!=null)return v>=r.m?'hi':'lo';if(r.lo!=null&&v<r.lo)return 'lo';if(r.hi!=null&&v>r.hi)return 'hi';if(r.min!=null&&v<r.min)return 'lo';if(r.max!=null&&v>r.max)return 'hi';return null}
function mTarget(v,r){if(v==null||!r)return null;if(r.m!=null)return r.m;if(r.lo!=null)return v<r.lo?r.lo:v>r.hi?r.hi:null;if(r.min!=null)return v<r.min?r.min+3:null;if(r.max!=null)return v>r.max?Math.max(r.max-2,r.lo0!=null?r.lo0:r.max-2):null;return null}
const mFmtV=(v,m)=>v==null?'—':(m.dec===0?String(Math.round(v)):f1(v))+(m.unit||'');
function mRefShort(r,m){if(!r)return '基準なし';const u=m.unit||'';if(r.m!=null)return '約'+r.m+u;return mRefTxt(r,m)}
function mRefTxt(r,m){if(!r)return '基準なし（参考）';const u=m.unit||'';if(r.m!=null)return r.m+u+'（±'+r.sd+u+'）';if(r.lo!=null)return r.lo+'〜'+r.hi+u;if(r.min!=null)return r.min+u+' 以上';if(r.max!=null)return (r.lo0!=null?r.lo0+'〜':'')+r.max+u+(r.lo0!=null?'':' 以下');return ''}

/* --- 決めの瞬間の骨格と役割 --- */
function mAt(mc,k){const d=mPhDef(mc.sport,k);if(!d)return null;const cl=mc.clips[d.v],i=mc.ph[k];if(!cl||!cl._S||i==null||!cl._S[i])return null;return {P:cl._S[i],i,cl,v:d.v}}
function mCtx(mc,k){const A=mAt(mc,k);if(!A)return null;const b=(mc.base||{})[A.v]||{},sp=MSP[mc.sport];
 const c={dir:b.dir||b.face||1,H:A.cl._H||0.8,sex:mc.sex,at:q=>{const B=mAt(mc,q);return B?B.P:null}};Object.assign(c,sp.roles(A.P,k,c,b)||{});return Object.assign(A,{c})}
function mEval(mc){const sp=MSP[mc.sport],rows=[];
 for(const m of sp.metrics){const X=mCtx(mc,m.ph);let v=null;if(X){try{v=m.val(X.P,X.c)}catch(e){v=null}}if(v!=null&&!isFinite(v))v=null;
  const r=mRefOf(m,mc.sex),s=m.info?null:mScore(v,r,m.unit),side=m.info?null:mSide(v,r);
  rows.push({k:m.k,m,ph:m.ph,v,r,sc:s?s.sc:null,st:s?s.st:null,side,txt:side?(m[side]||''):''})}
 const sc=rows.filter(r=>r.sc!=null).map(r=>r.sc),total=sc.length?Math.round(gMean(sc)):null;
 const phs=sp.ph.map(p=>{const a=rows.filter(r=>r.ph===p.k&&r.sc!=null).map(r=>r.sc);return {k:p.k,label:p.label,v:p.v,sc:a.length?Math.round(gMean(a)):null}});
 const findings=rows.filter(r=>r.st&&r.st!=='ok'&&r.txt).sort((a,b)=>a.sc-b.sc);
 return {rows,total,phs,findings,n:sc.length}}
/* --- お手本の骨格：本人の骨格のうち、測った関節だけをトップ選手の角度まで回す --- */
function mGet(P,n){if(n==='hipM')return mHipM(P);if(n==='shM')return mShM(P);if(n==='nose')return P.nose;const [s,j]=n.split('.');return P[s]&&P[s][j]||null}
function mCopy(P){const c=S=>{const o={};for(const k in S)o[k]=S[k]?{x:S[k].x,y:S[k].y}:null;return o};return {nose:P.nose?{x:P.nose.x,y:P.nose.y}:null,R:c(P.R),L:c(P.L)}}
function mRot(P,gs,a){(Array.isArray(gs)?gs:[gs]).forEach(g=>{const c=mGet(P,g.pivot);if(!c)return;const p0={x:c.x,y:c.y},co=Math.cos(a/D),si=Math.sin(a/D);
 g.move.forEach(n=>{const p=mGet(P,n);if(!p||n==='hipM'||n==='shM')return;const dx=p.x-p0.x,dy=p.y-p0.y;p.x=p0.x+dx*co-dy*si;p.y=p0.y+dx*si+dy*co})});return P}
function mSolve(P,g,f,tgt){const ev=a=>{const v=f(mRot(mCopy(P),g,a));return v==null||!isFinite(v)?NaN:v-tgt};const d0=ev(0);if(!isFinite(d0)||Math.abs(d0)<0.05)return 0;
 for(let s=2;s<=160;s+=2)for(const sg of [1,-1]){const a1=sg*(s-2),a2=sg*s;let d1=ev(a1);const d2=ev(a2);if(isFinite(d1)&&isFinite(d2)&&d1*d2<=0){let lo=a1,hi=a2;for(let it=0;it<28;it++){const m=(lo+hi)/2,dm=ev(m);if(!isFinite(dm))break;if(d1*dm<=0)hi=m;else{lo=m;d1=dm}}return (lo+hi)/2}}
 let best=0,bd=Math.abs(d0);for(let a=-160;a<=160;a+=2){const d=Math.abs(ev(a));if(d<bd){bd=d;best=a}}return best}
function mGhost(mc,k){mc._gh=mc._gh||{};if(mc._gh[k])return mc._gh[k];const X=mCtx(mc,k);if(!X)return null;const Q=mCopy(X.P);let moved=false;
 for(const m of MSP[mc.sport].metrics){if(m.ph!==k||!m.ghost||m.info)continue;let v=null;try{v=m.val(Q,X.c)}catch(e){}const r=mRefOf(m,mc.sex),tgt=mTarget(v,r);if(tgt==null||v==null)continue;
  const g=m.ghost(X.c),a=mSolve(Q,g,QQ=>{try{return m.val(QQ,X.c)}catch(e){return null}},tgt);if(Math.abs(a)>0.01){mRot(Q,g,a);moved=true}}
 return mc._gh[k]={Q,moved}}

/* --- 保存先（Supabase の sport_sessions。名前は入れない） --- */
const mErr=e=>{const m=(e&&(e.message||e.code))||String(e);return /sport_sessions|PGRST205|42P01|does not exist|schema cache/i.test(m)?new Error('動作比較の保存先がまだ準備されていません（院の管理者による設定が必要です）'):e};
const MKV=['side','front'];
Object.assign(CL,{
 async listSport(pid){let rows;try{rows=await this.pages(()=>this.sb.from('sport_sessions').select('id,date,sum:data->sum,sport:data->sport,vids:data->vids').eq('clinic_id',this.clinic.id).eq('patient_id',pid).order('date'))}catch(e){throw mErr(e)}
  return rows.map(r=>({id:r.id,date:r.date,sport:r.sport||'',sum:r.sum||null,hv:!!(r.vids&&Object.keys(r.vids).length)}))},
 async getSport(sid){const {data,error}=await this.sb.from('sport_sessions').select('id,date,data,enc').eq('id',sid).eq('clinic_id',this.clinic.id).maybeSingle();if(error)throw mErr(error);if(!data)throw new Error('記録が見つかりませんでした');
  const e=await this.dec(data.enc);return Object.assign({},data.data,{id:data.id,date:data.date,comment:e._locked?'':(e.comment!=null?e.comment:'')})},
 async saveSport(pid,sid,b){const data=JSON.parse(JSON.stringify(b)),comment=data.comment||'';delete data.comment;delete data.id;
  const {error}=await this.sb.from('sport_sessions').upsert({id:sid,clinic_id:this.clinic.id,patient_id:pid,date:b.date,data,enc:await this.enc({comment})});if(error)throw mErr(error)},
 async deleteSport(pid,sid){const {error}=await this.sb.from('sport_sessions').delete().eq('id',sid).eq('clinic_id',this.clinic.id);if(error)throw mErr(error);await this.delSportVids([sid])},
 async delSportVids(sids){const paths=[];(sids||[]).forEach(x=>MKV.forEach(k=>paths.push(this.vidPath(x,k))));if(!paths.length)return;try{await this.sb.storage.from('videos').remove(paths)}catch(e){}}});
{const _delP=CL.deletePatient;CL.deletePatient=async function(id){let ids=[];try{const r=await this.sb.from('sport_sessions').select('id').eq('clinic_id',this.clinic.id).eq('patient_id',id);ids=(r.data||[]).map(x=>x.id)}catch(e){}
 await _delP.call(this,id);await this.delSportVids(ids)}}
Object.assign(Store,{
 async listSport(pid){if(this.mode==='cloud')return gByDate(await CL.listSport(pid));if(this.mode==='gas')return [];return gByDate(((MEM.sport||{})[pid]||[]).map(x=>({id:x.id,date:x.date,sport:x.sport||'',sum:x.sum||null,hv:false})))},
 async getSport(pid,sid){if(this.mode==='cloud')return CL.getSport(sid);const x=((MEM.sport||{})[pid]||[]).find(s=>s.id===sid);if(!x)throw new Error('記録が見つかりませんでした');return JSON.parse(JSON.stringify(x))},
 async saveSport(pid,sid,b){if(this.mode==='cloud')return CL.saveSport(pid,sid,b);if(this.mode==='gas')throw new Error('この環境では動作比較の記録を保存できません');
  const G=MEM.sport||(MEM.sport={}),a=G[pid]||(G[pid]=[]),r=Object.assign({id:sid},JSON.parse(JSON.stringify(b))),i=a.findIndex(x=>x.id===sid);if(i>=0)a[i]=r;else a.push(r);persist()},
 async deleteSport(pid,sid){if(this.mode==='cloud')return CL.deleteSport(pid,sid);const G=MEM.sport||{};G[pid]=(G[pid]||[]).filter(x=>x.id!==sid);persist()}});
{const _dp=Store.deletePatient;Store.deletePatient=async function(id){await _dp.call(this,id);if(this.mode!=='cloud'&&this.mode!=='gas'&&MEM.sport){delete MEM.sport[id];persist()}}}

st.spBusy={};st.spErr={};st.spTab='side';st.spList=[];st.spListErr='';
const newMotion=sport=>({id:uid('m'),date:new Date().toISOString(),sport:sport||null,hand:'R',slow:1,sex:(st.patient&&st.patient.sex)||'',clips:{},base:{},det:{},ph:{},man:{},comment:null,care:null,saved:false,dirty:false,fromHistory:false});
async function mLoadList(p){st.spList=[];st.spListErr='';if(!mOn()||!p||!p.id)return;try{const a=await Store.listSport(p.id);if(st.patient&&st.patient.id===p.id){st.spList=a;if(st.view==='patient')render()}}catch(e){if(st.patient&&st.patient.id===p.id){st.spListErr=msg(e);if(st.view==='patient')render()}}}
const mBusy=()=>MKV.some(k=>st.spBusy[k]);

/* --- 動画を解析：長い動画は、まず粗く見て動きの中心を探し、その前後だけを細かく（最大60コマ/秒）解析する --- */
let mCancel=null;
function mRun(p,opt,fn){const run=async()=>{try{p.setOptions(Object.assign({staticImageMode:!!opt.still,smoothLandmarks:!opt.still&&opt.smooth!==false},opt.lite?{modelComplexity:1}:{}))}catch(e){}try{p.reset()}catch(e){}
  const send=cv=>new Promise((res,rej)=>{let done=false;p.onResults(r=>{done=true;res(r)});p.send({image:cv}).catch(rej);setTimeout(()=>{if(!done)rej(new Error('解析に時間がかかりすぎました'))},40000)});
  try{return await fn(send)}finally{try{p.setOptions({modelComplexity:2,staticImageMode:true,smoothLandmarks:false})}catch(e){}try{p.reset()}catch(e){}}};
 const r=queue.then(run,run);queue=r.catch(()=>{});return r}
async function mFrames(p,V,cv,cx,times,o){const v=V.v,P=[],T=[],F=window.__gForce||{},sk=[],inf=[],med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
 let mode=o.seek||F.mode!=='play'?'seek':'play',lite=!!o.lite;const t0=performance.now();
 await mRun(p,{still:o.still,smooth:o.smooth,lite:o.lite},async send=>{let i=0;if(mode==='play')await gSeek(v,Math.max(0,times[0]-0.03));
  while(i<times.length){if(o.token.stop)throw new Error('__cancel');const ta=performance.now();let mt=times[i],snapped=false;
   const snap=()=>{cx.drawImage(v,0,0,cv.width,cv.height);if(o.VE)o.VE.draw(v);snapped=true};
   if(mode==='play'){try{mt=await gPlayTo(v,times[i],snap)}catch(e){mode='seek';snapped=false;const m2=await gSeek(v,times[i]);mt=m2!=null?m2:times[i]}
    if(mode==='play'&&(mt>times[i]+Math.max(0.1,3*(o.step||0.033))||mt<times[i]-0.1)){snapped=false;const m2=await gSeek(v,times[i]);mt=m2!=null?m2:times[i]}}// 再生の位置がずれたら、そのコマは探して読む
   else{const m2=await gSeek(v,times[i]);if(m2!=null&&Math.abs(m2-times[i])<0.2)mt=m2}// 実際に出たコマの時刻を使う
   if(T.length&&mt<=T[T.length-1]){i++;continue}
   const tb=performance.now();if(!snapped)snap();const r=await send(cv);const tc=performance.now();if(o.VE)await o.VE.add(mt,o.step||0.033);
   if(i<6){sk.push(tb-ta);inf.push(tc-tb)}
   const lm=r&&r.poseLandmarks;P.push(GK.map(j=>{const q=lm&&lm[j];return q&&(q.visibility==null||q.visibility>=0.3)?[q.x,q.y]:null}));T.push(mt);i++;
   if(i===6&&i<times.length&&!o.seek){const s1=med(sk),s2=med(inf);
    if(mode==='seek'&&s1>80&&'requestVideoFrameCallback' in v&&!F.noAdapt)mode='play';
    if((s2>200&&!F.noAdapt)||F.lite){lite=true;try{p.setOptions({modelComplexity:1})}catch(e){lite=false}}}
   const el=(performance.now()-t0)/1000;if(o.prog)o.prog(i,times.length,i>8?el/i*(times.length-i):null,lite)}});
 return {P,T}}
function mCenter(sport,R,ar){const T=R.T,n=T.length,pt=(i,j)=>{const q=R.P[i][GI[j]];return q?{x:q[0]*ar,y:q[1]}:null};
 if(sport==='sprint'){let b=null,bd=1e9;for(let i=0;i<n;i++){const h=mMid(pt(i,23),pt(i,24));if(h){const d=Math.abs(h.x-ar/2);if(d<bd){bd=d;b=i}}}return b==null?null:T[b]}
 const f=sport==='jump'?i=>{const h=mMid(pt(i,23),pt(i,24));return h&&{x:0,y:h.y}}:i=>mMid(pt(i,15),pt(i,16));let b=null,bv=-1;
 for(let i=1;i<n;i++){const a=f(i-1),c=f(i);if(a&&c){const d=Math.hypot(c.x-a.x,c.y-a.y)/((T[i]-T[i-1])||1);if(d>bv){bv=d;b=i}}}
 if(b==null){for(let i=0;i<n;i++)if(pt(i,23)||pt(i,24))return T[i];return null}return (T[b-1]+T[b])/2}
function mProg(v){const b=st.spBusy[v];if(!b||st.spTab!==v)return;const el=$('#spprog');if(el)el.textContent=b.txt;const bar=$('#spbar');if(bar)bar.style.width=Math.round((b.p||0)*100)+'%'}
async function mExtract(v,file){const mc=st.spc;if(!mc||!mc.sport)return;const sp=MSP[mc.sport],ts=mc.slow||1;st.spBusy[v]={p:0,txt:'動画を読み込んでいます…'};st.spErr[v]='';render();
 const url=URL.createObjectURL(file),token={stop:false};mCancel=token;let V=null,keep=false,VE=null;
 try{const eng=ensureEngine();V=await gLoadVideo(url);const vid=V.v,dur=V.dur;
  if(!(dur>0.6))throw new Error('動画が短すぎます。動きの前後も入れて撮ってください');
  const vw=vid.videoWidth,vh=vid.videoHeight,ar=vw/vh;if(!vw||!vh)throw new Error('動画の大きさを読み取れませんでした');
  const sc=Math.min(1,720/Math.max(vw,vh)),cv=document.createElement('canvas');cv.width=Math.round(vw*sc);cv.height=Math.round(vh*sc);const cx=cv.getContext('2d');
  if(st.engine!=='ready'){st.spBusy[v]={p:0,txt:'高精度AIモデルを準備しています（初回は約30MBを読み込みます）…'};mProg(v)}
  const p=await eng,W=sp.win[v],need=(W[0]+W[1])*ts;let a=0,b=dur;
  if(dur>need+0.8){const n0=Math.min(60,Math.max(20,Math.round(dur/0.25))),times=[];for(let k=0;k<n0;k++)times.push(Math.min(dur-0.03,(k+0.5)*dur/n0));
   const R0=await mFrames(p,V,cv,cx,times,{token,seek:true,still:true,lite:true,prog:(i,N)=>{st.spBusy[v]={p:i/N*0.25,txt:'動きのあるところを探しています… '+Math.round(i/N*100)+'%'};mProg(v)}});
   const tc=mCenter(mc.sport,R0,ar);if(tc==null)throw new Error('人の体を見つけられませんでした。明るい場所で、全身が写るように撮ってください');
   a=clamp(tc-W[0]*ts,0,Math.max(0,dur-need));b=Math.min(dur,a+need)}
  const span=b-a,step=Math.max(1/60,span/300),times=[];for(let t=a+Math.min(0.01,step/2);t<b-0.01;t+=step)times.push(t);
  VE=await gVidStart(vw,vh,1/step);
  const R=await mFrames(p,V,cv,cx,times,{token,VE,step,smooth:mc.sport==='sprint'||mc.sport==='jump',prog:(i,N,rem,lite)=>{st.spBusy[v]={p:0.25+0.75*i/N,txt:'AIが動きを解析しています… '+Math.round(i/N*100)+'%'+(rem!=null?'（あと約'+Math.max(1,Math.round(rem))+'秒）':'')+(lite?' ・この端末に合わせて軽めの解析にしています':'')};mProg(v)}});
  if(!R.P.some(fr=>fr[GI[23]]||fr[GI[24]]))throw new Error('人の体を見つけられませんでした。明るい場所で、全身が写るように撮ってください');
  const cl=gUnpackClip(gPackClip({v,ar,t:R.T,P:R.P}));cl.url=url;cl.vw=vw;cl.vh=vh;
  if(VE){st.spBusy[v]={p:1,txt:'動画をまとめています…'};mProg(v);cl.venc=await VE.done();VE=null}
  mPrep(cl,v);mApplyDet(mc,v,cl);const old=mc.clips[v];if(old&&old.url&&old.url!==url)URL.revokeObjectURL(old.url);mc.clips[v]=cl;keep=true;if(mc.saved)mc.dirty=true;
  const d=mc.det[v];if(!d.ok)st.spErr[v]=d.warn[0]||'動きをうまく解析できませんでした。撮り方を確認して撮り直してください'}
 catch(e){if(msg(e)!=='__cancel')st.spErr[v]=msg(e)}
 finally{if(VE)VE.abort();if(!keep)URL.revokeObjectURL(url);if(V&&V.v){try{V.v.removeAttribute('src');V.v.load()}catch(_){}}st.spBusy[v]=null;if(mCancel===token)mCancel=null}
 if(st.view==='sport')render()}
function mApplyDet(mc,v,cl){const sp=MSP[mc.sport];let d;try{d=sp.detect(cl,mc.slow||1,v)}catch(e){d={ok:false,warn:['動きをうまく解析できませんでした（'+msg(e)+'）'],base:{}}}
 mc.base[v]=d.base||{};mc.det[v]={ok:!!d.ok,warn:d.warn||[]};sp.ph.filter(q=>q.v===v).forEach(q=>{mc.ph[q.k]=d.ph&&d.ph[q.k]!=null?d.ph[q.k]:null;delete mc.man[q.k]});mc._gh={}}

/* --- アプリ内で撮影（歩行分析と同じ撮影の仕組み GR を使う。GR.k は 'sp:横から' のように入れる） --- */
const mrOpen=()=>!!(GR.el&&/^sp:/.test(GR.k||''));
async function mrStart(v){if(GR.el)return;GR.k='sp:'+v;const sp=MSP[st.spc.sport],land=sp.land&&v==='side';
 const el=document.createElement('div');el.className='grec';el.setAttribute('role','dialog');el.setAttribute('aria-label',sp.label+'の撮影');
 el.innerHTML='<div class="grtop"><span id="sprInfo">カメラを起動しています…</span><button class="grx" type="button" data-act="gRecClose">✕ 閉じる</button></div>'+
  '<div class="grstage"><video playsinline muted autoplay></video><div class="grguide" aria-hidden="true"><i class="pcgrid"></i><i class="gv"></i><i class="gh"></i><i class="pch" hidden></i><span>頭から足元まで入るように</span></div><p class="pclv">水平器：スマホの傾きを読み取っています…</p><p class="grwarn" id="sprWarn" hidden>'+(land?'スマホを横向きにすると、広く撮れます':'スマホを縦向きにしてください')+'</p></div>'+
  '<div class="grbot"><span class="grtime" id="sprTime">'+esc(sp.label)+'（'+MVL[v]+'）</span><button class="grbtn" type="button" data-act="spRecToggle" aria-label="録画を開始"><i></i></button><small id="sprHint">録画を始めてから、動いてもらいます</small></div>';
 document.body.appendChild(el);GR.el=el;lvStart(el);document.documentElement.classList.add('grlock');setTimeout(()=>NAV.arm(),0);
 try{const s=await gCamStream();if(!GR.el||GR.el!==el){s.getTracks().forEach(t=>t.stop());return}GR.stream=s;const vd=el.querySelector('video');vd.srcObject=s;await vd.play().catch(()=>{});vd.onloadedmetadata=vd.onresize=()=>mrInfo();window.addEventListener('resize',mrInfo);mrInfo()}
 catch(e){gRecClose();st.spErr[v]=msg(e);render()}}
function mrInfo(){if(!mrOpen()){window.removeEventListener('resize',mrInfo);return}const tr=GR.stream&&GR.stream.getVideoTracks()[0],s2=tr&&tr.getSettings?tr.getSettings():{},vd=GR.el.querySelector('video'),v=GR.k.slice(3);
 const w=(vd&&vd.videoWidth)||s2.width||0,h=(vd&&vd.videoHeight)||s2.height||0,fps=Math.round(s2.frameRate||0),land=st.spc&&MSP[st.spc.sport].land&&v==='side';
 const el=GR.el.querySelector('#sprInfo');if(el)el.textContent=(w&&h?Math.max(w,h)+'×'+Math.min(w,h):'')+(fps?'・'+fps+'コマ/秒':'');
 const wn=GR.el.querySelector('#sprWarn');if(wn)wn.hidden=!(w&&h&&(land?h>w:w>h));
 const sg=GR.el.querySelector('.grstage'),gd=GR.el.querySelector('.grguide');if(sg&&gd&&w&&h){const W=sg.clientWidth,H=sg.clientHeight,k=Math.min(W/w,H/h),dw=w*k,dh=h*k;Object.assign(gd.style,{left:(W-dw)/2+'px',top:(H-dh)/2+'px',width:dw+'px',height:dh+'px'})}}
function mrToggle(){if(!mrOpen()||!GR.stream)return;const btn=GR.el.querySelector('.grbtn');if(GR.rec&&GR.rec.state==='recording'){GR.rec.stop();return}
 const mime=(window.MediaRecorder&&MediaRecorder.isTypeSupported?GMIME.find(m=>MediaRecorder.isTypeSupported(m)):'')||'',tr=GR.stream.getVideoTracks()[0],s2=tr&&tr.getSettings?tr.getSettings():{},bps=Math.round(clamp((s2.width||1280)*(s2.height||720)*(s2.frameRate||30)*0.16,4e6,16e6));
 try{GR.rec=new MediaRecorder(GR.stream,mime?{mimeType:mime,videoBitsPerSecond:bps,videoKeyFrameIntervalDuration:1000}:{videoBitsPerSecond:bps})}catch(e){try{GR.rec=new MediaRecorder(GR.stream)}catch(e2){toast('この端末では録画できません。「撮った動画を選ぶ」をお使いください');return}}
 GR.chunks=[];GR.rec.ondataavailable=e=>{if(e.data&&e.data.size)GR.chunks.push(e.data)};
 GR.rec.onstop=()=>{const type=(GR.rec&&GR.rec.mimeType)||mime||'video/mp4',blob=new Blob(GR.chunks,{type}),v=GR.k.slice(3),ext=/webm/.test(type)?'webm':'mp4';gRecClose();
  if(blob.size<2000){st.spErr[v]='録画できませんでした。もう一度お試しください';render();return}if(st.spc&&!st.spBusy[v])mExtract(v,new File([blob],'sport_'+v+'.'+ext,{type}))};
 GR.rec.start(1000);GR.t0=performance.now();btn.classList.add('on');btn.setAttribute('aria-label','録画を止める');GR.el.querySelector('#sprHint').textContent='動き終わったら、もう一度押して録画を終了します（最長30秒）';
 GR.timer=setInterval(()=>{const t=(performance.now()-GR.t0)/1000,el=GR.el&&GR.el.querySelector('#sprTime');if(el)el.textContent='● '+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');if(t>=30&&GR.rec&&GR.rec.state==='recording')GR.rec.stop()},250)}

/* --- 描画：骨格・お手本・角度の札 --- */
const MGOLD='#f2c14e';
function mSkel(ctx,P,M,lw,col,alpha){const line=(a,b,w)=>{if(!a||!b)return;const p=M(a),q=M(b);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineWidth=w;ctx.stroke()};
 ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.lineCap='round';ctx.lineJoin='round';
 for(const pass of [0,1]){ctx.strokeStyle=pass?col:'rgba(0,0,0,.45)';const ex=pass?0:2.5;
  line(P.R.sh,P.L.sh,lw+ex);line(P.R.hip,P.L.hip,lw+ex);line(mShM(P),mHipM(P),lw*1.1+ex);
  for(const s of ['R','L']){const S=P[s];line(S.sh,S.el,lw*0.85+ex);line(S.el,S.wr,lw*0.85+ex);line(S.hip,S.kn,lw*1.2+ex);line(S.kn,S.an,lw*1.2+ex);line(S.an,S.he,lw*0.9+ex);line(S.an,S.ft,lw*0.9+ex);line(S.he,S.ft,lw*0.9+ex)}}
 if(P.nose){const n=M(P.nose);ctx.beginPath();ctx.arc(n[0],n[1],lw*1.7,0,7);ctx.fillStyle=col;ctx.fill()}ctx.restore()}
function mBox(pts,pad){const a=pts.filter(Boolean);if(!a.length)return null;const x0=Math.min(...a.map(p=>p.x)),x1=Math.max(...a.map(p=>p.x)),y0=Math.min(...a.map(p=>p.y)),y1=Math.max(...a.map(p=>p.y));return {x0,x1,y0,y1}}
const mAll=P=>P?[P.nose].concat(...['R','L'].map(s=>Object.values(P[s]))):[];
// 決めの瞬間の1コマ：写真（動画のそのコマ）＋本人の骨格（白）＋お手本（金）＋角度の札
async function mDrawPhase(cv,mc,k,opt){opt=opt||{};const X=mCtx(mc,k),W=opt.W||cv.parentElement.clientWidth;let ratio=opt.ratio;if(!ratio){const b0=X&&mBox(mAll(X.P));ratio=b0?clamp((b0.y1-b0.y0)/Math.max(1e-6,b0.x1-b0.x0)*0.85,0.8,1.33):4/3}
 const H=Math.round(W*ratio),ctx=opt.W?(()=>{cv.width=W*2;cv.height=H*2;const c=cv.getContext('2d');c.setTransform(2,0,0,2,0,0);return c})():fitCanvas(cv,W,H);
 if(!X){ctx.fillStyle=cssv('--soft')||'#efe8da';ctx.fillRect(0,0,W,H);ctx.fillStyle=cssv('--mut')||'#5f675f';ctx.font='14px sans-serif';ctx.fillText('この瞬間を見つけられませんでした',10,24);return}
 const G=opt.ghost===false?null:mGhost(mc,k),P=X.P,cl=X.cl,ar=cl.ar,bb=mBox(mAll(P).concat(G&&G.moved?mAll(G.Q):[]));if(!bb)return;
 const tor=Math.max(0.08,(bb.y1-bb.y0)*0.25),y0=bb.y0-tor*0.3,y1=bb.y1+tor*0.15;let ch=(y1-y0)*1.08,cw=ch*W/H;if(cw<(bb.x1-bb.x0)*1.2){cw=(bb.x1-bb.x0)*1.2;ch=cw*H/W}
 const cx0=(bb.x0+bb.x1)/2-cw/2,cy0=(y0+y1)/2-ch/2,M=p=>[(p.x-cx0)/cw*W,(p.y-cy0)/ch*H];
 let photo=false;if(cl.url&&opt.photo!==false){try{const img=await gFrameAt(cl,cl.t[X.i]);if(!opt.W&&!document.body.contains(cv))return;const s=img.height;ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);ctx.drawImage(img,cx0/ar*img.width,cy0*s,cw/ar*img.width,ch*s,0,0,W,H);ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(0,0,W,H);photo=true}catch(e){}}
 if(!photo){ctx.fillStyle=opt.paper||cssv('--soft')||'#efe8da';ctx.fillRect(0,0,W,H)}
 const lw=Math.max(2,W/115);if(G&&G.moved)mSkel(ctx,G.Q,M,lw*1.55,MGOLD,0.9);mSkel(ctx,P,M,lw,photo?'#f4efe3':'#3b4a43');
 const E=mEval(mc),rows=E.rows.filter(r=>r.ph===k),fs=Math.max(11,Math.round(W/19)),used=[];
 rows.forEach(r=>{const a=r.m.anchor?mGet(P,r.m.anchor(X.c)):null;if(!a||r.v==null)return;let [x,y]=M(a);x+=W*0.02;while(used.some(u=>Math.abs(u-y)<fs*1.7))y+=fs*1.75;used.push(y);
  const col=r.st?{ok:'#7ee0ae',wn:'#ffc861',ng:'#ff8a73'}[r.st]:'#dfe7e2';gTag(ctx,r.m.short+' '+mFmtV(r.v,r.m),x,y,col,fs,W)})}
// 動画（または骨格だけ）を再生し、決めの瞬間を1コマずつ合わせる
function mMountPlayer(el,mc,v,opt){opt=opt||{};if(!el)return;if(el.__mp){try{el.__mp.stop()}catch(e){}el.__mp=null}const cl=mc.clips[v];if(!cl||!cl._S)return;const has=!!cl.url,ar=cl.ar,n=cl.t.length,phs=MSP[mc.sport].ph.filter(q=>q.v===v);
 if(!st.spPhSel||!phs.some(q=>q.k===st.spPhSel))st.spPhSel=phs[0]&&phs[0].k;
 el.innerHTML='<div class="gpbox'+(has?'':' stick')+'">'+(has?'<video playsinline muted preload="auto"></video>':'')+'<canvas aria-label="骨格の動き"></canvas></div>'+
  '<div class="gpctl"><button class="btn" data-g="pp" type="button">▶ 再生</button><select data-g="rate" aria-label="再生の速さ"><option value="1">等速</option><option value="0.5">1/2の速さ</option><option value="0.25" selected>1/4の速さ</option></select>'+
  '<button class="btn" data-g="prev" type="button" aria-label="1コマ戻す">◀</button><button class="btn" data-g="next" type="button" aria-label="1コマ進める">▶</button><input type="range" data-g="pos" min="0" max="'+(n-1)+'" value="0" aria-label="再生位置"></div>'+
  (opt.adjust===false?'':'<div class="spphs" role="group" aria-label="決めの瞬間">'+phs.map(q=>'<button type="button" class="spph'+(st.spPhSel===q.k?' on':'')+'" data-ph="'+q.k+'"><b>'+esc(q.label)+'</b><small>'+(mc.ph[q.k]!=null?'コマ '+(mc.ph[q.k]+1)+(mc.man[q.k]?'（手動）':''):'見つかりません')+'</small></button>').join('')+'</div>'+
  '<div class="spset"><button class="btn pri" data-g="set" type="button">今のコマにする</button><span class="note">選んだ瞬間（<b data-g="setl"></b>）を、今表示しているコマに合わせます。◀ ▶ で1コマずつ動かせます。</span></div>')+
  (has?'':'<p class="note">'+(cl.vload?'保存した動画を読み込んでいます…（読み込むまで骨格の動きを表示します）':cl.verr?'動画を読み込めなかったため、骨格の動きだけを表示しています（'+esc(cl.verr)+'）':'動画は保存していないため、骨格の動きだけを表示しています。')+'</p>');
 const box=el.querySelector('.gpbox'),cv=box.querySelector('canvas'),vid=box.querySelector('video'),pp=el.querySelector('[data-g=pp]'),rate=el.querySelector('[data-g=rate]'),pos=el.querySelector('[data-g=pos]'),setl=el.querySelector('[data-g=setl]');
 const cs=getComputedStyle(el),maxH=Math.min(window.innerHeight*0.62,640),W0=el.getBoundingClientRect().width-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0)-2;
 let bar=ar,stickB=null;if(!has){stickB=mBox([].concat(...cl._S.map(mAll)));if(stickB){const pw=(stickB.x1-stickB.x0)*1.15,ph=(stickB.y1-stickB.y0)*1.12;bar=clamp(pw/ph,0.5,1.8)}else bar=0.75}
 const w=Math.max(120,Math.min(W0,maxH*bar)),h=Math.round(w/bar);box.style.width=Math.round(w)+'px';box.style.height=h+'px';const ctx=fitCanvas(cv,Math.round(w),h);cv.style.position='absolute';
 let M=p=>[p.x/ar*w,p.y*h];if(!has&&stickB){const pw=(stickB.x1-stickB.x0)*1.15,ph=(stickB.y1-stickB.y0)*1.12,s=Math.min(w/pw,h/ph),cx=(stickB.x0+stickB.x1)/2,cy=(stickB.y0+stickB.y1)/2;M=p=>[w/2+(p.x-cx)*s,h/2+(p.y-cy)*s]}
 const lw=Math.max(2,w/150),vo=has?(cl.voff||0):0,vt=t=>Math.max(0,t-vo+0.001);let playing=false,raf=0,clock=cl.t[0],last=0,cur=-1,alive=true;
 const draw=i=>{if(i===cur)return;cur=i;ctx.clearRect(0,0,w,h);if(!has){ctx.fillStyle=cssv('--soft')||'#efe8da';ctx.fillRect(0,0,w,h)}const P=cl._S[i];if(!P)return;
  const pk=phs.find(q=>mc.ph[q.k]===i);if(pk&&!playing){const G=mGhost(mc,pk.k);if(G&&G.moved)mSkel(ctx,G.Q,M,lw*1.5,MGOLD,0.9)}
  mSkel(ctx,P,M,lw,has?'#f4efe3':'#3b4a43');if(pk)gTag(ctx,pk.label,w/2,Math.max(16,lw*8),MGOLD,Math.max(12,Math.round(w/26)),w);pos.value=i};
 const idx=t=>gIdx(cl,t),now=()=>has?vid.currentTime+vo:clock;
 const setI=i=>{i=clamp(i,0,n-1);if(has)vid.currentTime=vt(cl.t[i]);else clock=cl.t[i];cur=-1;draw(i)};
 const loop=ts=>{if(!alive)return;if(playing){if(has){if(now()>=cl.t[n-1]-0.005||vid.ended)vid.currentTime=vt(cl.t[0])}else{const dt=last?(ts-last)/1000:0;clock+=dt*parseFloat(rate.value);if(clock>cl.t[n-1])clock=cl.t[0]}}last=ts;draw(idx(now()));raf=requestAnimationFrame(loop)};
 const play=()=>{playing=true;last=0;cur=-1;pp.textContent='❚❚ 一時停止';if(has){vid.playbackRate=parseFloat(rate.value);const p=vid.play();if(p&&p.catch)p.catch(()=>{})}};
 const pause=()=>{playing=false;cur=-1;pp.textContent='▶ 再生';if(has)vid.pause()};
 pp.onclick=()=>playing?pause():play();rate.onchange=()=>{if(has)vid.playbackRate=parseFloat(rate.value)};
 el.querySelector('[data-g=prev]').onclick=()=>{pause();setI(idx(now())-1)};el.querySelector('[data-g=next]').onclick=()=>{pause();setI(idx(now())+1)};pos.oninput=()=>{pause();setI(+pos.value)};
 const selPh=k=>{st.spPhSel=k;el.querySelectorAll('.spph').forEach(b=>b.classList.toggle('on',b.dataset.ph===k));const q=phs.find(x=>x.k===k);if(setl)setl.textContent=q?q.label:''};
 el.querySelectorAll('.spph').forEach(b=>b.onclick=()=>{pause();selPh(b.dataset.ph);const i=mc.ph[b.dataset.ph];if(i!=null)setI(i)});
 const sb=el.querySelector('[data-g=set]');if(sb)sb.onclick=()=>{pause();const k=st.spPhSel,i=idx(now());if(!k)return;mc.ph[k]=i;mc.man[k]=true;mc._gh={};if(mc.saved)mc.dirty=true;st.spJump={v,i};toast('「'+(phs.find(q=>q.k===k)||{}).label+'」をこのコマにしました');if(opt.onSet)opt.onSet();else render()};
 selPh(st.spPhSel);const startI=st.spJump&&st.spJump.v===v?st.spJump.i:(mc.ph[st.spPhSel]!=null?mc.ph[st.spPhSel]:0);st.spJump=null;
 if(has){vid.src=cl.url;vid.muted=true;vid.onloadeddata=()=>setI(startI);vid.onseeked=()=>{cur=-1}}else setI(startI);
 raf=requestAnimationFrame(loop);const hd={stop(){alive=false;cancelAnimationFrame(raf);if(has){try{vid.pause();vid.removeAttribute('src');vid.load()}catch(e){}}}};gPlayers.push(hd);el.__mp=hd;return hd}

/* --- 画面：撮影 --- */
function mSportPick(mc){return '<div class="spsports" role="radiogroup" aria-label="比べる動き">'+MSPK.map(k=>{const s=MSP[k];return '<button type="button" role="radio" aria-checked="'+(mc.sport===k)+'" class="spk'+(mc.sport===k?' on':'')+'" data-act="spSport" data-s="'+k+'"><b>'+esc(s.label)+'</b><small>'+esc(s.sub)+'</small><small class="mv">'+s.views.map(v=>MVL[v]).join('・')+'撮る</small></button>'}).join('')+'</div>'}
function mOpts(mc){const sp=MSP[mc.sport],lock=Object.keys(mc.clips).length>0;
 return '<div class="spopts">'+(sp.hand?'<label>利き手<select id="spHand"><option value="R"'+(mc.hand==='R'?' selected':'')+'>右'+sp.hand+'</option><option value="L"'+(mc.hand==='L'?' selected':'')+'>左'+sp.hand+'</option></select></label>':'')+
  (sp.sexRef?'<label>性別（基準が男女で違います）<select id="spSex"><option value=""'+(!mc.sex?' selected':'')+'>未選択（男性の基準）</option><option value="m"'+(mc.sex==='m'?' selected':'')+'>男性</option><option value="f"'+(mc.sex==='f'?' selected':'')+'>女性</option></select></label>':'')+
  '<label>動画の速さ<select id="spSlow"'+(lock?' disabled':'')+'><option value="1"'+(mc.slow===1?' selected':'')+'>ふつうの動画</option><option value="4"'+(mc.slow===4?' selected':'')+'>スロー（1/4の速さ・120コマ）</option><option value="8"'+(mc.slow===8?' selected':'')+'>スロー（1/8の速さ・240コマ）</option></select></label></div>'}
function vMotion(){const mc=st.spc,sp=mc.sport&&MSP[mc.sport];
 const head='<div class="wrap"><div class="crumb"><button class="back" data-act="back">← 戻る</button><b>'+esc(st.patient.name)+' さん</b><span class="mut">トップ選手との動作比較</span></div><div class="eng" id="eng"></div>';
 if(!sp)return head+'<h1>どの動きを比べますか？</h1><p class="lead">スマホで撮った動画から、決めの瞬間（着地・踏み出し・ボールを離す瞬間など）の関節の角度を測り、トップ選手の平均値（研究論文の数値）と比べます。</p>'+mSportPick(mc)+'</div>';
 if(!sp.views.includes(st.spTab))st.spTab=sp.views[0];const v=st.spTab,cl=mc.clips[v],d=mc.det[v],lab=MVL[v],cnt=sp.views.filter(k=>mc.clips[k]&&mc.det[k]&&mc.det[k].ok).length;
 const tabs=sp.views.length>1?'<div class="tabs gtabs" role="tablist">'+sp.views.map(k=>{const dd=mc.det[k];return '<button role="tab" aria-selected="'+(v===k)+'" class="tab'+(v===k?' on':'')+(dd&&dd.ok?' done':'')+'" data-act="spTab" data-k="'+k+'"><b>'+MVL[k]+'</b><small>'+(st.spBusy[k]?'解析中…':dd?(dd.ok?'✓ 解析済み':'撮り直しが必要'):'未撮影')+'</small></button>'}).join('')+'</div>':'';
 let stage;
 if(st.spBusy[v])stage='<div class="busy"><div><div class="spin"></div><span id="spprog">'+esc(st.spBusy[v].txt)+'</span><div class="gbar"><i id="spbar" style="width:'+Math.round((st.spBusy[v].p||0)*100)+'%"></i></div><p class="note">解析が終わるまで、この画面のままお待ちください。</p><button class="btn" data-act="spCancel">中止する</button></div></div>';
 else if(!cl)stage='<div class="guide">'+guideSVG(v==='front'?'front':'right')+'<div><h2>'+esc(sp.label)+'の撮り方（'+lab+'）</h2><ul>'+sp.tips[v].map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><div class="gbtns">'+(gCanRec()?'<button class="btn pri big" data-act="spRec">動画を撮影する（高画質）</button><label class="btn big" for="spfile">撮った動画を選ぶ</label></div><p class="note"><label class="link" for="spfileCam">うまく撮影できないときは、スマホのカメラで撮る</label></p>':'<label class="btn pri big" for="spfileCam">動画を撮影する</label><label class="btn big" for="spfile">撮った動画を選ぶ</label></div>')+(st.spErr[v]?'<div class="warn">'+esc(st.spErr[v])+'</div>':'')+'</div></div>';
 else{const next=sp.views.find(k=>k!==v&&!mc.clips[k]),found=sp.ph.filter(q=>q.v===v&&mc.ph[q.k]!=null);
  stage='<div class="gplayer" id="spp_cap"></div>'+(d&&d.ok?'<p class="gsum">'+found.map(q=>'<b>'+esc(q.label)+'</b>').join('・')+'を見つけました。ずれていたら、下の再生画面で合わせてください。</p>':'')+
  (d?d.warn.filter(w=>w!==st.spErr[v]).map(w=>'<div class="warn">'+esc(w)+'</div>').join(''):'')+(st.spErr[v]?'<div class="warn">'+esc(st.spErr[v])+'</div>':'')+
  '<div class="edbar">'+(gCanRec()?'<button class="btn" data-act="spRec">撮り直す</button>':'<label class="btn" for="spfileCam">撮り直す</label>')+'<label class="btn" for="spfile">別の動画を選ぶ</label>'+(next?'<button class="btn pri" data-act="spTab" data-k="'+next+'">次へ：'+MVL[next]+' →</button>':'')+'</div>'+
  '<p class="note"><b style="color:#b8892a">金の線＝お手本（トップ選手の角度）</b>。決めの瞬間のコマで、本人の骨格に重ねて表示します。</p>'}
 const lock=Object.keys(mc.clips).length>0||mBusy();
 return head+'<h1>'+esc(sp.label)+' <span>トップ選手と比べる</span></h1>'+(lock?'':'<details class="tool"><summary>比べる動きを変える</summary><div class="tbody">'+mSportPick(mc)+'</div></details>')+mOpts(mc)+
 '<p class="lead">'+(sp.views.length>1?'「正面から」と「横から」の動画を撮ります。どちらか1本でも比べられます。':'動画を1本撮ります。')+'動画は端末の中で解析します。</p>'+tabs+stage+
 '<input type="file" id="spfileCam" accept="video/*" capture="environment" class="vh" tabindex="-1"><input type="file" id="spfile" accept="video/*" class="vh" tabindex="-1"></div>'+
 '<div class="actbar"><button class="btn pri big" data-act="spToResult"'+(cnt&&!mBusy()?'':' disabled')+'>比べた結果を見る'+(sp.views.length>1?'（'+cnt+'/'+sp.views.length+'）':'')+'</button></div>'}
function mSetup(){updEngine();const mc=st.spc;if(!mc||!mc.sport)return;const v=st.spTab;if(mc.clips[v]&&!st.spBusy[v])mMountPlayer($('#spp_cap'),mc,v)}

/* --- 画面：結果 --- */
function mCareFrom(E){const ex={};E.findings.forEach(r=>{const ids=(r.m.ex&&r.m.ex[r.side])||[];ids.forEach(id=>{if(!EX[id])return;const e=ex[id]||(ex[id]={id,notes:[],w:0});if(!e.notes.includes(r.m.short))e.notes.push(r.m.short);e.w+=100-(r.sc||0)})});
 return {ex:Object.values(ex).sort((a,b)=>b.w-a.w)}}
function mCareSel(mc,C){return mc.care||{ex:C.ex.slice(0,3).map(e=>e.id)}}
function mCareCard(mc,E){const C=mCareFrom(E),sel=mCareSel(mc,C);if(!C.ex.length)return '';
 return '<div class="card"><h2>おすすめの練習・セルフケア <small class="mut">チェックしたものがレポートとLINE用の文章に入ります</small></h2><div class="exlist">'+C.ex.slice(0,8).map(e=>{const X=EX[e.id];return '<label class="exi"><input type="checkbox" data-spcare="ex" value="'+e.id+'"'+(sel.ex.includes(e.id)?' checked':'')+'><span><b>'+esc(X[0])+'</b><small>'+esc(X[1])+'・'+esc(X[3])+'・'+esc(e.notes.join('、'))+'</small><span class="how">'+esc(X[2])+'</span></span></label>'}).join('')+'</div>'+
  '<p class="note">練習中に痛みが出たら中止して、ご相談ください。</p></div>'}
function mCmp(){const mc=st.spc,list=(st.spList||[]).filter(s=>s.id!==mc.id&&s.sport===mc.sport&&s.sum);if(!list.length)return null;let s=st.spCmpId?list.find(x=>x.id===st.spCmpId):null;if(!s)s=list.find(x=>x.date<mc.date)||list[0];return s}
function mDefaultComment(mc,E){const sp=MSP[mc.sport],top=E.findings.slice(0,2);
 return top.length?'トップ選手と比べると、'+top.map(r=>'「'+r.m.label+'」').join('と')+'に差がありました。'+top[0].txt+'\nまずは練習でこの形を身につけて、次回もう一度撮って比べましょう。':'トップ選手の平均と比べて、大きな差は見られませんでした。この形を保てるように、体のケアを続けましょう。'}
function vMotionRes(){const mc=st.spc,sp=MSP[mc.sport],E=mEval(mc);st.spE=E;if(mc.comment==null)mc.comment=mDefaultComment(mc,E);
 const pv=mCmp(),ps=pv&&pv.sum,okV=sp.views.filter(k=>mc.clips[k]);if(!okV.includes(st.spPv))st.spPv=okV[0]||null;
 const tiles=E.phs.map(p=>'<div class="tile"><small>'+esc(p.label)+'</small><b class="n s-'+band(p.sc)+'">'+(p.sc!=null?p.sc:'—')+'</b></div>').join('');
 const figs=sp.ph.filter(q=>mc.clips[q.v]).map(q=>'<figure><canvas class="spkey" data-k="'+q.k+'" aria-label="'+esc(q.label)+'の骨格とお手本"></canvas><figcaption><b>'+esc(q.label)+'</b>'+(mc.man[q.k]?'（コマを手で合わせました）':'')+'<ul class="spfc">'+E.rows.filter(r=>r.ph===q.k&&r.v!=null).map(r=>'<li><span>'+esc(r.m.short)+'</span><b class="n'+(r.st?' s-'+r.st:'')+'">'+mFmtV(r.v,r.m)+'</b><small>'+(r.m.info?'参考':'お手本 '+esc(mRefShort(r.r,r.m)))+'</small></li>').join('')+'</ul></figcaption></figure>').join('');
 const rows=E.rows.map(r=>'<tr><td>'+esc(r.m.label)+'<small class="mut" style="display:block">'+esc((mPhDef(mc.sport,r.ph)||{}).label||'')+'</small></td><td class="r n'+(r.st?' s-'+r.st:'')+'">'+mFmtV(r.v,r.m)+'</td><td class="r n">'+(r.m.info?'<span class="mut">参考</span>':esc(mRefTxt(r.r,r.m)))+'</td><td class="r">'+(r.st?'<span class="badge b-'+r.st+'">'+STL[r.st]+'</span>':'<span class="mut">—</span>')+'</td></tr>').join('');
 const cmpRows=ps&&ps.rows?E.rows.filter(r=>!r.m.info).map(r=>{const p=ps.rows.find(q=>q.k===r.k);if(!p||p.v==null||r.v==null)return '';const d=(r.sc||0)-(p.sc||0);return '<tr><td>'+esc(r.m.label)+'</td><td class="r n">'+mFmtV(p.v,r.m)+'</td><td class="r n">'+mFmtV(r.v,r.m)+'</td><td class="r">'+(Math.abs(d)<3?'<span class="mut">変化なし</span>':d>0?'<span class="b-ok">お手本に近づいた</span>':'<span class="b-ng">お手本から離れた</span>')+'</td></tr>'}).join(''):'';
 const others=(st.spList||[]).filter(s=>s.id!==mc.id&&s.sport===mc.sport&&s.sum);
 const srcs=[...new Set([].concat(...sp.metrics.map(m=>m.src||[])))];
 return '<div class="wrap"><div class="crumb"><button class="back" data-act="'+(mc.fromHistory?'toPatient':'spToCapture')+'">'+(mc.fromHistory?'← 記録の一覧':'← 動画に戻る')+'</button><b>'+esc(st.patient.name)+' さん</b><span class="mut">'+fmtDT(mc.date)+'</span></div>'+
 '<h1>'+esc(sp.label)+' <span>トップ選手との比較</span></h1>'+(sp.hand?'<p class="mut">'+(mc.hand==='L'?'左':'右')+sp.hand+'</p>':'')+
 (E.n?'':'<div class="warn">比べられる瞬間が見つかりませんでした。動画に戻って、決めの瞬間を合わせるか、撮り直してください。</div>')+
 '<div class="card scores"><div class="gauge">'+gauge(E.total)+'<div class="gl"><small>お手本との近さ</small><b class="n">'+(E.total!=null?E.total:'—')+'</b><span>点 / 100</span>'+delta(E.total,ps&&ps.total)+'</div></div><div class="tiles'+(E.phs.length>3?' t4':'')+'">'+tiles+'</div></div>'+
 (figs?'<div class="card"><h2>決めの瞬間：あなたとお手本</h2><div class="gkeys spkeys">'+figs+'</div><p class="note"><b style="color:#b8892a">金の線＝お手本</b>（あなたの骨格のうち、測った関節だけをトップ選手の平均の角度まで動かした形）。白い線（動画がないときは濃い線）＝あなた。</p></div>':'')+
 (st.spPv?'<div class="card"><h2>動画で確かめる・瞬間を合わせる</h2>'+(okV.length>1?'<div class="gclips">'+okV.map(k=>'<button class="btn'+(st.spPv===k?' on':'')+'" data-act="spClipV" data-k="'+k+'">'+MVL[k]+'</button>').join('')+'</div>':'')+'<div class="gplayer" id="spp_res"></div></div>':'')+
 '<div class="grid2"><div class="card"><h2>トップ選手との差が大きいところ</h2>'+(E.findings.length?'<ol class="finds">'+E.findings.map(r=>'<li class="b-'+r.st+'"><b>'+esc(r.m.label)+'<span class="n">'+mFmtV(r.v,r.m)+'</span></b><p>'+esc(r.txt)+'</p><p class="mut" style="font-size:13px">お手本：'+esc(mRefTxt(r.r,r.m))+'</p></li>').join('')+'</ol>':'<p>トップ選手の平均と比べて、大きな差は見られませんでした。</p>')+
 '<h3><label for="spcomment">先生からのコメント</label></h3><textarea id="spcomment" rows="6">'+esc(mc.comment)+'</textarea><p class="note">LINE用の文章とレポートにも、このコメントが入ります。</p></div>'+
 '<div class="card"><h2>測った角度とお手本</h2><table class="sptab"><thead><tr><th>項目</th><th class="r">あなた</th><th class="r">お手本</th><th class="r">判定</th></tr></thead><tbody>'+rows+'</tbody></table><p class="note">お手本の数値は、トップ選手の平均（±はばらつき）です。スマホ動画は研究の3D計測より誤差が大きいため、約4°の誤差を見込んで判定しています。</p></div></div>'+
 mCareCard(mc,E)+
 '<details class="card gref"><summary><b>判定の基準と根拠</b><span class="mut">（タップで開く）</span></summary><ul class="mlist">'+sp.metrics.map(m=>{const r=mRefOf(m,mc.sex);return '<li><div><small>'+esc(m.label)+'</small><b>'+(m.info?'参考（基準なし）':esc(mRefTxt(r,m)))+'</b><small>'+esc(m.why)+'</small></div></li>'}).join('')+'</ul>'+
  '<h3>出典</h3><ol class="spsrc">'+srcs.map(k=>{const s=MSRC[k];return '<li>'+esc(s.t)+'<small>'+esc(s.who)+'</small>'+(s.u?'<a href="'+esc(s.u)+'" target="_blank" rel="noopener">論文・資料を開く</a>':'')+'</li>'}).join('')+'</ol>'+
  '<p class="note">研究の数値は、主に専用の3Dカメラで測った平均値です。このアプリはスマホ動画の2Dで測るため、撮る向きがずれると角度も変わります。真横（または真正面）から撮ると正確です。点数は独自の目安で、医学的な診断ではありません。</p></details>'+
 '<div class="card"><h2>前回との比較</h2>'+(others.length?'<label class="hrow"><span>比較する記録</span><select id="spcmpSel" style="width:auto">'+others.map(s=>'<option value="'+esc(s.id)+'"'+(pv&&pv.id===s.id?' selected':'')+'>'+fmtDT(s.date)+'（'+(s.sum.total!=null?s.sum.total:'-')+'点）</option>').join('')+'</select></label>'+
  (ps?'<table><thead><tr><th>項目</th><th class="r">前回</th><th class="r">今回</th><th class="r">変化</th></tr></thead><tbody><tr><td><b>お手本との近さ</b></td><td class="r n">'+(ps.total!=null?ps.total:'-')+'</td><td class="r n">'+(E.total!=null?E.total:'-')+'</td><td class="r">'+(E.total!=null&&ps.total!=null?((E.total-ps.total>=0?'+':'')+(E.total-ps.total)+'点'):'')+'</td></tr>'+cmpRows+'</tbody></table>':'')
  :'<p class="mut">同じ動きの記録がまだありません。結果を保存すると、次回からここで前回と比べられます。</p>')+'</div>'+
 mVidNote(mc)+'</div>'+
 '<div class="actbar"><button class="btn" data-act="spReport">レポート画像を作る</button><button class="btn" data-act="spCopyLine">LINE用の文章をコピー</button><textarea id="spLineTxt" class="vh" tabindex="-1" aria-hidden="true"></textarea>'+(st.patient.id?'<button class="btn pri" id="spSaveBtn" data-act="spSave"'+(mc.saved&&!mc.dirty?' disabled':'')+'>'+(mc.saved?(mc.dirty?'変更を保存':'保存済み ✓'):'結果を保存')+'</button>':'<button class="btn pri" data-act="spTrialSave">患者さんの記録に保存</button>')+'</div>'}
function mVidNote(mc){const ks=Object.keys(mc.clips);if(!GVS.can())return '<p class="store" id="spvNote">動画そのものは保存せず、骨格の動き（目印の位置）と数値だけを保存します。</p>';
 const fresh=ks.filter(k=>mc.clips[k].venc&&!mc.clips[k].vmeta),kept=ks.filter(k=>mc.clips[k].vmeta),sz=fresh.reduce((a,k)=>a+mc.clips[k].venc.blob.size,0);
 if(!fresh.length)return '<p class="store" id="spvNote">'+(kept.length?'実際の動画も保存されています（院ごとの鍵で暗号化）。':'動画は保存していないため、骨格の動き（目印の位置）と数値だけを表示しています。')+'</p>';
 return '<div class="store gvs" id="spvNote"><label class="gvchk"><input type="checkbox" id="spvsave"'+(gVidOn()?' checked':'')+'> 実際の動画も保存する（約'+gMB(sz)+'MB）</label><p>動画は院ごとの鍵で暗号化し、見返しやすい大きさにまとめて保存します。</p></div>'}
function mAfterRes(){const mc=st.spc;$$('canvas.spkey').forEach(cv=>mDrawPhase(cv,mc,cv.dataset.k).catch(()=>{}));if(st.spPv)mMountPlayer($('#spp_res'),mc,st.spPv)}
function mMarkDirty(){const mc=st.spc;if(mc&&mc.saved&&!mc.dirty){mc.dirty=true;const b=$('#spSaveBtn');if(b){b.disabled=false;b.textContent='変更を保存'}}}

/* --- 保存・読み込み --- */
function mPack(mc,E){const clips={};Object.keys(mc.clips).forEach(k=>{clips[k]=gPackClip(mc.clips[k])});const p=st.patient||{};
 return {ver:1,sport:mc.sport,hand:mc.hand,slow:mc.slow,sex:mc.sex||null,date:mc.date,ageBand:p.ageBand||null,height:p.height||null,comment:mc.comment||'',care:mc.care||null,clips,ph:mc.ph,man:mc.man,base:mc.base,
  sum:{total:E.total,rows:E.rows.filter(r=>r.v!=null).map(r=>({k:r.k,ph:r.ph,v:Math.round(r.v*10)/10,sc:r.sc,st:r.st}))}}}
async function mSave(){const mc=st.spc,p=st.patient;if(!mc||!p||!p.id)return;const E=mEval(mc);if(!E.n){toast('比べられる瞬間がありません');return}
 const b=$('#spSaveBtn');if(b){b.disabled=true;b.textContent='保存中…'}
 try{const body=mPack(mc,E);const up=await mUpVids(mc,body,b);if(Object.keys(up.vids).length)body.vids=up.vids;await Store.saveSport(p.id,mc.id,body);
  st.spList=gByDate([{id:mc.id,date:mc.date,sport:mc.sport,sum:body.sum,hv:!!body.vids}].concat((st.spList||[]).filter(x=>x.id!==mc.id)));mc.saved=true;mc.dirty=false;toast(up.fail.length?'保存しました（動画は保存できませんでした：'+up.fail[0]+'）':'保存しました')}
 catch(e){toast('保存できませんでした：'+msg(e))}
 if(st.view==='sres'){const btn=$('#spSaveBtn');if(btn){btn.disabled=mc.saved&&!mc.dirty;btn.textContent=mc.saved?(mc.dirty?'変更を保存':'保存済み ✓'):'結果を保存'}const n=$('#spvNote');if(n)n.outerHTML=mVidNote(mc)}}
async function mUpVids(mc,body,btn){const out={},fail=[];if(!GVS.can())return {vids:out,fail};
 for(const k of Object.keys(body.clips)){const c=mc.clips[k];if(c.vmeta){out[k]=c.vmeta;continue}if(!c.venc||!gVidOn())continue;if(btn)btn.textContent='動画を保存中…（'+MVL[k]+'）';
  try{await GVS.put(mc.id,k,c.venc.blob);c.vmeta={w:c.venc.w,h:c.venc.h,voff:c.venc.voff,bytes:c.venc.blob.size,mime:c.venc.mime,n:c.venc.n};out[k]=c.vmeta}catch(e){fail.push(msg(e))}}
 return {vids:out,fail}}
async function mOpenHist(id){const row=await Store.getSport(st.patient.id,id);if(!MSP[row.sport])throw new Error('この記録の動きの種類が読み取れません');
 const mc={id:row.id,date:row.date,sport:row.sport,hand:row.hand||'R',slow:row.slow||1,sex:row.sex||'',clips:{},base:row.base||{},det:{},ph:Object.assign({},row.ph||{}),man:Object.assign({},row.man||{}),comment:row.comment==null?null:row.comment,care:row.care||null,saved:true,dirty:false,fromHistory:true};
 for(const k in (row.clips||{})){const cl=gUnpackClip(row.clips[k]);cl.v=k;if(row.vids&&row.vids[k])cl.vmeta=row.vids[k];mPrep(cl,k);mc.clips[k]=cl;mc.det[k]={ok:true,warn:[]}}
 st.spc=mc;st.spPv=null;st.spCmpId=null;go('sres');mLoadVids(mc)}
function mLoadVids(mc){const ks=Object.keys(mc.clips).filter(k=>mc.clips[k].vmeta&&!mc.clips[k].url);if(!ks.length||!GVS.can())return;
 ks.forEach(k=>{const c=mc.clips[k];c.vload=true;(async()=>{try{const blob=await GVS.get(mc.id,k,c.vmeta.mime);Object.assign(c,{url:URL.createObjectURL(blob),vw:c.vmeta.w,vh:c.vmeta.h,voff:c.vmeta.voff||0})}catch(e){c.verr=msg(e)}finally{c.vload=false}
  if(st.spc===mc&&st.view==='sres'){$$('canvas.spkey').forEach(cv=>{const d=mPhDef(mc.sport,cv.dataset.k);if(d&&d.v===k)mDrawPhase(cv,mc,cv.dataset.k).catch(()=>{})});if(st.spPv===k)mMountPlayer($('#spp_res'),mc,k)}})()})}

/* --- 患者さんの画面 --- */
function mPatientCard(){const ml=st.spList||[];return '<div class="card"><h2>トップ選手との動作比較の記録</h2>'+(st.spListErr?'<div class="warn">'+esc(st.spListErr)+'</div>':'')+
 (ml.length?'<ul class="slist">'+ml.map(s=>{const sm=s.sum||{},sp=MSP[s.sport];const worst=(sm.rows||[]).filter(r=>r.st&&r.st!=='ok').sort((a,b)=>a.sc-b.sc)[0],wm=worst&&sp&&sp.metrics.find(m=>m.k===worst.k);
  return '<li><button class="srow" data-act="spOpen" data-id="'+esc(s.id)+'"><span class="sd">'+fmtDT(s.date)+'</span><span class="sv n s-'+band(sm.total)+'">'+(sm.total!=null?sm.total:'-')+'<small>点</small></span><span class="st">'+esc(sp?sp.label:s.sport)+(s.hv?'・動画あり':'')+'</span><span class="ss">'+(wm?esc('差が大きい：'+wm.label):'')+'</span></button><button class="x" data-act="spDel" data-id="'+esc(s.id)+'">削除</button></li>'}).join('')+'</ul>'
 :'<p class="empty">まだ記録がありません。「トップ選手と比べる」から、走る・投げる・打つ・ゴルフ・ジャンプの着地を比べられます。</p>')+'</div>'}

/* --- LINE用の文章 --- */
function mLineText(){const mc=st.spc,sp=MSP[mc.sport],E=st.spE||mEval(mc),n=st.patient.id?st.patient.name+'様':'',C=mCareFrom(E),ex=mCareSel(mc,C).ex.filter(id=>EX[id]);
 return (n?n+'\n':'')+'【'+sp.label+'：トップ選手との動作比較】'+fmtDate(mc.date)+'\nお手本との近さ：'+(E.total!=null?E.total+'点 / 100':'—')+'\n'+
 (E.findings.length?'\nトップ選手との差が大きいところ：\n'+E.findings.slice(0,4).map(r=>'・'+r.m.label+'：あなた '+mFmtV(r.v,r.m)+'（お手本 '+mRefShort(r.r,r.m)+'）').join('\n')+'\n':'\nトップ選手の平均と比べて、大きな差は見られませんでした。\n')+
 (ex.length?'\nおすすめの練習：\n'+ex.map((id,i)=>(i+1)+'. '+EX[id][0]+'（'+EX[id][3]+'）').join('\n')+'\n':'')+'\n'+(mc.comment||'')+'\n\n'+(PROFILE.name||'')}

/* --- レポート画像 --- */
async function mMakeReport(withPhoto){const mc=st.spc,sp=MSP[mc.sport],E=st.spE||mEval(mc),pv=mCmp(),ps=pv&&pv.sum,name=st.patient&&st.patient.id?st.patient.name:'',W=1080,M=48;
 const C=Object.assign({paper:'#f7f3ea',card:'#fffdf8',g:'#1f4436',g2:'#2f6a54',gold:'#a8843f',gl:'#d3b06c',ink:'#1b2420',mut:'#5f675f',line:'#e2dac8',ok:'#2f7a5a',wn:'#a8650f',ng:'#b23b27'},(THEME&&THEME.report)||{});
 const CC=mCareFrom(E),sel=mCareSel(mc,CC);
 const txt=(PROFILE.name||'')+(PROFILE.tagline||'')+(PROFILE.addr||'')+(PROFILE.tel||'')+'TELトップ選手との動作比較レポート様お手本との近さ点前回比決めの瞬間あなた金の線項目判定良好注意要改善差が大きいところおすすめの練習先生からのコメント右左投げ打ち※本レポートは動画から計算した参考値で、医学的な診断ではありません。0123456789.°%（）・〜±以上下'+name+(mc.comment||'')+sp.label+sp.ph.map(q=>q.label).join('')+sp.metrics.map(m=>m.label+m.short+(m.hi||'')+(m.lo||'')).join('')+Object.values(EX).map(e=>e.join('')).join('');
 try{await Promise.all(['400','500','700'].map(w=>document.fonts.load(w+' 24px "Zen Kaku Gothic New"',txt)).concat(document.fonts.load('700 24px "Inter Tight"','0123456789+-')))}catch(e){}
 const cv=document.createElement('canvas');cv.width=W;cv.height=9000;const x=cv.getContext('2d');
 const F=(w,sz,fam)=>x.font=w+' '+sz+'px '+(fam==='n'?'"Inter Tight",':'')+'"Zen Kaku Gothic New",sans-serif';
 const wrapT=(t,mw)=>{const out=[];String(t).split('\n').forEach(par=>{let line='';for(const ch of par){const tt=line+ch;if(x.measureText(tt).width>mw&&line){if('、。」）・'.includes(ch)){line=tt;continue}out.push(line);line=ch}else line=tt}out.push(line)});return out};
 const col=v=>v==null?C.line:C[band(v)];
 x.fillStyle=C.paper;x.fillRect(0,0,W,9000);x.fillStyle=C.g;x.fillRect(0,0,W,236);x.fillStyle=C.gl;x.fillRect(0,236,W,5);
 x.textBaseline='alphabetic';x.textAlign='left';F(500,24);x.fillStyle=C.gl;x.fillText(PROFILE.tagline||'',M,64);F(700,48);x.fillStyle='#fff';x.fillText((PROFILE.name||'')+'　動作比較レポート',M,134);
 F(500,30);x.fillStyle='#e9e3d4';x.fillText((name?name+' 様　':'')+fmtDate(mc.date)+'　'+sp.label+(sp.hand?'（'+(mc.hand==='L'?'左':'右')+sp.hand+'）':''),M,192);let y=280;
 const card=h=>{x.fillStyle=C.card;rr(x,M,y,W-2*M,h,24);x.fill();x.strokeStyle=C.line;x.lineWidth=2;x.stroke()};
 card(300);const gc=[M+150,y+150],R=104;x.lineWidth=22;x.strokeStyle='#ece5d4';x.beginPath();x.arc(gc[0],gc[1],R,0,7);x.stroke();
 if(E.total!=null){x.strokeStyle=col(E.total);x.lineCap='round';x.beginPath();x.arc(gc[0],gc[1],R,-Math.PI/2,-Math.PI/2+Math.PI*2*E.total/100);x.stroke();x.lineCap='butt'}
 x.textAlign='center';F(500,22);x.fillStyle=C.mut;x.fillText('お手本との近さ',gc[0],gc[1]-42);F(700,84,'n');x.fillStyle=C.ink;x.fillText(E.total!=null?E.total:'—',gc[0],gc[1]+34);F(500,22);x.fillStyle=C.mut;x.fillText('点 / 100',gc[0],gc[1]+70);
 if(ps&&ps.total!=null&&E.total!=null){const d=E.total-ps.total;F(700,22);x.fillStyle=d>0?C.ok:d<0?C.ng:C.mut;x.fillText('前回比 '+(d>0?'+':'')+d,gc[0],gc[1]+128)}
 const P2=E.phs.slice(0,4),tx0=M+330,tw=(W-M-24-tx0-16)/2,th=118;
 P2.forEach((p,i)=>{const tx=tx0+(i%2)*(tw+16),ty=y+24+Math.floor(i/2)*(th+16);x.fillStyle=C.paper;rr(x,tx,ty,tw,th,16);x.fill();x.textAlign='left';F(500,20);x.fillStyle=C.mut;wrapT(p.label,tw-30).slice(0,1).forEach(l=>x.fillText(l,tx+18,ty+36));F(700,52,'n');x.fillStyle=col(p.sc);x.fillText(p.sc!=null?p.sc:'—',tx+18,ty+96)});
 y+=300+40;x.textAlign='left';
 const ks=sp.ph.filter(q=>mc.clips[q.v]&&mc.ph[q.k]!=null);
 if(ks.length){F(700,32);x.fillStyle=C.ink;x.fillText('決めの瞬間：あなたとお手本',M,y);y+=24;const per=ks.length>=3?3:ks.length,gw=20,iw=(W-2*M-gw*(per-1))/per,ih=Math.round(iw*4/3);
  for(let i=0;i<ks.length;i++){const q=ks[i],oc=document.createElement('canvas');try{await mDrawPhase(oc,mc,q.k,{W:Math.round(iw),ratio:4/3,photo:withPhoto,paper:'#ece5d4'})}catch(e){}const ix=M+(i%per)*(iw+gw),iy=y+Math.floor(i/per)*(ih+70);
   x.save();rr(x,ix,iy,iw,ih,18);x.clip();x.fillStyle='#ece5d4';x.fillRect(ix,iy,iw,ih);if(oc.width)x.drawImage(oc,ix,iy,iw,ih);x.restore();x.textAlign='center';F(500,22);x.fillStyle=C.mut;x.fillText(q.label,ix+iw/2,iy+ih+34);x.textAlign='left'}
  y+=Math.ceil(ks.length/per)*(ih+70)+10;F(400,19);x.fillStyle=C.mut;x.fillText('金の線＝お手本（トップ選手の平均の角度）、白い線・濃い線＝あなた',M,y);y+=56}
 // 測った角度の表
 const rows=E.rows.filter(r=>r.v!=null),rh=70,tbh=56+rows.length*rh;F(700,32);x.fillStyle=C.ink;x.fillText('測った角度とお手本',M,y);y+=24;card(tbh);
 F(500,22);x.fillStyle=C.mut;x.fillText('項目',M+24,y+38);x.textAlign='right';x.fillText('あなた',W-M-330,y+38);x.fillText('お手本',W-M-150,y+38);x.fillText('判定',W-M-24,y+38);x.textAlign='left';
 rows.forEach((r,i)=>{const yy=y+56+i*rh;x.strokeStyle=C.line;x.lineWidth=1.5;x.beginPath();x.moveTo(M+20,yy);x.lineTo(W-M-20,yy);x.stroke();F(500,22);x.fillStyle=C.ink;wrapT(r.m.label,W-2*M-420).slice(0,2).forEach((l,j)=>x.fillText(l,M+24,yy+(j?58:32)));
  x.textAlign='right';F(700,26,'n');x.fillStyle=r.st?C[r.st]:C.ink;x.fillText(mFmtV(r.v,r.m),W-M-330,yy+44);F(500,20);x.fillStyle=C.mut;x.fillText(r.m.info?'参考':mRefTxt(r.r,r.m).replace(/（.*）/,''),W-M-150,yy+44);F(700,22);x.fillStyle=r.st?C[r.st]:C.mut;x.fillText(r.st?STL[r.st]:'—',W-M-24,yy+44);x.textAlign='left'});y+=tbh+56;
 // 差が大きいところ
 F(700,32);x.fillStyle=C.ink;x.fillText('トップ選手との差が大きいところ',M,y);y+=18;
 if(!E.findings.length){y+=40;F(400,26);x.fillText('大きな差は見られませんでした。',M,y);y+=10}
 E.findings.slice(0,4).forEach(r=>{y+=34;x.fillStyle=C[r.st];x.beginPath();x.arc(M+10,y+14,9,0,7);x.fill();F(700,28);x.fillStyle=C.ink;wrapT(r.m.label+'（あなた '+mFmtV(r.v,r.m)+'・お手本 '+mRefShort(r.r,r.m)+'）',W-2*M-34).forEach((l,i)=>{y+=i?40:24;x.fillText(l,M+34,y)});
  F(400,24);x.fillStyle=C.mut;wrapT(r.txt,W-2*M-34).forEach(l=>{y+=36;x.fillText(l,M+34,y)});y+=8});y+=56;
 const exs=sel.ex.filter(id=>EX[id]);
 if(exs.length){F(700,32);x.fillStyle=C.ink;x.fillText('おすすめの練習',M,y);y+=16;
  exs.forEach((id,i)=>{const X=EX[id];F(400,23);const ls=wrapT(X[2],W-2*M-90),h=96+ls.length*34;x.fillStyle=C.card;rr(x,M,y+14,W-2*M,h,18);x.fill();x.strokeStyle=C.line;x.lineWidth=2;x.stroke();
   x.fillStyle=C.g;x.beginPath();x.arc(M+40,y+58,22,0,7);x.fill();F(700,26,'n');x.fillStyle='#fff';x.textAlign='center';x.fillText(String(i+1),M+40,y+67);x.textAlign='left';
   F(700,27);x.fillStyle=C.ink;x.fillText(X[0],M+80,y+56);F(500,21);x.fillStyle=C.gold;x.fillText(X[3],M+80,y+88);F(400,23);x.fillStyle=C.ink;ls.forEach((l,j)=>x.fillText(l,M+80,y+124+j*34));y+=h+14});
  y+=20;F(400,19);x.fillStyle=C.mut;x.fillText('※練習中に痛みが出たら中止して、ご相談ください。',M,y);y+=56}
 if(mc.comment){F(400,26);const ls=wrapT(mc.comment,W-2*M-56),h=70+ls.length*42+24;card(h);F(700,28);x.fillStyle=C.g;x.fillText('先生からのコメント',M+28,y+50);F(400,26);x.fillStyle=C.ink;ls.forEach((l,i)=>x.fillText(l,M+28,y+100+i*42));y+=h+40}
 x.fillStyle=C.g;x.fillRect(0,y,W,214);F(700,32);x.fillStyle='#fff';x.fillText(PROFILE.name||'',M,y+58);F(500,24);x.fillStyle='#e9e3d4';x.fillText([PROFILE.addr,PROFILE.tel?'TEL '+PROFILE.tel:''].filter(Boolean).join('　'),M,y+100);
 F(400,20);x.fillStyle=C.gl;wrapT('※お手本はトップ選手の研究の平均値です。本レポートは動画から計算した参考値で、医学的な診断ではありません。',W-2*M).forEach((l,i)=>x.fillText(l,M,y+142+i*28));y+=214;
 const out=document.createElement('canvas');out.width=W;out.height=y;out.getContext('2d').drawImage(cv,0,0);return out}
async function mOpenReport(){st.repKind='sport';const hasV=Object.keys(st.spc.clips).some(k=>st.spc.clips[k].url);
 openModal('<h2>動作比較のレポート画像</h2>'+(hasV?'<div class="seg2" role="group" aria-label="写真の有無"><button data-act="rep" data-p="1" class="'+(st.repPhoto?'on':'')+'">写真あり</button><button data-act="rep" data-p="0" class="'+(st.repPhoto?'':'on')+'">骨格のみ</button></div>':'<p class="note">動画は保存していないため、骨格だけのレポートになります。</p>')+
 '<div class="repimg" id="repBox"><div class="spin"></div></div><div class="macts">'+(navigator.share?'<button class="btn pri" data-act="shareReport">共有（LINEなど）</button>':'')+'<button class="btn" data-act="printReport">印刷する</button>'+(isIOS()?'':'<button class="btn" data-act="savePdf">PDFで保存</button>')+'<button class="btn" data-act="spCopyLine">LINE用の文章をコピー</button><button class="btn" data-act="closeModal">閉じる</button></div>'+
 '<p class="hint" id="repHint">'+repHint()+'</p><textarea id="spLineTxt" class="vh" readonly tabindex="-1"></textarea>');
 try{const out=await mMakeReport(st.repPhoto&&hasV);st.report=out;const box=$('#repBox');if(box)box.innerHTML='<img src="'+out.toDataURL('image/jpeg',0.9)+'" alt="動作比較レポート">'}catch(e){const box=$('#repBox');if(box)box.innerHTML='<div class="warn">画像を作れませんでした：'+esc(msg(e))+'</div>'}}

/* --- 操作 --- */
Object.assign(ACT,{
 spStart:()=>{st.spc=newMotion(null);st.spTab='side';st.spBusy={};st.spErr={};st.spPv=null;st.spPhSel=null;go('sport');ensureEngine().catch(()=>{})},
 spTrial:()=>{st.patient={id:null,name:'お試し',height:null};st.sessions=[];st.spList=[];ACT.spStart()},
 spSport:b=>{const mc=st.spc;if(!mc||Object.keys(mc.clips).length||mBusy())return;mc.sport=b.dataset.s;st.spTab=MSP[mc.sport].views[0];st.spErr={};st.spPhSel=null;render()},
 spTab:b=>{st.spTab=b.dataset.k;st.spPhSel=null;render()},
 spRec:()=>{const v=st.spTab;if(st.spBusy[v])return;st.spErr[v]='';mrStart(v)},
 spRecToggle:()=>mrToggle(),
 spCancel:()=>{if(mCancel)mCancel.stop=true},
 spToResult:()=>{st.spCmpId=null;st.spPv=null;st.spPhSel=null;go('sres')},
 spToCapture:()=>{if(st.spc&&st.spc.fromHistory)return go('patient');st.spPhSel=null;go('sport')},
 spOpen:async b=>{try{await mOpenHist(b.dataset.id)}catch(e){toast('記録を開けませんでした：'+msg(e))}},
 spDel:b=>{const sid=b.dataset.id;confirmBox('この動作比較の記録を削除しますか？','削除する',async()=>{try{await Store.deleteSport(st.patient.id,sid);st.spList=st.spList.filter(x=>x.id!==sid);toast('削除しました')}catch(e){toast(msg(e))}render()})},
 spSave:()=>mSave(),
 spClipV:b=>{st.spPv=b.dataset.k;st.spPhSel=null;$$('.gclips [data-act=spClipV]').forEach(x=>x.classList.toggle('on',x.dataset.k===st.spPv));mMountPlayer($('#spp_res'),st.spc,st.spPv)},
 spReport:()=>mOpenReport(),
 spCopyLine:async()=>{const t=mLineText();try{await navigator.clipboard.writeText(t);toast('LINE用の文章をコピーしました')}catch(e){const ta=$('#spLineTxt');if(ta){ta.className='';ta.value=t;ta.rows=8;ta.removeAttribute('tabindex');ta.removeAttribute('aria-hidden');ta.focus();ta.select()}toast('文章を選択しました。コピーしてお使いください')}}});
document.addEventListener('change',e=>{const t=e.target,mc=st.spc;
 if(t.id==='spfile'||t.id==='spfileCam'){const f=t.files&&t.files[0],v=st.spTab;t.value='';if(f&&mc&&!st.spBusy[v])mExtract(v,f)}
 if(!mc)return;
 if(t.id==='spHand'){mc.hand=t.value;mMarkDirty()}
 if(t.id==='spSex'){mc.sex=t.value;mc._gh={};mMarkDirty();if(st.view==='sport')render()}
 if(t.id==='spSlow'){mc.slow=+t.value||1}
 if(t.dataset&&t.dataset.mcare){mc.care={ex:$$('input[data-spcare=ex]:checked').map(i=>i.value)};mMarkDirty()}
 if(t.id==='spcmpSel'){st.spCmpId=t.value;render()}
 if(t.id==='spvsave'){try{localStorage.setItem('gvidsave',t.checked?'1':'0')}catch(_){}mMarkDirty()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='spcomment'&&st.spc){st.spc.comment=t.value;mMarkDirty()}});
window.__sport={MSP,MSRC,mPrep,mEval,mGhost,mCtx,mApplyDet,mFppa,mInc,mFlex,mSegV,mUp,mScore,mDrawPhase,mMakeReport,newMotion,mPack,mOpenHist,mLineText};

/* --- 患者さんを選んで保存（お試しで撮ったとき） --- */
function spTrialSave(){openModal('<h2>どの患者さんの記録として保存しますか？</h2><form id="sptform" class="form">'+(st.patients.length?'<label>登録済みの患者さん<select name="pid"><option value="">選んでください</option>'+st.patients.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join('')+'</select></label><p class="or">または</p>':'')+
 '<label>新しい患者さんのお名前<input name="name" autocomplete="off"></label>'+(consentOn()?'<div class="tcons">'+consentFields(null,true)+'</div>':'')+'<div class="macts"><button class="btn pri" type="submit">保存</button><button class="btn" type="button" data-act="closeModal">キャンセル</button></div></form>');
 $('#sptform').onsubmit=async e=>{e.preventDefault();const sb=e.target.querySelector('[type=submit]');if(sb.disabled)return;const fd=new FormData(e.target),pid=fd.get('pid'),name=String(fd.get('name')||'').trim();let p=null;sb.disabled=true;
  try{if(pid)p=st.patients.find(x=>x.id===pid);else if(name){const cs=readConsent(fd,null,true);if(!cs){toast('新しい患者さんは、説明をして同意をもらってから保存してください');sb.disabled=false;return}
    p=Object.assign({id:uid('p'),kind:'patient',name,kana:'',height:null,memo:'',createdAt:new Date().toISOString(),count:0},cs);await Store.savePatient(p);upsertPatient(p)}else{sb.disabled=false;return}}
  catch(err){toast('保存できませんでした：'+msg(err));sb.disabled=false;return}
  st.patient=p;closeModal();try{st.spList=await Store.listSport(p.id)}catch(e){st.spList=[]}await mSave()}}

/* --- 本体の画面とつなぐ（XV：追加機能の画面の登録、window.SPORT：患者さんの画面のボタンと記録） --- */
XV.sport={v:vMotion,after:mSetup,back:()=>st.patient&&st.patient.id?'patient':'home',
 leave:fn=>{const sc=st.spc;if(sc&&(mBusy()||(!sc.saved&&Object.keys(sc.clips).length))){confirmBox(mBusy()?'解析を中止して、前の画面に戻りますか？':'解析した動画の結果は消えます。前の画面に戻りますか？','戻る',async()=>{if(mCancel)mCancel.stop=true;fn()});return true}return false}};
XV.sres={v:vMotionRes,after:mAfterRes,back:()=>st.spc&&st.spc.fromHistory?'patient':'sport'};
Object.assign(ACT,{spTrialSave:()=>spTrialSave()});
{const o=ACT.openPatient;ACT.openPatient=async b=>{st.spList=[];st.spListErr='';const p=st.patients.find(x=>x.id===(b&&b.dataset&&b.dataset.id));if(p)mLoadList(p);return o(b)}}
{const o=ACT.rep;ACT.rep=b=>{if(st.repKind==='sport'){st.repPhoto=b.dataset.p==='1';return mOpenReport()}return o(b)}}
{const o=ACT.shareReport;ACT.shareReport=async b=>{if(st.repKind!=='sport')return o(b);if(!st.report)return;const blob=await new Promise(r=>st.report.toBlob(r,'image/jpeg',0.92)),file=new File([blob],repName(),{type:'image/jpeg'});
 try{if(navigator.canShare&&!navigator.canShare({files:[file]}))throw new Error('x');await navigator.share({files:[file],title:'動作比較レポート'})}catch(e){if(!(e&&e.name==='AbortError'))toast('この画面からは共有できませんでした。画像を長押しして保存してください')}}}
{const _rn=repName;repName=function(){if(st.repKind==='sport'&&st.spc){const d=new Date(st.spc.date);return '動作比較_'+(st.patient&&st.patient.id?st.patient.name+'_':'')+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.jpg'}return _rn()}}
let spRz=0;window.addEventListener('resize',()=>{clearTimeout(spRz);spRz=setTimeout(()=>{if(st.view==='sport')mSetup();if(st.view==='sres')mAfterRes()},220)});
{const css=document.createElement('style');css.textContent='/* 動作比較（トップ選手と比べる） */\n.spsports{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0}\n.spk{appearance:none;text-align:left;background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:14px 16px;font:inherit;color:inherit;cursor:pointer;display:flex;flex-direction:column;gap:2px;min-height:96px}\n.spk b{font-size:17px}.spk small{color:var(--mut);font-size:13px;align-self:flex-start;text-align:left}.spk small.mv{color:var(--gd);margin-top:auto}\n.spk.on{border-color:var(--gd);background:var(--soft)}\n.spopts{display:flex;flex-wrap:wrap;gap:10px 16px;margin:12px 0}\n.spopts label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--mut)}.spopts select{width:auto;min-width:200px;color:var(--ink)}\n.spphs{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}\n.spph{appearance:none;font:inherit;color:inherit;background:var(--bg);border:1.5px solid var(--line);border-radius:12px;padding:6px 12px;cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;min-height:48px;text-align:left}\n.spph b{font-size:14px}.spph small{font-size:12px;color:var(--mut)}.spph.on{border-color:var(--gd);background:var(--soft)}\n.spset{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-top:8px}.spset .note{flex:1 1 220px;margin:0}\n.spkeys{grid-template-columns:repeat(auto-fill,minmax(250px,1fr));align-items:start}\n.spfc{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:2px}.spfc li{display:flex;align-items:baseline;gap:8px;font-size:14px;color:var(--ink)}.spfc li span{flex:1;text-align:left}.spfc li b{font-size:16px}.spfc li small{color:var(--mut);font-size:12px;min-width:6.5em;text-align:right}\n.sptab{width:100%;border-collapse:collapse}.sptab td,.sptab th{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}.sptab th{font-size:13px;color:var(--mut);font-weight:500;text-align:left}\n.sptab .r{text-align:right;white-space:nowrap}\n.spsrc{padding-left:1.3em;margin:6px 0 10px}.spsrc li{margin:8px 0;font-size:14px;line-height:1.5}.spsrc small{display:block;color:var(--mut)}.spsrc a{font-size:13px}';document.head.appendChild(css)}
window.SPORT={on:mOn,patientCard:mPatientCard,load:mLoadList};

})();
