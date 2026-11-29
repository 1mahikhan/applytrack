export const minPasswordLength = 8;

export function normalizeEmail(email: string) {
    return email.trim().toLowerCase();
}

export function checkSignup(email: string, password: string) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Enter a valid email address.";
    }
    if (password.length < minPasswordLength) {
        return `Password must be at least ${minPasswordLength} characters.`;
    }
    // bcrypt only looks at the first 72 bytes
    if (new TextEncoder().encode(password).length > 72) {
        return "Password is too long.";
    }
    return "";
}
