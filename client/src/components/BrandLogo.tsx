import { Link } from 'react-router-dom';

export function BrandLogo() {
  return (
    <Link to="/" className="flex items-center shrink-0 group focus:outline-none">
      <img
        src="/assets/images/rubberneu-logo.webp"
        alt="RubberNeu — Everything About Rubber."
        className="block h-9 w-auto object-contain"
      />
    </Link>
  );
}
