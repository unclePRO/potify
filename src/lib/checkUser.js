import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { isAllowedEmail } from "@/lib/allowedEmails";

// logged in user, or null if not logged in or not in ALLOWED_EMAILS
export async function checkUser() {
    const session = await getServerSession(authOptions);
    if (!isAllowedEmail(session?.user?.email)) return null;
    return session.user;
}
