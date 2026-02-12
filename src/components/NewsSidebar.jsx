import { ArrowRight } from 'lucide-react';

const NewsSidebar = ({ news, onViewAll, onNewsClick }) => {
  const recentNews = news.slice(0, 4); // Show only 4 recent

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Latest News</h3>
        <button 
          onClick={onViewAll}
          className="text-xs text-orange-600 hover:text-orange-700 flex items-center gap-1"
        >
          View all
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
      
      <div className="divide-y divide-gray-100">
        {recentNews.map((newsItem) => (
          <button
            key={newsItem.id}
            onClick={() => onNewsClick(newsItem.id)}

            className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-2 mb-2">
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${
                newsItem.category === 'Funding' ? 'bg-green-100 text-green-700' :
                newsItem.category === 'Policy' ? 'bg-blue-100 text-blue-700' :
                newsItem.category === 'Technology' ? 'bg-purple-100 text-purple-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {newsItem.category}
              </span>
            </div>
            <h4 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
              {newsItem.title}
            </h4>
            <p className="text-xs text-gray-500">{newsItem.date}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NewsSidebar;