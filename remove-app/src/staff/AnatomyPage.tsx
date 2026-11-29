// からだ図鑑：施術中に患者さんへ見せながら説明する、動く解剖図
import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Pause, Play } from 'lucide-react';
import { ANATOMY, REGION_LABEL, REGION_ORDER, type AnatomyEntry, type Region } from '../anatomy/plates';
import type { Lib } from '../lib/library';
import type { Exercise } from '../data/exercises';
import { AnatomyPlate } from '../components/AnatomyPlate';
import { Chip, Modal } from '../components/ui';
import { ExerciseBody } from '../components/ExerciseView';
import { doseText } from '../lib/util';

export function AnatomyPage({ lib }: { lib: Lib }) {
  const [region, setRegion] = useState<Region | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => (region === 'all' ? ANATOMY : ANATOMY.filter((e) => e.region === region)), [region]);
  const regions = REGION_ORDER.filter((r) => ANATOMY.some((e) => e.region === r));
  const open = openId ? ANATOMY.find((e) => e.id === openId) ?? null : null;

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-serif text-[22px] font-bold text-brand">からだ図鑑</h2>
        <p className="mt-1 text-[13px] text-muted">施術中に、患者さんへ見せながら説明するための動く解剖図です。赤が説明したい筋肉、灰色は反対の働きをする筋肉。筋肉が縮むと太くなる様子と、どこからどこへついているか（起始・停止）が見られます。</p>
      </div>
      <div className="scroll-x -mx-4 flex gap-2 px-4 pb-1">
        <Chip on={region === 'all'} onClick={() => setRegion('all')}>すべて</Chip>
        {regions.map((r) => <Chip key={r} on={region === r} onClick={() => setRegion(r)}>{REGION_LABEL[r]}</Chip>)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((e) => (
          <button key={e.id} type="button" onClick={() => setOpenId(e.id)} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-left hover:border-sage">
            <div className="fig-bg">
              <AnatomyPlate plate={e.plate} labels={false} partners={false} fps={15} className="block aspect-square w-full" startAt={1} />
            </div>
            <div className="p-3">
              <div className="text-[15px] font-bold leading-snug text-ink">{e.name}</div>
              <div className="text-[11px] text-muted">{e.kana}</div>
              <div className="mt-1 text-[12px] text-brand">{REGION_LABEL[e.region]}</div>
            </div>
          </button>
        ))}
      </div>
      <p className="pt-2 text-[12px] text-muted">図と説明は院のオリジナルです。起始・停止・作用は一般的な解剖学の内容、「姿勢・からだとの関係」は院の考え方にもとづく説明です。</p>

      {open && (
        <Detail
          key={open.id}
          entry={open}
          lib={lib}
          onClose={() => setOpenId(null)}
          onMove={(d) => {
            const i = list.findIndex((e) => e.id === open.id);
            const next = list[(i + d + list.length) % list.length];
            setOpenId(next.id);
          }}
          count={list.length}
        />
      )}
    </div>
  );
}

function Detail({ entry: e, lib, onClose, onMove, count }: { entry: AnatomyEntry; lib: Lib; onClose: () => void; onMove: (d: 1 | -1) => void; count: number }) {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [partners, setPartners] = useState(true);
  const [labels, setLabels] = useState(true);
  const [big, setBig] = useState(false);
  const [phase, setPhase] = useState<{ cue?: string; sh: boolean | null }>({ sh: null });
  const [ex, setEx] = useState<Exercise | null>(null);
  const hasPartner = !!e.plate.partners?.length;
  const exercises = e.exercises.map((id) => lib.byId[id]).filter(Boolean);

  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ex) return;
      if (ev.key === 'Escape') onClose();
      if (ev.key === 'ArrowRight') onMove(1);
      if (ev.key === 'ArrowLeft') onMove(-1);
      if (ev.key === ' ') { ev.preventDefault(); setPlaying((p) => !p); }
    };
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [onClose, onMove, ex]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white">
      <header className="safe-t border-b border-line">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2">
          <button type="button" onClick={onClose} className="flex h-10 items-center gap-0.5 rounded-xl pl-1 pr-3 text-[14px] font-bold text-brand hover:bg-brand-50"><ChevronLeft size={20} />一覧</button>
          <div className="min-w-0 flex-1 text-center leading-tight">
            <div className="truncate text-[18px] font-bold text-ink">{e.name}</div>
            <div className="text-[11px] text-muted">{e.kana}</div>
          </div>
          {count > 1 && (
            <div className="flex">
              <button type="button" aria-label="前の筋肉" onClick={() => onMove(-1)} className="grid h-10 w-10 place-items-center rounded-full text-brand hover:bg-brand-50"><ChevronLeft size={22} /></button>
              <button type="button" aria-label="次の筋肉" onClick={() => onMove(1)} className="grid h-10 w-10 place-items-center rounded-full text-brand hover:bg-brand-50"><ChevronRight size={22} /></button>
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className={`mx-auto max-w-5xl px-4 pb-10 pt-3 ${big ? '' : 'lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8'}`}>
          <div>
            <div className="fig-bg overflow-hidden rounded-3xl border border-line">
              <AnatomyPlate
                plate={e.plate}
                playing={playing}
                speed={speed}
                partners={partners}
                labels={labels}
                onPhase={(cue, sh) => setPhase({ cue, sh })}
                className={`mx-auto block w-full ${big ? 'aspect-square sm:aspect-auto sm:h-[calc(100dvh-230px)]' : 'aspect-square max-h-[58dvh]'}`}
              />
            </div>

            <div className="mt-2 flex min-h-[36px] items-center justify-between gap-2 px-1">
              <span className="text-[16px] font-bold text-ink">{phase.cue ?? e.motionLabel}</span>
              {phase.sh !== null && (
                <span className={`shrink-0 rounded-full px-3 py-1 text-[14px] font-bold ${phase.sh ? 'bg-[#d65a32] text-white' : 'bg-sage-100 text-brand'}`}>{e.name}が{phase.sh ? '縮む' : '伸びる'}</span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? '止める' : '動かす'} className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white hover:bg-brand-700">
                {playing ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <Chip on={speed === 0.5} onClick={() => setSpeed(0.5)}>ゆっくり</Chip>
              <Chip on={speed === 1} onClick={() => setSpeed(1)}>ふつう</Chip>
              <Chip on={labels} onClick={() => setLabels((v) => !v)}>起始・停止</Chip>
              {hasPartner && <Chip on={partners} onClick={() => setPartners((v) => !v)}>反対の筋肉</Chip>}
              <button type="button" onClick={() => setBig((v) => !v)} className="ml-auto flex h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold text-brand hover:bg-brand-50">
                {big ? <><Minimize2 size={16} />説明も出す</> : <><Maximize2 size={16} />図だけ大きく</>}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#d65a32]" />{e.name}</span>
              {hasPartner && partners && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-[#a9a69c] opacity-70" />{e.partner}（反対の働き）</span>}
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border border-[#b3a685] bg-[#efe8d8]" />骨</span>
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
              </dl>
              <div className="rounded-2xl bg-beige-50 p-4">
                <div className="mb-1.5 text-[13px] font-bold text-gold-700">姿勢・からだとの関係</div>
                <ul className="space-y-1.5 text-[14px] leading-relaxed">
                  {e.posture.map((t) => <li key={t} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />{t}</li>)}
                </ul>
              </div>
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
      </div>

      <Modal open={!!ex} onClose={() => setEx(null)} title={ex?.name}>
        {ex && <ExerciseBody ex={ex} doseLine={`標準：${doseText(ex.dose)}`} />}
      </Modal>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3 px-4 py-2.5">
      <dt className="w-[4.5em] shrink-0 font-bold text-brand">{k}</dt>
      <dd className="min-w-0">{v}</dd>
    </div>
  );
}
