import { ArrowUpRight, Bookmark, ChevronRight, Search } from 'lucide-react';
import tvsLogo from '../assets/tvs-logo.png';

function SourceLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-[#0b66e4] underline underline-offset-2 hover:text-[#0953ba]"
    >
      {label}
    </a>
  );
}

const SNAPSHOT_ITEMS: Array<{
  field: string;
  detail: React.ReactNode;
}> = [
  {
    field: 'Technology / modality',
    detail: 'ICE & Electric Commuter Scooters',
  },
  {
    field: 'Type of ownership',
    detail: (
      <>
        Public (BSE: 532343 / NSE: TVSMOTOR){' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
  {
    field: 'Year founded',
    detail: (
      <>
        1979{' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
  {
    field: 'Headquarters',
    detail: (
      <>
        Chennai / Hosur, Tamil Nadu, India{' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />{' '}
        <SourceLink label="Source 9" href="https://tavily.com/knowledge/company/aM9YPs3jNUEE" />
      </>
    ),
  },
  {
    field: 'Key markets',
    detail: (
      <>
        India, South Asia, Africa, Latin America{' '}
        <SourceLink
          label="Source 6"
          href="https://www.business-standard.com/companies/news/companies-tvs-motor-names-peyman-kargar-as-new-ceo-to-succeed-k-n-radhakrishnan-126082800402_1.html"
        />
      </>
    ),
  },
  {
    field: 'Investment stage',
    detail: (
      <>
        Publicly Listed / Mature{' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
  {
    field: 'Total funding',
    detail: (
      <>
        NA (Public equity &amp; commercial debt){' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
  {
    field: 'Annual revenue',
    detail: (
      <>
        $7.07B TTM (as of Sep 30, 2026){' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
  {
    field: 'No. of employees',
    detail: (
      <>
        13,204 (reported){' '}
        <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />
      </>
    ),
  },
];

const SOURCES_LIST = [
  {
    tag: 'Source 6',
    title: 'Peyman Kargar to take the reins at TVS Motor as CEO and director | People - Business Standard',
    domain: 'business-standard.com',
    href: 'https://www.business-standard.com/companies/news/companies-tvs-motor-names-peyman-kargar-as-new-ceo-to-succeed-k-n-radhakrishnan-126082800402_1.html',
  },
  {
    tag: 'Source 8',
    title: 'TVS Motor Company 2026 Profile: Stock Performance & Earnings | PitchBook',
    domain: 'pitchbook.com',
    href: 'https://pitchbook.com/profiles/company/165466-00',
  },
  {
    tag: 'Source 9',
    title: 'TVS Motor Company',
    domain: 'tavily.com',
    href: 'https://tavily.com/knowledge/company/aM9YPs3jNUEE',
  },
  {
    tag: 'Source 10',
    title: 'Family Succession Dispute at TVS Raises Governance Concerns for Shareholders, ETCFO',
    domain: 'cfo.economictimes.indiatimes.com',
    href: 'https://cfo.economictimes.indiatimes.com/news/governance-risk-compliance/tvs-family-succession-dispute-raises-governance-questions-for-listed-companies-says-ingovern/135443228',
  },
];

export function Corporate360ReportCard({
  onContinuePart,
}: {
  onContinuePart?: (part: 2 | 3) => void;
}) {
  return (
    <div className="w-full max-w-[920px] rounded-[14px] border border-[#e2e8f0] bg-white p-[28px] font-['Figtree',sans-serif] text-[#0f172a] shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-colors duration-150 hover:bg-[#F4F9FE] flex flex-col gap-[24px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-[8px]">
          <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#d1fae5] text-[#059669]">
            <span className="h-[8px] w-[8px] rounded-[2px] bg-[#059669]" />
          </span>
          <span className="text-[13.5px] font-semibold text-[#0f172a]">Atlas</span>
          <span className="text-[13.5px] font-normal text-[#475569]">Company 360</span>
        </div>
        <span className="text-[12px] text-[#64748b] tabular-nums">15 Dec 2026, 11:24</span>
      </div>

      {/* Meta */}
      <div className="flex items-center gap-[4px] text-[12px] text-[#64748b] -mt-[12px]">
        <ChevronRight size={13} />
        <span>Worked for 13s · 2 web searches · 10 sources</span>
      </div>

      {/* Hero Section: Part 1 Overview (Left) + Quick Facts Card (Right) */}
      <div className="grid grid-cols-[minmax(0,1fr)_264px] gap-[24px] items-start max-[760px]:grid-cols-1">
        <div className="flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[10px]">
            <h3 className="m-0 text-[18px] font-bold tracking-[-0.015em] text-[#0f172a]">
              Part 1: Company and technology snapshot
            </h3>
            <div className="flex flex-wrap items-center gap-x-[16px] gap-y-[4px] text-[12.5px] text-[#475569]">
              <span>
                <strong className="font-semibold text-[#0f172a]">Focus:</strong> ICE &amp; Electric Scooters (TVS Jupiter, iQube EV)
              </span>
              <span className="text-[#cbd5e1]">·</span>
              <span>
                <strong className="font-semibold text-[#0f172a]">HQ:</strong> India
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">About the company</h4>
            <p className="m-0 text-[13.5px] leading-[1.65] text-[#334155]">
              <strong className="font-semibold text-[#0f172a]">TVS Motor Company Limited</strong> is a leading global two- and three-wheeler original equipment manufacturer originating from India&apos;s TVS Group, operating across domestic commuter and premium scooter/motorcycle segments{' '}
              <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />. With major manufacturing footprints in India and Indonesia, the company exports to over 80 countries spanning Asia, Africa, and Latin America{' '}
              <SourceLink
                label="Source 6"
                href="https://www.business-standard.com/companies/news/companies-tvs-motor-names-peyman-kargar-as-new-ceo-to-succeed-k-n-radhakrishnan-126082800402_1.html"
              />{' '}
              <SourceLink label="Source 9" href="https://tavily.com/knowledge/company/aM9YPs3jNUEE" />.
            </p>
          </div>
        </div>

        {/* Right Quick Facts Card */}
        <div className="rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] p-[14px] flex flex-col gap-[12px]">
          <div className="flex items-center gap-[10px] border-b border-[#e2e8f0] pb-[10px]">
            <img
              src={tvsLogo}
              alt="TVS Motor Company logo"
              className="h-[14px] w-auto shrink-0 object-contain"
            />
            <span className="truncate text-[13.5px] font-semibold text-[#0f172a]">
              TVS Motor Company
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-[8px] gap-y-[7px] text-[12px]">
            <span className="text-[#64748b]">Headquarters</span>
            <span className="font-medium text-[#0f172a] text-right">Hosur, TN, India</span>
            <span className="text-[#64748b]">Country</span>
            <span className="font-medium text-[#0f172a] text-right">India</span>
            <span className="text-[#64748b]">Established</span>
            <span className="font-medium text-[#0f172a] text-right">1978</span>
            <span className="text-[#64748b]">Company Type</span>
            <span className="font-medium text-[#0f172a] text-right">Public (Listed)</span>
            <span className="text-[#64748b]">Industry</span>
            <span className="font-medium text-[#0f172a] text-right">Automotive (2W &amp; 3W)</span>
          </div>
        </div>
      </div>

      {/* TVS Motor Company Snapshot (unboxed typographic grid) */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[14px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
          TVS Motor Company Snapshot
        </h4>
        <div className="grid grid-cols-3 gap-x-[24px] gap-y-[14px] max-[760px]:grid-cols-1">
          {SNAPSHOT_ITEMS.map((item) => (
            <div
              key={item.field}
              className="border-b border-[#f1f5f9] pb-[10px] flex flex-col gap-[3px]"
            >
              <span className="text-[11.5px] font-medium text-[#64748b]">{item.field}</span>
              <span className="text-[13px] font-medium leading-[1.45] text-[#0f172a]">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Ownership & Leadership */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[16px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
          Ownership and leadership
        </h4>

        <div className="grid grid-cols-2 gap-[24px] max-[760px]:grid-cols-1">
          <div className="flex flex-col gap-[4px]">
            <span className="text-[13px] font-semibold text-[#0f172a]">Listing &amp; Ownership</span>
            <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
              Listed on the BSE and NSE, promoter-controlled via TVS Holdings Ltd and the TVS family{' '}
              <SourceLink label="Source 8" href="https://pitchbook.com/profiles/company/165466-00" />{' '}
              <SourceLink
                label="Source 10"
                href="https://cfo.economictimes.indiatimes.com/news/governance-risk-compliance/tvs-family-succession-dispute-raises-governance-questions-for-listed-companies-says-ingovern/135443228"
              />.
            </p>
          </div>
          <div className="border-l border-[#f1f5f9] pl-[24px] max-[760px]:border-l-0 max-[760px]:pl-0 flex flex-col gap-[4px]">
            <span className="text-[13px] font-semibold text-[#0f172a]">Parent &amp; Group Structure</span>
            <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
              Flagship automotive entity of the TVS Group, with subsidiaries including Norton Motorcycle Company and TVS Credit Services{' '}
              <SourceLink
                label="Source 5"
                href="https://www.multibagg.ai/market-pulse/articles/tvs-motor-finance-demerger-plan-cmvs8thpn001b2lm9hcpv8e9t"
              />{' '}
              <SourceLink label="Source 7" href="https://en.wikipedia.org/wiki/TVS_Group" />.
            </p>
          </div>
        </div>

        {/* Executive Leadership & Incoming CEO side by side */}
        <div className="grid grid-cols-2 gap-[12px] max-[760px]:grid-cols-1">
          <div className="flex flex-col gap-[6px]">
            <span className="text-[12.5px] font-semibold text-[#0f172a]">Executive Leadership</span>
            <div className="w-full min-h-[51.88px] flex items-center gap-[10px] rounded-[10px] border border-[#e2e8f0] bg-white px-[14px] py-[8px] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <span className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#031b4e] to-[#0b66e4] text-[12px] font-semibold text-white">
                SV
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold leading-tight text-[#0f172a]">
                  Sudarshan Venu
                </div>
                <p className="m-0 mt-[2px] text-[11.5px] leading-[1.35] text-[#475569]">
                  Chairman &amp; Managing Director · Operational strategy &amp; group mobility expansion{' '}
                  <a
                    href="https://cfo.economictimes.indiatimes.com/news/governance-risk-compliance/tvs-family-succession-dispute-raises-governance-questions-for-listed-companies-says-ingovern/135443228"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[3px] text-[11.5px] font-medium text-[#0b66e4] underline underline-offset-2 hover:text-[#0953ba]"
                  >
                    Source 10
                    <ArrowUpRight size={11} />
                  </a>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[6px]">
            <span className="text-[12.5px] font-semibold text-[#0f172a]">Incoming CEO</span>
            <div className="w-full min-h-[51.88px] flex items-center gap-[10px] rounded-[10px] border border-[#e2e8f0] bg-white px-[14px] py-[8px] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <span className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#031b4e] to-[#0b66e4] text-[12px] font-semibold text-white">
                PK
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold leading-tight text-[#0f172a]">
                  Peyman Kargar
                </div>
                <p className="m-0 mt-[2px] text-[11.5px] leading-[1.35] text-[#475569]">
                  Director &amp; Chief Executive Officer · Driving international scale{' '}
                  <a
                    href="https://www.business-standard.com/companies/news/companies-tvs-motor-names-peyman-kargar-as-new-ceo-to-succeed-k-n-radhakrishnan-126082800402_1.html"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[3px] text-[11.5px] font-medium text-[#0b66e4] underline underline-offset-2 hover:text-[#0953ba]"
                  >
                    Source 6
                    <ArrowUpRight size={11} />
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technology Architecture & Problem Solved (2 Columns, unboxed) */}
      <div className="border-t border-[#f1f5f9] pt-[24px] grid grid-cols-2 gap-[28px] max-[760px]:grid-cols-1">
        <div className="flex flex-col gap-[12px]">
          <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Technology snapshot</h4>
          <div className="flex flex-col gap-[12px]">
            {[
              {
                label: 'Development Stage',
                body: 'Fully commercialized high-volume production across ICE scooter platforms (Jupiter, Ntorq) and mass-market EVs (iQube series).',
              },
              {
                label: 'Mechanism & Architecture',
                body: 'Proprietary hub and mid-drive electric powertrains paired with connected vehicle architecture (SmartXonnect telematics).',
              },
              {
                label: 'Origin & Licensing',
                body: 'In-house platform R&D developed at Hosur, complemented by strategic EV ecosystem tie-ups and equity ventures.',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="border-b border-[#f1f5f9] pb-[10px] last:border-b-0 last:pb-0 flex flex-col gap-[3px]"
              >
                <span className="text-[12.5px] font-semibold text-[#0f172a]">{item.label}</span>
                <span className="text-[13px] leading-[1.6] text-[#334155]">{item.body}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-l border-[#f1f5f9] pl-[28px] max-[760px]:border-l-0 max-[760px]:pl-0 flex flex-col gap-[20px]">
          <div className="flex flex-col gap-[8px]">
            <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
              What problem does the technology solve?
            </h4>
            <p className="m-0 text-[13px] leading-[1.65] text-[#334155]">
              Urban two-wheeler commuters face high fuel costs, tailpipe emissions, and limited connectivity in conventional entry-level mobility. TVS&apos;s scooter platforms bridge this with reliable ICE powertrains alongside battery-electric architectures offering connected telematics, fast charging, and lower total cost of ownership.
            </p>
          </div>

          <div className="flex flex-col gap-[10px]">
            <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Technology attributes</h4>
            <ul className="m-0 pl-[18px] flex flex-col gap-[8px] text-[13px] leading-[1.6] text-[#334155]">
              <li>
                <strong className="font-semibold text-[#0f172a]">Connected Telematics (SmartXonnect):</strong>{' '}
                Bluetooth and cellular digital clusters with turn-by-turn navigation, ride analytics, remote battery diagnostics, and crash alerts.
              </li>
              <li>
                <strong className="font-semibold text-[#0f172a]">Thermal &amp; Battery Architecture:</strong>{' '}
                Indigenous BMS and IP67-rated battery packaging engineered for high-temperature tropical duty cycles and regenerative braking.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Key Competitors */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[10px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Key competitors</h4>
        <div className="grid grid-cols-3 gap-[8px] max-[760px]:grid-cols-2 max-[520px]:grid-cols-1">
          {[
            { name: 'Bajaj Auto', region: 'India', domain: 'bajajauto.com' },
            { name: 'Hero MotoCorp', region: 'India', domain: 'heromotocorp.com' },
            { name: 'Ola Electric', region: 'India', domain: 'olaelectric.com' },
            { name: 'Ather Energy', region: 'India', domain: 'atherenergy.com' },
            { name: 'Honda Motorcycle & Scooter India', region: 'Japan / India', domain: 'honda2wheelersindia.com' },
          ].map((comp) => (
            <div
              key={comp.name}
              className="flex items-center gap-[10px] rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] px-[10px] py-[8px]"
            >
              <span className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center overflow-hidden rounded-[7px] border border-[#e2e8f0] bg-white">
                {comp.name === 'Ola Electric' ? (
                  <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" aria-label="Ola Electric logo">
                    <circle cx="12" cy="12" r="10" fill="#0f172a" />
                    <circle cx="12" cy="12" r="4.8" fill="#d9e021" />
                  </svg>
                ) : comp.name === 'Ather Energy' ? (
                  <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" aria-label="Ather Energy logo">
                    <circle cx="12" cy="12" r="9.5" fill="none" stroke="#0f172a" strokeWidth="1.8" />
                    <circle cx="9.2" cy="14" r="1.6" fill="#0f172a" />
                    <line x1="11.8" y1="8.2" x2="15.2" y2="14.6" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  </svg>
                ) : (
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${comp.domain}&sz=64`}
                    alt={`${comp.name} logo`}
                    className="h-[20px] w-[20px] object-contain"
                  />
                )}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-medium text-[#0f172a]">
                  {comp.name}
                </div>
                <div className="text-[11px] text-[#64748b]">{comp.region}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence Gap */}
      <div className="border-t border-[#f1f5f9] pt-[20px] flex flex-col gap-[6px]">
        <div className="inline-flex items-center gap-[6px] text-[12px] font-medium text-[#0b66e4]">
          <Search size={13} />
          <span>Evidence gap</span>
        </div>
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Evidence Gaps</h4>
        <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
          Granular electric scooter segment margins and standalone R&amp;D capital expenditure splits for the EV division are not separately disclosed in consolidated disclosures.
        </p>
      </div>

      {/* Sources */}
      <div className="flex flex-col gap-[10px] border-t border-[#f1f5f9] pt-[16px]">
        <span className="text-[12px] font-medium text-[#64748b]">Sources</span>
        <div className="flex flex-col gap-[8px]">
          {SOURCES_LIST.map((src) => (
            <a
              key={src.tag}
              href={src.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-start justify-between gap-3 text-[12.5px] text-[#1e293b] no-underline hover:text-[#0b66e4]"
            >
              <span className="min-w-0">
                <span className="mr-[8px] text-[#64748b]">{src.tag}</span>
                <span>{src.title}</span>
              </span>
              <span className="inline-flex items-center gap-[4px] shrink-0 text-[12px] text-[#64748b]">
                {src.domain}
                <ArrowUpRight size={12} />
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Continue Profile */}
      <div className="rounded-[10px] border border-[#e2e8f0] bg-white p-[14px] flex flex-col gap-[12px]">
        <div className="text-[13.5px] font-medium text-[#0f172a]">Continue Profile</div>
        <div className="flex flex-col gap-[10px]">
          <button
            type="button"
            onClick={() => onContinuePart?.(2)}
            className="flex items-start gap-[12px] border-0 bg-transparent p-0 text-left cursor-pointer hover:opacity-80"
          >
            <ArrowUpRight size={14} className="mt-[2px] text-[#64748b] shrink-0" />
            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-[#0f172a]">Continue to Part 2</span>
              <span className="text-[12px] text-[#64748b]">
                Strategic analysis, SWOT, patents, and recent signals
              </span>
              <span className="text-[11.5px] text-[#94a3b8]">Runs Company 360</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onContinuePart?.(3)}
            className="flex items-start gap-[12px] border-0 bg-transparent p-0 text-left cursor-pointer hover:opacity-80"
          >
            <ArrowUpRight size={14} className="mt-[2px] text-[#64748b] shrink-0" />
            <div className="flex flex-col">
              <span className="text-[13px] font-medium text-[#0f172a]">Go to Part 3</span>
              <span className="text-[12px] text-[#64748b]">
                Financials, investor ratings, and analyst insights
              </span>
              <span className="text-[11.5px] text-[#94a3b8]">Runs Company 360</span>
            </div>
          </button>
        </div>
        <span className="text-[11.5px] text-[#94a3b8]">Closed</span>
      </div>

      {/* Save footer */}
      <div className="flex justify-end">
        <button
          type="button"
          className="inline-flex items-center gap-[6px] border-0 bg-transparent text-[12.5px] font-medium text-[#0b66e4] cursor-pointer hover:text-[#0953ba]"
        >
          <Bookmark size={14} />
          Save
        </button>
      </div>
    </div>
  );
}
