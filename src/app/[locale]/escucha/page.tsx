import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ListenLanding from "@/components/new-web/ListenLanding";
import type { DemoKind } from "@/components/new-web/demos";

const KINDS: DemoKind[] = ["cuna", "edu", "jugar"];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "listen" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    // Ad landing: the home page is the one search engines should index
    robots: { index: false, follow: true },
  };
}

/** Ad landing. `?c=cuna|edu|jugar` picks the song that plays first, to match the ad. */
export default async function ListenPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { locale } = await params;
  const { c } = await searchParams;
  const kind = KINDS.find((k) => k === c) ?? "cuna";
  return <ListenLanding locale={locale} kind={kind} />;
}
