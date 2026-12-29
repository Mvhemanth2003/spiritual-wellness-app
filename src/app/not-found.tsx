import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page narrow">
      <h1>This page doesn't exist</h1>
      <p className="lead">The link may be old or mistyped.</p>
      <Link className="primary" href="/">Go to Shlokya</Link>
    </main>
  );
}
