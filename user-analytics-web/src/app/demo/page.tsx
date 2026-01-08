import Script from "next/script";

const apiBase =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function DemoPage() {
  return (
    <main className="app-shell">
      <Script src="/tracker.js" strategy="afterInteractive" data-api={apiBase} />
      <header className="header">
        <div>
          <div className="brand">Demo Storefront</div>
          <p className="subtext">
            Click around to generate page_view and click events for the
            dashboard.
          </p>
        </div>
        <nav className="nav-links">
          <a className="nav-pill" href="/">
            Dashboard
          </a>
          <a className="nav-pill" href="/demo">
            Demo page
          </a>
        </nav>
      </header>

      <section className="card demo-hero">
        <span className="demo-pill">New collection</span>
        <h1>Warm textures, calm motion, and bright accents.</h1>
        <p className="subtext">
          This page is designed for interaction. Tap a tile, hit a button, or
          explore the sections to create tracked events.
        </p>
        <div className="nav-links">
          <button className="button" type="button">
            Browse collection
          </button>
          <button className="button button-outline" type="button">
            Build a bundle
          </button>
        </div>
      </section>

      <section className="demo-grid">
        {[
          {
            title: "Canvas Tote",
            copy: "Soft structure with a magnetic clasp and twin pockets.",
          },
          {
            title: "Linen Throw",
            copy: "Breathable weave with a gentle weight and warm tint.",
          },
          {
            title: "Ceramic Set",
            copy: "Three matte-glaze pieces in sunbaked colors.",
          },
        ].map((item) => (
          <div key={item.title} className="demo-card">
            <h3>{item.title}</h3>
            <p className="subtext">{item.copy}</p>
            <div className="nav-links">
              <button className="button" type="button">
                Add to cart
              </button>
              <button className="button button-outline" type="button">
                Details
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="card-title">Pick a path</h2>
        <p className="subtext">
          Each choice is a click event. Try different sequences to see distinct
          session journeys.
        </p>
        <div className="nav-links">
          <button className="nav-pill" type="button">
            Gift guide
          </button>
          <button className="nav-pill" type="button">
            Sustainable picks
          </button>
          <button className="nav-pill" type="button">
            Best sellers
          </button>
          <button className="nav-pill" type="button">
            Studio picks
          </button>
        </div>
      </section>
    </main>
  );
}

