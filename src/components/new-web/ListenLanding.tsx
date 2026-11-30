import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { demosFor, type DemoKind } from "./demos";
import ListenStage from "./ListenStage";
import StickyCta from "./StickyCta";
import landing from "./landing.module.css";
import styles from "./listen.module.css";

/** Ad landing (/escucha): the demo song comes first, then the baby's name. */
export default async function ListenLanding({ locale, kind }: { locale: string; kind: DemoKind }) {
  const t = await getTranslations({ locale, namespace: "listen" });
  const tw = await getTranslations({ locale, namespace: "newWeb" });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("total_songs_generated").eq("id", user.id).maybeSingle()
    : { data: null };
  const returning = (profile?.total_songs_generated ?? 0) > 0;
  const demos = demosFor(locale);

  const steps = [
    { n: "1", title: tw("step1Title"), body: tw("step1Body") },
    { n: "2", title: tw("step2Title"), body: tw("step2Body") },
    { n: "3", title: tw("step3Title"), body: tw("step3Body") },
  ];

  return (
    <div className={landing.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.intro}>
            <p className={landing.eyebrow}>{t("eyebrow")}</p>
            <h1 className={styles.title}>{t("title")}</h1>
            <p className={styles.body}>{t("body", { name: demos.name })}</p>
          </div>
          <ListenStage
            name={demos.name}
            demos={{ cuna: demos.cuna, edu: demos.edu, jugar: demos.jugar }}
            initialKind={kind}
            returning={returning}
          />
        </div>
        <Image src="/new-web/luna.webp" alt="" width={520} height={487} className={styles.moon} priority />
      </section>

      <section className={landing.how}>
        <div className={landing.howInner}>
          <div>
            <h2 className={landing.sectionTitle}>{tw("howTitle")}</h2>
            <Image src="/new-web/caja-musical.webp" alt="" width={495} height={520} className={landing.howArt} />
          </div>
          <ol className={landing.steps}>
            {steps.map((s) => (
              <li key={s.n} className={landing.step}>
                <span className={landing.stepNumber}>{s.n}</span>
                <div>
                  <h3 className={landing.stepTitle}>{s.title}</h3>
                  <p className={landing.stepBody}>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className={landing.howCta}>
            <a href="#baby-name" className={landing.primary}>
              {returning ? tw("ctaReturning") : tw("howCta")}
            </a>
            <p className={landing.note}>{returning ? tw("howNoteReturning") : tw("howNote")}</p>
          </div>
        </div>
      </section>

      <section className={landing.closing}>
        <Image src="/new-web/audifonos.webp" alt="" width={520} height={489} className={landing.closingArt} />
        <h2 className={landing.closingTitle}>{tw("closingTitle")}</h2>
        <a href="#baby-name" className={landing.primary}>
          {tw("closingCta")}
        </a>
      </section>

      <StickyCta targetId="listen-cta" className={landing.sticky} hiddenClassName={landing.stickyHidden}>
        <a href="#baby-name" className={landing.primary}>
          {returning ? tw("ctaReturning") : tw("stickyCta")}
        </a>
      </StickyCta>
    </div>
  );
}
