import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface DropdownLink {
  label: string;
  to: string;
  group?: string;
}

interface MegaDropdownProps {
  label: string;
  to: string;
  items: DropdownLink[];
  wide?: boolean;
}

export function MegaDropdown({ label, to, items, wide = false }: MegaDropdownProps) {
  const groups = items.reduce<Record<string, DropdownLink[]>>((acc, item) => {
    const key = item.group ?? 'default';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  const groupEntries = Object.entries(groups);

  return (
    <div className="relative group">
      <Link
        to={to}
        className="inline-flex items-center gap-0.5 xl:gap-1 px-1.5 xl:px-2.5 py-1.5 text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded transition-colors whitespace-nowrap"
      >
        <span>{label}</span>
        <ChevronDown className="w-3 h-3 xl:w-3.5 xl:h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
      </Link>

      <div
        className={`hidden group-hover:block group-focus-within:block absolute left-0 top-full pt-1 z-50 ${
          wide ? 'w-[460px]' : 'w-60'
        }`}
      >
        <div className="bg-white border border-industrial-border rounded-md shadow-xl p-3 text-industrial-slate">
          {groupEntries.length > 1 ? (
            <div className="grid grid-cols-2 gap-4">
              {groupEntries.map(([groupName, links]) => (
                <div key={groupName}>
                  {groupName !== 'default' && (
                    <div className="px-2 pb-1 mb-1 text-[11px] font-bold uppercase tracking-wider text-industrial-teal border-b border-industrial-border">
                      {groupName}
                    </div>
                  )}
                  <ul className="space-y-0.5">
                    {links.map((item) => (
                      <li key={item.to + item.label}>
                        <Link
                          to={item.to}
                          className="block px-2 py-1 text-xs text-slate-700 hover:bg-slate-100 hover:text-industrial-slate rounded"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-0.5 max-h-80 overflow-y-auto">
              {items.map((item) => (
                <li key={item.to + item.label}>
                  <Link
                    to={item.to}
                    className="block px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-industrial-slate rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
