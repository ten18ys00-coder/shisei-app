/* 姿勢分析アプリ：学習機能
 * 週1回の予定タスクがネットから新しい情報（判定の基準値・セルフケア・説明文・商品・論文）を集めて
 * Supabase の app_knowledge 表に「確認待ち」として入れる。管理者（ほさか整骨院）がアプリの「学習」画面で
 * 反映する・しないを決め、反映したものは全院のアプリ（お試し版も）が起動時に読み込んで使う。
 * tools/inject_motion.py で本体スクリプトの中に入れる。 */
(function(){
'use strict';
if(typeof st==='undefined'||typeof XV!=='object')return;
const LS='shisei_know_v1',KINDL={norm:'判定の基準値',exercise:'セルフケア・運動',text:'説明文・見る場所',product:'商品の情報',paper:'論文'};
const K=()=>window.MOTION&&MOTION.K;
const num=v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<10000;
const str=(v,n)=>typeof v==='string'&&v.trim().length>0&&v.length<=(n||2000);
const AGES=['10代以下','20代','30代','40代','50代','60代','70代','80代以上'];
const isAdmin=()=>{try{return !isDemo()&&Store.mode==='cloud'&&!!(CL.clinic&&CL.clinic.is_admin)}catch(e){return false}};

/* ---- 反映できる形かを確かめる（おかしな値が入っても、アプリの判定が壊れないように） ---- */
function okPayload(r){const p=r&&r.payload||{},k=K();try{switch(r.kind){
 case 'norm':
  if(p.table==='CS30')return (p.sex==='m'||p.sex==='f')&&[20,30,40,50,60,70,80].includes(p.age)&&Array.isArray(p.row)&&p.row.length===4&&p.row.every(num)&&p.row.every((v,i,a)=>i===0||v<=a[i-1]);
  if(p.spec==='posture')return str(p.key,40)&&typeof SPEC==='object'&&!!SPEC[p.key]&&!!p.set&&Object.keys(p.set).length>0&&Object.keys(p.set).every(x=>['good','bad'].includes(x)&&num(p.set[x]));
  return !!(k&&k.MS[p.key])&&!!p.set&&Object.keys(p.set).length>0&&Object.keys(p.set).every(x=>['good','bad','ref'].includes(x)&&num(p.set[x]))&&(!p.when||((!p.when.age||AGES.includes(p.when.age))&&(!p.when.sex||['m','f'].includes(p.when.sex))));
 case 'exercise':return str(p.id,30)&&/^[a-zA-Z][a-zA-Z0-9_]*$/.test(p.id)&&str(p.name,60)&&str(p.purpose,160)&&str(p.how,700)&&str(p.dose,80)&&Array.isArray(p.for);
 case 'text':return ['MXT','LOOK','MREF'].includes(p.target)&&str(p.text,1500)&&(p.target==='MREF'?str(p.title,80):str(p.key,40));
 case 'product':return str(p.name,80)&&(p.price==null||p.price===''||str(p.price,30))&&(p.note==null||p.note===''||str(p.note,240))&&(p.tags==null||Array.isArray(p.tags));
 case 'paper':return str(r.title,300)}}catch(e){}return false}

/* ---- 反映ずみの情報をアプリに入れる ---- */
const done=new Set();
function apply(rows){const k=K();let n=0;for(const r of rows||[]){if(!r||done.has(r.id)||!okPayload(r))continue;const p=r.payload;try{
  if(r.kind==='norm'){
   if(p.table==='CS30'){if(!k)continue;k.CS30[p.sex][p.age]=p.row.slice()}
   else if(p.spec==='posture'){Object.assign(SPEC[p.key],p.set)}
   else{if(!k)continue;(k.MSO[p.key]=k.MSO[p.key]||[]).push({when:p.when||null,set:Object.assign({},p.set)})}}
  else if(r.kind==='exercise'){if(!EX[p.id])EX[p.id]=[p.name,p.purpose,p.how,p.dose];(p.for||[]).forEach(key=>{const M=k&&k.MS[key];if(M){M.ex=M.ex||[];if(!M.ex.includes(p.id))M.ex.push(p.id)}})}
  else if(r.kind==='text'){
   if(p.target==='MXT'){if(!k)continue;k.MXT[p.key]=p.text}
   else if(p.target==='LOOK'){if(!(window.XTRA&&XTRA.LOOK))continue;XTRA.LOOK[p.key]=p.text}
   else if(p.target==='MREF'){if(!k)continue;if(!k.MREF.some(m=>m[0]===p.title))k.MREF.push([p.title,p.text,Array.isArray(p.tests)?p.tests:[]])}}
  else continue;
  done.add(r.id);n++}catch(e){console.error('learn',e)}}return n}
// 起動したら最新の反映ずみ情報を読み込む。読めない時（電波がない等）だけ、端末に覚えている前回の分を使う
// （元に戻した情報が、古い控えから入ってしまわないように）
const fromCache=()=>{try{const c=JSON.parse(localStorage.getItem(LS)||'[]');if(Array.isArray(c))return apply(c)}catch(e){}return 0};
async function refresh(){let data=null;try{if(CL.init()&&CL.sb){const r=await CL.sb.from('app_knowledge').select('id,kind,target,title,payload,created_at').eq('status','approved').in('kind',['norm','exercise','text']).order('created_at',{ascending:true}).limit(500);if(!r.error&&Array.isArray(r.data))data=r.data}}catch(e){}
 let n;if(data){try{localStorage.setItem(LS,JSON.stringify(data))}catch(e){}n=apply(data)}else n=fromCache();
 if(n&&['mres','result'].includes(st.view))render()}
setTimeout(refresh,300);

/* ---- 管理者の「学習」画面 ---- */
let pend=null;// 確認待ちの件数（ホームの「学習」に出す）
async function countPending(){if(!isAdmin())return;try{const {count}=await CL.sb.from('app_knowledge').select('id',{count:'exact',head:true}).in('status',['pending','info']);pend=count||0;if(st.view==='home')render()}catch(e){}}
let tried=false;setInterval(()=>{if(!tried&&isAdmin()){tried=true;countPending()}},3000);
XV.learnBadge=()=>pend?'<span class="lrn-badge">'+pend+'</span>':'';
async function loadLearn(){st.lrn=Object.assign({tab:'pending'},st.lrn||{},{loading:true,err:''});render();
 try{const {data,error}=await CL.sb.from('app_knowledge').select('*').order('created_at',{ascending:false}).limit(400);if(error)throw error;st.lrn.list=data||[]}catch(e){st.lrn.err=msg(e)}
 st.lrn.loading=false;if(st.view==='learn')render()}
const dt=d=>{try{const x=new Date(d);return x.getFullYear()+'/'+(x.getMonth()+1)+'/'+x.getDate()}catch(e){return ''}};
const jpSex=s=>s==='m'?'男性':s==='f'?'女性':'';
function ruleTxt(set,M){M=M||{};const u=M.u||'',hi=!!M.hi,o=[];if(set.good!=null)o.push('良好 '+set.good+u+(hi?'以上':'以下'));if(set.bad!=null)o.push('注意 '+set.bad+u+(hi?'以上（これより少ないと要改善）':'以下（これより大きいと要改善）'));if(set.ref!=null)o.push('参考 '+set.ref+u);return o.join('・')}
// いまの値 → 提案 を見せる
function diffHtml(r){const p=r.payload||{},k=K();try{
 if(r.kind==='norm'){
  if(p.table==='CS30'){const cur=k&&k.CS30[p.sex]&&k.CS30[p.sex][p.age];return '<p class="lrn-d"><b>CS-30の5段階評価（'+jpSex(p.sex)+'・'+p.age+'代'+(p.age===80?'以上':'')+'）</b><br>いま：評価5〜2の下限 '+(cur?cur.join('・'):'-')+'回<br>提案：'+p.row.join('・')+'回</p>'}
  if(p.spec==='posture'){const S=SPEC[p.key]||{};return '<p class="lrn-d"><b>姿勢：'+esc(S.label||S.name||p.key)+'</b><br>いま：良好 '+S.good+'・要改善 '+S.bad+'<br>提案：'+esc(Object.keys(p.set).map(x=>(x==='good'?'良好 ':'要改善 ')+p.set[x]).join('・'))+'</p>'}
  const M=k&&k.MS[p.key];if(!M)return '';const w=p.when||{};
  // いまの基準：その年代・性別の患者さんで判定した時の値（年代ごとの基準や、すでに反映した分も含む）
  let cur;const keep=st.patient;try{st.patient=Object.assign({},keep||{},{ageBand:w.age||(keep&&keep.ageBand)||'',sex:w.sex||(keep&&keep.sex)||''});cur=k.mSpec(p.key,'')}finally{st.patient=keep}
  return '<p class="lrn-d"><b>'+esc(M.l)+(w.age||w.sex?'（'+[w.age,jpSex(w.sex)].filter(Boolean).join('・')+'）':'')+'</b><br>いま：'+esc(ruleTxt({good:cur.good,bad:cur.bad,ref:cur.ref},M)||'-')+'<br>提案：'+esc(ruleTxt(p.set,M))+'</p>'}
 if(r.kind==='exercise'){const names=(p.for||[]).map(x=>k&&k.MS[x]?k.MS[x].l.replace(/（.*$/,''):x);return '<p class="lrn-d"><b>'+esc(p.name)+'</b>（'+esc(p.dose)+'）<br>'+esc(p.purpose)+'<br><span class="mut">'+esc(p.how)+'</span>'+(names.length?'<br>おすすめする結果：'+esc(names.join('、')):'')+(EX[p.id]?'<br><span class="mut">同じ名前の運動がすでにあるため、すすめる場面だけ追加します</span>':'')+'</p>'}
 if(r.kind==='text'){let cur='';if(p.target==='MXT')cur=k&&k.MXT[p.key]||'';else if(p.target==='LOOK')cur=window.XTRA&&XTRA.LOOK[p.key]||'';
  const where=p.target==='MXT'?'結果の説明：'+((k&&k.MS[p.key]||{}).l||p.key):p.target==='LOOK'?'施術の候補（見る場所）：'+p.key:'判定の根拠：'+p.title;
  return '<p class="lrn-d"><b>'+esc(where)+'</b>'+(cur?'<br>いま：<span class="mut">'+esc(cur)+'</span>':'')+'<br>提案：'+esc(p.text)+'</p>'}
 if(r.kind==='product'){const cur=((CL.clinic&&CL.clinic.settings&&Array.isArray(CL.clinic.settings.products))?CL.clinic.settings.products:(window.XTRA?XTRA.DEF_PRODUCTS:[])).find(x=>x.name===p.name);
  return '<p class="lrn-d"><b>'+esc(p.name)+'</b>'+(cur?'（登録ずみの商品を更新）':'（新しく追加）')+(cur&&cur.price?'<br>いまの値段：'+esc(cur.price):'')+(p.price?'<br>提案の値段：'+esc(p.price):'')+(p.note?'<br>説明：'+esc(p.note):'')+'</p>'}
 if(r.kind==='paper')return '<p class="lrn-d">'+[p.authors,p.journal,p.year].filter(Boolean).map(esc).join('・')+(p.why?'<br><b>院で使えるところ：</b>'+esc(p.why):'')+'</p>'}catch(e){}return ''}
function srcHtml(r){const a=Array.isArray(r.sources)?r.sources:[];const u=x=>/^https?:\/\//.test(x&&x.url||'')?x.url:'';
 return a.length?'<ul class="lrn-src">'+a.slice(0,5).map(x=>'<li>'+(u(x)?'<a href="'+esc(u(x))+'" target="_blank" rel="noopener">'+esc(x.title||x.url)+'</a>':esc(x.title||''))+(x.year?'（'+esc(String(x.year))+'）':'')+'</li>').join('')+'</ul>':''}
function vLearn(){const L=st.lrn||{tab:'pending'},list=L.list||[],T=L.tab;
 const by={pending:list.filter(r=>r.status==='pending'),paper:list.filter(r=>r.kind==='paper'),done:list.filter(r=>['approved','rejected','reverted'].includes(r.status)&&r.kind!=='paper')};
 const unread=by.paper.filter(r=>r.status==='info').length;
 const tabs=[['pending','確認待ち',by.pending.length],['paper','論文',unread],['done','反映ずみ・見送り',0]];
 const card=r=>{const P=r.kind==='paper',ok=okPayload(r);return '<li class="lrn-it'+(P&&r.status==='read'?' read':'')+'"><div class="lrn-h"><span class="chg">'+KINDL[r.kind]+'</span><small class="mut">'+dt(r.created_at)+'</small>'+
   (r.status==='approved'?'<span class="badge b-ok">反映ずみ</span>':r.status==='rejected'?'<span class="badge">見送り</span>':r.status==='reverted'?'<span class="badge b-wn">元に戻した</span>':'')+'</div>'+
   '<b class="lrn-t">'+esc(r.title)+'</b>'+(r.summary?'<p>'+esc(r.summary)+'</p>':'')+diffHtml(r)+srcHtml(r)+(!P&&!ok?'<p class="warn">この提案は形がおかしいため反映できません（見送ってください）</p>':'')+
   '<div class="acts">'+(r.status==='pending'?(ok?'<button class="btn pri" data-act="lrnOk" data-id="'+r.id+'">反映する</button>':'')+'<button class="btn" data-act="lrnNo" data-id="'+r.id+'">反映しない</button>':'')+
   (r.status==='approved'&&r.kind!=='product'?'<button class="btn" data-act="lrnBack" data-id="'+r.id+'">元に戻す</button>':'')+
   (P?(r.status==='info'?'<button class="btn" data-act="lrnRead" data-id="'+r.id+'">読んだ</button>':'<button class="link" data-act="lrnUnread" data-id="'+r.id+'">未読に戻す</button>'):'')+'</div></li>'};
 const cur=T==='paper'?by.paper.slice().sort((a,b)=>(a.status==='info'?0:1)-(b.status==='info'?0:1)):by[T]||[];
 return '<div class="wrap"><div class="crumb"><button class="back" data-act="home">← 患者さん一覧</button></div><h1>学習</h1><p class="lead">週1回、論文や公的なデータ、メーカーの情報から新しいものを集めています。判定の基準・セルフケア・説明文・商品は、先生が「反映する」を押したものだけがアプリに入ります（全院のアプリとお試し版に反映されます）。</p>'+
  '<div class="seg lrn-tabs" role="tablist">'+tabs.map(([k,l,n])=>'<button class="btn'+(T===k?' on':'')+'" role="tab" aria-selected="'+(T===k)+'" data-act="lrnTab" data-t="'+k+'">'+l+(n?' <span class="lrn-badge">'+n+'</span>':'')+'</button>').join('')+'</div>'+
  (L.loading?'<p class="empty">読み込み中…</p>':L.err?'<div class="warn">'+esc(L.err)+'</div>':cur.length?'<ul class="lrn-list">'+cur.map(card).join('')+'</ul>':'<p class="empty">'+(T==='pending'?'確認待ちの提案はありません。次の集める日（週1回）をお待ちください。':T==='paper'?'まだ論文はありません。':'まだありません。')+'</p>')+'</div>'}
async function decide(id,status){const r=(st.lrn&&st.lrn.list||[]).find(x=>x.id===id);if(!r)return;
 try{if(status==='approved'&&r.kind==='product'){const p=r.payload,has=CL.clinic.settings&&Array.isArray(CL.clinic.settings.products),cur=JSON.parse(JSON.stringify(has?CL.clinic.settings.products:(window.XTRA?XTRA.DEF_PRODUCTS:[]))),i=cur.findIndex(x=>x.name===p.name);
   if(i>=0)cur[i]=Object.assign({},cur[i],p.price?{price:p.price}:{},p.note?{note:p.note}:{},Array.isArray(p.tags)&&p.tags.length?{tags:p.tags}:{});
   else cur.push({id:'p'+Math.random().toString(36).slice(2,8),name:p.name,price:p.price||'',note:p.note||'',tags:Array.isArray(p.tags)?p.tags:[]});
   await CL.saveSettings({products:cur})}
  const {error}=await CL.sb.from('app_knowledge').update({status,decided_at:new Date().toISOString()}).eq('id',id);if(error)throw error;
  r.status=status;r.decided_at=new Date().toISOString();if(status==='approved')apply([r]);
  toast(status==='approved'?'反映しました':status==='rejected'?'見送りました':status==='reverted'?'元に戻しました（アプリを開き直すと元の判定になります）':'保存しました');
  if(status!=='read'&&status!=='info')countPending();else{pend=Math.max(0,(pend||0)+(status==='read'?-1:1))}render()}
 catch(e){toast('保存できませんでした：'+msg(e))}}
Object.assign(ACT,{learn:()=>{go('learn');loadLearn()},lrnTab:b=>{st.lrn.tab=b.dataset.t;render()},
 lrnOk:b=>decide(b.dataset.id,'approved'),lrnNo:b=>decide(b.dataset.id,'rejected'),lrnBack:b=>decide(b.dataset.id,'reverted'),
 lrnRead:b=>decide(b.dataset.id,'read'),lrnUnread:b=>decide(b.dataset.id,'info')});
XV.learn={v:vLearn,back:()=>'home'};
const css=document.createElement('style');css.textContent=
 '.lrn-badge{display:inline-block;min-width:1.5em;padding:0 6px;border-radius:99px;background:var(--ng);color:#fff;font-size:12px;font-weight:700;text-align:center;line-height:1.5}'+
 '.lrn-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.lrn-list{list-style:none;margin:0;padding:0;display:grid;gap:12px}'+
 '.lrn-it{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}.lrn-it.read{opacity:.7}.lrn-h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px}'+
 '.lrn-t{display:block;font-size:16px;margin:2px 0 6px}.lrn-it p{margin:6px 0;font-size:14px}.lrn-d{background:var(--soft);border-radius:10px;padding:8px 10px}.lrn-src{margin:6px 0;padding-left:1.2em;font-size:13px}.lrn-src a{color:var(--g2);word-break:break-all}.lrn-it .acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}';
document.head.appendChild(css);
window.LEARN={apply,okPayload,refresh};
})();
