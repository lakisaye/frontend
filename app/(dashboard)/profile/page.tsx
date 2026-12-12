import { ProfileOrganizations } from "@/features/organizations";
import { ProfilePage } from "@/features/profiles";

/** Mon profil (/profile) — page privée, éditable. */
export default function MyProfilePage() {
  return <ProfilePage aside={<ProfileOrganizations />} />;
}
