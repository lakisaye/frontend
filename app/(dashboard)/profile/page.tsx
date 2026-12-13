import { ProfileOrganizations } from "@/features/organizations";
import { AuthorPosts } from "@/features/posts";
import { ProfileProjects } from "@/features/projects";
import { ProfilePage } from "@/features/profiles";
import { ProfileQaCard } from "@/features/qa";
import { ProfileFollowBar } from "@/features/social";

/** Mon profil (/profile) — page privée, éditable. */
export default function MyProfilePage() {
  return <ProfilePage headerExtra={<><ProfileFollowBar /><ProfileQaCard /></>}
    aside={<ProfileOrganizations />}
    extraTabs={[{ value: "posts", label: "Publications", content: <AuthorPosts /> },
      { value: "projects", label: "Projets", content: <ProfileProjects /> }]} />;
}
