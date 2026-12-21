import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex-1 max-w-2xl">
      <label htmlFor="global-search" className="sr-only">
        Search Technical Articles, Books by Title, Author, ISBN, Standards, or Manufacturers
      </label>
      <input
        id="global-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search Technical Articles, Books by Title, Author, ISBN, Standards, or Manufacturers..."
        className="w-full h-10 pl-4 pr-12 text-xs sm:text-sm bg-industrial-surface border border-industrial-border rounded-md text-industrial-slate placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-industrial-steel focus:border-industrial-steel"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1 top-1 h-8 w-10 flex items-center justify-center rounded bg-industrial-steel text-white hover:bg-blue-900 transition-colors focus:outline-none focus:ring-2 focus:ring-industrial-amber"
      >
        <Search className="w-4 h-4" />
      </button>
    </form>
  );
}
