import { ProfileOrganizations } from "@/features/organizations";
import { AuthorPosts } from "@/features/posts";
import { ProfilePage } from "@/features/profiles";
import { ProfileFollowBar } from "@/features/social";

/** Mon profil (/profile) — page privée, éditable. */
export default function MyProfilePage() {
  return <ProfilePage headerExtra={<ProfileFollowBar />}
    aside={<ProfileOrganizations />}
    extraTabs={[{ value: "posts", label: "Publications", content: <AuthorPosts /> }]} />;
}
