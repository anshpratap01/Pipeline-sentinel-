const ERRORS: Record<string, string> = {
  oauth_not_configured: 'GitHub login is not configured on this server yet. Try the demo instead.',
  oauth_state: 'The login request expired or was tampered with. Please try again.',
  oauth_token: 'GitHub did not return an access token. Please try again.',
  oauth_failed: 'Login with GitHub failed. Please try again.',
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const message = error ? ERRORS[error] ?? 'Something went wrong. Please try again.' : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-900 text-white p-4">
      <div className="text-center p-8 bg-gray-800 rounded-xl shadow-2xl max-w-xl">
        <h1 className="text-4xl font-bold mb-2 text-cyan-400">🛡️ Pipeline Sentinel</h1>
        <p className="text-lg mb-8 text-gray-300">
          Predict CI/CD failures before they happen. Analyze errors in seconds.
        </p>
        {message && (
          <p role="alert" className="mb-6 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {message}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/api/auth/github"
            className="inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105"
          >
            Login with GitHub
          </a>
          <a
            href="/api/auth/demo"
            className="inline-block border border-cyan-500 text-cyan-300 hover:bg-gray-700 font-bold py-3 px-8 rounded-lg transition-transform transform hover:scale-105"
          >
            Try the demo
          </a>
        </div>
        <p className="mt-4 text-sm text-gray-500">The demo uses sample data and needs no GitHub account.</p>
      </div>
    </main>
  );
}
