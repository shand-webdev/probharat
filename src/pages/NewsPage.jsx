import { ArrowUpRight } from 'lucide-react';

const NewsPage = ({ news, onNewsClick }) => {
  return (
    <div className="bg-[#FCFCFC] min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Editorial Header */}
        <header className="border-b-4 border-black pb-8 mb-12">
          <h1 className="text-5xl font-serif font-black text-gray-900 mb-4 tracking-tight">
            The Startup Journal
          </h1>
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-gray-500">
            <span>India Edition</span>
            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          </div>
        </header>

        <div className="divide-y divide-gray-200">
          {news.map((item) => (
            <article 
              key={item.id}
              onClick={() => onNewsClick(item.id)}
              className="group py-10 cursor-pointer flex flex-col md:flex-row gap-8 items-start transition-all"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
                    {item.category}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="text-xs text-gray-500 font-medium">{item.source}</span>
                </div>
                
                <h2 className="text-2xl font-serif font-bold text-gray-900 group-hover:text-gray-600 transition-colors mb-3 leading-tight">
                  {item.title}
                </h2>
                
                <p className="text-gray-600 leading-relaxed text-md line-clamp-2 mb-4 font-sans">
                  {item.excerpt}
                </p>

                <div className="flex items-center text-xs font-bold text-gray-400 group-hover:text-black transition-colors uppercase tracking-wider">
                  Read Full Story <ArrowUpRight className="ml-1 w-3 h-3" />
                </div>
              </div>
              
              {/* Optional: Add a subtle timestamp or mini-thumb if you have them */}
              <div className="text-right whitespace-nowrap hidden md:block">
                <span className="text-xs font-medium text-gray-400 uppercase">{item.date}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewsPage;