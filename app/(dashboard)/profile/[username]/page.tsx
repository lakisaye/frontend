import { Suspense } from "react";
import type { Metadata } from "next";

import { profileMetadata } from "@/lib/seo/pages";

import { ProfileOrganizations } from "@/features/organizations";
import { AuthorPosts } from "@/features/posts";
import { ProfileProjects } from "@/features/projects";
import { ProfilePage } from "@/features/profiles";
import { ProfileQaCard } from "@/features/qa";
import { ProfileFollowBar } from "@/features/social";
import { ProfileSkeleton } from "@/features/profiles/components/ProfilePage";

/** Carte de lien (WhatsApp, LinkedIn, X…) construite depuis le contenu public. */
export async function generateMetadata(props: PageProps<"/profile/[username]">): Promise<Metadata> {
  const { username } = await props.params;
  return profileMetadata(decodeURIComponent(username));
}

/** Profil public d'un membre (/profile/[username]) — lisible sans être connecté. */
export default function PublicProfilePage(props: PageProps<"/profile/[username]">) {
  // L'URL n'est connue qu'à la requête : lecture sous Suspense, squelette affiché tout de suite.
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ResolvedProfile params={props.params} />
    </Suspense>
  );
}

async function ResolvedProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfilePage headerExtra={<><ProfileFollowBar username={decodeURIComponent(username)} /><ProfileQaCard username={decodeURIComponent(username)} /></>}
    key={username} username={decodeURIComponent(username)}
    aside={<ProfileOrganizations username={decodeURIComponent(username)} />}
    extraTabs={[{ value: "posts", label: "Publications", content: <AuthorPosts username={decodeURIComponent(username)} /> },
      { value: "projects", label: "Projets", content: <ProfileProjects username={decodeURIComponent(username)} /> }]} />;
}
