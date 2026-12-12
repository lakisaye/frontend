import type { Schemas } from "@/lib/api/types";

export type Profile = Schemas["Profile"];
export type ProfileUser = Schemas["ProfileUser"];
export type ProfileUpdate = Schemas["PatchedProfileUpdateRequest"];
export type ProfileSkill = Schemas["ProfileSkill"];
export type SkillLevel = Schemas["SkillLevelEnum"];
export type SkillInput = Schemas["SkillInputRequest"];
export type Experience = Schemas["Experience"];
export type ExperienceInput = Schemas["ExperienceRequest"];
export type Education = Schemas["Education"];
export type EducationInput = Schemas["EducationRequest"];
export type ProfileLink = Schemas["ProfileLink"];
export type ProfileLinkInput = Schemas["ProfileLinkRequest"];
export type LinkKind = Schemas["LinkKindEnum"];
export type BannerTone = Schemas["BannerToneEnum"];

/** Sections ordonnables du profil (glisser-déposer). */
export type SectionKey = "experiences" | "educations" | "links";
