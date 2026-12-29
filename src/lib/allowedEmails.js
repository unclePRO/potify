// only emails from ALLOWED_EMAILS in .env.local can use potify, separated by commas
export function isAllowedEmail(email) {
    const allowed = (process.env.ALLOWED_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);

    if (allowed.length === 0) {
        console.error('ALLOWED_EMAILS is missing in .env.local, so nobody can log in');
        return false;
    }

    return !!email && allowed.includes(email.toLowerCase());
}
