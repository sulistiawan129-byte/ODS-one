import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabaseServer } from "@/lib/supabaseServer";
import { themeRegistry } from "@/components/themes/registry";
import JavaneseElegantTheme from "@/components/themes/javanese-elegant/JavaneseElegantTheme";
import type { Invitation, InvitationRsvp } from "@/lib/invitations";

export const revalidate = 0;

async function getInvitationData(slug: string) {
  const supabase = supabaseServer();
  const { data: invitation } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!invitation) return null;

  const { data: rsvps } = await supabase
    .from("invitation_rsvps")
    .select("*")
    .eq("invitation_id", invitation.id)
    .order("created_at", { ascending: false });

  return { invitation: invitation as Invitation, rsvps: (rsvps || []) as InvitationRsvp[] };
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const result = await getInvitationData(params.slug);
  if (!result) return {};
  const { invitation } = result;
  const title = `Undangan ${invitation.groom_name} & ${invitation.bride_name}`;
  return {
    title,
    description: `Anda diundang ke acara ${invitation.groom_name} & ${invitation.bride_name}. Silakan buka undangan untuk detail acara dan konfirmasi kehadiran.`,
    // Undangan berisi data tamu pribadi — sengaja tidak diindeks Google.
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: `Anda diundang ke acara ${invitation.groom_name} & ${invitation.bride_name}`,
      images: invitation.cover_photo_url ? [invitation.cover_photo_url] : undefined,
    },
  };
}

export default async function InvitationPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const result = await getInvitationData(params.slug);
  if (!result) notFound();
  const { invitation, rsvps } = result;

  const guestName = typeof searchParams.to === "string" ? decodeURIComponent(searchParams.to) : undefined;
  const ThemeComponent = themeRegistry[invitation.theme] || JavaneseElegantTheme;

  return (
    <>
      {!invitation.is_published && (
        <div className="fixed inset-x-0 top-0 z-[999] bg-amber-400 py-1.5 text-center text-xs font-semibold text-black">
          PRATINJAU — undangan ini belum dipublikasikan, hanya Anda (admin) yang bisa melihatnya
        </div>
      )}
      <ThemeComponent invitation={invitation} initialRsvps={rsvps} guestName={guestName} />
    </>
  );
}
