import { headers } from 'next/headers';
import { StripBay, type Bay, type BayEntry } from '@/components/StripBay';
import { PrStrip } from '@/components/strips';
import { ArrowRight, GitHubMark, ShieldMark } from '@/components/icons';
import { demoBoard } from '@/lib/demo';
import { timeAgo } from '@/lib/types';

const REPO_URL = 'https://github.com/anshpratap01/Pipeline-sentinel-';

const ERRORS: Record<string, string> = {
  oauth_not_configured: 'GitHub login is not configured on this server yet. Try the demo instead.',
  oauth_state: 'The login request expired or was tampered with. Please try again.',
  oauth_token: 'GitHub did not return an access token. Please try again.',
  oauth_failed: 'Login with GitHub failed. Please try again.',
};

function boardBays(): { bays: Bay[]; specimen: BayEntry; specimenRepo: string } {
  const now = Date.now();
  const bays: Bay[] = demoBoard().map((b) => ({
    repo: b.repo,
    entries: [
      ...b.analyses.map((a) => ({ kind: 'run' as const, key: a.id, age: timeAgo(a.createdAt, now), run: a })),
      ...[...b.predictions]
        .sort((x, y) => y.riskScore - x.riskScore)
        .map((p) => ({ kind: 'pr' as const, key: p.id, age: timeAgo(p.createdAt, now), pr: p })),
    ],
  }));
  const prs = bays.flatMap((b) => b.entries.filter((e) => e.pr).map((e) => ({ e, repo: b.repo })));
  const top = prs.sort((x, y) => (y.e.pr?.riskScore ?? 0) - (x.e.pr?.riskScore ?? 0))[0];
  return { bays, specimen: top.e, specimenRepo: top.repo.split('/')[1] };
}
const RUN_LINE = [
  { at: 'git push', title: 'Something happens on GitHub', text: 'A workflow run finishes or a pull request opens, and GitHub sends a signed webhook.' },
  { at: 'verify', title: 'The signature is checked', text: 'HMAC-SHA256, compared in constant time. Unsigned or forged deliveries are refused.' },
  { at: 'read · score', title: 'The event is worked', text: 'A failed job’s log goes to Gemini for a root cause and a fix. A pull request is scored by the Random Forest.' },
  { at: 'board', title: 'A strip lands', text: 'The result is filed in that repository’s rack, newest first, ready when you look.' },
];

const SPEC: [string, string][] = [
  ['Sign-in', 'GitHub OAuth 2.0 with a state check against forged logins; sessions in AES-256-GCM encrypted cookies.'],
  ['Webhooks', 'Every delivery verified with HMAC-SHA256 before it is parsed.'],
  ['Failure analysis', 'Google Gemini reads the last 30,000 characters of the failed job’s log and answers with a root cause and a fix.'],
  ['Risk model', 'Random Forest, 100 trees, trained with SMOTE on 573 merged pull requests of the pandas project.'],
  ['Inference', 'Runs inside the app in TypeScript: 5.4 ms mean per prediction, identical to scikit-learn on 302 test inputs.'],
  ['Storage', 'Upstash Redis, so results survive between serverless requests.'],
  ['Hosting', 'One Next.js 15 application on Vercel; no separate Python server.'],
  ['Verification', '17 of 17 functional and security test cases passed.'],
];

export default async function HomePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = error ? (ERRORS[error] ?? 'Something went wrong. Please try again.') : null;
  const h = await headers();
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'pipelinesentinel.vercel.app';
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  const webhookUrl = `${proto}://${host}/api/webhooks/github`;
  const { bays, specimen, specimenRepo } = boardBays();

  return (
    <div className="min-h-screen">
      {/* ------------------------------------------------------------ top bar */}
      <header className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <a href="/" className="flex items-center gap-2.5 no-underline">
          <ShieldMark className="h-7 w-7" />
          <span className="wide text-[1.05rem] font-bold tracking-[-0.01em]">Pipeline Sentinel</span>
        </a>
        <nav className="flex items-center gap-1 text-[0.9rem] sm:gap-2">
          <a href="#how" className="hidden rounded-md px-3 py-2 hover:bg-paper-deep sm:block">
            How it works
          </a>
          <a href={REPO_URL} aria-label="Source on GitHub" className="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-paper-deep">
            <GitHubMark className="h-4 w-4" /> <span className="hidden sm:inline">Source</span>
          </a>
          <a
            href="/api/auth/github"
            className="rounded-md border border-ink px-3.5 py-2 font-semibold hover:bg-ink hover:text-strip"
          >
            Log in
          </a>
        </nav>
      </header>

      <main>
        {/* ------------------------------------------------------------ hero */}
        <section className="mx-auto max-w-[1240px] px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
          <h1 className="display text-[2.2rem] font-extrabold leading-[0.98] sm:text-[3.6rem] lg:text-[4.4rem] xl:text-[4.75rem]">
            <span className="block">Red builds, explained.</span>
            <span className="block">Risky merges, flagged.</span>
          </h1>
          <div className="mt-5 grid gap-5 sm:mt-7 sm:gap-6 lg:grid-cols-[minmax(0,40rem)_auto] lg:items-end lg:justify-between">
            <div>
              <p className="max-w-[40rem] text-[1.08rem] leading-relaxed text-ink-soft">
                Pipeline Sentinel reads every failed GitHub Actions log and tells you why it broke, and scores each pull request’s
                chance of breaking CI before you merge.
              </p>
              {message && (
                <p role="alert" className="mt-5 rounded-md border border-high bg-[#f6e2dc] px-4 py-3 text-[0.9rem] text-[#7a1f18]">
                  {message}
                </p>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  id="cta-demo"
                  href="/api/auth/demo"
                  className="group inline-flex items-center gap-2 rounded-md bg-ink px-5 py-3 font-semibold text-strip no-underline shadow-[0_8px_18px_-10px_rgb(22_23_26/0.7)] hover:bg-[#2b2c30]"
                >
                  Try the live demo
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 " />
                </a>
                <a
                  href="/api/auth/github"
                  className="inline-flex items-center gap-2 rounded-md border border-ink px-5 py-3 font-semibold no-underline hover:bg-paper-deep"
                >
                  <GitHubMark className="h-4 w-4" /> <span className="sm:hidden">GitHub</span><span className="hidden sm:inline">Log in with GitHub</span>
                </a>
              </div>
              <p className="mt-3 hidden text-[0.82rem] text-ink-faint sm:block">The demo opens two sample repositories. No account needed.</p>
            </div>
          </div>

          <div id="board" className="mt-6 sm:mt-10">
            <StripBay bays={bays} initial={bays[0]?.entries[0]?.key ?? null} />
          </div>
        </section>

        {/* -------------------------------------------------------- run line */}
        <section id="how" className="border-y border-rule bg-paper-deep">
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
            <h2 className="display max-w-[22ch] text-[2rem] font-bold leading-tight sm:text-[2.6rem]">
              From a push to a strip on your board, in one pass.
            </h2>
            <ol className="relative mt-12 grid gap-10 md:grid-cols-4 md:gap-6">
              {/* the ruler the stations sit on */}
              <div aria-hidden className="absolute left-0 right-0 top-[7px] hidden h-px bg-ink md:block" />
              <div
                aria-hidden
                className="absolute left-0 right-0 top-[3px] hidden h-[9px] md:block"
                style={{
                  backgroundImage: 'linear-gradient(to right, var(--color-ink) 1px, transparent 1px)',
                  backgroundSize: '24px 9px',
                  opacity: 0.35,
                }}
              />
              {RUN_LINE.map((s) => (
                <li key={s.at} className="relative border-l border-ink pb-1 pl-6 md:border-l-0 md:pb-0 md:pl-0">
                  <span aria-hidden className="absolute -left-[8px] top-0 block h-[15px] w-[15px] rounded-full border-2 border-ink bg-paper md:relative md:left-0" />
                  <h3 className="text-[1.08rem] font-bold md:mt-4">{s.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* -------------------------------------------------------- specimen */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.6fr] lg:items-start">
            <div>
              <h2 className="display text-[2rem] font-bold leading-tight sm:text-[2.6rem]">Read a strip at a glance.</h2>
              <p className="mt-4 max-w-[38ch] text-[1rem] leading-relaxed text-ink-soft">
                Every pull request gets one strip. The holder’s colour is its risk band and nothing else, so a red holder means
                look here first. Failed runs get red holders too; select one to pull out the explanation and the raw log side by side.
              </p>
            </div>
            <figure>
              {specimen.pr && (
                <div className="rack p-3">
                  <PrStrip p={specimen.pr} repo={specimenRepo} ageLabel={specimen.age} out={false} />
                </div>
              )}
              <figcaption className="mt-3 grid sm:px-[15px] grid-cols-2 gap-x-3 gap-y-4 text-[0.85rem] leading-snug text-ink-soft sm:grid-cols-[6.5rem_1fr_5.5rem_7rem] sm:gap-y-0">
                {[
                  ['Number', 'Pull request and repository.'],
                  ['Change', 'Title, lines added and deleted, files, commits, comments: the facts the model reads.'],
                  ['Age', 'When it was scored.'],
                  ['Risk', 'Probability of failing CI, and its band.'],
                ].map(([k, v]) => (
                  <div key={k} className="border-t border-ink pt-2 sm:px-3 first:sm:pl-3">
                    <span className="block font-semibold text-ink">{k}</span>
                    {v}
                  </div>
                ))}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ---------------------------------------------------- spec sheet */}
        <section className="border-t border-rule">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.6fr]">
            <div>
              <h2 className="display text-[2rem] font-bold leading-tight sm:text-[2.6rem]">Under the hood.</h2>
              <p className="mt-4 max-w-[38ch] text-[1rem] leading-relaxed text-ink-soft">
                The risk score uses metadata only, not the code itself, so treat it as a guide for where to spend review time.
              </p>
            </div>
            <dl className="divide-y divide-rule border-y border-ink">
              {SPEC.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="font-semibold">{k}</dt>
                  <dd className="leading-relaxed text-ink-soft">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ------------------------------------------------------- connect */}
        <section className="border-t border-rule bg-paper-deep">
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
            <h2 className="display text-[2rem] font-bold leading-tight sm:text-[2.6rem]">Connect a repository.</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              <li className="border-t-2 border-ink pt-4">
                <span className="font-mono text-[0.85rem] tabular text-ink-faint">1</span>
                <h3 className="mt-1 text-[1.1rem] font-bold">Log in with GitHub</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">Your repositories appear as bays on the board.</p>
              </li>
              <li className="border-t-2 border-ink pt-4">
                <span className="font-mono text-[0.85rem] tabular text-ink-faint">2</span>
                <h3 className="mt-1 text-[1.1rem] font-bold">Add one webhook</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">
                  In the repository’s Settings → Webhooks, add this URL with content type <code className="font-mono text-[0.88em]">application/json</code>,
                  your webhook secret, and the <em>Workflow runs</em> and <em>Pull requests</em> events.
                </p>
                <code className="mt-3 block break-all rounded-md bg-rack px-3 py-2 font-mono text-[0.8rem] text-rack-text">{webhookUrl}</code>
              </li>
              <li className="border-t-2 border-ink pt-4">
                <span className="font-mono text-[0.85rem] tabular text-ink-faint">3</span>
                <h3 className="mt-1 text-[1.1rem] font-bold">Keep working</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">
                  The next failed run and every new pull request land as strips. Nothing else to install.
                </p>
              </li>
            </ol>
          </div>
        </section>

        {/* --------------------------------------------------------- close */}
        <section className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="rack on-rack flex flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10">
            <h2 className="display max-w-[20ch] text-[1.9rem] font-bold leading-tight text-rack-text sm:text-[2.4rem]">
              See the whole board before you connect anything.
            </h2>
            <a
              href="/api/auth/demo"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-md bg-strip px-5 py-3 font-semibold text-ink no-underline hover:bg-white sm:self-auto"
            >
              Open the demo board
              <ArrowRight className="h-4 w-4 transition-transform duration-300 " />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-5 py-8 text-[0.88rem] text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-3">
            <ShieldMark className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
            <p>
              <span className="font-semibold text-ink">Pipeline Sentinel</span> · built by Ansh Pratap and Amitesh Shukla,
              B.Tech CSE (AI &amp; ML), NIET Greater Noida.
            </p>
          </div>
          <div className="flex gap-5">
            <a href={REPO_URL} className="inline-flex items-center gap-1.5 underline">
              <GitHubMark className="h-4 w-4" /> Source on GitHub
            </a>
            <a href="/api/health" className="underline">
              Service status
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
