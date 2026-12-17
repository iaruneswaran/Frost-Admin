import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  Compass,
  Search,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';

function SourceLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-[#0b66e4] underline underline-offset-2 hover:text-[#0953ba] whitespace-nowrap"
    >
      {label}
    </a>
  );
}

export function Corporate360Part2Card({
  onContinuePart3,
}: {
  onContinuePart3?: () => void;
}) {
  return (
    <div className="w-full max-w-[920px] rounded-[14px] border border-[#e2e8f0] bg-white p-[28px] font-['Figtree',sans-serif] text-[#0f172a] shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-colors duration-150 hover:bg-[#F4F9FE] flex flex-col gap-[24px]">
      {/* Header & Meta */}
      <div className="flex flex-col gap-[6px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-[8px]">
            <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#d1fae5] text-[#059669]">
              <span className="h-[8px] w-[8px] rounded-[2px] bg-[#059669]" />
            </span>
            <span className="text-[13.5px] font-semibold text-[#0f172a]">Atlas</span>
            <span className="text-[13.5px] font-normal text-[#475569]">Company 360</span>
          </div>
          <span className="text-[12px] text-[#64748b] tabular-nums">15 Dec 2026, 16:01</span>
        </div>

        <div className="flex items-center gap-[4px] text-[12px] text-[#64748b]">
          <ChevronRight size={13} />
          <span>Worked for 11s · 3 web searches · 9 sources</span>
        </div>
      </div>

      {/* Title & Scope */}
      <div className="flex flex-col gap-[8px]">
        <h3 className="m-0 text-[18px] font-bold leading-[1.3] tracking-[-0.015em] text-[#0f172a]">
          Part 2: Strategic analysis and technology assessment
        </h3>
        <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px] text-[12.5px] leading-[1.5] text-[#475569]">
          <span>
            <strong className="font-semibold text-[#0f172a]">Category:</strong> Electric &amp; ICE Urban Two-Wheeler Mobility (TVS Scooter Platform / iQube)
          </span>
          <span className="text-[#cbd5e1]">·</span>
          <span>
            <strong className="font-semibold text-[#0f172a]">Company:</strong> TVS Motor Company Limited
          </span>
        </div>
      </div>

      {/* Value proposition: unboxed 3-column hairline grid */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[14px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Value proposition</h4>
        <div className="grid grid-cols-3 gap-[20px] items-stretch max-[760px]:grid-cols-1">
          {[
            {
              num: '01',
              title: 'Climate-hardened durability',
              text: 'Combines high-durability mechanical architecture with proprietary battery thermal management and IP67 enclosures for severe climates',
            },
            {
              num: '02',
              title: 'Service + SmartXonnect',
              text: 'Bridges legacy mass distribution and servicing with integrated navigation and cloud diagnostics via SmartXonnect',
            },
            {
              num: '03',
              title: 'Proven global scale',
              text: 'Commercially proven with over 1 million iQube electric scooters manufactured and an established footprint across 80 export markets',
            },
          ].map((vp, idx) => (
            <div
              key={vp.num}
              className={`flex flex-col gap-[6px] ${idx > 0 ? 'border-l border-[#f1f5f9] pl-[20px] max-[760px]:border-l-0 max-[760px]:pl-0' : ''
                }`}
            >
              <span className="text-[11.5px] font-semibold text-[#0b66e4] tabular-nums">{vp.num}</span>
              <div className="text-[13.5px] font-semibold text-[#0f172a]">{vp.title}</div>
              <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
                {vp.text} <SourceLink label="Source 6" href="https://www.youtube.com/watch?v=AnWxB5aPVpA" />.
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* SWOT — 2x2 Grid */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[12px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
          TVS Scooter Platform SWOT Analysis
        </h4>
        <div className="grid grid-cols-2 gap-[14px] items-stretch max-[760px]:grid-cols-1">
          {[
            {
              num: '01',
              title: 'Strengths',
              Icon: ShieldCheck,
              items: [
                'Over 1 million EV units produced with nationwide dealership service backing (Source 6).',
                'Proprietary BMS and modular battery architectures built for harsh thermal environments (Source 6).',
              ],
            },
            {
              num: '02',
              title: 'Weaknesses',
              Icon: TrendingDown,
              items: [
                'Higher BOM costs relative to basic ICE commuters limit non-subsidized entry-level margins (Source 9).',
                'Heavy reliance on imported lithium-ion cells exposes the platform to global raw material volatility (Source 9).',
              ],
            },
            {
              num: '03',
              title: 'Opportunities',
              Icon: Compass,
              items: [
                'European market expansion via newly unveiled L1e/A1 electric models including Orbiter and M1-S (Source 6).',
                'Strategic alliances including joint EV development agreements with automotive leaders like Hyundai (Source 2).',
              ],
            },
            {
              num: '04',
              title: 'Threats',
              Icon: AlertTriangle,
              items: [
                'Aggressive price competition and vertical integration by domestic pure-play rivals like Ola Electric (Source 9).',
                'Reductions or expirations of EV consumer subsidies (FAME/EMPS) across key emerging markets (Source 9).',
              ],
            },
          ].map((quad) => {
            const QuadIcon = quad.Icon;
            return (
              <div
                key={quad.num}
                className="w-full h-full rounded-[14px] border border-[#e2e8f0] bg-white p-[16px] flex flex-col gap-[10px]"
              >
                <div className="flex items-center gap-[10px]">
                  <span className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#f8fafc] border border-[#e2e8f0] text-[#0f172a]">
                    <QuadIcon size={14} strokeWidth={2} />
                  </span>
                  <span className="text-[14px] font-semibold text-[#0f172a]">
                    {quad.title}
                  </span>
                  <span className="ml-auto text-[11.5px] font-medium text-[#94a3b8] tabular-nums">
                    {quad.num}
                  </span>
                </div>
                <ul className="m-0 pl-[16px] flex flex-col gap-[6px] text-[12.5px] leading-[1.55] text-[#334155]">
                  {quad.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* IP & Patent Activity */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[10px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">IP and patent activity</h4>
        <ul className="m-0 pl-[18px] flex flex-col gap-[8px] text-[13px] leading-[1.65] text-[#334155]">
          <li>
            TVS Motor Company maintains a substantial multi-hundred patent portfolio in India and internationally across electric powertrain architecture, chassis dynamics, and telematics.
          </li>
          <li>
            <strong className="font-semibold text-[#0f172a]">TVS eFX 3O Electric Motorcycle Design Patent:</strong>{' '}
            Filed in India for next-generation electric two-wheeler styling and modular chassis packaging, 2026{' '}
            <SourceLink
              label="Source 7"
              href="https://timesofindia.indiatimes.com/auto/electric-vehicles/hero-tvs-planning-electric-bike-launches-patents-filed-what-we-know-so-far/articleshow/127798907.cms"
            />.
          </li>
          <li>
            Complete patent registry counts and specific battery patent numbers are not fully consolidated in press releases; a targeted search of InPASS and WIPO Patentscope under &apos;TVS Motor Company Limited&apos; would establish the complete portfolio.
          </li>
        </ul>
      </div>

      {/* Recent Strategic Signals */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[14px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
          Recent Strategic Signals (Last 12 Months)
        </h4>
        <div className="flex flex-col">
          {[
            {
              title: 'Co-development agreement with Hyundai Motor',
              date: 'April 2026',
              domain: 'hyundai.com',
              desc: 'Signed a joint development deal to commercialize electric three-wheelers and urban mobility platforms',
              src: { label: 'Source 2', href: 'https://www.freepressjournal.in/business/hyundai-motor-tvs-motor-sign-joint-development-deal-to-launch-electric-three-wheelers-in-india' },
            },
            {
              title: 'Partnership with Google for Android Auto',
              date: 'November 2026',
              domain: 'google.com',
              desc: 'Announced an integration partnership with Google to deploy Android Auto on TVS iQube scooters',
              src: { label: 'Source 5', href: 'https://curiouscats.ai/breaking-news/tvs-motor-showcases-four-production-ready-models-at-eicma-2026-rtr-125' },
            },
            {
              title: 'Unveiling of European EV scooter lineup at EICMA',
              date: 'November 2026',
              domain: 'eicma.it',
              desc: 'Debuted the TVS Orbiter (with removable batteries) and the TVS M1-S maxi-scooter for European urban mobility',
              src: { label: 'Source 6', href: 'https://www.youtube.com/watch?v=AnWxB5aPVpA' },
            },
            {
              title: 'International market entry in Mauritius',
              date: 'November 2026',
              domain: 'tvsmotor.com',
              desc: 'Partnered with Le Warehouse and 361 to launch the NTORQ XP connected scooter in Mauritius',
              src: { label: 'Source 1', href: 'https://scanx.trade/stock-market-news/companies/tvs-motor-launches-ronin-ntorq-xp-mauritius-via-new-partnership/56048845' },
            },
            {
              title: 'Urban commuter scooter rollout in Turkey',
              date: 'November 2026',
              domain: 'tvsmotor.com',
              desc: 'Launched the TVS Callisto 110 scooter in Istanbul featuring stop-go fuel efficiency technology',
              src: { label: 'Source 3', href: 'https://scanx.trade/stock-market-news/companies/tvs-motor-launches-callisto-110-scooter-istanbul-132-600/55936890' },
            },
          ].map((sig) => (
            <div
              key={sig.title}
              className="border-b border-[#f1f5f9] py-[12px] first:pt-0 last:border-b-0 last:pb-0 flex items-start gap-[12px]"
            >
              <span className="mt-[1px] inline-flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-[6px] border border-[#f1f5f9] bg-[#f8fafc]">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${sig.domain}&sz=64`}
                  alt={`${sig.title} logo`}
                  className="h-[16px] w-[16px] object-contain"
                />
              </span>
              <div className="min-w-0 flex-1 flex flex-col gap-[3px]">
                <div className="text-[13.5px] font-semibold text-[#0f172a]">{sig.title}</div>
                <div className="flex items-end justify-between gap-4 max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-[2px]">
                  <p className="m-0 text-[13px] leading-[1.55] text-[#334155]">
                    {sig.desc} <SourceLink label={sig.src.label} href={sig.src.href} />.
                  </p>
                  <span className="text-[12px] font-medium text-[#64748b] shrink-0 tabular-nums">
                    {sig.date}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Future focus areas */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[14px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Future focus areas</h4>
        <div className="grid grid-cols-2 gap-x-[24px] gap-y-[14px] max-[760px]:grid-cols-1">
          {[
            {
              num: '01',
              text: 'Launch and European distribution ramp of the TVS Orbiter and M1-S electric scooters across key EU distributor networks',
              src: { label: 'Source 6', href: 'https://www.youtube.com/watch?v=AnWxB5aPVpA' },
            },
            {
              num: '02',
              text: 'Commercial production and launch execution for the eFX 3O electric platform following 2026 design patent filings',
              src: { label: 'Source 7', href: 'https://timesofindia.indiatimes.com/auto/electric-vehicles/hero-tvs-planning-electric-bike-launches-patents-filed-what-we-know-so-far/articleshow/127798907.cms' },
            },
            {
              num: '03',
              text: 'Rollout of OTA Android Auto updates and expanded SmartXonnect software services across the global iQube customer base',
              src: { label: 'Source 5', href: 'https://curiouscats.ai/breaking-news/tvs-motor-showcases-four-production-ready-models-at-eicma-2026-rtr-125' },
            },
            {
              num: '04',
              text: 'Execution of co-development milestones with Hyundai Motor for electrified urban platforms targeting emerging markets',
              src: { label: 'Source 2', href: 'https://www.freepressjournal.in/business/hyundai-motor-tvs-motor-sign-joint-development-deal-to-launch-electric-three-wheelers-in-india' },
            },
          ].map((item) => (
            <div
              key={item.num}
              className="flex items-start gap-[10px]"
            >
              <span className="w-[20px] shrink-0 pt-[2px] text-[12px] font-bold text-[#0b66e4] tabular-nums">
                {item.num}
              </span>
              <div className="min-w-0 flex-1 flex flex-col gap-[4px]">
                <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
                  {item.text}.
                </p>
                <div className="text-[12px] leading-[1.4]">
                  <SourceLink label={item.src.label} href={item.src.href} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Continue with Part 3 / Look further into patents */}
      <div className="rounded-[10px] border border-[#e2e8f0] bg-white p-[14px] flex flex-col gap-[12px]">
        <button
          type="button"
          onClick={onContinuePart3}
          className="flex items-center gap-[10px] border-0 bg-transparent p-0 text-left text-[13px] font-medium text-[#0f172a] cursor-pointer hover:text-[#0b66e4]"
        >
          <ArrowUpRight size={14} className="text-[#64748b] shrink-0" />
          <span>Continue with Part 3</span>
        </button>
        <div className="flex items-center gap-[10px] text-[13px] font-medium text-[#0f172a]">
          <ArrowUpRight size={14} className="text-[#64748b] shrink-0" />
          <span>Look further into patents</span>
        </div>
        <span className="text-[11.5px] text-[#94a3b8]">Sent</span>
      </div>

      {/* Save footer */}
      <div className="flex justify-end border-t border-[#f1f5f9] pt-[12px]">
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

export function Corporate360Part3Card() {
  return (
    <div className="w-full max-w-[920px] rounded-[14px] border border-[#e2e8f0] bg-white p-[28px] font-['Figtree',sans-serif] text-[#0f172a] shadow-[0_1px_4px_rgba(15,23,42,0.04)] transition-colors duration-150 hover:bg-[#F4F9FE] flex flex-col gap-[24px]">
      {/* Header & Meta */}
      <div className="flex flex-col gap-[6px]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-[8px]">
            <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#d1fae5] text-[#059669]">
              <span className="h-[8px] w-[8px] rounded-[2px] bg-[#059669]" />
            </span>
            <span className="text-[13.5px] font-semibold text-[#0f172a]">Atlas</span>
            <span className="text-[13.5px] font-normal text-[#475569]">Company 360</span>
          </div>
          <span className="text-[12px] text-[#64748b] tabular-nums">15 Dec 2026, 16:02</span>
        </div>

        <div className="flex items-center gap-[4px] text-[12px] text-[#64748b]">
          <ChevronRight size={13} />
          <span>Worked for 14s · 3 web searches · 10 sources</span>
        </div>
      </div>

      {/* Title & Scope */}
      <div className="flex flex-col gap-[8px]">
        <h3 className="m-0 text-[18px] font-bold leading-[1.3] tracking-[-0.015em] text-[#0f172a]">
          Part 3: Financials, investor dashboard and analyst&apos;s insights
        </h3>
        <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[4px] text-[12.5px] leading-[1.5] text-[#475569]">
          <span>
            <strong className="font-semibold text-[#0f172a]">Category:</strong> Electric &amp; ICE Urban Two-Wheeler Mobility (TVS Scooter Platform / iQube)
          </span>
          <span className="text-[#cbd5e1]">·</span>
          <span>
            <strong className="font-semibold text-[#0f172a]">Company:</strong> TVS Motor Company Limited
          </span>
        </div>
      </div>

      {/* 4 Financial KPIs */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[16px]">
        <div className="grid grid-cols-4 gap-[16px] items-stretch py-[4px] max-[760px]:grid-cols-2">
          {[
            {
              value: '₹56,070 Cr',
              label: 'Consolidated Revenue',
              sub: 'Full Year FY2025–26',
              src: { label: 'Source 1', href: 'https://www.stockezee.com/stocks/tvsmotor/financials' },
            },
            {
              value: '₹8,393 Cr',
              label: 'Operating EBITDA',
              sub: 'FY2025–26 (14.97% margin)',
              src: { label: 'Source 1', href: 'https://www.stockezee.com/stocks/tvsmotor/financials' },
            },
            {
              value: '₹3,018 Cr',
              label: 'Net Profit (PAT)',
              sub: 'FY2025–26 consolidated',
              src: { label: 'Source 1', href: 'https://www.stockezee.com/stocks/tvsmotor/financials' },
            },
            {
              value: '3.71 Lakh units',
              label: 'EV Annual Sales',
              sub: '+33% YoY in FY2025–26',
              src: { label: 'Source 9', href: 'https://www.tvsmotor.com/media/press-release/tvs-motor-records-30-percent-growth-in-revenue-and-40-percent-growth-in-operating-pbt-in-fy-2025-26' },
            },
          ].map((kpi, idx) => (
            <div
              key={kpi.label}
              className={`h-full flex flex-col gap-[4px] ${idx > 0 ? 'border-l border-[#e2e8f0] pl-[16px] max-[760px]:border-l-0 max-[760px]:pl-0' : ''
                }`}
            >
              <span className="text-[21px] font-bold leading-[1.2] tracking-[-0.02em] text-[#0f172a] whitespace-nowrap tabular-nums">
                {kpi.value}
              </span>
              <span className="text-[13px] font-semibold text-[#0f172a]">{kpi.label}</span>
              <span className="text-[12px] text-[#64748b]">{kpi.sub}</span>
              <span className="mt-auto pt-[4px] text-[12px] text-[#475569]">
                Sourced <SourceLink label={kpi.src.label} href={kpi.src.href} />
              </span>
            </div>
          ))}
        </div>

        <p className="m-0 text-[13px] leading-[1.65] text-[#334155]">
          TVS Motor delivered record financial results in FY2025–26, with standalone revenue expanding 30% YoY to ₹47,270 crore and consolidated revenue reaching ₹56,070 crore, supported by strong operating leverage and high double-digit export expansion{' '}
          <SourceLink
            label="Source 2"
            href="https://www.businessupturn.com/finance/stock-market/quarterly-results/tvs-motor-q4-fy26-net-profit-up-17-6-to-%E2%82%B9997-crore-ebitda-beats-estimates-at-%E2%82%B91680-crore-record-5-9-mn-units-sold"
          />.
        </p>
      </div>

      {/* Analyst's insights */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[10px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Analyst&apos;s insights</h4>
        <p className="m-0 text-[13px] leading-[1.65] text-[#334155]">
          TVS Motor has established a highly defensible dual-track positioning, defending lucrative ICE mass-market scooter share (Jupiter, NTORQ) while emerging as India&apos;s foremost legacy OEM in electric two-wheelers through the iQube platform{' '}
          <SourceLink
            label="Source 9"
            href="https://www.tvsmotor.com/media/press-release/tvs-motor-records-30-percent-growth-in-revenue-and-40-percent-growth-in-operating-pbt-in-fy-2025-26"
          />. Its primary competitive edge lies in leveraging an entrenched nationwide service network, strong brand trust, and localized thermal engineering to capture market share from volatile pure-play startups{' '}
          <SourceLink label="Source 8" href="https://www.youtube.com/watch?v=hwPo3TNhJUA" />. Near-term execution priorities center on international expansion via its newly unveiled European electric scooter portfolio (Orbiter and M1-S) while sustaining double-digit EBITDA margins amidst raw material price swings{' '}
          <SourceLink label="Source 6" href="https://www.tvsmotor.com/ar-25-26/TVS-Motor-AR-25-26.pdf" />.
        </p>
      </div>

      {/* Investor Lens Ratings */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[12px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">
          TVS Scooter Platform &amp; Motor Company Investor Lens Ratings
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#e2e8f0] text-[12px] text-[#64748b]">
                <th className="py-[10px] pr-[14px] font-semibold w-[25%]">Dimension</th>
                <th className="py-[10px] pr-[14px] font-semibold w-[19%]">Rating</th>
                <th className="py-[10px] font-semibold">Rationale</th>
              </tr>
            </thead>
            <tbody>
              {[
                { dim: 'Application Potential', score: 5, rating: '5 (High)', rat: 'Spans broad urban commuting, last-mile commercial delivery fleets, and emerging European L1e/A1 electric two-wheeler categories (Source 6).' },
                { dim: 'Commercialization Readiness Level (CRL)', score: 5, rating: '5 (High)', rat: 'Fully commercialized platform with over 1 million iQube units manufactured and high-volume global distribution across 80+ countries (Source 8).' },
                { dim: 'Buzzworthiness', score: 4, rating: '4 (High)', rat: 'High market attention driven by market share gains over pure-play EV rivals, major EICMA unveils, and partnerships with Google and Hyundai (Source 6).' },
                { dim: 'Technology Competition Level', score: 4, rating: '4 (High)', rat: 'Highly crowded sector featuring intense price and software competition from Ola Electric, Bajaj Auto, Ather Energy, and Hero MotoCorp (Source 8).' },
                { dim: 'Regional Impact', score: 4, rating: '4 (High)', rat: 'Dominant domestic Indian market presence with accelerating distribution across South Asia, Southeast Asia, Turkey, and Western Europe (Source 6).' },
                { dim: 'Risks', score: 3, rating: '3 (Medium)', rat: 'Exposed to subsidy rollbacks, lithium-ion raw material supply-chain concentration, and premium valuation scrutiny trading near ~45x earnings (Source 8).' },
                { dim: 'Revenue Magnitude Potential', score: 5, rating: '5 (High)', rat: 'Backed by a ₹56,000+ crore revenue base, strong quarterly free cash flows, and standalone EV volume growth exceeding 30% annually (Source 9).' },
              ].map((r) => (
                <tr key={r.dim} className="border-b border-[#f1f5f9] last:border-b-0">
                  <td className="py-[12px] pr-[14px] font-medium text-[#0f172a] align-top">{r.dim}</td>
                  <td className="py-[12px] pr-[14px] align-top whitespace-nowrap">
                    <div className="flex items-center gap-[6px]">
                      <span className="inline-flex items-center gap-[2px]" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={`h-[6px] w-[6px] rounded-full ${n <= r.score ? 'bg-[#0b66e4]' : 'bg-[#e2e8f0]'
                              }`}
                          />
                        ))}
                      </span>
                      <span className="text-[12px] font-semibold text-[#0b66e4]">{r.rating}</span>
                    </div>
                  </td>
                  <td className="py-[12px] text-[#334155] align-top leading-[1.55]">{r.rat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Watch points: unboxed 3-column hairline grid */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[14px]">
        <h4 className="m-0 text-[15px] font-semibold text-[#0f172a]">Watch points</h4>
        <div className="grid grid-cols-3 gap-[20px] max-[760px]:grid-cols-1">
          {[
            {
              num: '01',
              text: 'Track quarterly EV EBITDA contribution and margin breakeven as subsidy tapering impacts retail pricing',
              src: { label: 'Source 8', href: 'https://www.youtube.com/watch?v=hwPo3TNhJUA' },
            },
            {
              num: '02',
              text: 'Monitor commercial launch velocity and dealership onboarding for the TVS Orbiter and M1-S across Europe',
              src: { label: 'Source 6', href: 'https://www.tvsmotor.com/ar-25-26/TVS-Motor-AR-25-26.pdf' },
            },
            {
              num: '03',
              text: 'Assess operational execution and leadership transition following the consumer finance demerger and CEO handover',
              src: { label: 'Source 10', href: 'https://www.moneycontrol.com/news/business/earnings/tvs-motor-q2-results-net-profit-rises-52-to-rs-1-377-crore-shares-up-4-14062523.html' },
            },
          ].map((wp, idx) => (
            <div
              key={wp.num}
              className={`flex flex-col gap-[6px] ${idx > 0 ? 'border-l border-[#f1f5f9] pl-[20px] max-[760px]:border-l-0 max-[760px]:pl-0' : ''
                }`}
            >
              <span className="text-[11.5px] font-bold text-[#0b66e4] tabular-nums">{wp.num}</span>
              <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
                {wp.text} <SourceLink label={wp.src.label} href={wp.src.href} />.
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence Gap */}
      <div className="border-t border-[#f1f5f9] pt-[24px] flex flex-col gap-[8px]">
        <h4 className="m-0 inline-flex items-center gap-[7px] text-[15px] font-semibold text-[#0f172a]">
          <Search size={14} className="text-[#0b66e4]" />
          <span>Evidence Gaps</span>
        </h4>
        <p className="m-0 text-[13px] leading-[1.6] text-[#334155]">
          Disaggregated gross margin figures and unit economics specifically for the EV scooter segment versus ICE scooters remain undisclosed in audited exchange filings{' '}
          <SourceLink
            label="Source 2"
            href="https://www.businessupturn.com/finance/stock-market/quarterly-results/tvs-motor-q4-fy26-net-profit-up-17-6-to-%E2%82%B9997-crore-ebitda-beats-estimates-at-%E2%82%B91680-crore-record-5-9-mn-units-sold"
          />.
        </p>
      </div>

      {/* Save footer */}
      <div className="flex justify-end border-t border-[#f1f5f9] pt-[12px]">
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
