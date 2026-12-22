export const MAX_FILES = 5;
export const MAX_FILE_MB = 10;
const MAX_TOTAL_MB = 25;

/** Mêmes extensions que le serveur (apps/messaging/files.py), qui vérifie aussi le contenu. */
const EXTENSIONS = [
    "jpg", "jpeg", "png", "webp", "pdf", "zip", "docx", "xlsx", "pptx", "odt", "ods", "odp", "txt", "md", "csv", "json", "log",
    "py", "js", "ts", "tsx", "jsx", "html", "css", "scss", "java", "kt", "swift", "dart", "php", "rb", "go", "rs", "c", "h", "cpp",
    "cs", "sql", "yml", "yaml", "toml", "xml", "vue", "diff", "patch",
];
export const ACCEPT = EXTENSIONS.map((extension) => `.${extension}`).join(",");

/** Garde les fichiers acceptables et explique pourquoi les autres sont refusés. */
export function selectFiles(current: File[], added: File[]): { files: File[]; problem: string | null } {
    const files = [...current];
    let problem: string | null = null;
    for (const file of added) {
        const extension = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
        if (!EXTENSIONS.includes(extension)) problem = `« ${file.name} » : ce type de fichier n'est pas accepté.`;
        else if (file.size === 0) problem = `« ${file.name} » est vide.`;
        else if (file.size > MAX_FILE_MB * 1024 * 1024) problem = `« ${file.name} » dépasse ${MAX_FILE_MB} Mo.`;
        else if (files.length >= MAX_FILES) problem = `${MAX_FILES} fichiers au plus par message.`;
        else if ([...files, file].reduce((sum, item) => sum + item.size, 0) > MAX_TOTAL_MB * 1024 * 1024) problem = `${MAX_TOTAL_MB} Mo au plus par message, tous fichiers compris.`;
        else files.push(file);
    }
    return { files, problem };
}
