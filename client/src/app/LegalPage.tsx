interface LegalPageProps {
  mode: 'privacy' | 'terms';
}

export function LegalPage({ mode }: LegalPageProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-industrial-border rounded-xl p-6 sm:p-8 space-y-5">
        <p className="text-xs font-bold uppercase tracking-wider text-industrial-amber">
          RubberNeu Governance
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-industrial-slate">
          {mode === 'privacy' ? 'Privacy & Data Protection Policy' : 'Terms of Use & Disclaimers'}
        </h1>

        {mode === 'privacy' ? (
          <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
            <p>
              RubberNeu collects only the minimum account and enquiry data required to
              authenticate users, process Book Store order requests, and route technical or
              supplier enquiries to relevant specialists.
            </p>
            <p>
              Passwords are hashed using Argon2id and session tokens are stored exclusively in
              HttpOnly, SameSite=Lax cookies. We do not store authentication secrets in browser
              localStorage or sell user contact details to third parties.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
            <p>
              Technical articles, engineering schematics, and the international standards index are
              provided for discovery and educational reference only. Users must consult the current
              official publication from the issuing standards body for authoritative compliance
              requirements.
            </p>
            <p>
              Book Store pricing is displayed in Sri Lankan Rupees (Rs.) and verified on the server
              against live inventory at order submission.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
