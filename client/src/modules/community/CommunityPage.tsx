import { useEffect, useState, type FormEvent } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  LifeBuoy,
  Mail,
  MapPin,
  Newspaper,
  Send,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthProvider';
import { httpClient } from '../../services/httpClient';
import { FALLBACK_EVENTS, FALLBACK_NEWS, type EventNewsItem } from './communityTypes';

interface CommunityPageProps {
  title: string;
  mode: 'conferences' | 'news' | 'technical-support' | 'contact' | 'help';
}

const MODE_HERO_META: Record<
  CommunityPageProps['mode'],
  { subtitle: string; image: string; badge: string }
> = {
  'technical-support': {
    badge: 'Elastomer Engineering Desk',
    subtitle:
      'Get peer-level troubleshooting for compounding, MDR cure kinetics, scorch safety, bonding defects, and regulatory compliance.',
    image: '/assets/images/Engineers_discussing_rubber_comp…_74b18ae0.webp',
  },
  conferences: {
    badge: 'Global Industry Calendar',
    subtitle:
      'Upcoming international rubber conferences, technical rheology workshops, and elastomer exhibitions.',
    image: '/assets/images/Rubber_technology_manufacturing_…_49d29fc1.webp',
  },
  news: {
    badge: 'Curated Industry Briefing',
    subtitle:
      'Latest regulatory updates, EUDR traceability news, sustainable compounding breakthroughs, and ISO standard revisions.',
    image: '/assets/images/Natural_rubber_sheets_on_table_e71c5ce5.webp',
  },
  contact: {
    badge: 'RubberNeu Direct Channels',
    subtitle:
      'Connect with our team for Book Store orders, directory listings, editorial submissions, or enterprise partnerships.',
    image: '/assets/images/Rubber_manufacturing_facility_pr…_02e0e813.webp',
  },
  help: {
    badge: 'Platform Help Center',
    subtitle:
      'Answers on LKR Book Store checkout, directory verification, account security, and submitting technical inquiries.',
    image: '/assets/images/Modern_rubber_testing_laboratory…_9c6541c0.webp',
  },
};

const SUPPORT_SPECIALTIES = [
  {
    title: 'Compounding & Cure Kinetics',
    desc: 'Scorch safety (ts2), t90 reversion, Banbury dispersion, and peroxide vs sulfur cure balancing.',
    image: '/assets/images/Testing_rubber_sample_in_rheometer_0d27f506.webp',
    presetSubject: 'Compounding / MDR Cure Kinetics Troubleshooting',
  },
  {
    title: 'Failure, Ozone & Aging Analysis',
    desc: 'Compression set loss, ozone cracking, fluid swell compatibility, and bloom/migration defects.',
    image: '/assets/images/Rubber_ozone_testing_chamber_496118c1.webp',
    presetSubject: 'Elastomer Failure / Aging / Fluid Swell Analysis',
  },
  {
    title: 'Moulding & Rubber-to-Metal Bonding',
    desc: 'Injection flash, knit lines, air traps, Chemlok® primer prep, and ASTM D429 peel failures.',
    image: '/assets/images/Rubber_bonding_in_industrial_press_c1fe552d.webp',
    presetSubject: 'Moulding Defect / Rubber-to-Metal Bonding Support',
  },
];

const HELP_FAQS = [
  {
    q: 'How are Book Store prices and checkout totals verified?',
    a: 'All book prices are listed in Sri Lankan Rupees (Rs.). During checkout, our backend locks inventory rows inside a MySQL transaction and calculates unit prices and order totals strictly on the server.',
  },
  {
    q: 'Do you support both island-wide delivery and store collection?',
    a: 'Yes. Each book displays whether delivery and/or store collection is supported, and you can filter the catalog by fulfillment option.',
  },
  {
    q: 'How can our laboratory or compounding plant be listed in the directory?',
    a: 'Submit a request via the Contact or Technical Support form with your ISO/IEC 17025 accreditation or plant capabilities for editorial review.',
  },
  {
    q: 'How is my account and inquiry data protected?',
    a: 'Passwords are hashed with Argon2id, session tokens are stored exclusively in HttpOnly cookies, and all public forms are rate-limited and Zod-validated.',
  },
];

function InquiryForm({
  inquiryType,
  heading,
  description,
  presetSubject,
  quickTopics,
}: {
  inquiryType: 'technical_support' | 'contact' | 'help';
  heading: string;
  description: string;
  presetSubject?: string;
  quickTopics?: string[];
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState(presetSubject ?? '');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (presetSubject) {
      setSubject(presetSubject);
    }
  }, [presetSubject]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await httpClient.post('/community/inquiries', {
        inquiryType,
        name,
        email,
        organization: organization || undefined,
        subject,
        message,
      });
      setSubmitted(true);
      setName('');
      setEmail('');
      setOrganization('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit form');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-industrial-border rounded-xl p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-industrial-border">
        <div>
          <h2 className="text-lg font-extrabold text-industrial-slate">{heading}</h2>
          <p className="mt-1 text-xs text-slate-600">{description}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-center shrink-0">
          <Clock className="w-3.5 h-3.5" />
          <span>24h Engineering Response</span>
        </span>
      </div>

      {quickTopics && quickTopics.length > 0 && !submitted && (
        <div className="mt-4">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Quick Topic Presets
          </span>
          <div className="flex flex-wrap gap-1.5">
            {quickTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSubject(topic)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border transition-colors ${
                  subject === topic
                    ? 'bg-industrial-amber text-white border-industrial-amber'
                    : 'bg-industrial-surface text-slate-700 border-industrial-border hover:border-industrial-steel'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      {submitted ? (
        <div className="mt-6 p-5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-industrial-slate">Request Accepted &amp; Logged</p>
            <p className="text-xs text-slate-600 mt-1">
              Your submission has been recorded in our support queue. An engineer will follow up via
              email.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-3 px-3 py-1.5 text-xs font-bold bg-industrial-slate text-white rounded-md hover:bg-slate-800"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                placeholder="e.g. Kasun Perera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Work Email</label>
              <input
                type="email"
                required
                placeholder="engineer@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Company / Plant / Lab (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Serendib Precision Mouldings"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Subject</label>
              <input
                type="text"
                required
                minLength={3}
                placeholder="Brief summary of your issue or request"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Technical Details / Message
            </label>
            <textarea
              rows={5}
              required
              minLength={10}
              placeholder="Include polymer grade (e.g. NR, EPDM, NBR, FKM), hardness (Shore A), cure system, operating temperature, or test standard..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full p-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-bold bg-industrial-amber text-white rounded-lg hover:bg-amber-700 disabled:opacity-60 transition-colors shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export function CommunityPage({ title, mode }: CommunityPageProps) {
  const { user } = useAuth();
  const [items, setItems] = useState<EventNewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>(undefined);

  const hero = MODE_HERO_META[mode];

  useEffect(() => {
    if (mode !== 'conferences' && mode !== 'news') return;
    let cancelled = false;

    async function loadFeed() {
      setLoading(true);
      const endpoint = mode === 'conferences' ? '/community/events' : '/community/news';
      try {
        const res = await httpClient.get<{ success: true; data: EventNewsItem[] }>(endpoint);
        if (!cancelled) setItems(res.data);
      } catch {
        if (!cancelled) {
          setItems(mode === 'conferences' ? FALLBACK_EVENTS : FALLBACK_NEWS);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadFeed();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  return (
    <div className="w-full space-y-10 pb-12">
      {/* Full-Width Visual Hero Banner */}
      <section className="relative bg-industrial-slate text-white border-b border-slate-800 overflow-hidden">
        <img
          src={hero.image}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-950/65"
        />

        <div className="relative w-full px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30">
              <LifeBuoy className="w-3.5 h-3.5" />
              {hero.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{hero.subtitle}</p>
          </div>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10">
        {(mode === 'conferences' || mode === 'news') && (
          <>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 bg-white border border-industrial-border rounded-lg animate-pulse"
                  />
                ))}
              </div>
            ) : mode === 'conferences' ? (
              (() => {
                const todayStr = new Date().toISOString().slice(0, 10);
                const upcoming = items.filter((ev) => ev.event_date >= todayStr);
                const past = items.filter((ev) => ev.event_date < todayStr);

                const renderEventGrid = (list: EventNewsItem[]) => (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {list.map((item) => (
                      <article
                        key={item.id}
                        className="bg-white border border-industrial-border rounded-lg overflow-hidden shadow-xs hover:shadow-md hover:border-industrial-amber transition-all flex flex-col justify-between"
                      >
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-44 object-cover border-b border-industrial-border"
                          />
                        )}
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 font-bold text-industrial-amber tabular-nums">
                                <Calendar className="w-3.5 h-3.5" />
                                {item.event_date}
                              </span>
                              <span className="inline-flex items-center gap-1 text-slate-500 truncate">
                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                {item.location_or_source}
                              </span>
                            </div>
                            <h3 className="mt-2.5 text-base font-bold text-industrial-slate">
                              {item.title}
                            </h3>
                            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                              {item.summary}
                            </p>
                          </div>
                          {item.external_url && (
                            <div className="mt-4 pt-3 border-t border-industrial-border">
                              <a
                                href={item.external_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-industrial-steel hover:underline"
                              >
                                <span>Event Details &amp; Registration</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                );

                return (
                  <div className="space-y-10">
                    <div>
                      <h2 className="text-lg font-extrabold text-industrial-slate mb-4">
                        Upcoming Conferences &amp; Events ({upcoming.length})
                      </h2>
                      {upcoming.length === 0 ? (
                        <p className="text-xs text-slate-500">No upcoming events scheduled.</p>
                      ) : (
                        renderEventGrid(upcoming)
                      )}
                    </div>

                    {past.length > 0 && (
                      <div className="pt-6 border-t border-industrial-border">
                        <h2 className="text-base font-bold text-slate-600 mb-4">
                          Past Events Archive ({past.length})
                        </h2>
                        {renderEventGrid(past)}
                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              <div className="space-y-6">
                {user && (user.role === 'admin' || (user.role === 'editor' && user.approvalStatus !== 'pending')) && (
                  <div className="flex justify-end">
                    <Link
                      to="/account"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-industrial-amber text-white rounded-lg hover:bg-amber-700"
                    >
                      <span>Write &amp; Upload News</span>
                    </Link>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <Link
                      key={item.id}
                      to={`/news/${item.id}`}
                      className="group bg-white border border-industrial-border rounded-lg overflow-hidden shadow-xs hover:shadow-md hover:border-industrial-steel transition-all flex flex-col justify-between"
                    >
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-44 object-cover border-b border-industrial-border group-hover:scale-[1.02] transition-transform duration-200"
                        />
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-bold text-industrial-steel tabular-nums">
                              <Newspaper className="w-3.5 h-3.5" />
                              {item.event_date}
                            </span>
                            <span className="inline-flex items-center gap-1 text-slate-500 truncate">
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              {item.location_or_source}
                            </span>
                          </div>

                          <h2 className="mt-2.5 text-base font-bold text-industrial-slate group-hover:text-industrial-steel transition-colors">
                            {item.title}
                          </h2>
                          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-industrial-border">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-industrial-amber">
                            Read Full Article →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'technical-support' && (
          <div className="space-y-8">
            {/* Visual Engineering Triage Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SUPPORT_SPECIALTIES.map((spec) => (
                <button
                  key={spec.title}
                  type="button"
                  onClick={() => setSelectedPreset(spec.presetSubject)}
                  className="group text-left bg-white border border-industrial-border rounded-xl overflow-hidden shadow-xs hover:shadow-md hover:border-industrial-amber transition-all flex flex-col"
                >
                  <div className="relative h-40 w-full overflow-hidden border-b border-industrial-border">
                    <img
                      src={spec.image}
                      alt={spec.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-slate-950/80 text-amber-400">
                      Click to Select Topic
                    </span>
                  </div>
                  <div className="p-4 flex-1">
                    <h2 className="text-sm font-bold text-industrial-slate group-hover:text-industrial-amber transition-colors">
                      {spec.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{spec.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Split Form + Diagnostic Checklist */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white border border-industrial-border rounded-xl p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                      <Wrench className="w-4 h-4 text-industrial-amber" />
                    </div>
                    <h3 className="text-sm font-bold text-industrial-slate">
                      What to Include in Your Case
                    </h3>
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-600">
                    {[
                      'Base polymer (NR, EPDM, NBR, HNBR, FKM, CR, Silicone)',
                      'Target hardness (Shore A / IRHD) and tensile requirements',
                      'Cure system (Sulfur / Accelerator vs Peroxide / Coagent)',
                      'MDR parameters (ML, MH, ts2, t90) or defect observations',
                      'Service environment (temperature, hydraulic oil, ozone, steam)',
                    ].map((tip) => (
                      <li key={tip} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-industrial-slate text-white rounded-xl p-6 border border-slate-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Confidentiality Assured</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Formulation details and test data submitted through RubberNeu Technical Support
                    are stored securely and reviewed only by assigned polymer specialists.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8">
                <InquiryForm
                  inquiryType="technical_support"
                  heading="Submit a Technical Support Case"
                  description="Select a specialty card above or describe your compounding, curing, or testing issue below."
                  presetSubject={selectedPreset}
                  quickTopics={[
                    'Scorch Safety (ts2) Drop',
                    'Compression Set Failure',
                    'Ozone Cracking / Bloom',
                    'Rubber-to-Metal Peel Defect',
                    'FDA / REACH Formulation Check',
                  ]}
                />
              </div>
            </div>
          </div>
        )}

        {mode === 'contact' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-4">
              {[
                {
                  icon: Mail,
                  title: 'Book Store & Order Desk',
                  desc: 'ISBN inquiries, LKR institutional bulk quotes, delivery & collection scheduling.',
                },
                {
                  icon: Building2,
                  title: 'Directory & Lab Listings',
                  desc: 'Submit your manufacturing plant, raw material catalog, or ISO 17025 lab.',
                },
                {
                  icon: Newspaper,
                  title: 'Editorial & Conferences',
                  desc: 'Submit technical papers, standards updates, or industry event announcements.',
                },
              ].map((ch) => (
                <div
                  key={ch.title}
                  className="bg-white border border-industrial-border rounded-xl p-5 flex items-start gap-3.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-industrial-surface border border-industrial-border flex items-center justify-center shrink-0">
                    <ch.icon className="w-4 h-4 text-industrial-steel" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-industrial-slate">{ch.title}</h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{ch.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-8">
              <InquiryForm
                inquiryType="contact"
                heading="Contact RubberNeu"
                description="Send a direct message to our editorial, bookstore, or directory operations team."
                quickTopics={[
                  'Directory Listing Request',
                  'Book Store Bulk Order (LKR)',
                  'Editorial / Article Submission',
                  'Partnership Inquiry',
                ]}
              />
            </div>
          </div>
        )}

        {mode === 'help' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="text-base font-extrabold text-industrial-slate flex items-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5 text-industrial-amber" />
                <span>Frequently Asked Questions</span>
              </h2>
              {HELP_FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="bg-white border border-industrial-border rounded-xl p-5 shadow-xs"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-industrial-slate">{faq.q}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>

            <div className="lg:col-span-7">
              <InquiryForm
                inquiryType="help"
                heading="Need Further Help?"
                description="Open a platform help ticket for account access, order tracking, or navigation assistance."
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
