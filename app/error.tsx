"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <section className="section portfolio" aria-labelledby="error-title">
        <div className="portfolioPanel">
          <p className="eyebrow">Something went wrong</p>
          <h1 id="error-title">The page could not load correctly.</h1>
          <p>
            Please try again. If the issue continues, contact Miroslavna directly.
          </p>
          <button className="button primary" type="button" onClick={reset}>
            Try Again
          </button>
        </div>
      </section>
    </main>
  );
}
