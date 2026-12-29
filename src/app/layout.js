import "./globals.css"
import localFont from "next/font/local"
import AudioPlayer from "@/components/player/AudioPlayer"
import Navbar from "@/components/layout/Navbar"
import PhoneTabs from "@/components/layout/PhoneTabs"
import QueuePanel from "@/components/layout/QueuePanel"
import Sidebar from "@/components/layout/Sidebar"
import AuthProvider from "@/components/AuthProvider"
import LogTripwire from "@/components/LogTripwire"
import Settings from "@/components/Settings"
import Toast from "@/components/ui/Toast"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/authOptions"
import { guestsCanPlay } from "@/lib/checkUser"

// fonts are in the project, so nothing loads from google
const figtree = localFont({ src: './fonts/figtree.woff2', variable: '--font-figtree', weight: '300 900' });
const gabarito = localFont({ src: './fonts/gabarito.woff2', variable: '--font-gabarito', weight: '400 900' });

export const viewport = {
  themeColor: '#22120A',
  viewportFit: 'cover',
};

export const metadata = {
  title: 'Potify',
  description: 'A music app made by unclepro, work in progress',
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en" className={`${figtree.variable} ${gabarito.variable}`}>
      <body className="h-dvh flex flex-col overflow-hidden bg-potify-void text-potify-text font-sans">
        <AuthProvider session={session} guestsCanPlay={guestsCanPlay()}>
          <LogTripwire/>
          <Settings/>
          <Toast/>
          <Navbar/>                 {/* Top navigation bar */}

          {/* Main wrapper excluding audioplayer and navbar */}
          <div className="flex-1 min-h-0 flex">
            <Sidebar/>              {/* pages and playlists (left) */}

            <main className="flex-1 min-w-0 overflow-y-auto">{children}</main> {/* centre area */}

            <QueuePanel/>           {/* songs after this one (right) */}
          </div>

          <AudioPlayer/>            {/* audio player at bottom */}
          <PhoneTabs/>              {/* page buttons on phone */}
        </AuthProvider>
      </body>
    </html>
  )
}
