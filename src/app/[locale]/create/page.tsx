import { expireInterruptedSongStarts } from "@/lib/expire-song-starts";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import CreateWizard from "./CreateWizard";
import type { SongTheme } from "@/types/database";

export const metadata = {
  title: "Create a Song",
  description:
    "Create a personalized AI-generated song for your baby. Choose a theme, add your child's name, and get a unique tune in minutes.",
};

const THEMES: SongTheme[] = ["lullaby", "educational", "fun"];

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  // The ad landing (/escucha) sends the baby's name and the kind of song
  const query = await searchParams;
  const initialName = typeof query.name === "string" ? query.name.trim().slice(0, 100) : "";
  const initialTheme = THEMES.find((th) => th === query.theme);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const locale = await getLocale();
    const prefill = new URLSearchParams();
    if (initialName) prefill.set("name", initialName);
    if (initialTheme) prefill.set("theme", initialTheme);
    const next = prefill.size ? `/create?${prefill}` : "/create";
    redirect(`/${locale}/auth/login?next=${encodeURIComponent(next)}`);
  }

  await expireInterruptedSongStarts(user.id);
  const { data: profile } = await supabase
    .from("profiles")
    .select("credits, total_songs_generated")
    .eq("id", user.id)
    .single();

  return (
    <CreateWizard
      credits={profile?.credits ?? 0}
      totalGenerated={profile?.total_songs_generated ?? 0}
      initialName={initialName}
      initialTheme={initialTheme}
    />
  );
}
