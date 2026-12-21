import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-industrial-slate text-slate-300 border-t border-slate-800 mt-16">
      <div className="w-full px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
        <div>
          <h3 className="text-sm font-bold text-white">RubberNeu / RubberNeu</h3>
          <p className="mt-2 text-slate-400 leading-relaxed">
            Technical Knowledge Hub, Specialized Bookstore (LKR), and Global Rubber Industry Directory.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-white uppercase tracking-wider mb-2">Knowledge & Books</h4>
          <ul className="space-y-1.5">
            <li><Link to="/articles/rubber_technology" className="hover:text-white">Rubber Technology</Link></li>
            <li><Link to="/articles/compounding" className="hover:text-white">Compounding</Link></li>
            <li><Link to="/articles/testing_characterization" className="hover:text-white">Testing & Characterization</Link></li>
            <li><Link to="/bookstore" className="hover:text-amber-400">Book Store (Rs.)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white uppercase tracking-wider mb-2">Industry Directory</h4>
          <ul className="space-y-1.5">
            <li><Link to="/raw-materials" className="hover:text-white">Raw Materials</Link></li>
            <li><Link to="/equipment" className="hover:text-white">Machine & Equipment</Link></li>
            <li><Link to="/manufacturers" className="hover:text-white">Manufacturers</Link></li>
            <li><Link to="/laboratories" className="hover:text-white">Testing Laboratories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-white uppercase tracking-wider mb-2">Standards & Support</h4>
          <ul className="space-y-1.5">
            <li><Link to="/standards" className="hover:text-white">BS ISO / ASTM / MIL / Fire</Link></li>
            <li><Link to="/conferences" className="hover:text-white">Conferences & Events</Link></li>
            <li><Link to="/technical-support" className="hover:text-white">Technical Support</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact & Help</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 text-center text-[11px] text-slate-500 flex flex-wrap items-center justify-center gap-4">
        <span>© {new Date().getFullYear()} RubberNeu. Everything About Rubber.</span>
        <Link to="/privacy" className="hover:text-white underline">
          Privacy Policy
        </Link>
        <Link to="/terms" className="hover:text-white underline">
          Terms of Use
        </Link>
      </div>
    </footer>
  );
}
