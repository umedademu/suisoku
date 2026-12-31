import Link from "next/link";

export default function HokutoPage() {
  return (
    <main className="page-shell">
      <div className="card card-wide">
        <div className="machine-heading-row">
          <Link className="top-page-link" href="/">
            TOP
          </Link>
          <h1 className="title machine-title">スマスロ北斗の拳</h1>
        </div>
      </div>
    </main>
  );
}
