import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import {
  Building2,
  CalendarPlus,
  Check,
  ChevronDown,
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
import { Link, useSearchParams } from 'react-router-dom';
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

const TOPIC_FIELDS: Record<string, string[]> = {
  'Scorch Safety (ts2) Drop': ['Observed ts2 change', 'Test method and conditions', 'Recent material or process changes'],
  'Compression Set Failure': ['Observed compression set', 'Test standard and conditions', 'Expected result'],
  'Ozone Cracking / Bloom': ['Observed surface condition', 'Exposure or test conditions', 'When the issue appeared'],
  'Rubber-to-Metal Peel Defect': ['Observed failure location', 'Test method and result', 'Materials and surface preparation notes'],
  'FDA / REACH Formulation Check': ['Intended market and application', 'Applicable requirement', 'Available documentation'],
};

const CONTACT_PLACEHOLDERS: Record<string, string> = {
  'Book Store Bulk Order (LKR)': 'Include book titles or ISBNs, quantities, and delivery or collection details.',
  'Directory Listing Request': 'Include your organization, listing category, location, and relevant capabilities or accreditation.',
  'Editorial / Article Submission': 'Include the article or event title, a short summary, and proposed publication details.',
  'Partnership Inquiry': 'Describe your organization and the partnership you have in mind.',
};

const CONTACT_MESSAGE_LABELS: Record<string, string> = {
  'Book Store Bulk Order (LKR)': 'Order Details',
  'Directory Listing Request': 'Listing Details',
  'Editorial / Article Submission': 'Submission Details',
  'Partnership Inquiry': 'Partnership Details',
};

const CASE_CHECKLIST = [
  { label: 'Base polymer (NR, EPDM, NBR, HNBR, FKM, CR, Silicone)', match: /\b(?:nr|epdm|nbr|hnbr|fkm|cr|silicone|sbr)\b/i },
  { label: 'Target hardness (Shore A / IRHD) and tensile requirements', match: /\b(?:shore\s*[a-d]|irhd|hardness|tensile)\b/i },
  { label: 'Cure system (Sulfur / Accelerator vs Peroxide / Coagent)', match: /\b(?:sulfur|sulphur|accelerator|peroxide|coagent|cure system)\b/i },
  { label: 'MDR parameters (ML, MH, ts2, t90) or defect observations', match: /\b(?:mdr|ml|mh|ts2|t90|defect)\b/i },
  { label: 'Service environment (temperature, hydraulic oil, ozone, steam)', match: /\b(?:temperature|oil|ozone|steam|heat|fluid)\b/i },
];

function createTopicTemplate(topic: string) {
  const fields = TOPIC_FIELDS[topic] ?? ['Observed issue', 'Relevant test results', 'Expected outcome'];
  return ['Material / grade', ...fields, 'Additional notes'].map((field) => `${field}: `).join('\n');
}

function EventDateBadge({ date }: { date: string }) {
  const dateOnly = date.slice(0, 10);
  const parsed = new Date(`${dateOnly}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateOnly) return null;
  const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(parsed).toUpperCase();
  return (
    <time dateTime={dateOnly} className="absolute left-3 top-3 flex min-w-[3.5rem] flex-col items-center rounded-lg border border-white/[0.15] bg-slate-900/80 px-2.5 py-1.5 text-center shadow-lg backdrop-blur-md">
      <span className="text-[10px] font-bold tracking-wider text-amber-400">{month}</span>
      <span className="text-2xl font-extrabold leading-tight tabular-nums text-white">{parsed.getUTCDate()}</span>
      <span className="text-[10px] font-semibold tabular-nums text-slate-300">{parsed.getUTCFullYear()}</span>
    </time>
  );
}

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatNewsDate(date: string) {
  const parsed = new Date(`${date.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(parsed);
}

function daysUntilEvent(date: string, today: string) {
  const start = Date.parse(`${today}T00:00:00Z`);
  const end = Date.parse(`${date.slice(0, 10)}T00:00:00Z`);
  return Math.round((end - start) / 86_400_000);
}

function saveEventToCalendar(item: EventNewsItem) {
  const date = item.event_date.slice(0, 10).replace(/-/g, '');
  if (!/^\d{8}$/.test(date)) return;
  const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r/g, '');
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const content = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RubberNeu//Events//EN', 'BEGIN:VEVENT',
    `UID:rubberneu-event-${item.id}@rubberneu`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${date}`,
    `SUMMARY:${escape(item.title)}`, `LOCATION:${escape(item.location_or_source)}`,
    `DESCRIPTION:${escape(item.summary)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `rubber-event-${item.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function TemplateHighlight({ revision, reducedMotion }: { revision: number; reducedMotion: boolean | null }) {
  if (!revision || reducedMotion) return null;
  return <motion.span
    key={revision}
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-lg border border-amber-400"
    initial={{ opacity: 0.8, boxShadow: '0 0 0 0 rgba(251,191,36,0.35)' }}
    animate={{ opacity: 0, boxShadow: '0 0 0 5px rgba(251,191,36,0)' }}
    transition={{ duration: 0.8, ease: 'easeOut' }}
  />;
}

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

const FAQ_CATEGORIES = ['All', 'Book Store', 'Directory', 'Security'] as const;
const FAQ_CATEGORY_BY_INDEX = ['Book Store', 'Book Store', 'Directory', 'Security'];

function InquiryForm({
  inquiryType,
  heading,
  description,
  presetSubject,
  presetRevision = 0,
  quickTopics,
  onMessageChange,
  onTopicChange,
}: {
  inquiryType: 'technical_support' | 'contact' | 'help';
  heading: string;
  description: string;
  presetSubject?: string;
  presetRevision?: number;
  quickTopics?: string[];
  onMessageChange?: (message: string) => void;
  onTopicChange?: (topic: string) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState(presetSubject ?? '');
  const [message, setMessage] = useState('');
  const [activeTopic, setActiveTopic] = useState('');
  const [templateRevision, setTemplateRevision] = useState(0);
  const [templateNotice, setTemplateNotice] = useState(false);
  const lastTemplate = useRef('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const subjectRef = useRef<HTMLInputElement>(null);
  const reducedMotion = useReducedMotion();
  const fieldAnimation = useAnimationControls();

  useEffect(() => {
    onMessageChange?.(message);
  }, [message, onMessageChange]);

  useEffect(() => {
    if (templateRevision && !reducedMotion) {
      void fieldAnimation.start({ opacity: [0.55, 1], transition: { duration: 0.3, ease: 'easeOut' } });
    }
  }, [templateRevision, reducedMotion, fieldAnimation]);

  useEffect(() => {
    if (presetSubject) {
      setSubject(presetSubject);
      setActiveTopic(inquiryType === 'contact' ? presetSubject : '');
      setTemplateNotice(false);
    }
  }, [presetSubject, presetRevision, inquiryType]);

  useEffect(() => {
    if (!templateNotice) return;
    const timer = setTimeout(() => setTemplateNotice(false), 2800);
    return () => clearTimeout(timer);
  }, [templateNotice, templateRevision]);

  function loadTopic(topic: string) {
    if (inquiryType === 'contact') {
      setActiveTopic(topic);
      setSubject(topic);
      onTopicChange?.(topic);
      return;
    }
    const template = createTopicTemplate(topic);
    const existingNotes = message && message !== lastTemplate.current ? message : '';
    const loaded = existingNotes ? `${template}\n\nPrevious notes:\n${existingNotes}` : template;
    setActiveTopic(topic);
    setSubject(topic);
    setMessage(loaded);
    lastTemplate.current = loaded;
    setTemplateRevision((revision) => revision + 1);
    setTemplateNotice(true);
  }

  useEffect(() => {
    if (!presetRevision || !subjectRef.current) return;
    subjectRef.current.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'center' });
    subjectRef.current.focus({ preventScroll: true });
  }, [presetRevision, reducedMotion]);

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
      setActiveTopic('');
      setTemplateNotice(false);
      lastTemplate.current = '';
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
          {inquiryType === 'technical_support' && <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
          </span>}
          <Clock className="w-3.5 h-3.5" />
          <span>24h Engineering Response</span>
        </span>
      </div>

      {quickTopics && quickTopics.length > 0 && !submitted && (
        <div className="mt-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Quick Topic Presets</span>
            <AnimatePresence>
              {templateNotice && <motion.span
                key={templateRevision}
                role="status"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"
              ><Check className="h-3.5 w-3.5" /> Template loaded</motion.span>}
            </AnimatePresence>
          </div>
          <div className={inquiryType === 'contact' ? 'flex flex-nowrap gap-1.5 overflow-x-auto pb-1' : 'flex flex-wrap gap-1.5'}>
            {quickTopics.map((topic) => (
              <motion.button
                key={topic}
                type="button"
                aria-pressed={activeTopic === topic}
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                animate={activeTopic === topic
                  ? { backgroundColor: '#0f172a', color: '#fbbf24', borderColor: '#d97706' }
                  : { backgroundColor: '#f8fafc', color: '#334155', borderColor: '#cbd5e1' }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
                onClick={() => loadTopic(topic)}
                className={`shrink-0 whitespace-nowrap rounded-full border py-1 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${inquiryType === 'contact' ? 'px-2' : 'px-2.5'}`}
              >
                {topic}
              </motion.button>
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
            <div className="relative scroll-mt-32">
              <label htmlFor={`${inquiryType}-subject`} className="block text-xs font-semibold text-slate-700">Subject</label>
              <motion.input
                id={`${inquiryType}-subject`}
                ref={subjectRef}
                animate={fieldAnimation}
                type="text"
                required
                minLength={3}
                placeholder="Brief summary of your issue or request"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full h-10 px-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
              />
              {presetRevision > 0 && !reducedMotion && (
                <motion.span
                  key={presetRevision}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-10 rounded-lg border border-amber-400"
                  initial={{ opacity: 1, boxShadow: '0 0 0 0 rgba(251,191,36,0.45)' }}
                  animate={{ opacity: [1, 1, 0], boxShadow: ['0 0 0 0 rgba(251,191,36,0.45)', '0 0 0 5px rgba(251,191,36,0.2)', '0 0 0 8px rgba(251,191,36,0)'] }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10">
                <TemplateHighlight key={templateRevision} revision={templateRevision} reducedMotion={reducedMotion} />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor={`${inquiryType}-details`} className="block text-xs font-semibold text-slate-700">
              {inquiryType === 'help' ? 'How can we help?' : inquiryType === 'contact' ? CONTACT_MESSAGE_LABELS[activeTopic] ?? 'Message' : 'Technical Details / Message'}
            </label>
            <div className="relative mt-1.5">
            <motion.textarea
              id={`${inquiryType}-details`}
              animate={fieldAnimation}
              rows={5}
              required
              minLength={10}
              placeholder={inquiryType === 'help'
                ? 'Describe your account access issue, LKR order tracking question, or directory listing request.'
                : inquiryType === 'contact'
                ? CONTACT_PLACEHOLDERS[activeTopic] ?? (activeTopic.startsWith('Book availability:') ? 'Request a notification when this book is available. Include any edition or quantity details.' : 'Describe your request and include any relevant details.')
                : 'Include polymer grade (e.g. NR, EPDM, NBR, FKM), hardness (Shore A), cure system, operating temperature, or test standard...'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="block w-full p-3 text-xs bg-industrial-surface border border-industrial-border rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-industrial-steel"
            />
            <TemplateHighlight key={templateRevision} revision={templateRevision} reducedMotion={reducedMotion} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-lg bg-industrial-amber px-6 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-700 disabled:opacity-60"
          >
            {inquiryType === 'technical_support' && <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden" />}
            <Send className="relative h-3.5 w-3.5" />
            <span className="relative">{submitting ? 'Submitting...' : 'Submit Request'}</span>
          </button>
        </form>
      )}
    </div>
  );
}

export function CommunityPage({ title, mode }: CommunityPageProps) {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [items, setItems] = useState<EventNewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string | undefined>(() =>
    mode === 'contact' && params.get('book') ? 'Book availability: ' + params.get('book') : undefined);
  const [presetRevision, setPresetRevision] = useState(0);
  const [caseDetails, setCaseDetails] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqCategory, setFaqCategory] = useState<(typeof FAQ_CATEGORIES)[number]>('All');
  const [today, setToday] = useState(() => localDateKey(new Date()));
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (mode !== 'conferences') return;
    const timer = setInterval(() => setToday(localDateKey(new Date())), 60_000);
    return () => clearInterval(timer);
  }, [mode]);

  const nextEvent = mode === 'conferences'
    ? items.filter((item) => Number.isFinite(daysUntilEvent(item.event_date, today)) && daysUntilEvent(item.event_date, today) >= 0)
      .sort((a, b) => a.event_date.localeCompare(b.event_date))[0]
    : undefined;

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

        <div className={`relative w-full px-4 sm:px-6 lg:px-10 ${mode === 'contact' ? 'py-3 sm:py-5' : mode === 'conferences' ? 'py-4 sm:py-6' : 'py-10 sm:py-14'}`}>
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-amber-500/15 text-amber-400 border border-amber-400/30">
              <LifeBuoy className="w-3.5 h-3.5" />
              {hero.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{hero.subtitle}</p>
            {nextEvent && <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              {daysUntilEvent(nextEvent.event_date, today) === 0 ? 'Next event today' : `${daysUntilEvent(nextEvent.event_date, today)} ${daysUntilEvent(nextEvent.event_date, today) === 1 ? 'day' : 'days'} until next event`}
            </span>}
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
                const upcoming = items.filter((ev) => ev.event_date.slice(0, 10) >= today).sort((a, b) => a.event_date.localeCompare(b.event_date));
                const past = items.filter((ev) => ev.event_date.slice(0, 10) < today);

                const renderEventGrid = (list: EventNewsItem[]) => (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {list.map((item, index) => (
                      <motion.article
                        key={item.id}
                        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.35, delay: reducedMotion ? 0 : (index % 3) * 0.08 }}
                        className="group flex flex-col justify-between overflow-hidden rounded-lg border border-industrial-border bg-white shadow-xs transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md motion-reduce:transform-none"
                      >
                        <div className="relative h-44 overflow-hidden border-b border-industrial-border bg-gradient-to-br from-slate-700 to-slate-900">
                          {item.image_url && <img
                            src={item.image_url}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
                          />}
                          <EventDateBadge date={item.event_date} />
                          {item.id === nextEvent?.id && <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-slate-900/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300 shadow-sm backdrop-blur-md">
                            <span aria-hidden="true" className="relative flex h-2 w-2">
                              <span className="absolute h-full w-full rounded-full bg-amber-400 opacity-70 animate-ping motion-reduce:animate-none" />
                              <span className="relative h-2 w-2 rounded-full bg-amber-400" />
                            </span>
                            UP NEXT
                          </span>}
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs">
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
                            <div className="mt-4 flex items-center gap-2 border-t border-industrial-border pt-3">
                              {item.external_url && (
                              <a
                                href={item.external_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group/event-link relative inline-flex items-center gap-1.5 overflow-hidden rounded-md bg-industrial-slate px-3 py-2 text-xs font-semibold text-white"
                              >
                                <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover/event-link:translate-x-full motion-reduce:hidden" />
                                <span className="relative">Event Details &amp; Registration</span>
                                <ExternalLink className="relative h-3.5 w-3.5" />
                              </a>
                              )}
                              <button type="button" onClick={() => saveEventToCalendar(item)} title="Save to Calendar" aria-label={`Save ${item.title} to calendar`} className="inline-flex items-center justify-center rounded-md border border-industrial-border p-2 text-industrial-steel transition-colors hover:border-amber-400 hover:text-amber-700 focus-visible:ring-2 focus-visible:ring-amber-500">
                                <CalendarPlus className="h-4 w-4" />
                              </button>
                            </div>
                        </div>
                      </motion.article>
                    ))}
                    {list.length === 5 && <Link to="/contact" className="group flex min-h-44 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-6 text-center transition hover:border-amber-500 hover:bg-amber-50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-amber-500">
                      <CalendarPlus className="h-6 w-6 text-amber-600" />
                      <span className="text-sm font-bold text-industrial-slate">Submit a Rubber Conference / Workshop</span>
                      <span className="text-xs text-amber-700">Contact the directory team →</span>
                    </Link>}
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
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                  {items.map((item, index) => (
                    <motion.div key={item.id} layout initial={reducedMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} whileHover="hover" variants={{ hover: { y: reducedMotion ? 0 : -4, transition: { duration: 0.2, delay: 0 } } }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.3, delay: reducedMotion ? 0 : index * 0.05 }} className={index === 0 ? 'md:col-span-2 xl:col-span-4' : ''}>
                    <Link
                      to={`/news/${item.id}`}
                      className={`group flex h-full flex-col justify-between overflow-hidden rounded-lg border border-industrial-border bg-white shadow-xs transition-[border-color,box-shadow] duration-300 hover:border-amber-500/40 hover:shadow-md focus-visible:border-amber-500/40 ${index === 0 ? 'md:grid md:grid-cols-2' : ''}`}
                    >
                      {(item.image_url || index === 0) && (
                        <img
                          src={item.image_url || hero.image}
                          alt={item.title}
                          loading="lazy"
                          className={`w-full object-cover border-industrial-border transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none ${index === 0 ? 'h-48 md:h-full md:min-h-56' : 'h-44 border-b'}`}
                        />
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                            {index === 0 && <span className="mb-3 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-700">LATEST BRIEFING</span>}
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <time dateTime={item.event_date.slice(0, 10)} className="shrink-0 font-semibold text-industrial-steel tabular-nums">
                                {formatNewsDate(item.event_date)}
                              </time>
                              <span aria-hidden="true" className="text-slate-400">•</span>
                              <span className="inline-flex min-w-0 items-center gap-1.5 text-slate-500">
                                <Newspaper className="h-3.5 w-3.5 shrink-0" />
                              {item.location_or_source}
                            </span>
                          </div>

                          <h2 className={`mt-2.5 font-bold text-industrial-slate transition-colors group-hover:text-industrial-steel ${index === 0 ? 'text-xl lg:text-2xl' : 'text-base'}`}>
                            {item.title}
                          </h2>
                          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                            {item.summary}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-industrial-border">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-industrial-amber">
                            Read Full Article <motion.span aria-hidden="true" variants={{ hover: { x: reducedMotion ? 0 : 4, transition: { duration: 0.2, delay: 0 } } }} className="inline-block">→</motion.span>
                          </span>
                        </div>
                      </div>
                    </Link>
                    </motion.div>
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
                <motion.button
                  key={spec.title}
                  type="button"
                  aria-pressed={selectedPreset === spec.presetSubject}
                  onClick={() => { setSelectedPreset(spec.presetSubject); setPresetRevision((revision) => revision + 1); }}
                  animate={selectedPreset === spec.presetSubject
                    ? { borderColor: '#f59e0b', opacity: 1, boxShadow: '0 0 0 3px rgba(251,191,36,0.22), 0 6px 20px rgba(245,158,11,0.15)' }
                    : { borderColor: '#cbd5e1', opacity: selectedPreset ? 0.72 : 1, boxShadow: '0 0 0 0 rgba(251,191,36,0)' }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
                  className="group flex flex-col overflow-hidden rounded-xl border bg-white text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
                >
                  <div className="relative h-40 w-full overflow-hidden border-b border-industrial-border">
                    <img
                      src={spec.image}
                      alt={spec.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={selectedPreset === spec.presetSubject ? 'selected' : 'select'}
                        initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.9 }}
                        transition={{ duration: reducedMotion ? 0 : 0.15 }}
                        className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${selectedPreset === spec.presetSubject ? 'bg-amber-400 text-slate-950' : 'bg-slate-950/80 text-amber-400'}`}
                      >
                        {selectedPreset === spec.presetSubject ? <><Check className="h-3 w-3" /> Selected</> : 'Click to select topic'}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="p-4 flex-1">
                    <h2 className="text-sm font-bold text-industrial-slate group-hover:text-industrial-amber transition-colors">
                      {spec.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{spec.desc}</p>
                  </div>
                </motion.button>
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
                    {CASE_CHECKLIST.map((tip) => (
                      <li key={tip.label} className="flex items-start gap-2">
                        <motion.span
                          initial={false}
                          animate={tip.match.test(caseDetails)
                            ? { color: '#059669', scale: reducedMotion ? 1 : [1, 1.2, 1] }
                            : { color: '#94a3b8', scale: 1 }}
                          transition={{ duration: reducedMotion ? 0 : 0.3 }}
                          className="mt-0.5 shrink-0"
                          aria-label={tip.match.test(caseDetails) ? 'Mentioned in technical details' : undefined}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </motion.span>
                        <span>{tip.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="group relative overflow-hidden rounded-xl border border-white/10 bg-industrial-slate p-6 text-white shadow-sm">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(148,163,184,0.16),transparent_70%)]" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.10)_1px,transparent_1px)] bg-[size:20px_20px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_80%)]" />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full motion-reduce:hidden" />
                  <div className="relative space-y-2">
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
              </div>

              <div className="lg:col-span-8">
                <InquiryForm
                  inquiryType="technical_support"
                  heading="Submit a Technical Support Case"
                  description="Select a specialty card above or describe your compounding, curing, or testing issue below."
                  presetSubject={selectedPreset}
                  presetRevision={presetRevision}
                  onMessageChange={setCaseDetails}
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
                  topic: 'Book Store Bulk Order (LKR)',
                  desc: 'ISBN inquiries, LKR institutional bulk quotes, delivery & collection scheduling.',
                },
                {
                  icon: Building2,
                  title: 'Directory & Lab Listings',
                  topic: 'Directory Listing Request',
                  desc: 'Submit your manufacturing plant, raw material catalog, or ISO 17025 lab.',
                },
                {
                  icon: Newspaper,
                  title: 'Editorial & Conferences',
                  topic: 'Editorial / Article Submission',
                  desc: 'Submit technical papers, standards updates, or industry event announcements.',
                },
              ].map((ch) => (
                <motion.button
                  key={ch.title}
                  type="button"
                  aria-pressed={selectedPreset === ch.topic}
                  onClick={() => { setSelectedPreset(ch.topic); setPresetRevision((revision) => revision + 1); }}
                  animate={selectedPreset === ch.topic
                    ? { borderColor: '#f59e0b', boxShadow: '0 0 0 3px rgba(251,191,36,0.2)' }
                    : { borderColor: '#cbd5e1', boxShadow: '0 0 0 0 rgba(251,191,36,0)' }}
                  transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  className="flex w-full items-start gap-3.5 rounded-xl border bg-white p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <div className="w-9 h-9 rounded-lg bg-industrial-surface border border-industrial-border flex items-center justify-center shrink-0">
                    <ch.icon className="w-4 h-4 text-industrial-steel" />
                  </div>
                  <span>
                    <span className="block text-sm font-bold text-industrial-slate">{ch.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-slate-600">{ch.desc}</span>
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="lg:col-span-8">
              <InquiryForm
                inquiryType="contact"
                heading="Contact RubberNeu"
                description="Send a direct message to our editorial, bookstore, or directory operations team."
                presetSubject={selectedPreset}
                presetRevision={presetRevision}
                onTopicChange={setSelectedPreset}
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
              <div className="flex flex-wrap gap-1.5 pb-2" aria-label="FAQ categories">
                {FAQ_CATEGORIES.map((category) => <button key={category} type="button" aria-pressed={faqCategory === category}
                  onClick={() => { setFaqCategory(category); setOpenFaq(category === 'All' ? 0 : FAQ_CATEGORY_BY_INDEX.indexOf(category)); }}
                  className={`relative rounded-full border px-3 py-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${faqCategory === category ? 'border-transparent text-white' : 'border-industrial-border bg-white text-slate-600 hover:bg-slate-50'}`}>
                  {faqCategory === category && <motion.span layoutId="help-faq-filter" transition={{ type: 'spring', stiffness: 400, damping: 30 }} className="absolute inset-0 rounded-full bg-industrial-slate" />}
                  <span className="relative">{category}</span>
                </button>)}
              </div>
              <AnimatePresence initial={false} mode="popLayout">
              {HELP_FAQS.map((faq, index) => faqCategory === 'All' || FAQ_CATEGORY_BY_INDEX[index] === faqCategory ? (
                <motion.div
                  key={faq.q}
                  layout
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  animate={{ boxShadow: openFaq === index ? '0 3px 12px rgba(15,23,42,0.08)' : '0 0 0 rgba(15,23,42,0)', borderLeftColor: openFaq === index ? '#f59e0b' : '#e2e8f0' }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  className="overflow-hidden rounded-xl border border-l-[3px] border-industrial-border bg-white"
                >
                  <h3>
                    <button type="button" aria-expanded={openFaq === index} aria-controls={`faq-answer-${index}`}
                      onClick={() => setOpenFaq(openFaq === index ? null : index)}
                      className="flex w-full items-center justify-between gap-3 p-5 text-left text-xs font-bold text-industrial-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 sm:text-sm">
                      {faq.q}
                      <motion.span animate={{ rotate: openFaq === index ? 180 : 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }}>
                        <ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-500" />
                      </motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {openFaq === index && <motion.div id={`faq-answer-${index}`}
                      initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeInOut' }} className="overflow-hidden">
                      <p className="px-5 pb-5 text-xs leading-relaxed text-slate-600">{faq.a}</p>
                    </motion.div>}
                  </AnimatePresence>
                </motion.div>
              ) : null)}
              </AnimatePresence>
            </div>

            <div className="self-start lg:sticky lg:top-24 lg:col-span-7">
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
