import Image from "next/image";
import { redirect } from "next/navigation";
import { Access } from "./Account";
import { learner } from "@/lib/account";
import { remaining } from "@/lib/supabase";
export type EntryProps = { searchParams: Promise<{ next?: string }> };
export async function Entry({
  signup,
  searchParams,
}: { signup: boolean } & EntryProps) {
  const { next } = await searchParams;
  const path =
    typeof next === "string" &&
    /^\/(?:dashboard|account|courses\/[a-z0-9-]+|learn\/[a-z0-9-]+\/m[0-9]+-[0-9]+)$/.test(
      next,
    )
      ? next
      : "/dashboard";
  if (await learner()) redirect(path);
  const places = await remaining();
  return (
    <section className="wrap page">
      <div className="entry panel">
        <div className="entryArt">
          <Image
            alt=""
            src="/trail.webp"
            fill
            priority
            sizes="(max-width: 760px) 100vw, 45vw"
          />
          <div>
            <span className="label">Mettle · Early access</span>
            <h2>
              {signup ? "A place to practise." : "Pick up where you left off."}
            </h2>
            {places !== null && signup && (
              <>
                <p>{places} of 10 tester places left</p>
                <div className="seats" aria-hidden>
                  {Array.from({ length: 10 }, (_, i) => (
                    <i key={i} className={i < 10 - places ? "taken" : ""} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
        <Access signup={signup} places={places} next={path} />
      </div>
    </section>
  );
}
