import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = {
 title:'Business Tools | Your business workspace',
 description:'Manage customers, invoices, expenses, inventory and tasks in a single local-first workspace.',
 manifest:'/manifest.webmanifest',
 icons:{icon:'/icon-192.png',apple:'/icon-192.png'},
 appleWebApp:{capable:true,statusBarStyle:'default',title:'Business Tools'}
};
export const viewport: Viewport = {width:'device-width',initialScale:1,themeColor:'#f5f7fb',viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}
