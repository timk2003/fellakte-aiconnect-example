import Chat from './chat';
export default function Page(){
  return <main className="mx-auto max-w-5xl px-5 py-8 md:px-12"><header>FellAkte <span>/ Product guide</span></header>
    <div className="grid gap-8 pt-10 md:grid-cols-[1fr_1.4fr] md:pt-20">
      <section><h1>Your guide to FellAkte.</h1><p>Explore features, compare plans and find help for the dog and cat health record app.</p>
      <nav aria-label="Public documentation">{[['Features','features'],['Plans and pricing','pricing'],['Help and downloads','#faq']].map(([label,path])=><a key={path} href={'https://fellakte.de/en'+(path.startsWith('#')?'':'/')+path}>{label} ↗</a>)}</nav></section>
      <section aria-label="Product assistant"><Chat/><p className="privacy">Ask about the product only. Your connected AI provider may process your conversation and tool results. Keep personal and pet health details out of the chat.</p></section>
    </div></main>;
}
