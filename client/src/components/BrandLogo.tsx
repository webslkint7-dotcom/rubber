import { Link } from 'react-router-dom';

export function BrandLogo() {
  return (
    <Link to="/" className="flex items-center shrink-0 group focus:outline-none">
      <img
        src="/assets/images/rubberneu-logo.webp"
        alt="RubberNeu — Everything About Rubber."
        className="h-14 sm:h-20 w-auto object-contain block"
      />
    </Link>
  );
}
