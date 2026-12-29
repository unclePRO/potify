import fs from 'fs/promises';
import path from 'path';
import { checkUser } from '@/lib/checkUser';

// one line only and not too long, so nobody can fake log lines
const clean = (value) => String(value ?? '-').replace(/[\r\n"]/g, ' ').slice(0, 300);

export async function POST(request) {
    const user = await checkUser();
    if (!user) return new Response('Unauthorized', { status: 401 });

    const body = await request.json();
    const url = clean(body.url);
    const method = clean(body.method);
    const ip = clean(body.ip);
    const userAgent = clean(body.userAgent);

    const timestamp = new Date().toISOString();
    const logLine = `${ip} - - [${timestamp}] "${method} ${url} HTTP/1.1" 200 - "-" "${userAgent}"\n`;

    const filePath = path.join(process.cwd(), 'potify-access.log');
  
    try {
        await fs.appendFile(filePath, logLine);
        return new Response('Logged', { status: 200 });
    } catch (error) {
        return new Response('Failed to write log', { status: 500 });
    }
}