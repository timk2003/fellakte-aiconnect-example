import type {ReactNode} from 'react';
import '@tensorpass/aiconnect-react/styles.css';
import './style.css';
export const metadata = { title: 'FellAkte | Product guide', description: 'Explore public FellAkte documentation.', robots: { index: false, follow: false } };
export default function Layout({children}:{children:ReactNode}) {
  return <html lang="en"><head><link rel="mcp" href="/mcp-server-card.json"/></head><body>{children}</body></html>;
}
