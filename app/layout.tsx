import type {Metadata,Viewport} from 'next';
import './globals.css';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
export const metadata:Metadata={
 title:'Business Tools | Open-source business workspace',
 description:'A privacy-first, account-free toolkit for records, quotations, invoices, inventory, tasks, notes and business calculations.',
 manifest:base+'/manifest.webmanifest',icons:{icon:base+'/icon-192.png',apple:base+'/icon-192.png'},
 appleWebApp:{capable:true,statusBarStyle:'default',title:'Business Tools'}
};
export const viewport:Viewport={width:'device-width',initialScale:1,themeColor:'#f5f7fb',viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
