import os from 'os';
import path from 'path';

// programs potify runs. linux: installed on the system, windows: .exe in the bin folder
// os.type() and not platform(), next bakes platform() into .next and that breaks
// when the same folder is used on both windows and linux
export function getTool(name) {
    if (os.type() !== 'Windows_NT') return name;
    return path.join(process.cwd(), 'bin', `${name}.exe`);
}
