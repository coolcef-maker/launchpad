'use client';

import type { PageSchema } from '@/ai/schemas/page-schema.zod';
import type { Section } from '@/ai/schemas/section-schemas.zod';

interface PagePreviewProps {
  page: PageSchema | null;
}

export function PagePreview({ page }: PagePreviewProps) {
  if (!page) {
    return <EmptyState />;
  }

  const { theme } = page;

  return (
    <div
      className="min-h-full"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.foreground,
        fontFamily: theme.fonts.body,
      }}
    >
      {page.sections.map((section) => (
        <SectionRenderer key={section.id} section={section} theme={theme} />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400 space-y-4">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <rect x="8" y="8" width="48" height="48" rx="8" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
        <path d="M24 32h16M32 24v16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="text-center">
        <p className="text-lg font-medium text-gray-500">No page yet</p>
        <p className="text-sm">Use the AI sidebar to describe your business and generate a landing page.</p>
      </div>
    </div>
  );
}

// ── Section renderer (visual preview of each section type) ──

function SectionRenderer({ section, theme }: { section: Section; theme: PageSchema['theme'] }) {
  const bg = sectionBg(section.background, theme);
  const py = sectionPadding(section.paddingY);

  return (
    <div style={{ backgroundColor: bg }} className={py}>
      <div className="max-w-5xl mx-auto px-6">
        {renderSection(section, theme)}
      </div>
    </div>
  );
}

function renderSection(section: Section, theme: PageSchema['theme']) {
  switch (section.type) {
    case 'hero':
      return <HeroSection section={section} theme={theme} />;
    case 'features':
      return <FeaturesSection section={section} theme={theme} />;
    case 'cta':
      return <CTASection section={section} theme={theme} />;
    case 'testimonials':
      return <TestimonialsSection section={section} />;
    case 'pricing':
      return <PricingSection section={section} theme={theme} />;
    case 'faq':
      return <FAQSection section={section} />;
    case 'stats':
      return <StatsSection section={section} theme={theme} />;
    case 'logos':
      return <LogosSection section={section} />;
    case 'contact':
      return <ContactSection section={section} theme={theme} />;
    case 'footer':
      return <FooterSection section={section} />;
    case 'content':
      return <ContentSection section={section} />;
    default:
      return <div className="py-4 text-gray-400 text-sm">Unknown section type</div>;
  }
}

// ── Individual section renderers ──

function HeroSection({ section, theme }: { section: Extract<Section, { type: 'hero' }>; theme: PageSchema['theme'] }) {
  const align = section.alignment || 'center';
  const textAlign = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  return (
    <div className={`py-16 ${textAlign}`}>
      <h1
        className="text-4xl font-bold mb-4"
        style={{ fontFamily: theme.fonts.heading }}
      >
        {section.headline}
      </h1>
      {section.subheadline && (
        <p className="text-xl opacity-80 mb-3">{section.subheadline}</p>
      )}
      {section.description && (
        <p className="text-base opacity-70 mb-6 max-w-2xl mx-auto">{section.description}</p>
      )}
      {section.buttons && section.buttons.length > 0 && (
        <div className="flex gap-3 flex-wrap justify-center">
          {section.buttons.map((btn, i) => (
            <ButtonPreview key={i} button={btn} theme={theme} />
          ))}
        </div>
      )}
    </div>
  );
}

function FeaturesSection({ section, theme }: { section: Extract<Section, { type: 'features' }>; theme: PageSchema['theme'] }) {
  const cols = section.columns || '3';
  const gridCols = cols === '2' ? 'grid-cols-1 md:grid-cols-2' : cols === '4' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 md:grid-cols-3';
  return (
    <div className="py-12">
      {section.headline && (
        <h2 className="text-3xl font-bold text-center mb-2" style={{ fontFamily: theme.fonts.heading }}>
          {section.headline}
        </h2>
      )}
      {section.subheadline && (
        <p className="text-center opacity-70 mb-8">{section.subheadline}</p>
      )}
      <div className={`grid ${gridCols} gap-6`}>
        {section.items.map((item, i) => (
          <div key={i} className="p-4 rounded-lg border border-gray-200/50">
            {item.icon && <div className="text-2xl mb-2">{item.icon}</div>}
            <h3 className="font-semibold mb-1">{item.title}</h3>
            <p className="text-sm opacity-70">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CTASection({ section, theme }: { section: Extract<Section, { type: 'cta' }>; theme: PageSchema['theme'] }) {
  return (
    <div className="py-12 text-center">
      <h2 className="text-3xl font-bold mb-3" style={{ fontFamily: theme.fonts.heading }}>
        {section.headline}
      </h2>
      {section.description && <p className="opacity-70 mb-6 max-w-xl mx-auto">{section.description}</p>}
      <div className="flex gap-3 flex-wrap justify-center">
        {section.buttons.map((btn, i) => (
          <ButtonPreview key={i} button={btn} theme={theme} />
        ))}
      </div>
    </div>
  );
}

function TestimonialsSection({ section }: { section: Extract<Section, { type: 'testimonials' }> }) {
  return (
    <div className="py-12">
      {section.headline && <h2 className="text-3xl font-bold text-center mb-8">{section.headline}</h2>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {section.items.map((item, i) => (
          <div key={i} className="p-5 rounded-lg border border-gray-200/50">
            <p className="italic mb-3 opacity-80">&ldquo;{item.quote}&rdquo;</p>
            <div>
              <p className="font-semibold text-sm">{item.author}</p>
              {(item.role || item.company) && (
                <p className="text-xs opacity-60">
                  {[item.role, item.company].filter(Boolean).join(', ')}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PricingSection({ section, theme }: { section: Extract<Section, { type: 'pricing' }>; theme: PageSchema['theme'] }) {
  return (
    <div className="py-12">
      {section.headline && (
        <h2 className="text-3xl font-bold text-center mb-2" style={{ fontFamily: theme.fonts.heading }}>
          {section.headline}
        </h2>
      )}
      {section.subheadline && <p className="text-center opacity-70 mb-8">{section.subheadline}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {section.tiers.map((tier, i) => (
          <div
            key={i}
            className={`p-6 rounded-lg border ${tier.highlighted ? 'border-2 shadow-lg' : 'border-gray-200/50'}`}
            style={tier.highlighted ? { borderColor: theme.colors.primary } : undefined}
          >
            <h3 className="font-bold text-lg mb-1">{tier.name}</h3>
            <p className="text-3xl font-bold mb-2">{tier.price}</p>
            {tier.description && <p className="text-sm opacity-70 mb-4">{tier.description}</p>}
            <ul className="space-y-1 mb-4">
              {tier.features.map((f, fi) => (
                <li key={fi} className="text-sm flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">&#10003;</span>
                  {f}
                </li>
              ))}
            </ul>
            {tier.cta && <ButtonPreview button={tier.cta} theme={theme} />}
          </div>
        ))}
      </div>
    </div>
  );
}

function FAQSection({ section }: { section: Extract<Section, { type: 'faq' }> }) {
  return (
    <div className="py-12 max-w-2xl mx-auto">
      {section.headline && <h2 className="text-3xl font-bold text-center mb-8">{section.headline}</h2>}
      <div className="space-y-4">
        {section.items.map((item, i) => (
          <div key={i} className="border-b border-gray-200/50 pb-4">
            <h3 className="font-semibold mb-1">{item.question}</h3>
            <p className="text-sm opacity-70">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatsSection({ section, theme }: { section: Extract<Section, { type: 'stats' }>; theme: PageSchema['theme'] }) {
  return (
    <div className="py-12">
      {section.headline && <h2 className="text-3xl font-bold text-center mb-8">{section.headline}</h2>}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {section.items.map((item, i) => (
          <div key={i}>
            <p className="text-3xl font-bold" style={{ color: theme.colors.primary }}>{item.value}</p>
            <p className="text-sm opacity-70 mt-1">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogosSection({ section }: { section: Extract<Section, { type: 'logos' }> }) {
  return (
    <div className="py-8">
      {section.headline && <p className="text-center text-sm opacity-60 mb-4">{section.headline}</p>}
      <div className="flex flex-wrap items-center justify-center gap-8">
        {section.items.map((item, i) => (
          <div key={i} className="text-sm font-semibold opacity-40">{item.name}</div>
        ))}
      </div>
    </div>
  );
}

function ContactSection({ section, theme }: { section: Extract<Section, { type: 'contact' }>; theme: PageSchema['theme'] }) {
  return (
    <div className="py-12 max-w-lg mx-auto">
      {section.headline && <h2 className="text-3xl font-bold text-center mb-3">{section.headline}</h2>}
      {section.description && <p className="text-center opacity-70 mb-6">{section.description}</p>}
      <div className="space-y-3">
        {section.fields?.map((field, i) => (
          <div key={i}>
            <label className="block text-sm font-medium mb-1">{field.label}</label>
            {field.type === 'textarea' ? (
              <div className="w-full h-20 rounded-md border border-gray-300 bg-white/50" />
            ) : (
              <div className="w-full h-9 rounded-md border border-gray-300 bg-white/50" />
            )}
          </div>
        ))}
        <button
          className="w-full py-2 rounded-md text-white font-medium text-sm"
          style={{ backgroundColor: theme.colors.primary }}
        >
          {section.submitLabel || 'Submit'}
        </button>
      </div>
    </div>
  );
}

function FooterSection({ section }: { section: Extract<Section, { type: 'footer' }> }) {
  return (
    <div className="py-8 border-t border-gray-200/30">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/3">
          {section.companyName && <p className="font-bold mb-1">{section.companyName}</p>}
          {section.description && <p className="text-sm opacity-60">{section.description}</p>}
        </div>
        {section.columns && section.columns.length > 0 && (
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6">
            {section.columns.map((col, i) => (
              <div key={i}>
                <p className="font-semibold text-sm mb-2">{col.title}</p>
                <ul className="space-y-1">
                  {col.links.map((link, li) => (
                    <li key={li} className="text-sm opacity-60 hover:opacity-100 cursor-pointer">
                      {link.label}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
      {section.copyright && (
        <p className="text-xs opacity-40 mt-6 text-center">{section.copyright}</p>
      )}
    </div>
  );
}

function ContentSection({ section }: { section: Extract<Section, { type: 'content' }> }) {
  return (
    <div className="py-12">
      {section.headline && <h2 className="text-3xl font-bold mb-4">{section.headline}</h2>}
      <div className="prose prose-sm max-w-none opacity-80 whitespace-pre-wrap">
        {section.body}
      </div>
    </div>
  );
}

// ── Shared button preview ──

function ButtonPreview({ button, theme }: { button: { label: string; variant: string; size?: string }; theme: PageSchema['theme'] }) {
  const sizeClass = button.size === 'lg' ? 'px-6 py-3 text-base' : button.size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-2 text-sm';

  let style: React.CSSProperties = {};
  let className = `inline-block rounded-md font-medium ${sizeClass}`;

  switch (button.variant) {
    case 'primary':
      style = { backgroundColor: theme.colors.primary, color: '#ffffff' };
      break;
    case 'secondary':
      style = { backgroundColor: theme.colors.secondary, color: '#ffffff' };
      break;
    case 'outline':
      className += ' border-2';
      style = { borderColor: theme.colors.primary, color: theme.colors.primary };
      break;
    case 'ghost':
      style = { color: theme.colors.primary };
      break;
    case 'link':
      className += ' underline';
      style = { color: theme.colors.primary };
      break;
  }

  return <span className={className} style={style}>{button.label}</span>;
}

// ── Helpers ──

function sectionBg(bg: string | undefined, theme: PageSchema['theme']): string | undefined {
  switch (bg) {
    case 'light': return theme.colors.muted || '#f8f9fa';
    case 'dark': return '#1a1a2e';
    case 'primary': return theme.colors.primary;
    case 'gradient': return undefined;
    default: return undefined;
  }
}

function sectionPadding(py: string | undefined): string {
  switch (py) {
    case 'none': return 'py-0';
    case 'sm': return 'py-4';
    case 'lg': return 'py-16';
    case 'xl': return 'py-24';
    default: return 'py-8';
  }
}
