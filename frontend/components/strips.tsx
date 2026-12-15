'use client';

import type { CSSProperties, ReactNode } from 'react';
import { BAND_LABEL, BAND_VAR, percent, riskBand, type AnalysisView, type PredictionView } from '@/lib/types';

/* ---------------------------------------------------------------- holder */

function Holder({ color, out, children }: { color: string; out: boolean; children: ReactNode }) {
  return (
    <div className="holder" data-out={out} style={{ '--holder': color } as CSSProperties}>
      {children}
    </div>
  );
}

/* --------------------------------------------------------- strip shells */

// Phones: callsign and stamp share the first row, the title gets the full second row.
const stripGrid = 'strip grid w-full items-stretch text-left grid-cols-[1fr_auto] sm:grid-cols-[6.5rem_1fr_5.5rem_7rem]';
const cell = 'sm:border-l sm:border-strip-edge';

function Callsign({ top, main, sub }: { top: string; main: string; sub?: string }) {
  return (
    <div className="col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-2 px-3 pt-2.5 sm:col-auto sm:row-auto sm:flex-col sm:flex-nowrap sm:items-start sm:justify-center sm:gap-0 sm:py-2.5">
      <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-ink-faint">{top}</span>
      <span className="font-mono text-[1.05rem] leading-tight font-semibold tabular">{main}</span>
      {sub && <span className="truncate text-[0.72rem] text-ink-soft">{sub}</span>}
    </div>
  );
}

function Age({ label, iso }: { label: string; iso: string }) {
  return (
    <div className={`hidden items-center px-3 text-[0.8rem] text-ink-soft sm:flex ${cell}`}>
      <time dateTime={iso} title={new Date(iso).toLocaleString()}>
        {label}
      </time>
    </div>
  );
}

/** The stamped box at the end of a strip. */
function Stamp({ color, word, figure }: { color: string; word: string; figure?: string }) {
  return (
    <div className={`col-start-2 row-span-2 row-start-1 flex items-center justify-center px-2.5 py-2 sm:col-auto sm:row-auto sm:row-span-1 ${cell}`}>
      <span
        className="flex w-full min-w-[4.8rem] flex-col items-center rounded-[3px] border-2 px-1.5 py-1 leading-none"
        style={{ borderColor: color, color: 'var(--color-ink)' }}
      >
        {figure && <span className="font-mono text-[1.02rem] font-semibold tabular">{figure}</span>}
        <span className="mt-1 whitespace-nowrap text-[0.64rem] font-bold uppercase tracking-[0.04em] text-ink">
          {word}
        </span>
      </span>
    </div>
  );
}

/* --------------------------------------------------------- pull requests */

export function Metrics({ m }: { m: PredictionView['metrics'] }) {
  if (!m) return null;
  const parts = [`${m.files} file${m.files === 1 ? '' : 's'}`];
  if (m.commits !== undefined) parts.push(`${m.commits} commit${m.commits === 1 ? '' : 's'}`);
  if (m.comments !== undefined) parts.push(`${m.comments} comment${m.comments === 1 ? '' : 's'}`);
  return (
    <span className="font-mono text-[0.74rem] text-ink-soft tabular">
      +{m.added} −{m.deleted} · {parts.join(' · ')}
    </span>
  );
}

export function PrStrip({
  p,
  repo,
  ageLabel,
  out,
  onSelect,
  controls,
}: {
  p: PredictionView;
  repo?: string;
  ageLabel: string;
  out: boolean;
  onSelect?: () => void;
  controls?: string;
}) {
  const band = riskBand(p.riskScore);
  return (
    <Holder color={BAND_VAR[band]} out={out}>
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={controls ? out : undefined}
        aria-controls={controls}
        className={`${stripGrid} cursor-pointer`}
      >
        <Callsign top="PR" main={`#${p.prNumber}`} sub={repo} />
        <div className={`col-start-1 row-start-2 flex min-w-0 flex-col justify-center gap-0.5 px-3 pb-2.5 pt-0.5 sm:col-auto sm:row-auto sm:py-2.5 ${cell}`}>
          <span className="text-[0.95rem] font-semibold leading-snug sm:truncate">{p.prTitle}</span>
          <Metrics m={p.metrics} />
        </div>
        <Age label={ageLabel} iso={p.createdAt} />
        <Stamp color={BAND_VAR[band]} word={`${BAND_LABEL[band]} risk`} figure={percent(p.riskScore)} />
      </button>
    </Holder>
  );
}

export function PrDetail({ p, id }: { p: PredictionView; id?: string }) {
  const band = riskBand(p.riskScore);
  const m = p.metrics;
  const rows: [string, string][] = m
    ? [
        ['Lines added', `${m.added}`],
        ['Lines deleted', `${m.deleted}`],
        ['Files changed', `${m.files}`],
        ['Change size', `${m.added + m.deleted}`],
        ...(m.commits !== undefined ? ([['Commits', `${m.commits}`]] as [string, string][]) : []),
        ...(m.comments !== undefined ? ([['Comments', `${m.comments}`]] as [string, string][]) : []),
      ]
    : [];
  return (
    <div id={id} className="grid gap-px overflow-hidden rounded-[4px] bg-rack-line md:grid-cols-[1.1fr_1fr]">
      <div className="bg-strip px-5 py-4 text-ink">
        <p className="text-[0.95rem] leading-relaxed">
          The model gives this change a <strong>{percent(p.riskScore)}</strong> chance of failing CI:{' '}
          <strong style={{ color: BAND_VAR[band] }}>{BAND_LABEL[band].toLowerCase()} risk</strong>.{' '}
          {band === 'high'
            ? 'Give it a careful review and consider splitting it before merging.'
            : band === 'medium'
              ? 'Review it carefully and run the tests locally before merging.'
              : 'Normal review is enough.'}
        </p>
        <p className="mt-2 text-[0.82rem] leading-relaxed text-ink-soft">
          Scored from the change’s metadata by a 100-tree Random Forest. The score is advice for reviewers; it never blocks a merge.
        </p>
      </div>
      <dl className="grid grid-cols-2 bg-rack-raised px-5 py-4 text-rack-text sm:grid-cols-3">
        {rows.length ? (
          rows.map(([k, v]) => (
            <div key={k} className="border-b border-rack-line py-1.5">
              <dt className="text-[0.7rem] uppercase tracking-[0.08em] text-rack-soft">{k}</dt>
              <dd className="font-mono text-[1rem] tabular">{v}</dd>
            </div>
          ))
        ) : (
          <p className="col-span-full text-[0.85rem] text-rack-soft">The size figures for this pull request were not recorded.</p>
        )}
      </dl>
    </div>
  );
}

/* ----------------------------------------------------------- failed runs */

export function RunStrip({
  a,
  ageLabel,
  out,
  onSelect,
  controls,
}: {
  a: AnalysisView;
  ageLabel: string;
  out: boolean;
  onSelect?: () => void;
  controls?: string;
}) {
  return (
    <Holder color="var(--color-high)" out={out}>
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={controls ? out : undefined}
        aria-controls={controls}
        className={`${stripGrid} cursor-pointer`}
      >
        <Callsign top="Failed run" main={`…${String(a.githubRunId).slice(-5)}`} sub={a.repoFullName.split('/')[1]} />
        <div className={`col-start-1 row-start-2 flex min-w-0 flex-col justify-center gap-0.5 px-3 pb-2.5 pt-0.5 sm:col-auto sm:row-auto sm:py-2.5 ${cell}`}>
          <span className="line-clamp-2 text-[0.92rem] font-semibold leading-snug">{a.conclusion}</span>
        </div>
        <Age label={ageLabel} iso={a.createdAt} />
        <Stamp color="var(--color-high)" word="Failed" figure="CI" />
      </button>
    </Holder>
  );
}

export function RunDetail({ a, id }: { a: AnalysisView; id?: string }) {
  return (
    <div id={id} className="grid gap-px overflow-hidden rounded-[4px] bg-rack-line lg:grid-cols-[1fr_1.15fr]">
      <div className="space-y-4 bg-strip px-5 py-4 text-ink">
        <section>
          <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-ink-faint">Root cause</h4>
          <p className="mt-1 text-[0.95rem] leading-relaxed whitespace-pre-wrap">{a.conclusion}</p>
        </section>
        <section>
          <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.1em] text-ink-faint">Suggested fix</h4>
          <p className="mt-1 text-[0.95rem] leading-relaxed whitespace-pre-wrap">{a.suggestion}</p>
        </section>
        <p className="text-[0.78rem] text-ink-soft">
          Written by Google Gemini from the end of the job log. Check it against the log on the right.
        </p>
      </div>
      <div className="flex min-w-0 flex-col bg-[#1a1d20]">
        <div className="flex items-center justify-between border-b border-rack-line px-4 py-2 text-[0.72rem] uppercase tracking-[0.1em] text-rack-soft">
          <span>Job log · run {a.githubRunId}</span>
          <span>last lines</span>
        </div>
        <pre className="log max-h-72 overflow-auto px-4 py-3 font-mono text-[0.76rem] leading-relaxed text-rack-text">
          <code>{a.rawLog}</code>
        </pre>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- legend */

export function BandLegend({ className = '' }: { className?: string }) {
  const items: [string, string][] = [
    ['var(--color-low)', 'Low ≤ 40%'],
    ['var(--color-mid)', 'Medium 40–70%'],
    ['var(--color-high)', 'High > 70% / failed'],
  ];
  return (
    <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-[0.74rem] text-rack-soft ${className}`}>
      {items.map(([c, l]) => (
        <li key={l} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px]" style={{ background: c }} aria-hidden />
          {l}
        </li>
      ))}
    </ul>
  );
}
