'use client';

import { useState } from 'react';
import { BandLegend, PrDetail, PrStrip, RunDetail, RunStrip } from './strips';
import type { AnalysisView, PredictionView } from '@/lib/types';

export interface BayEntry {
  kind: 'pr' | 'run';
  key: string;
  age: string;
  pr?: PredictionView;
  run?: AnalysisView;
}

export interface Bay {
  repo: string;
  entries: BayEntry[];
}

/** The landing page's live rack: one labelled bay per demo repository, strips you can pull out to read. */
export function StripBay({ bays, initial }: { bays: Bay[]; initial: string | null }) {
  const [open, setOpen] = useState<string | null>(initial);
  const all = bays.flatMap((b) => b.entries);
  const prs = all.filter((e) => e.kind === 'pr').length;
  const runs = all.length - prs;

  return (
    <div className="rack on-rack p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-1 pb-3">
        <p className="text-[0.8rem] text-rack-soft">
          <span className="font-semibold text-rack-text">Demo board</span>{' '}
          <span className="rounded-[3px] border border-rack-soft px-1 text-[0.66rem] font-semibold uppercase tracking-[0.08em]">
            Sample data
          </span>{' '}
          · {prs} open pull requests · {runs} failed runs · select a strip to read it
        </p>
        <BandLegend />
      </div>
      <div className="space-y-4">
        {bays.map((bay) => (
          <section key={bay.repo} aria-label={`Bay ${bay.repo}`}>
            <h3 className="border-b border-rack-line px-1 pb-1.5 font-mono text-[0.78rem] text-rack-soft">{bay.repo}</h3>
            <ul className="slots mt-2">
              {bay.entries.map((e) => {
                const isOpen = open === e.key;
                const detailId = `bay-${e.key}`;
                const toggle = () => setOpen(isOpen ? null : e.key);
                return (
                  <li key={e.key} className="slot" data-out={isOpen}>
                    {e.pr && <PrStrip p={e.pr} ageLabel={e.age} out={isOpen} onSelect={toggle} controls={detailId} />}
                    {e.run && <RunStrip a={e.run} ageLabel={e.age} out={isOpen} onSelect={toggle} controls={detailId} />}
                    <div className="unfold" data-open={isOpen}>
                      <div>
                        <div className="pt-2" hidden={!isOpen}>
                          {e.pr && <PrDetail p={e.pr} id={detailId} />}
                          {e.run && <RunDetail a={e.run} id={detailId} />}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
