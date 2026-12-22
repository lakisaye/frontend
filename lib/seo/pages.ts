import type { Metadata } from "next";

import type { Schemas } from "@/lib/api/types";

import { fetchPublic, shareMetadata, type ShareImage } from "./metadata";
import { excerpt, joinParts } from "./text";

/**
 * Métadonnées de partage de chaque page publique partageable.
 * Sans contenu lisible (introuvable, privé, API injoignable), la page garde un titre générique.
 */

const tab = (title: string) => `${title} · Lakisaye`;

/** Avatar ou logo : petite vignette (carte « summary »), jamais une image inventée. */
const thumbnail = (url: string | null | undefined, alt: string): ShareImage[] => (url ? [{ url, alt }] : []);

export async function postMetadata(id: string): Promise<Metadata> {
    const post = await fetchPublic<Schemas["Post"]>(`/posts/${encodeURIComponent(id)}/`);
    if (!post) return { title: tab("Publication") };

    const name = post.author.display_name || post.author.username;
    const subject = post.project ? `${post.project.name} — ${post.project.title}` : post.api?.name;
    const text = excerpt(post.content, 300)
        || (post.code_filename && `Extrait de code : ${post.code_filename}`)
        || post.link_title
        || post.api?.tagline
        || "";
    // Photos du post d'abord (grandes), sinon l'aperçu du lien partagé, sinon l'avatar de l'auteur.
    const photos: ShareImage[] = post.images.map((image) => ({
        url: image.image, width: image.width, height: image.height, alt: image.alt || `Image publiée par ${name}`,
    }));
    const linkImage: ShareImage[] = post.link_image ? [{ url: post.link_image, alt: post.link_title || name }] : [];
    const images = photos.length ? photos : linkImage.length ? linkImage : thumbnail(post.author.avatar, name);

    return shareMetadata({
        title: tab(`${name} : « ${excerpt(text || subject, 60)} »`),
        cardTitle: subject ? `${name} · ${subject}` : `Publication de ${name}`,
        description: text || (post.link_description ?? ""),
        path: `/posts/${post.id}`,
        images,
        largeImage: photos.length > 0 || linkImage.length > 0,
        type: "article",
        article: {
            publishedTime: post.created_at,
            modifiedTime: post.edited_at,
            authors: [name],
            tags: post.hashtags,
        },
    });
}

export async function profileMetadata(username: string): Promise<Metadata> {
    const profile = await fetchPublic<Schemas["Profile"]>(`/profiles/${encodeURIComponent(username)}/`);
    if (!profile) return { title: tab(`@${username}`) };

    const name = profile.user.display_name || profile.user.username;
    const handle = `@${profile.user.username}`;
    return shareMetadata({
        title: tab(`${name} (${handle})`),
        cardTitle: name === profile.user.username ? handle : `${name} (${handle})`,
        description: joinParts(profile.headline, profile.company, profile.location) + (profile.bio ? ` — ${profile.bio}` : ""),
        path: `/profile/${profile.user.username}`,
        images: thumbnail(profile.avatar, name),
        type: "profile",
        profile: { username: profile.user.username },
    });
}

export async function apiMetadata(slug: string): Promise<Metadata> {
    const api = await fetchPublic<Schemas["Api"]>(`/apis/${encodeURIComponent(slug)}/`);
    if (!api) return { title: tab("API") };

    return shareMetadata({
        title: tab(`${api.name} · API`),
        cardTitle: `${api.name} — API ${api.protocol_label}`,
        description: joinParts(api.tagline, api.category_label, api.pricing_label, api.publisher?.name && `par ${api.publisher.name}`)
            + (api.description ? ` — ${api.description}` : ""),
        path: `/apis/${api.slug}`,
        images: thumbnail(api.publisher?.avatar, api.publisher?.name ?? api.name),
    });
}

export async function missionMetadata(id: string): Promise<Metadata> {
    const mission = await fetchPublic<Schemas["Mission"]>(`/missions/${encodeURIComponent(id)}/`);
    if (!mission) return { title: tab("Mission") };

    const publisher = mission.publisher?.name;
    return shareMetadata({
        title: tab(mission.title),
        cardTitle: publisher ? `${mission.title} — ${publisher}` : mission.title,
        description: joinParts(mission.category_label, mission.mode_label, mission.work_mode_label, mission.compensation_label)
            + (mission.summary ? ` — ${mission.summary}` : ""),
        path: `/opportunites/missions/${mission.id}`,
        images: thumbnail(mission.publisher?.logo, publisher ?? mission.title),
        type: "article",
        article: { publishedTime: mission.published_at, modifiedTime: mission.updated_at },
    });
}

export async function jobMetadata(id: string): Promise<Metadata> {
    const job = await fetchPublic<Schemas["Job"]>(`/opportunities/jobs/${encodeURIComponent(id)}/`);
    if (!job) return { title: tab("Offre d'emploi") };

    const org = job.organization?.name;
    return shareMetadata({
        title: tab(org ? `${job.title} · ${org}` : job.title),
        cardTitle: org ? `${job.title} — ${org}` : job.title,
        description: joinParts(job.contract_label, job.location, job.work_mode_label, job.experience_label)
            + (job.summary ? ` — ${job.summary}` : ""),
        path: `/opportunites/emplois/${job.id}`,
        images: thumbnail(job.organization?.logo, org ?? job.title),
        type: "article",
        article: { publishedTime: job.published_at, modifiedTime: job.updated_at },
    });
}

export async function projectMetadata(slug: string): Promise<Metadata> {
    const project = await fetchPublic<Schemas["Project"]>(`/projects/${encodeURIComponent(slug)}/`);
    if (!project) return { title: tab("Projet") };

    const shots: ShareImage[] = project.screenshots
        .filter((shot) => shot.image)
        .map((shot) => ({ url: shot.image, width: shot.width, height: shot.height, alt: shot.title || project.name }));
    const owner = project.owner?.display_name;
    return shareMetadata({
        title: tab(project.name),
        cardTitle: owner ? `${project.name} — projet de ${owner}` : project.name,
        description: joinParts(project.status_label, project.technologies.slice(0, 4).map((t) => t.name).join(", "))
            + (project.description ? ` — ${project.description}` : ""),
        path: `/projects/${project.slug}`,
        images: shots.length ? shots : thumbnail(project.owner?.avatar, owner ?? project.name),
        largeImage: shots.length > 0,
    });
}

export async function organizationMetadata(slug: string): Promise<Metadata> {
    const org = await fetchPublic<Schemas["Organization"]>(`/organizations/${encodeURIComponent(slug)}/`);
    if (!org) return { title: tab(`@${slug} · Organisations`) };

    return shareMetadata({
        title: tab(`${org.name} · Organisations`),
        cardTitle: org.name,
        description: joinParts(org.kind_label, org.location, org.tagline) + (org.description ? ` — ${org.description}` : ""),
        path: `/organizations/${org.slug}`,
        images: thumbnail(org.logo, org.name),
    });
}

export async function collectiveMetadata(slug: string): Promise<Metadata> {
    const collective = await fetchPublic<Schemas["Collective"]>(`/collectives/${encodeURIComponent(slug)}/`);
    if (!collective) return { title: tab("Collectif") };

    return shareMetadata({
        title: tab(`${collective.name} · Collectif`),
        cardTitle: `${collective.name} — collectif`,
        description: joinParts(collective.tagline, collective.category_label, `${collective.members_count} membre${collective.members_count > 1 ? "s" : ""}`)
            + (collective.description ? ` — ${collective.description}` : ""),
        path: `/community/${collective.slug}`,
    });
}

export async function questionMetadata(id: string): Promise<Metadata> {
    const question = await fetchPublic<Schemas["Question"]>(`/qa/questions/${encodeURIComponent(id)}/`);
    if (!question) return { title: tab("Question") };

    const author = question.author?.display_name;
    return shareMetadata({
        title: tab(question.title),
        cardTitle: question.title,
        description: joinParts(question.kind_label, author && `par ${author}`) + ` — ${question.excerpt || question.body}`,
        path: `/community/questions/${question.id}`,
        images: thumbnail(question.author?.avatar, author ?? question.title),
        type: "article",
        article: {
            publishedTime: question.created_at,
            authors: author ? [author] : undefined,
            tags: question.technologies.map((t) => t.name),
        },
    });
}
