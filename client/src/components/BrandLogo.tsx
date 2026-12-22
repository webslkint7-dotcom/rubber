import { Link } from 'react-router-dom';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600">
      <img
        src="/assets/images/rubberneu-logo-transparent.png"
        alt="RubberNeu — Everything About Rubber"
        className={'block h-auto object-contain transition-[width] duration-300 motion-reduce:transition-none ' + (compact ? 'w-[100px] sm:w-[150px]' : 'w-[96px] min-[360px]:w-[120px] sm:w-[170px] lg:w-[210px]')}
      />
    </Link>
  );
}

