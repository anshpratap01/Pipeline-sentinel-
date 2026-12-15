'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BandLegend, PrDetail, PrStrip, RunDetail, RunStrip } from '@/components/strips';
import { CheckIcon, CopyIcon, GitHubMark, LogOutIcon, RetryIcon, ShieldMark } from '@/components/icons';
import { riskBand, timeAgo, type AnalysisView, type PredictionView } from '@/lib/types';

interface User {
  username: string;
  avatar_url: string;
  demo?: boolean;
}

interface Repo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  html_url: string;
  description: string | null;
}

type RepoData =
  | { state: 'loading' }
  | { state: 'error'; message: string }
  | { state: 'ready'; predictions: PredictionView[]; analyses: AnalysisView[] };

const byNewest = (a: { createdAt: string }, b: { createdAt: string }) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

/* ------------------------------------------------------------------ page */

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [boot, setBoot] = useState<'loading' | 'ready' | string>('loading');
  const [selected, setSelected] = useState<Repo | null>(null);
  const [filter, setFilter] = useState('');
  const [data, setData] = useState<RepoData>({ state: 'loading' });
  const [open, setOpen] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const userRes = await fetch('/api/user', { credentials: 'include' });
        if (userRes.status === 401) {
          window.location.href = '/';
          return;
        }
        if (!userRes.ok) throw new Error('We could not load your account. Log in again.');
        setUser(await userRes.json());
        const reposRes = await fetch('/api/repos', { credentials: 'include' });
        if (!reposRes.ok) throw new Error('GitHub did not return your repositories. Try again in a moment.');
        const list: Repo[] = await reposRes.json();
        setRepos(list);
        setSelected(list[0] ?? null);
        setBoot('ready');
      } catch (err) {
        setBoot(err instanceof Error ? err.message : 'Something went wrong.');
      }
    })();
  }, []);

  useEffect(() => {
    if (!selected) return;
    let stale = false;
    setData({ state: 'loading' });
    setOpen(null);
    (async () => {
      try {
        const [aRes, pRes] = await Promise.all([
          fetch(`/api/analyses/${selected.id}`, { credentials: 'include' }),
          fetch(`/api/predictions/${selected.id}`, { credentials: 'include' }),
        ]);
        if (!aRes.ok || !pRes.ok) throw new Error();
        const analyses: AnalysisView[] = await aRes.json();
        const predictions: PredictionView[] = await pRes.json();
        if (stale) return;
        setData({
          state: 'ready',
          analyses: analyses.sort(byNewest),
          predictions: predictions.sort((a, b) => b.riskScore - a.riskScore),
        });
      } catch {
        if (!stale) setData({ state: 'error', message: `We could not load the board for ${selected.full_name}.` });
      }
    })();
    return () => {
      stale = true;
    };
  }, [selected, reload]);

  const shown = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? repos.filter((r) => r.full_name.toLowerCase().includes(q)) : repos;
  }, [repos, filter]);

  if (boot === 'loading') return <BootScreen />;
  if (boot !== 'ready') return <BootError message={boot} />;

  return (
    <div className="min-h-screen">
      <TopBar user={user} />
      <div className="mx-auto grid max-w-[1320px] gap-6 px-4 pb-16 pt-2 sm:px-8 lg:grid-cols-[17rem_1fr] lg:gap-10">
        {/* ------------------------------------------------ repositories */}
        <aside aria-label="Repositories" className="lg:sticky lg:top-4 lg:self-start">
          <h2 className="text-[0.78rem] font-bold uppercase tracking-[0.1em] text-ink-faint">Repositories</h2>
          {repos.length > 6 && (
            <label className="mt-3 block">
              <span className="sr-only">Filter repositories</span>
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter by name"
                className="w-full rounded-md border border-rule bg-strip px-3 py-2 text-[0.9rem] placeholder:text-ink-faint focus:border-ink focus:outline-none"
              />
            </label>
          )}
          <ul className="mt-3 max-h-[40vh] space-y-1 overflow-auto pr-1 lg:max-h-[calc(100vh-10rem)]">
            {shown.map((r) => {
              const active = selected?.id === r.id;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(r)}
                    aria-current={active ? 'true' : undefined}
                    className={`w-full rounded-md px-3 py-2 text-left transition-colors ${
                      active ? 'bg-ink text-strip' : 'hover:bg-paper-deep'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{r.name}</span>
                      {r.private && (
                        <span
                          className={`rounded-[3px] border px-1 text-[0.62rem] font-semibold uppercase tracking-[0.08em] ${
                            active ? 'border-strip/50' : 'border-rule text-ink-faint'
                          }`}
                        >
                          Private
                        </span>
                      )}
                    </span>
                    <span className={`block truncate text-[0.76rem] ${active ? 'text-strip/70' : 'text-ink-faint'}`}>
                      {r.full_name.split('/')[0]}
                    </span>
                  </button>
                </li>
              );
            })}
            {shown.length === 0 && (
              <li className="px-3 py-2 text-[0.88rem] text-ink-soft">
                {repos.length ? 'No repository matches that filter.' : 'Your GitHub account has no repositories yet.'}
              </li>
            )}
          </ul>
        </aside>

        {/* ------------------------------------------------------- board */}
        <main className="min-w-0">
          {selected ? (
            <Board
              repo={selected}
              data={data}
              demo={Boolean(user?.demo)}
              open={open}
              setOpen={setOpen}
              onRetry={() => setReload((n) => n + 1)}
            />
          ) : (
            <p className="pt-10 text-ink-soft">Select a repository to open its board.</p>
          )}
        </main>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- top bar */

function TopBar({ user }: { user: User | null }) {
  return (
    <header className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-5 sm:px-8">
      <a href="/" className="flex items-center gap-2.5 no-underline">
        <ShieldMark className="h-7 w-7" />
        <span className="wide hidden text-[1.05rem] font-bold tracking-[-0.01em] sm:inline">Pipeline Sentinel</span>
        {user?.demo && (
          <span className="rounded-[3px] border border-ink px-1.5 py-0.5 text-[0.66rem] font-bold uppercase tracking-[0.1em]">
            Demo board
          </span>
        )}
      </a>
      {user && (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={user.avatar_url} alt="" className="h-8 w-8 rounded-full border border-rule" />
          <span className="hidden font-semibold sm:inline">{user.username}</span>
          <a
            href="/api/auth/logout"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.88rem] text-ink-soft no-underline hover:bg-paper-deep hover:text-ink"
          >
            <LogOutIcon className="h-4 w-4" /> Log out
          </a>
        </div>
      )}
    </header>
  );
}

/* ----------------------------------------------------------------- board */

function Board({
  repo,
  data,
  demo,
  open,
  setOpen,
  onRetry,
}: {
  repo: Repo;
  data: RepoData;
  demo: boolean;
  open: string | null;
  setOpen: (k: string | null) => void;
  onRetry: () => void;
}) {
  const ghUrl = repo.html_url && repo.html_url !== '#' ? repo.html_url : null;
  const now = Date.now();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-ink pb-4">
        <div className="min-w-0">
          <p className="text-[0.85rem] text-ink-faint">{repo.full_name.split('/')[0]} /</p>
          <h1 className="display truncate text-[2rem] font-extrabold leading-tight sm:text-[2.5rem]">{repo.name}</h1>
        </div>
        {ghUrl && (
          <a href={ghUrl} className="inline-flex items-center gap-1.5 text-[0.88rem] underline">
            <GitHubMark className="h-4 w-4" /> Open on GitHub
          </a>
        )}
      </div>

      {data.state === 'loading' && <LoadingRacks />}

      {data.state === 'error' && (
        <div role="alert" className="mt-6 flex flex-wrap items-center gap-4 rounded-md border border-high bg-[#f6e2dc] px-4 py-3 text-[#7a1f18]">
          <p>{data.message}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#7a1f18] px-3 py-1.5 text-[0.88rem] font-semibold hover:bg-[#efd2ca]"
          >
            <RetryIcon className="h-4 w-4" /> Try again
          </button>
        </div>
      )}

      {data.state === 'ready' && (
        <>
          <Summary predictions={data.predictions} analyses={data.analyses} />

          {!demo && data.predictions.length === 0 && data.analyses.length === 0 && <Setup />}

          <Rack
            title="Open pull requests"
            note="Riskiest first. Select a strip to see what the model measured."
            legend
            empty="No open pull requests on this board. When one is opened or updated, its strip lands here."
          >
            {data.predictions.map((p) => {
              const key = `p-${p.id}`;
              return (
                <Slot key={key} id={key} open={open === key} detail={<PrDetail p={p} id={`d-${key}`} />}>
                  <PrStrip
                    p={p}
                    ageLabel={timeAgo(p.createdAt, now)}
                    out={open === key}
                    onSelect={() => setOpen(open === key ? null : key)}
                    controls={`d-${key}`}
                  />
                </Slot>
              );
            })}
          </Rack>

          <Rack
            title="Failed runs"
            note="Newest first. Select a strip to read the root cause next to the job log."
            empty="No failed runs analysed yet. That is good news; when a workflow run fails, its explanation lands here."
          >
            {data.analyses.map((a) => {
              const key = `a-${a.id}`;
              return (
                <Slot key={key} id={key} open={open === key} detail={<RunDetail a={a} id={`d-${key}`} />}>
                  <RunStrip
                    a={a}
                    ageLabel={timeAgo(a.createdAt, now)}
                    out={open === key}
                    onSelect={() => setOpen(open === key ? null : key)}
                    controls={`d-${key}`}
                  />
                </Slot>
              );
            })}
          </Rack>
        </>
      )}
    </div>
  );
}

function Summary({ predictions, analyses }: { predictions: PredictionView[]; analyses: AnalysisView[] }) {
  const high = predictions.filter((p) => riskBand(p.riskScore) === 'high').length;
  const facts: [number, string][] = [
    [predictions.length, predictions.length === 1 ? 'open pull request' : 'open pull requests'],
    [high, 'high risk'],
    [analyses.length, analyses.length === 1 ? 'failed run analysed' : 'failed runs analysed'],
  ];
  return (
    <p className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem] text-ink-soft">
      {facts.map(([n, label]) => (
        <span key={label}>
          <span className="font-mono font-semibold tabular text-ink">{n}</span> {label}
        </span>
      ))}
    </p>
  );
}

function Rack({
  title,
  note,
  legend,
  empty,
  children,
}: {
  title: string;
  note: string;
  legend?: boolean;
  empty: string;
  children: ReactNode[];
}) {
  return (
    <section className="mt-8" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-[1.25rem] font-bold">{title}</h2>
        <p className="text-[0.85rem] text-ink-faint">{note}</p>
      </div>
      <div className="rack on-rack p-3 sm:p-4">
        {legend && children.length > 0 && <BandLegend className="mb-3 px-1" />}
        {children.length ? (
          <ul className="slots">{children}</ul>
        ) : (
          <div className="rounded-[4px] border border-dashed border-rack-line px-5 py-8 text-center text-[0.92rem] text-rack-soft">
            {empty}
          </div>
        )}
      </div>
    </section>
  );
}

function Slot({ id, open, detail, children }: { id: string; open: boolean; detail: ReactNode; children: ReactNode }) {
  return (
    <li id={id} className="slot" data-out={open}>
      {children}
      <div className="unfold" data-open={open}>
        <div>
          <div className="pt-2" hidden={!open}>
            {detail}
          </div>
        </div>
      </div>
    </li>
  );
}

function Setup() {
  const [copied, setCopied] = useState(false);
  const url = typeof window === 'undefined' ? '/api/webhooks/github' : `${window.location.origin}/api/webhooks/github`;
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, [url]);

  return (
    <section className="mt-6 rounded-md border border-ink bg-strip px-5 py-5">
      <h2 className="text-[1.1rem] font-bold">This repository is not sending events yet</h2>
      <p className="mt-1 max-w-[70ch] leading-relaxed text-ink-soft">
        Add a webhook in the repository’s Settings → Webhooks with content type{' '}
        <code className="font-mono text-[0.88em]">application/json</code>, your webhook secret, and the{' '}
        <em>Workflow runs</em> and <em>Pull requests</em> events. The next failed run and new pull requests will appear below.
      </p>
      <div className="mt-4 flex max-w-[44rem] items-stretch overflow-hidden rounded-md border border-ink">
        <code className="min-w-0 flex-1 truncate bg-rack px-3 py-2.5 font-mono text-[0.85rem] text-rack-text">{url}</code>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 bg-ink px-3.5 text-[0.85rem] font-semibold text-strip hover:bg-[#2b2c30]"
        >
          {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy URL'}
        </button>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- empty, load */

function LoadingRacks() {
  return (
    <div aria-busy="true" aria-label="Loading the board" className="mt-8 space-y-8">
      {[3, 2].map((n, i) => (
        <div key={i}>
          <div className="mb-3 h-6 w-48 rounded bg-paper-deep" />
          <div className="rack space-y-2 p-3 sm:p-4">
            {Array.from({ length: n }).map((_, j) => (
              <div key={j} className="h-[62px] animate-pulse rounded-[4px] bg-rack-raised" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BootScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4" aria-busy="true">
      <ShieldMark className="h-10 w-10 animate-pulse" />
      <p className="text-ink-soft">Opening your board…</p>
    </div>
  );
}

function BootError({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <ShieldMark className="h-10 w-10" />
      <p role="alert" className="max-w-md text-[1.05rem]">
        {message}
      </p>
      <div className="flex gap-3">
        <a href="/dashboard" className="rounded-md bg-ink px-4 py-2.5 font-semibold text-strip no-underline">
          Try again
        </a>
        <a href="/" className="rounded-md border border-ink px-4 py-2.5 font-semibold no-underline">
          Back to home
        </a>
      </div>
    </div>
  );
}
