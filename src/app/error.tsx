"use client";

export default function ErrorPage() {
  return (
    <main className="page narrow">
      <h1>Something stopped working</h1>
      <p className="lead">Reload the page to start again.</p>
      <button className="primary" onClick={() => window.location.reload()}>Reload</button>
    </main>
  );
}
