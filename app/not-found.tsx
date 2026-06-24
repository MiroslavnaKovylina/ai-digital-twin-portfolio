import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="section portfolio" aria-labelledby="not-found-title">
        <div className="portfolioPanel">
          <p className="eyebrow">404</p>
          <h1 id="not-found-title">This page is not available.</h1>
          <p>
            The portfolio page you are looking for may have moved or does not exist.
          </p>
          <Link className="button primary" href="/">
            Back Home
          </Link>
        </div>
      </section>
    </main>
  );
}
