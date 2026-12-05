'use client';
export default function PublicPageError({reset}){
 return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#f7f6f8'}}>
  <section className="panel" style={{maxWidth:420,textAlign:'center',display:'grid',gap:16}}>
   <span className="eyebrow">ICELINQ</span>
   <h2>This page is temporarily unavailable.</h2>
   <p>We couldn't load the page right now. Please try again shortly.</p>
   <button className="primary" onClick={reset}>Try again</button>
  </section>
 </main>
}
