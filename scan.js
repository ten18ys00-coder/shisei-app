/* 姿勢分析アプリ：患者さんに見せる画面と、結果を渡すQRコード
 * 正面と側面を1画面に並べて見せる（方眼・傾きの線・角度つき）。前回の記録があれば並べて比べられる。
 * QRコードには数字と骨格の点だけを入れる（名前・写真・体重・コメントは入れない）。データはURLの # の後ろに入り、サーバーには送られない・残らない。
 * tools/inject_motion.py で本体スクリプトの中に入れる。 */
(function(){
'use strict';
if(typeof st==='undefined'||typeof XV!=='object')return;
const SCAN_CLINICS=['hosaka'];// 出す院（院の設定 settings.scan が true なら出す・false なら出さない）
const scanOn=()=>{try{if(isDemo())return false;if(Store.mode!=='cloud')return true;const q=CL.clinic;if(!q)return false;const s=(q.settings||{}).scan;return s===false?false:s===true||SCAN_CLINICS.includes(q.code)}catch(e){return false}};
XV.scanOn=scanOn;
XV.scanBtn=c=>scanOn()&&c&&(c.views.front||c.views.right||c.views.left)?'<div class="scanb"><button class="btn pri big" data-act="scanOpen">患者さんに見せる・QRで渡す</button></div>':'';
const S={el:null,mode:'now',photo:true};
const sideOf=c=>c.views.right?'right':c.views.left?'left':null;
/* ---- QRに入れる中身 ---- */
const b36=n=>Math.max(0,Math.min(1295,Math.round(n))).toString(36).padStart(2,'0');
function skel(v,kind){if(!v||!v.lm)return null;const n=v.near||(kind==='right'?'R':'L'),bones=kind==='front'?FRONT_BONES.concat([[8,0],[0,7]]):sideBones(n),ids=[...new Set(bones.flat())],P=ids.map(i=>pt(v,i));const ok=P.filter(Boolean);if(ok.length<4)return null;
 const x0=Math.min(...ok.map(p=>p.x)),x1=Math.max(...ok.map(p=>p.x)),y0=Math.min(...ok.map(p=>p.y)),y1=Math.max(...ok.map(p=>p.y)),k=1200/Math.max(y1-y0,x1-x0,0.01);
 const base=kind==='front'?(mid(pt(v,27),pt(v,28))||mid(pt(v,23),pt(v,24))):(pt(v,SIDE[n].an)||pt(v,SIDE[n].hip));
 window.SCAN&&(SCAN.bones[kind==='front'?0:1]=bones.map(b=>ids.indexOf(b[0]).toString(36)+ids.indexOf(b[1]).toString(36)).join(''));// 骨のつなぎ方は view.html と同じ（テストで確認）
 return [P.map(p=>p?b36((p.x-x0)*k)+b36((p.y-y0)*k):'zzzz').join(''),base?Math.round((base.x-x0)*k):-1]}
function payload(c){const A=analyze(c),d=new Date(c.date),sk=sideOf(c),sel=careSel(c,careFrom(A)),n=v=>v==null?-1:v;
 return [1,d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),PROFILE.name||'',PROFILE.tel||'',[A.sc.total,A.sc.front,A.sc.side,A.sc.rot].map(n),A.type?A.type.name:'',
  A.findings.slice(0,3).map(r=>[{front:0,right:1,left:2}[r.vk]??3,r.dir,Math.round(Math.abs(r.val)*10),{ok:0,wn:1,ng:2}[r.st]]),sel.ex.filter(id=>EX[id]).slice(0,3).map(id=>[EX[id][0],EX[id][3]]),
  c.views.front?skel(c.views.front,'front'):null,sk?[sk==='right'?1:2].concat(skel(c.views[sk],sk)||[]):null]}
// 日本語1文字を2バイトにまとめて、QRを粗く（読み取りやすく）する。view.html の unpack と対
function pack(t){let o='';for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);if(c<128){o+=String.fromCharCode(c);continue}const v=c>=0x3000&&c<0xA000?c-0x3000:c>=0xFF00&&c<0xFFF0?c-0xFF00+0x7000:c<0x400?c+0x7100-0:c>=0x2000&&c<0x2B00?c-0x2000+0x7500:0x7000+0x1F;o+=String.fromCharCode(0x80|v>>8,v&255)}return o}
function scanUrl(c){const s=pack(JSON.stringify(payload(c)));return new URL('view.html',location.href.split(/[?#]/)[0]).href+'#'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
let qrP=null;const loadQR=()=>window.qrcode?Promise.resolve():qrP||(qrP=new Promise((ok,ng)=>{const s=document.createElement('script');s.src='qr.js';s.onload=ok;s.onerror=()=>{qrP=null;s.remove();ng(new Error('QRコードの部品を読み込めませんでした。通信を確認してください'))};document.head.appendChild(s)}));
async function drawQR(cv,text,size){await loadQR();const q=window.qrcode(0,'L');q.addData(text,'Byte');q.make();const n=q.getModuleCount(),m=4,dp=Math.max(1,window.devicePixelRatio||1),k=Math.max(1,Math.floor(size*dp/(n+m*2))),W=k*(n+m*2);cv.width=cv.height=W;cv.style.width=cv.style.height=W/dp+'px';const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,W);x.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect((c+m)*k,(r+m)*k,k,k)}
/* ---- 見せる画面 ---- */
function panes(){const c=st.cur,pv=st.pv,sk=sideOf(c);if(S.mode==='now')return [c.views.front&&[c.views.front,'front','正面'],sk&&[c.views[sk],sk,VL[sk]]].filter(Boolean);
 const k=S.mode==='cf'?'front':['right','left'].find(q=>c.views[q]&&pv&&pv.views[q]);return [[pv.views[k],k,'前回 '+fmtDate(pv.date)],[c.views[k],k,'今回 '+fmtDate(c.date)]]}
function paint(){const el=S.el;if(!el)return;const c=st.cur,A=analyze(c),pv=st.pv,PA=pv?analyze(pv):null,ps=panes(),box=el.querySelector('.scpan'),has=ps.some(p=>p[0].canvas);
 box.innerHTML=ps.map(p=>'<figure><canvas></canvas><figcaption>'+esc(p[2])+'</figcaption></figure>').join('');
 const W=Math.floor((box.clientWidth-16-8*(ps.length-1))/ps.length),H=Math.max(120,box.clientHeight-26);
 box.querySelectorAll('canvas').forEach((cv,i)=>{const w=Math.min(W,H*0.8);drawView(fitCanvas(cv,w,H),ps[i][0],ps[i][1],w,H,{crop:true,photo:S.photo,um:1.15})});
 const f=A.findings.slice(0,3),dT=PA&&PA.sc.total!=null&&A.sc.total!=null?A.sc.total-PA.sc.total:null;
 el.querySelector('.scinf').innerHTML='<div class="scsc"><small>総合スコア</small><b class="n">'+(A.sc.total!=null?A.sc.total:'—')+'</b><small>点'+(dT!=null&&S.mode!=='now'?'（前回 '+PA.sc.total+'点）':'')+'</small></div><div class="sctx">'+(A.type?'<b>'+esc(A.type.name)+'</b>':'')+'<ul>'+(f.length?f.map(r=>'<li>'+esc(VL[r.vk]+'：'+r.dir)+' <b class="n">'+f1(Math.abs(r.val))+'°</b></li>').join(''):'<li>大きな偏りは見られませんでした</li>')+'</ul></div>';
 const cf=!!(pv&&pv.views.front&&c.views.front),cs=!!(pv&&['right','left'].some(q=>c.views[q]&&pv.views[q])),b=(m,t)=>'<button class="grx'+(S.mode===m?' on':'')+'" type="button" data-act="scanMode" data-m="'+m+'" aria-pressed="'+(S.mode===m)+'">'+t+'</button>';
 el.querySelector('.scbt').innerHTML=(cf||cs?b('now','今回')+(cf?b('cf','前回と比べる・正面'):'')+(cs?b('cs','前回と比べる・側面'):''):'')+(has?'<button class="grx" type="button" data-act="scanPhoto">'+(S.photo?'骨格だけにする':'写真を出す')+'</button>':'')+'<button class="grx on" type="button" data-act="scanQR">QRで渡す</button>'}
function close(){if(!S.el)return;window.removeEventListener('resize',paint);S.el.remove();S.el=null;document.documentElement.classList.remove('grlock')}
async function open(){close();S.mode='now';const el=document.createElement('div');el.className='grec scan';el.setAttribute('role','dialog');el.setAttribute('aria-label','患者さんに見せる画面');
 el.innerHTML='<div class="grtop"><span><b>姿勢のチェック結果</b></span><button class="grx" type="button" data-act="scanClose">閉じる</button></div><div class="scpan"></div><div class="scinf"></div><div class="scbt"></div><div class="scqr" hidden></div>';
 document.body.appendChild(el);S.el=el;document.documentElement.classList.add('grlock');setTimeout(()=>NAV.arm(),0);window.addEventListener('resize',paint);paint();
 try{await loadPhotos(st.cur);if(st.pv)await loadPhotos(st.pv)}catch(e){}if(S.el===el)paint()}
Object.assign(ACT,{scanOpen:()=>open(),scanClose:()=>close(),scanMode:b=>{S.mode=b.dataset.m;paint()},scanPhoto:()=>{S.photo=!S.photo;paint()},
 scanQR:async()=>{const q=S.el&&S.el.querySelector('.scqr');if(!q)return;q.hidden=false;q.innerHTML='<h2>スマホのカメラで読み取ってください</h2><canvas></canvas><p>今日の結果（点数・骨格の図・気になったポイント・セルフケア）が、ご自分のスマホで見られます。お名前と写真は入っていません。</p><button class="btn big" type="button" data-act="scanQRx">戻る</button>';
  try{await drawQR(q.querySelector('canvas'),scanUrl(st.cur),Math.min(560,window.innerWidth-16,window.innerHeight-260))}catch(e){const c=q.querySelector('canvas');if(c)c.remove();q.querySelector('p').textContent=msg(e)}},
 scanQRx:()=>{const q=S.el&&S.el.querySelector('.scqr');if(q){q.hidden=true;q.innerHTML=''}}});
{const gb=goBack;goBack=function(){if(S.el){const q=S.el.querySelector('.scqr');if(!q.hidden){ACT.scanQRx();setTimeout(()=>NAV.arm(),0)}else close();return}return gb.apply(this,arguments)}}
{const s=document.createElement('style');s.textContent='.scanb{margin:14px 0}.scanb .btn{width:100%}.scan{background:#101a16}.scpan{flex:1;min-height:0;display:flex;gap:8px;justify-content:center;padding:0 8px;overflow:hidden}.scpan figure{margin:0;text-align:center}.scpan canvas{border-radius:12px;display:block}.scpan figcaption{font-size:14px;color:#f4efe3;line-height:26px}'+
 '.scinf{flex:none;display:flex;gap:14px;align-items:center;padding:8px 16px;max-width:760px;margin:0 auto;width:100%}.scsc{text-align:center;line-height:1.1;flex:none}.scsc b{display:block;font-size:46px}.sctx>b{font-size:17px;color:#e6c98d}.sctx ul{margin:4px 0 0;padding-left:1.1em;font-size:15px;line-height:1.5}'+
 '.scbt{flex:none;display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px max(14px,env(safe-area-inset-bottom))}.scbt .grx.on{background:#fff;color:#101a16}.scqr{position:absolute;inset:0;background:#fff;color:#1b2420;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px 8px;text-align:center}.scqr[hidden]{display:none}.scqr h2{font-size:20px;margin:0}.scqr p{max-width:420px;margin:0;font-size:15px}.scqr .btn{background:#fff;color:#1b2420}';document.head.appendChild(s)}
window.SCAN={url:scanUrl,payload,bones:[]};
})();
