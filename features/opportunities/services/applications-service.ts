import { api as http } from "@/lib/api/client";
import { withQuery } from "@/lib/api/query";

import type {
    ApplicationFilters, ApplicationStage, ApplyInput, InterviewInput, MyApplication, ReceivedApplication, StoredCv,
} from "../types";

const BASE = "/api/v1/opportunities";

// --- CV du profil professionnel ---
export const listCvs = (signal?: AbortSignal) => http.get<StoredCv[]>(`${BASE}/cvs/`, { signal });

export function uploadCv(file: File) {
    const body = new FormData();
    body.append("file", file);
    return http.post<StoredCv>(`${BASE}/cvs/`, body);
}

export const updateCv = (id: string, data: { name?: string; is_default?: boolean }) =>
    http.patch<StoredCv>(`${BASE}/cvs/${id}/`, data);
export const deleteCv = (id: string) => http.delete(`${BASE}/cvs/${id}/`);

// --- Candidat ---
export function applyToJob(jobId: string, input: ApplyInput) {
    const body = new FormData();
    if (input.cvId) body.append("cv_id", input.cvId);
    if (input.cvFile) {
        body.append("cv", input.cvFile);
        if (input.saveCv) body.append("save_cv", "true");
    }
    body.append("cover_letter", input.coverLetter.trim());
    if (input.portfolioUrl.trim()) body.append("portfolio_url", input.portfolioUrl.trim());
    body.append("version", input.version);
    input.answers.forEach((answer) => body.append("answers", answer.trim()));
    input.attachments.forEach((file) => body.append("attachments", file));
    return http.post<MyApplication>(`${BASE}/jobs/${jobId}/apply/`, body);
}

export const listMyApplications = (signal?: AbortSignal) =>
    http.get<MyApplication[]>(`${BASE}/applications/mine/`, { signal });
export const withdrawApplication = (id: string) => http.delete(`${BASE}/applications/${id}/`);

// --- Recruteurs ---
export const listReceivedApplications = (filters: ApplicationFilters = {}, signal?: AbortSignal) =>
    http.get<ReceivedApplication[]>(withQuery(`${BASE}/applications/received/`, { ...filters }), { signal });

export const getApplication = (id: string, signal?: AbortSignal) =>
    http.get<ReceivedApplication>(`${BASE}/applications/${id}/`, { signal });

/** Le serveur refuse si un autre recruteur a changé l'étape, les notes ou l'entretien depuis leur affichage. */
export const moveApplication = ({ id, stage: from_stage }: ReceivedApplication, stage: ApplicationStage, message = "") =>
    http.post<ReceivedApplication>(`${BASE}/applications/${id}/stage/`, { stage, message, from_stage });

export const saveApplicationNotes = (id: string, notes: string, seen_at: string | null) =>
    http.put<ReceivedApplication>(`${BASE}/applications/${id}/notes/`, { notes, seen_at });

export const scheduleInterview = (id: string, data: InterviewInput) =>
    http.put<ReceivedApplication>(`${BASE}/applications/${id}/interview/`, data);
export const cancelInterview = (id: string) =>
    http.delete<ReceivedApplication>(`${BASE}/applications/${id}/interview/`);
