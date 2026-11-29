// からだ図鑑：施術中に患者さんへ見せながら説明する、動く解剖図（筋肉・関節）
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play, Search } from 'lucide-react';
import { REGION_LABEL, REGION_ORDER, type AnatomyEntry, type Region } from '../anatomy/plates';
import { MUSCLES } from '../anatomy/index';
import { JOINTS, ROM_SOURCE, type JointEntry } from '../anatomy/joints';
import type { PlateDef } from '../anatomy/engine';
import type { Lib } from '../lib/library';
import type { Exercise } from '../data/exercises';
import { AnatomyPlate } from '../components/AnatomyPlate';
import { Chip, Modal, inputCls } from '../components/ui';
import { ExerciseBody } from '../components/ExerciseView';
import { doseText } from '../lib/util';

type Kind = 'muscle' | 'joint';

export function AnatomyPage({ lib }: { lib: Lib }) {
  const [kind, setKind] = useState<Kind>('muscle');
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const muscles = useMemo(() => {
    const k = q.trim();
    return MUSCLES.filter((e) => (region === 'all' || e.region === region) && (!k || e.name.includes(k) || e.kana.includes(k) || e.plain.includes(k) || e.action.includes(k)));
  }, [region, q]);
  const joints = useMemo(() => JOINTS.filter((j) => region === 'all' || j.region === region), [region]);
  const regions = REGION_ORDER.filter((r) => (kind === 'muscle' ? MUSCLES : JOINTS).some((e) => e.region === r));
  const openMuscle = kind === 'muscle' && openId ? MUSCLES.find((e) => e.id === openId) ?? null : null;
  const openJoint = kind === 'joint' && openId ? JOINTS.find((e) => e.id === openId) ?? null : null;
  const move = (list: { id: string }[]) => (d: 1 | -1) => {
    const i = list.findIndex((e) => e.id === openId);
    setOpenId(list[(i + d + list.length) % list.length].id);
  };

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-serif text-[22px] font-bold text-brand">からだ図鑑</h2>
        <p className="mt-1 text-[13px] text-muted">施術中に、患者さんへ見せながら説明するための動く解剖図です。筋肉は赤が説明したい筋肉、灰色は反対の働きをする筋肉。関節は動く範囲（参考可動域）を角度で見せます。</p>
      </div>
      <div className="flex rounded-xl bg-beige p-1 text-[14px] font-bold">
        {(['muscle', 'joint'] as Kind[]).map((k) => (
          <button key={k} type="button" onClick={() => { setKind(k); setRegion('all'); setOpenId(null); }} className={`flex-1 rounded-lg py-2 ${kind === k ? 'bg-white text-brand shadow-sm' : 'text-muted'}`}>
            {k === 'muscle' ? `筋肉（${MUSCLES.length}）` : `関節（${JOINTS.length}）`}
          </button>
        ))}
      </div>
      {kind === 'muscle' && (
        <label className="relative block">
          <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sage" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="筋肉の名前・よみ・働きで探す（例：ひざ）" />
        </label>
      )}
      <div className="scroll-x -mx-4 flex gap-2 px-4 pb-1">
        <Chip on={region === 'all'} onClick={() => setRegion('all')}>すべて</Chip>
        {regions.map((r) => <Chip key={r} on={region === r} onClick={() => setRegion(r)}>{REGION_LABEL[r]}</Chip>)}
      </div>

      {kind === 'muscle' ? (
        muscles.length === 0 ? <p className="py-10 text-center text-[14px] text-muted">見つかりませんでした。別の言葉で探してみてください。</p> : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {muscles.map((e) => <Card key={e.id} plate={e.plate} title={e.name} sub={e.kana} tag={REGION_LABEL[e.region]} onOpen={() => setOpenId(e.id)} />)}
          </div>
        )
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {joints.map((j) => <Card key={j.id} plate={j.moves.find((m) => m.plate)!.plate!} title={j.name} sub={`動き ${j.moves.length}種類`} tag={REGION_LABEL[j.region]} onOpen={() => setOpenId(j.id)} />)}
        </div>
      )}
      <p className="pt-2 text-[12px] text-muted">図と説明は院のオリジナルです。起始・停止・作用は一般的な解剖学の内容、「姿勢・からだとの関係」は院の考え方にもとづく説明です。{ROM_SOURCE}。</p>

      {openMuscle && <MuscleDetail key={openMuscle.id} entry={openMuscle} lib={lib} onClose={() => setOpenId(null)} onMove={move(muscles)} count={muscles.length} />}
      {openJoint && <JointDetail key={openJoint.id} joint={openJoint} onClose={() => setOpenId(null)} onMove={move(joints)} count={joints.length} />}
    </div>
  );
}

function Card({ plate, title, sub, tag, onOpen }: { plate: PlateDef; title: string; sub: string; tag: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-left hover:border-sage">
      <div className="fig-bg"><AnatomyPlate plate={plate} labels={false} partners={false} fps={15} className="block aspect-square w-full" startAt={1} /></div>
      <div className="p-3">
        <div className="text-[15px] font-bold leading-snug text-ink">{title}</div>
        <div className="text-[11px] text-muted">{sub}</div>
        <div className="mt-1 text-[12px] text-brand">{tag}</div>
      </div>
    </button>
  );
}

/** 図鑑の詳細画面の枠（見出し・前後への移動・キー操作） */
function Shell({ title, sub, onClose, onMove, count, onSpace, children }: { title: string; sub: string; onClose: () => void; onMove: (d: 1 | -1) => void; count: number; onSpace: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (ev.key === 'Escape') onClose();
      if (ev.key === 'ArrowRight') onMove(1);
      if (ev.key === 'ArrowLeft') onMove(-1);
      if (ev.key === ' ') { ev.preventDefault(); onSpace(); }
    };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose, onMove, onSpace]);
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white">
      <header className="safe-t border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2">
          <button type="button" onClick={onClose} className="flex h-10 items-center gap-0.5 rounded-xl pl-1 pr-3 text-[14px] font-bold text-brand hover:bg-brand-50"><ChevronLeft size={20} />一覧</button>
          <div className="min-w-0 flex-1 text-center leading-tight">
            <div className="truncate text-[18px] font-bold text-ink">{title}</div>
            <div className="text-[11px] text-muted">{sub}</div>
          </div>
          {count > 1 && (
            <div className="flex">
              <button type="button" aria-label="前へ" onClick={() => onMove(-1)} className="grid h-10 w-10 place-items-center rounded-full text-brand hover:bg-brand-50"><ChevronLeft size={22} /></button>
              <button type="button" aria-label="次へ" onClick={() => onMove(1)} className="grid h-10 w-10 place-items-center rounded-full text-brand hover:bg-brand-50"><ChevronRight size={22} /></button>
            </div>
          )}
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

function Stage({ plate, big, playing, speed, partners, labels, phase, onPhase, fallback, showPhase }: { plate: PlateDef; big: boolean; playing: boolean; speed: number; partners?: boolean; labels?: boolean; phase: { cue?: string; sh: boolean | null }; onPhase: (cue: string | undefined, sh: boolean | null) => void; fallback: string; showPhase?: string }) {
  return (
    <>
      <div className="fig-bg overflow-hidden rounded-3xl border border-line">
        <AnatomyPlate plate={plate} playing={playing} speed={speed} partners={partners} labels={labels} onPhase={onPhase} className={`mx-auto block w-full ${big ? 'aspect-square sm:aspect-auto sm:h-[calc(100dvh-230px)]' : 'aspect-square max-h-[58dvh]'}`} />
      </div>
      <div className="mt-2 flex min-h-[36px] items-center justify-between gap-2 px-1">
        <span className="text-[16px] font-bold text-ink">{phase.cue ?? fallback}</span>
        {showPhase && phase.sh !== null && (
          <span className={`shrink-0 rounded-full px-3 py-1 text-[14px] font-bold ${phase.sh ? 'bg-[#d65a32] text-white' : 'bg-sage-100 text-brand'}`}>{showPhase}が{phase.sh ? '縮む' : '伸びる'}</span>
        )}
      </div>
    </>
  );
}

function Controls({ playing, setPlaying, speed, setSpeed, big, setBig, children }: { playing: boolean; setPlaying: (f: (p: boolean) => boolean) => void; speed: number; setSpeed: (n: number) => void; big: boolean; setBig: (f: (b: boolean) => boolean) => void; children?: React.ReactNode }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? '止める' : '動かす'} className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white hover:bg-brand-700">
        {playing ? <Pause size={20} /> : <Play size={20} />}
      </button>
      <Chip on={speed === 0.5} onClick={() => setSpeed(0.5)}>ゆっくり</Chip>
      <Chip on={speed === 1} onClick={() => setSpeed(1)}>ふつう</Chip>
      {children}
      <button type="button" onClick={() => setBig((v) => !v)} className="ml-auto flex h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold text-brand hover:bg-brand-50">
        {big ? <><Minimize2 size={16} />説明も出す</> : <><Maximize2 size={16} />図だけ大きく</>}
      </button>
    </div>
  );
}

function MuscleDetail({ entry: e, lib, onClose, onMove, count }: { entry: AnatomyEntry; lib: Lib; onClose: () => void; onMove: (d: 1 | -1) => void; count: number }) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [partners, setPartners] = useState(true);
  const [labels, setLabels] = useState(true);
  const [big, setBig] = useState(false);
  const [phase, setPhase] = useState<{ cue?: string; sh: boolean | null }>({ sh: null });
  const [ex, setEx] = useState<Exercise | null>(null);
  const hasPartner = !!e.plate.partners?.length;
  const exercises = e.exercises.map((id) => lib.byId[id]).filter(Boolean);
  const viewLabel = e.plate.view === 'front' ? '前から見た図' : e.plate.view === 'back' ? '後ろから見た図' : '横から見た図';

  return (
    <Shell title={e.name} sub={e.kana} onClose={onClose} onMove={onMove} count={count} onSpace={() => setPlaying((p) => !p)}>
      <div className={`mx-auto max-w-5xl px-4 pb-10 pt-3 ${big ? '' : 'lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8'}`}>
        <div>
          <Stage plate={e.plate} big={big} playing={playing} speed={speed} partners={partners} labels={labels} phase={phase} onPhase={(cue, sh) => setPhase({ cue, sh })} fallback={e.motionLabel} showPhase={e.name} />
          <Controls playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} big={big} setBig={setBig}>
            <Chip on={labels} onClick={() => setLabels((v) => !v)}>起始・停止</Chip>
            {hasPartner && <Chip on={partners} onClick={() => setPartners((v) => !v)}>反対の筋肉</Chip>}
          </Controls>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#d65a32]" />{e.name}</span>
            {hasPartner && partners && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#a9a69c] opacity-70" />{e.partner ?? '反対の働きの筋肉'}</span>}
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-[#b3a685] bg-[#efe8d8]" />骨（{viewLabel}）</span>
          </div>
        </div>

        {!big && (
          <div className="mt-5 space-y-4 lg:mt-0">
            <p className="font-serif text-[18px] font-bold leading-relaxed text-brand">{e.plain}</p>
            <dl className="divide-y divide-line overflow-hidden rounded-2xl border border-line text-[14px]">
              <Row k="起始" v={e.origin} />
              <Row k="停止" v={e.insertion} />
              <Row k="作用" v={e.action} />
              <Row k="図の動き" v={e.motionLabel} />
              {e.partner && <Row k="反対の働き" v={e.partner} />}
            </dl>
            {e.posture.length > 0 && (
              <div className="rounded-2xl bg-beige-50 p-4">
                <div className="mb-1.5 text-[13px] font-bold text-gold-700">姿勢・からだとの関係</div>
                <ul className="space-y-1.5 text-[14px] leading-relaxed">
                  {e.posture.map((t) => <li key={t} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{t}</li>)}
                </ul>
              </div>
            )}
            {exercises.length > 0 && (
              <div>
                <div className="mb-1.5 text-[13px] font-bold text-ink">関係する運動（Re:MOVE）</div>
                <div className="flex flex-wrap gap-2">
                  {exercises.map((x) => (
                    <button key={x.id} type="button" onClick={() => setEx(x)} className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-[13px] font-bold text-brand hover:bg-brand-100">{x.name}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Modal open={!!ex} onClose={() => setEx(null)} title={ex?.name}>
        {ex && <ExerciseBody ex={ex} doseLine={`標準：${doseText(ex.dose)}`} />}
      </Modal>
    </Shell>
  );
}

function JointDetail({ joint: j, onClose, onMove, count }: { joint: JointEntry; onClose: () => void; onMove: (d: 1 | -1) => void; count: number }) {
  const first = Math.max(0, j.moves.findIndex((m) => m.plate));
  const [sel, setSel] = useState(first);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [big, setBig] = useState(false);
  const [phase, setPhase] = useState<{ cue?: string; sh: boolean | null }>({ sh: null });
  const m = j.moves[sel];

  return (
    <Shell title={j.name} sub={j.kana} onClose={onClose} onMove={onMove} count={count} onSpace={() => setPlaying((p) => !p)}>
      <div className={`mx-auto max-w-5xl px-4 pb-10 pt-3 ${big ? '' : 'lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8'}`}>
        <div>
          {m.plate ? (
            <Stage key={sel} plate={m.plate} big={big} playing={playing} speed={speed} phase={phase} onPhase={(cue, sh) => setPhase({ cue, sh })} fallback={m.name} />
          ) : (
            <div className="grid aspect-square max-h-[58dvh] w-full place-items-center rounded-3xl border border-dashed border-sage-200 bg-beige-50 p-6 text-center text-[15px] text-muted">{m.note}</div>
          )}
          <div className="scroll-x -mx-4 mt-2 flex gap-2 px-4 pb-1">
            {j.moves.map((x, i) => (
              <Chip key={x.name} on={i === sel} onClick={() => { setSel(i); setPhase({ sh: null }); }}>{x.name}{x.rom ? `　${x.rom}` : ''}</Chip>
            ))}
          </div>
          {m.plate && <Controls playing={playing} setPlaying={setPlaying} speed={speed} setSpeed={setSpeed} big={big} setBig={setBig} />}
        </div>

        {!big && (
          <div className="mt-5 space-y-4 lg:mt-0">
            <p className="font-serif text-[18px] font-bold leading-relaxed text-brand">{j.plain}</p>
            <div className="overflow-hidden rounded-2xl border border-line text-[14px]">
              <div className="flex bg-beige-50 px-4 py-2 text-[12px] font-bold text-muted"><span className="flex-1">動き</span><span className="w-[7em] text-right">参考可動域</span></div>
              {j.moves.map((x, i) => (
                <button key={x.name} type="button" onClick={() => { if (x.plate) { setSel(i); setPhase({ sh: null }); } }} className={`block w-full border-t border-line px-4 py-2.5 text-left ${i === sel ? 'bg-brand-50' : ''}`}>
                  <div className="flex items-baseline gap-2">
                    <span className="flex-1 font-bold text-ink">{x.name}</span>
                    <span className="num w-[7em] shrink-0 text-right font-bold text-brand">{x.rom ?? '—'}</span>
                  </div>
                  {x.note && <div className="mt-0.5 text-[12px] text-muted">{x.note}</div>}
                </button>
              ))}
            </div>
            <p className="text-[12px] leading-relaxed text-muted">参考可動域は年齢・性別・体格による差が大きいため、正常値ではなく目安です。{ROM_SOURCE}。</p>
          </div>
        )}
      </div>
    </Shell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3 px-4 py-2.5">
      <dt className="w-[5em] shrink-0 font-bold text-brand">{k}</dt>
      <dd className="min-w-0">{v}</dd>
    </div>
  );
}
