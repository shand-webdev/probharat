import { ExternalLink, ArrowLeft, Bookmark, Share2 } from 'lucide-react';

const NewsDetailPage = ({ news, allNews, onBack, onNewsClick }) => {
  if (!news) return <div className="p-20 text-center font-serif italic text-gray-400">Article not found...</div>;


  const handleShare = async () => {
  const shareData = {
    title: news.title,
    text: `Check out this story: ${news.title}`,
    url: window.location.href, // Or a specific link if you have it
  };

  try {
    if (navigator.share) {
      // Triggers native mobile share sheet
      await navigator.share(shareData);
    } else {
      // Fallback for Desktop: Copy to clipboard
      await navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!"); 
      // Pro tip: Use a Toast notification instead of an alert for "Top UX"
    }
  } catch (err) {
    console.error("Error sharing:", err);
  }
};



  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Progress & Actions Bar */}
      {/* PLACE THIS AT THE START OF YOUR RETURN */}
<nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
  <div className="max-w-3xl mx-auto flex justify-between items-center">
    <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold uppercase tracking-tight hover:text-orange-600 transition-colors">
      <ArrowLeft className="w-4 h-4" /> Back
    </button>
    
    <div className="flex gap-6 items-center">
      {/* Updated Share Button */}
      <button 
        onClick={handleShare}
        className="flex items-center gap-2 text-gray-400 hover:text-black transition-colors"
      >
        <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:block">Share</span>
        <Share2 className="w-5 h-5" />
      </button>
      
      <button className="text-gray-400 hover:text-black transition-colors">
        <Bookmark className="w-5 h-5" />
      </button>
    </div>
  </div>
</nav>

      <article className="max-w-3xl mx-auto px-6 pt-16">
        {/* Category & Meta */}
        <div className="text-center mb-10">
          <span className="inline-block px-3 py-1 border border-black text-[10px] font-bold uppercase tracking-[0.2em] mb-6">
            {news.category}
          </span>
          <h1 className="text-4xl md:text-5xl font-serif font-black text-gray-900 leading-tight mb-6">
            {news.title}
          </h1>
          <div className="flex items-center justify-center gap-3 text-sm font-medium text-gray-500 italic">
            <span>By {news.source}</span>
            <span>•</span>
            <time>{news.date}</time>
          </div>
        </div>

        {/* Lead Content */}
        <div className="prose prose-lg prose-serif max-w-none">
          <p className="text-xl md:text-2xl text-gray-800 leading-snug font-serif mb-12 first-letter:text-7xl first-letter:font-black first-letter:mr-3 first-letter:float-left first-letter:leading-[0.8]">
            {news.fullContent}
          </p>
          
          <div className="my-12 p-8 bg-gray-50 border-l-4 border-black italic text-xl text-gray-700 font-serif">
            "The Indian startup ecosystem is witnessing a paradigm shift in how {news.category.toLowerCase()} is approached this year."
          </div>
          
          {/* Main Body placeholder - Assuming more content exists */}
          <p className="text-gray-700 leading-relaxed mb-8">
            Detailed reporting continues here with high-legibility spacing...
          </p>
        </div>

        <div className="mt-12 py-6 border-y border-gray-100 flex justify-between items-center">
          <span className="text-sm font-bold uppercase text-gray-400">Original Report:</span>
          <a href={news.link} target="_blank" className="flex items-center gap-1 text-orange-600 font-bold hover:underline">
            Visit {news.source} <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Related News Section - Styled as "Up Next" */}
        <footer className="mt-20">
          <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-8 border-b pb-2">
            Read Next in {news.category}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {allNews
              .filter(n => n.id !== news.id && n.category === news.category)
              .slice(0, 2)
              .map(related => (
                <div 
                  key={related.id}
                  onClick={() => { onNewsClick(related); window.scrollTo(0,0); }}
                  className="group cursor-pointer"
                >
                  <h4 className="font-serif font-bold text-lg leading-tight group-hover:underline mb-2">
                    {related.title}
                  </h4>
                  <span className="text-xs text-gray-400 font-bold uppercase">{related.date}</span>
                </div>
              ))
            }
          </div>
        </footer>
      </article>
    </div>
  );
};

export default NewsDetailPage;