import { getClientApiUrl } from "@/lib/public-api-cache";
import Link from "next/link";
import styles from "@/components/intern/workspace.module.css";

interface PublicPortfolio {
  slug: string;
  name: string;
  photo: string | null;
  headline: string;
  bio: string;
  internship: {
    track: string;
    startsAt: string;
    endsAt: string;
    status: string;
  } | null;
  verifiedWork: Array<{
    id: string;
    position: number;
    title: string;
    url: string | null;
    liveUrl: string | null;
    documentUrl: string | null;
    verifiedAt: string | null;
  }>;
  badges: Array<{ id: string; title: string; description: string }>;
  additions: Array<{
    id: string;
    category: string;
    title: string;
    subtitle: string;
    url?: string;
    date: string;
    description: string;
  }>;
  certificates: Array<{
    id: string;
    title: string;
    issuedAt: string;
    certificateCode: string;
  }>;
}

export default async function PublicInternPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: PublicPortfolio | null = null;
  try {
    const res = await fetch(
      getClientApiUrl("/api/v1/public/intern-portfolio/" + encodeURIComponent(slug)),
      { cache: "no-store" },
    );
    if (res.ok) {
      data = (await res.json()) as PublicPortfolio;
    }
  } catch {
    data = null;
  }

  if (!data) {
    return (
      <main className={styles.publicPage}>
        <section className={styles.card}>
          <h1>Portfolio unavailable</h1>
          <p>
            This intern portfolio is either private or does not exist.
          </p>
          <Link href="/" className={styles.linkBtn}>
            Return to Axivon Technologies
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.publicPage}>
      <div className={styles.publicWrap}>
        <header className={styles.card}>
          <div className={styles.profileHeader}>
            {data.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.photo}
                alt={data.name}
                className={styles.avatarLg}
              />
            ) : (
              <div className={styles.avatarPlaceholder}>
                {data.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <small className={styles.kicker}>Axivon Verified Intern Portfolio</small>
              <h1>{data.name}</h1>
              {data.headline && <p className={styles.lead}>{data.headline}</p>}
              {data.internship && (
                <p className={styles.metaText}>
                  {data.internship.track} · {data.internship.status}
                </p>
              )}
            </div>
          </div>
          {data.bio && <p className={styles.brief}>{data.bio}</p>}
        </header>

        {data.verifiedWork.length > 0 && (
          <section className={styles.card}>
            <h2>Verified Internship Work</h2>
            {data.verifiedWork.map((w) => (
              <div key={w.id} className={styles.row}>
                <div>
                  <small>Task {w.position} · Verified by Axivon</small>
                  <strong>{w.title}</strong>
                </div>
                <div className={styles.inlineLinks}>
                  {w.url && (
                    <a href={w.url} target="_blank" rel="noreferrer">
                      Repository
                    </a>
                  )}
                  {w.liveUrl && (
                    <a href={w.liveUrl} target="_blank" rel="noreferrer">
                      Live Demo
                    </a>
                  )}
                  {w.documentUrl && (
                    <a href={w.documentUrl} target="_blank" rel="noreferrer">
                      Docs
                    </a>
                  )}
                </div>
              </div>
            ))}
          </section>
        )}

        {data.badges.length > 0 && (
          <section className={styles.card}>
            <h2>Earned Badges</h2>
            <div className={styles.gridCards}>
              {data.badges.map((b) => (
                <div key={b.id} className={styles.miniCard}>
                  <strong>{b.title}</strong>
                  <p>{b.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.additions.length > 0 && (
          <section className={styles.card}>
            <h2>Self-Reported Additions</h2>
            {data.additions.map((a) => (
              <div key={a.id} className={styles.entry}>
                <small>Self-reported · {a.category.replace("_", " ")}</small>
                <strong>{a.title}</strong>
                {a.subtitle && <p>{a.subtitle}</p>}
                {a.description && <p>{a.description}</p>}
                {a.url && (
                  <a href={a.url} target="_blank" rel="noreferrer">
                    View link
                  </a>
                )}
              </div>
            ))}
          </section>
        )}

        {data.certificates.length > 0 && (
          <section className={styles.card}>
            <h2>Issued Credentials</h2>
            {data.certificates.map((c) => (
              <div key={c.id} className={styles.row}>
                <div>
                  <strong>{c.title}</strong>
                  <small>{c.certificateCode}</small>
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
