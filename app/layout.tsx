import "@fontsource-variable/dm-sans";
import "@fontsource-variable/source-serif-4/standard.css";
import "@fontsource-variable/source-serif-4/standard-italic.css";
import "./globals.css";
import "./account.css";
import { learner } from "@/lib/account";
import "./learning.css";
import "./module.css";
import "./foundations.css";
import "./opportunity.css";
import "./mapping.css";
import "./instructions.css";
import "./prototype.css";
import "./reliability.css";
import "./operation.css";
import "./value.css";
import "./portfolio.css";
import "./analysis.css";
import "./framing.css";
import "./inspection.css";
import "./preparation.css";
import "./findings.css";
import "./comparison.css";
import "./charts.css";
import "./limits.css";
import "./decision.css";
import "./cyber.css";
import "./devices.css";
import "./communication.css";
import "./privacy.css";
import "./cloud.css";
import "./incident.css";
import Link from "next/link";
import { site, policies } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import Header from "@/components/Header";
import { ProgressProvider } from "@/components/Progress";
export const dynamic = "force-dynamic";
export const metadata = {
  metadataBase: site.url,
  title: { default: "Mettle", template: "%s | Mettle" },
  description: site.description,
};
export default async function Root({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await learner();
  return (
    <html lang="en-GB">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <ProgressProvider key={user?.id ?? "guest"} user={user}>
          <Header signedIn={!!user} />
          <main id="main">{children}</main>
        </ProgressProvider>
        <footer>
          <div className="wrap">
            <div className="row">
              <Link className="wordmark" href="/">
                Mettle
              </Link>
              <nav aria-label="Footer">
                <Link href="/courses">Courses</Link>
                <Link href="/resources">Resources</Link>
                <Link href="/about">About</Link>
                <Link href="/support">Contact & support</Link>
              </nav>
            </div>
            <div className="row legal">
              <span>© Mettle</span>
              <nav aria-label="Policies">
                <Analytics />
                {Object.entries(policies).map(([k, [name]]) => (
                  <Link key={k} href={"/policies/" + k}>
                    {name}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
