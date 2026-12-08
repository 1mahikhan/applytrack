export const maxResumeBytes = 2 * 1024 * 1024;

export function checkResumeFile(name: string, type: string, size: number) {
    if (size === 0) {
        return "Pick your resume PDF first.";
    }
    if (type !== "application/pdf" && !name.toLowerCase().endsWith(".pdf")) {
        return "Upload your resume as a PDF.";
    }
    if (size > maxResumeBytes) {
        return "The PDF is too big (max 2 MB).";
    }
    return "";
}
