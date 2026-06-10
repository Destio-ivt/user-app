import './globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased`}>
        <div className="flex-grow flex flex-col">
          {children}
        </div>
        <footer className="p-6 border-t bg-white text-center text-slate-400 text-xs font-medium tracking-wide">
          &copy; {new Date().getFullYear()} People Identity App &bull; Version {process.env.APP_VERSION || '1.0.0'}
        </footer>
      </body>
    </html>
  );
}
