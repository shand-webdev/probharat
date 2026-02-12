import { Twitter, Github, Linkedin, Mail, Heart, ArrowUpRight } from 'lucide-react';

const Footer = ({ onNavigate }) => {
  return (
    /* Change: bg-gray-50/50 for a subtle, professional tint */
    <footer className="bg-[#F8F9FA] border-t border-gray-200/60 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 bg-black rounded-xl flex items-center justify-center shadow-lg shadow-black/10">
                <span className="text-white font-black text-[11px] tracking-widest">PB</span>
              </div>
              <span className="font-black text-2xl text-gray-900 tracking-tighter">
                ProBharat
              </span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm mb-8">
              The premier stage for India's next generation of builders. 
              Discovering the products that will define the next decade of Bharat.
            </p>
            <div className="flex gap-3">
              {[Twitter, Linkedin, Github].map((Icon, i) => (
                <a key={i} href="#" className="p-2.5 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-orange-600 hover:border-orange-200 hover:shadow-sm transition-all">
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 1: Platform */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 mb-8">Platform</h4>
            <ul className="space-y-4">
              <li><button onClick={() => onNavigate('home')} className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold flex items-center group">Browse <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-all" /></button></li>
              <li><button onClick={() => onNavigate('news')} className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">The Journal</button></li>
              <li><button className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Top Makers</button></li>
              <li><button onClick={() => onNavigate('submit')} className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Submit Product</button></li>
            </ul>
          </div>

          {/* Column 2: Ecosystem */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 mb-8">Ecosystem</h4>
            <ul className="space-y-4">
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">About Us</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Brand Assets</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Maker Stories</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Partnerships</a></li>
            </ul>
          </div>

          {/* Column 3: Legal */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-gray-400 mb-8">Legal</h4>
            <ul className="space-y-4">
              <li><a href="mailto:hello@probharat.in" className="flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold"><Mail className="w-4 h-4" /> Support</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Terms</a></li>
              <li><a href="#" className="text-sm text-gray-600 hover:text-orange-600 transition-colors font-bold">Privacy</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200/60 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] flex items-center gap-2">
            © 2026 ProBharat <span className="text-gray-300">/</span> Built with <Heart className="w-3 h-3 text-orange-500 fill-orange-500" /> for the Indian Tech Scene
          </div>
          
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">Nodes Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;