import Image from 'next/image';
import Chat from './chat';

const docs = [
  ['Features', 'https://fellakte.de/en/features'],
  ['Plans and pricing', 'https://fellakte.de/en/pricing'],
  ['Help and downloads', 'https://fellakte.de/en#faq'],
];

export default function Page() {
  return (
    <>
      <header className="masthead">
        <div className="brand-row">
          <a href="https://fellakte.de/en">
            <Image src="/brand/logo.png" width={145} height={29} alt="FellAkte" unoptimized priority />
          </a>
          <span>Product guide</span>
        </div>
      </header>
      <main className="guide">
        <section className="intro" aria-labelledby="guide-title">
          <div className="intro-copy">
            <h1 id="guide-title">Ask about FellAkte<span>.</span></h1>
            <p>Explore the health record for dogs and cats. Ask about features, plans and getting started.</p>
          </div>
          <Image className="guide-dog" src="/brand/herodog.webp" width={640} height={1080} alt="" unoptimized priority />
        </section>
        <nav className="docs" aria-label="Public documentation">
          {docs.map(([label, url]) => <a href={url} key={url}>{label} <span aria-hidden="true">↗</span></a>)}
        </nav>
        <section className="assistant" aria-label="Product assistant">
          <Chat />
          <p className="privacy">Your connected AI provider may process questions and tool results. Ask about the product and leave out personal or pet health details.</p>
        </section>
      </main>
    </>
  );
}
