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
export type GeneralSkill = Schemas["GeneralSkill"];
export type GeneralSkillInput = Schemas["GeneralSkillRequest"];
export type GeneralSkillCategory = Schemas["GeneralSkillCategoryEnum"];
export type GeneralSkillLevel = Schemas["GeneralSkillLevelEnum"];
export type Achievement = Schemas["Achievement"];
export type AchievementInput = Schemas["AchievementRequest"];
export type AchievementKind = Schemas["AchievementKindEnum"];
export type Certification = Schemas["Certification"];
export type CertificationInput = Schemas["CertificationRequest"];
export type CertificationKind = Schemas["CertificationKindEnum"];
export type KeySkill = Schemas["KeySkill"];
export type ItDomain = Schemas["ItDomainsEnum"];
export type KeySkillInput = Schemas["KeySkillRequest"];

/** Sections ordonnables du profil (glisser-déposer). */
export type SectionKey = "experiences" | "educations" | "links" | "general_skills" | "achievements" | "certifications" | "key_skills";
