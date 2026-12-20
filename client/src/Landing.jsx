import { useState } from "react";
import { Link } from "react-router-dom";
import { Banner, ThemeToggle } from "./Chrome.jsx";
import {
  ActivityIcon,
  ArrowUpRightIcon,
  BrandLogo,
  ClockIcon,
  ModelIcon,
  ScrollIcon,
} from "./components/Icons.jsx";
import { Footer } from "./Legal.jsx";

// Rising glass-tile heights (rows out of 5) across 14 columns:
// left-to-right wave matching the reference — luminous sky blue on the left,
// softer pearl/lavender dip in the center beneath the CTA, stepping upward
// through violet, orchid-pink, and warm coral-peach on the right.
const COLUMNS = [
  { hue: 206, triage: 3, fifo: 2 },
  { hue: 211, triage: 3, fifo: 2 },
  { hue: 216, triage: 2, fifo: 2 },
  { hue: 222, triage: 2, fifo: 2 },
  { hue: 230, triage: 1, fifo: 2 },
  { hue: 240, triage: 1, fifo: 2 },
  { hue: 252, triage: 2, fifo: 2 },
  { hue: 264, triage: 2, fifo: 2 },
  { hue: 274, triage: 3, fifo: 2 },
  { hue: 286, triage: 2, fifo: 2 },
  { hue: 298, triage: 3, fifo: 2 },
  { hue: 314, triage: 4, fifo: 2 },
  { hue: 336, triage: 3, fifo: 2 },
  { hue: 18,  triage: 5, fifo: 2 },
];
const MAX_ROWS = 5;

// Illustrative rows matching the real AURALane worklist pools and cut-offs
// (triage.py: Critical >= 78, Urgent 52–77, Expedited 22–51, Routine < 22;
// Abstention Tray when driving signal is 0.35–0.60).
const SAMPLE_QUEUES = {
  chest: [
    { id: "SAMPLE-CR-014", finding: "Pneumothorax", exam: "CR Chest X-ray", lane: "CRITICAL", label: "Critical", clock: "under 15 min", score: "88.0" },
    { id: "SAMPLE-CR-021", finding: "Edema", exam: "CR Chest X-ray", lane: "URGENT", label: "Urgent", clock: "under 1 hr", score: "64.2" },
    { id: "SAMPLE-CR-008", finding: "Effusion", exam: "CR Chest X-ray", lane: "ABSTAIN", label: "Abstention Tray", clock: "human decides", score: "--" },
    { id: "SAMPLE-CR-033", finding: "Consolidation", exam: "CR Chest X-ray", lane: "EXPEDITED", label: "Expedited", clock: "under 4 hr", score: "38.5" },
    { id: "SAMPLE-CR-042", finding: "Cardiomegaly", exam: "CR Chest X-ray", lane: "ROUTINE", label: "Routine", clock: "scheduled", score: "14.1" },
  ],
  neuro: [
    { id: "SAMPLE-CT-019", finding: "Epidural hemorrhage", exam: "CT Head", lane: "CRITICAL", label: "Critical", clock: "under 15 min", score: "91.4" },
    { id: "SAMPLE-MR-007", finding: "Mass effect (proxy)", exam: "MR Brain (4 seq)", lane: "URGENT", label: "Urgent", clock: "under 1 hr", score: "71.8" },
    { id: "SAMPLE-MR-012", finding: "Plausibility check", exam: "MR Brain (4 seq)", lane: "ABSTAIN", label: "Abstention Tray", clock: "human decides", score: "--" },
    { id: "SAMPLE-CT-027", finding: "Subdural hemorrhage", exam: "CT Head", lane: "EXPEDITED", label: "Expedited", clock: "under 4 hr", score: "41.6" },
    { id: "SAMPLE-CT-035", finding: "No high-acuity driver", exam: "CT Head", lane: "ROUTINE", label: "Routine", clock: "scheduled", score: "11.0" },
  ],
};

const PIPELINE = [
  { num: "01", title: "Edge De-ID", sub: "PS3.15 tags & dual-pass OCR masking" },
  { num: "02", title: "HealthImaging", sub: "Lossless HTJ2K & DICOMweb frames" },
  { num: "03", title: "Model Scoring", sub: "Lambda & SageMaker Async" },
  { num: "04", title: "Triage & Audit", sub: "Max-not-sum lanes in DynamoDB" },
  { num: "05", title: "Clinician API", sub: "FastAPI with Cognito RBAC" },
  { num: "06", title: "3D Viewer", sub: "Cornerstone3D & NiiVue in browser" },
];

export default function Landing() {
  const [mode, setMode] = useState("triage");
  const [pool, setPool] = useState("chest");
  const isTriage = mode === "triage";

  return (
    <div className="lp-root">
      <header className="lp-nav">
        <Link to="/" className="lp-brand">
          <BrandLogo size={24} />
          <span>AURALane</span>
        </Link>
        <nav className="lp-nav-links" aria-label="Landing">
          <a href="#overview">Overview</a>
          <a href="#lanes">Lanes</a>
          <a href="#how-it-works">How it works</a>
          <a href="#architecture">Architecture</a>
        </nav>
        <div className="lp-nav-actions">
          <ThemeToggle />
          <Link to="/login" className="lp-pill-outline">Sign in</Link>
          <Link to="/login" className="lp-pill-solid">Get started</Link>
        </div>
      </header>

      <main>
        <section className="lp-hero" aria-labelledby="lp-title">
          <div className="lp-gridlines" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => <span key={i} />)}
          </div>

          <div className="lp-hero-inner">
            <div className="lp-hero-eyebrow">
              <Banner />
            </div>

            <h1 id="lp-title" className="lp-headline">
              <span className="lp-headline-row">
                <span>Sort</span>
                <span className="muted">your queue by</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isTriage}
                  aria-label="Toggle between priority triage sorting and first-in first-out order"
                  className="lp-toggle"
                  onClick={() => setMode((m) => (m === "triage" ? "fifo" : "triage"))}
                >
                  <span className="lp-toggle-knob" />
                </button>
              </span>
              <br />
              <span className="muted">clinical</span>{" "}
              <span>urgency.</span>
            </h1>

            <p className="lp-subhead">
              Decision-support triage for Chest X-ray, Brain MRI, and Head CT.
              A radiologist reads every study.
            </p>

            <div className="lp-cta-row">
              <Link to="/login" className="lp-cta-primary">
                Open reading worklist
                <ArrowUpRightIcon size={16} />
              </Link>
              <Link to="/request-access" className="lp-cta-secondary">
                Request access
              </Link>
            </div>

            <div className="lp-mode-hint" data-mode={mode} aria-live="polite">
              <span className="dot" aria-hidden="true" />
              {isTriage
                ? "Priority-sorted queue · Critical studies surface first (< 15 min clock)"
                : "First-in, first-out queue · Click the switch above to re-sort by urgency"}
            </div>
          </div>

          <div className="lp-mosaic" aria-hidden="true">
            {COLUMNS.map((col, ci) => {
              const active = isTriage ? col.triage : col.fifo;
              return (
                <div className="lp-mosaic-col" key={ci}>
                  {Array.from({ length: MAX_ROWS }, (_, ri) => {
                    const visible = ri < active;
                    // Top tiles softly brighten into translucent frosted glass
                    const distFromTop = active - 1 - ri;
                    const alpha = distFromTop === 0 ? 0.34 : distFromTop === 1 ? 0.52 : 0.72;
                    return (
                      <div
                        key={ri}
                        className={`lp-tile ${visible ? "" : "is-hidden"}`}
                        style={{
                          "--h": col.hue,
                          "--a": alpha,
                          transitionDelay: `${(ci * 18 + ri * 24)}ms`,
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </section>

        <section id="overview" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-kicker">Why re-sort the queue</span>
            <h2 className="lp-section-title">
              A flag <span className="muted">does not shorten waits.</span>
            </h2>
            <p className="lp-section-desc">
              In a prospective RSNA study of 6,696 head CTs, an AI pop-up left critical wait
              time unchanged while active worklist re-sorting shortened it measurably.
            </p>
          </div>
          <div className="lp-stats">
            <div className="lp-stat-card">
              <div className="lp-stat-value">15.75 min</div>
              <div className="lp-stat-label">AI alert flag only</div>
              <div className="lp-stat-note">Unchanged critical wait time when reading order stays FIFO.</div>
            </div>
            <div className="lp-stat-card">
              <div className="lp-stat-value accent">12.01 min</div>
              <div className="lp-stat-label">Active worklist re-sorting</div>
              <div className="lp-stat-note">24% shorter wait time for critical studies in the RSNA cohort.</div>
            </div>
            <div className="lp-stat-card">
              <div className="lp-stat-value">0</div>
              <div className="lp-stat-label">Patient identifiers in cloud</div>
              <div className="lp-stat-note">PS3.15 tag sanitization and dual-pass OCR masking run before upload.</div>
            </div>
          </div>
        </section>

        <section id="lanes" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-kicker">Worklist preview</span>
            <h2 className="lp-section-title">
              Two pools, <span className="muted">never merged.</span>
            </h2>
            <p className="lp-section-desc">
              Chest X-rays and Neuro studies (Brain MRI, Head CT) are ranked separately within
              their own reading pools, with clear written lane names and reading clocks.
            </p>
          </div>

          <div className="lp-preview-window">
            <div className="lp-preview-bar">
              <div className="lp-window-dots" aria-hidden="true"><span /><span /><span /></div>
              <div className="seg seg-sm" role="group" aria-label="Reading pool preview">
                <button type="button" aria-pressed={pool === "chest"} onClick={() => setPool("chest")}>Chest</button>
                <button type="button" aria-pressed={pool === "neuro"} onClick={() => setPool("neuro")}>Neuro</button>
              </div>
              <span className="meta">Illustrative sample · Acuity 0–100</span>
            </div>

            <div className="lp-preview-list">
              {SAMPLE_QUEUES[pool].map((row) => (
                <Link to="/login" key={row.id} className="lp-queue-row">
                  <div className="lp-row-finding">
                    <span className={`dot lane-${row.lane}`} aria-hidden="true" />
                    <div>
                      <div>{row.finding}</div>
                      <div className="lp-row-sub">{row.id}</div>
                    </div>
                  </div>
                  <div className="lp-row-lane">
                    <span>{row.label}</span>
                    <span className="lp-row-clock">{row.clock}</span>
                  </div>
                  <div className="lp-row-exam">{row.exam}</div>
                  <div className="lp-row-score">{row.score}</div>
                  <span className="lp-row-arrow" aria-hidden="true">
                    <ArrowUpRightIcon size={14} />
                  </span>
                </Link>
              ))}
            </div>

            <div className="lp-preview-foot">
              <span className="lp-formula">Acuity = max(signal × urgency) · Abstain on signal 0.35–0.60</span>
              <Link to="/login" className="linklike">Sign in to open the live worklist</Link>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-kicker">How it works</span>
            <h2 className="lp-section-title">
              Designed as a <span className="muted">quiet sidecar.</span>
            </h2>
            <p className="lp-section-desc">
              Hospital PACS and RIS workflows remain untouched. If the cloud link is down,
              radiologists simply continue reading in their usual order.
            </p>
          </div>

          <div className="lp-bento">
            <article className="lp-card">
              <span className="lp-icon-badge"><ScrollIcon size={20} /></span>
              <h3>De-identified first</h3>
              <p>
                DICOM PS3.15 confidentiality stripping removes names, IDs, dates and private tags.
                Two OCR passes blank burned-in text on pixels, and the identity map never leaves the hospital.
              </p>
              <div className="lp-card-tags">
                <span className="lp-mini-tag">PS3.15</span>
                <span className="lp-mini-tag">Dual-pass OCR</span>
                <span className="lp-mini-tag">Pseudonyms only</span>
              </div>
            </article>

            <article className="lp-card">
              <span className="lp-icon-badge"><ModelIcon size={20} /></span>
              <h3>Calibrated triage math</h3>
              <p>
                Each model outputs normalized signals weighted by clinical urgency. Using maximum
                rather than sum keeps secondary errors from artificially inflating a study’s rank.
              </p>
              <div className="lp-card-tags">
                <span className="lp-mini-tag">DenseNet121</span>
                <span className="lp-mini-tag">MONAI SegResNet</span>
                <span className="lp-mini-tag">ICH ViT</span>
              </div>
            </article>

            <article className="lp-card">
              <span className="lp-icon-badge"><ActivityIcon size={20} /></span>
              <h3>Explainable &amp; audited</h3>
              <p>
                Grad-CAM heatmaps and segmentation outlines stay hidden until opened as sanity checks.
                Every verdict, override, draft, and second opinion writes to an append-only audit trail.
              </p>
              <div className="lp-card-tags">
                <span className="lp-mini-tag">On-demand Grad-CAM</span>
                <span className="lp-mini-tag">Append-only audit</span>
                <span className="lp-mini-tag">Human decides</span>
              </div>
            </article>
          </div>
        </section>

        <section id="architecture" className="lp-section">
          <div className="lp-section-head">
            <span className="lp-kicker">Architecture</span>
            <h2 className="lp-section-title">
              End-to-end <span className="muted">cloud pipeline.</span>
            </h2>
            <p className="lp-section-desc">
              Nine audited steps behind six clean port interfaces, switching seamlessly between
              local Docker and AWS in us-east-1.
            </p>
          </div>

          <div className="lp-pipeline">
            {PIPELINE.map((stage) => (
              <div key={stage.num} className="lp-stage">
                <span className="lp-stage-num">{stage.num}</span>
                <div className="lp-stage-title">{stage.title}</div>
                <div className="lp-stage-sub">{stage.sub}</div>
              </div>
            ))}
          </div>

          <div className="lp-arch-notes">
            <span className="chip"><ClockIcon size={14} /> Direct presigned frame streaming</span>
            <span className="chip">Bounded regional prior (GBD 2023)</span>
            <span className="chip">Deterministic report drafts (no LLM)</span>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-closing">
            <h2 className="lp-section-title">
              <span className="muted">Ready to read</span> in order.
            </h2>
            <p className="lp-section-desc">
              Sign in with your radiologist or admin account to open the live reading worklist,
              review the audit trail, or explore the 3D viewers.
            </p>
            <div className="lp-cta-row">
              <Link to="/login" className="lp-cta-primary">
                Sign in to AURALane
                <ArrowUpRightIcon size={16} />
              </Link>
              <Link to="/request-access" className="lp-cta-secondary">
                Create an account
              </Link>
            </div>
            <p className="lp-team-note">
              Team Peanut Butter (NIT Raipur) · Precision Care Challenge 2026 · Public &amp; synthetic datasets only
            </p>
          </div>
        </section>
      </main>

      <div className="lp-foot-wrap">
        <Footer />
      </div>
    </div>
  );
}
