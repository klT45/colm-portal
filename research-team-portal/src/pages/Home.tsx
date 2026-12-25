import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Database,
  MapPin,
  Pin,
  UserRound,
} from 'lucide-react';
import { pageContentService } from '../services/pageContentService';
import { pageService } from '../services/pageService';
import { resolveMediaUrl } from '../services/mediaUrl';
import { MeetingNotice, meetingNoticeService } from '../services/meetingNoticeService';
import { useLanguage } from '../contexts/LanguageContext';
import { RoutePath } from '../types';

interface HomeProps {
  onNavigate: (path: RoutePath) => void;
}

type HomeSectionKey = 'hero' | 'stats' | 'news';
type LanguageKey = 'cn' | 'en';

type HomeLayoutSchemaV1 = {
  version: 1;
  sections: HomeSectionKey[];
};

type LocalizedValue<T> = {
  en?: T;
  cn?: T;
};

type HomeHeroContent = {
  title?: string;
  description?: string;
};

type HomeSectionIntro = {
  eyebrow?: string;
  title?: string;
  description?: string;
};

type HomeQuickStatContent = {
  label?: string;
  value?: string;
};

type HomeSlideContent = {
  image?: string;
  title?: string;
  timeResolution?: string;
  dataTime?: string;
  description?: string;
  tags?: string[];
  route?: string;
};

type HomeHighlightContent = {
  title?: string;
  description?: string;
  image?: string;
  tag?: string;
  route?: string;
};

type HomeProductEntryContent = {
  title?: string;
  description?: string;
  image?: string;
  route?: string;
};

type HomePageContentV1 = {
  version: 1;
  hero?: LocalizedValue<HomeHeroContent>;
  highlightSection?: LocalizedValue<HomeSectionIntro>;
  productSection?: LocalizedValue<HomeSectionIntro>;
  quickStats?: LocalizedValue<HomeQuickStatContent[]>;
  heroSlides?: LocalizedValue<HomeSlideContent[]>;
  highlightCards?: LocalizedValue<HomeHighlightContent[]>;
  productEntries?: LocalizedValue<HomeProductEntryContent[]>;
};

type HeroSlide = {
  image: string;
  title: string;
  timeResolution: string;
  dataTime: string;
  description: string;
  tags: string[];
  route: RoutePath;
};

type HighlightCard = {
  title: string;
  desc: string;
  image: string;
  tag: string;
  route: RoutePath;
};

type ProductEntry = {
  title: string;
  desc: string;
  image: string;
  route: RoutePath;
};

type QuickStat = {
  icon: React.ReactNode;
  label: string;
  value: string;
};

const safeParseSchema = (raw: string | null | undefined): HomeLayoutSchemaV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const sections = Array.isArray((parsed as any).sections) ? (parsed as any).sections : null;
    if (!sections) return null;
    const normalized = sections.filter((s: any) =>
      ['hero', 'stats', 'news'].includes(String(s))
    ) as HomeSectionKey[];
    return {
      version: 1,
      sections: normalized,
    };
  } catch {
    return null;
  }
};

const safeParseHomeContent = (raw: string | null | undefined): HomePageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if ((parsed as any).version !== 1) return null;
    return parsed as HomePageContentV1;
  } catch {
    return null;
  }
};

const mapRoutePath = (route: string | undefined, fallback: RoutePath): RoutePath => {
  if (!route) return fallback;
  return route as RoutePath;
};

const iconByIndex = (index: number) => {
  if (index === 0) return <Database className="h-5 w-5" />;
  if (index === 1) return <Activity className="h-5 w-5" />;
  return <BookOpen className="h-5 w-5" />;
};

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [publishedSchema, setPublishedSchema] = useState<HomeLayoutSchemaV1 | null>(null);
  const [publishedContent, setPublishedContent] = useState<HomePageContentV1 | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [meetingNotices, setMeetingNotices] = useState<MeetingNotice[]>([]);
  const { language } = useLanguage();
  const lang = language as LanguageKey;

  useEffect(() => {
    let cancelled = false;

    Promise.all([pageService.getPublishedSchema('home'), pageContentService.getPublishedContent('home')])
      .then(([schema, content]) => {
        const parsedSchema = safeParseSchema(schema);
        const parsedContent = safeParseHomeContent(content);

        if (!parsedSchema || parsedSchema.sections.length === 0) {
          throw new Error(language === 'cn' ? 'home 布局解析失败。' : 'Failed to parse home layout.');
        }
        if (!parsedContent) {
          throw new Error(language === 'cn' ? 'home 内容解析失败。' : 'Failed to parse home content.');
        }

        if (!cancelled) {
          setPublishedSchema(parsedSchema);
          setPublishedContent(parsedContent);
        }
      })
      .catch((error: any) => {
        if (!cancelled) {
          setPublishedSchema(null);
          setPublishedContent(null);
          setLoadError(String(error?.message || (language === 'cn' ? 'home 内容加载失败。' : 'Failed to load home content.')));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    let cancelled = false;
    meetingNoticeService.listPublic(lang, 1)
      .then((data) => {
        if (!cancelled) setMeetingNotices(data);
      })
      .catch((error) => {
        console.error('Failed to load meeting notices:', error);
        if (!cancelled) setMeetingNotices([]);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const heroTitle = publishedContent?.hero?.[lang]?.title || '';
  const heroDesc = publishedContent?.hero?.[lang]?.description || '';

  const heroSlides = useMemo<HeroSlide[]>(() => {
    const contentSlides = publishedContent?.heroSlides?.[lang];
    if (!Array.isArray(contentSlides)) return [];
    return contentSlides
      .filter((slide) => slide && slide.image)
      .map((slide) => ({
        image: resolveMediaUrl(slide.image || ''),
        title: slide.title || '',
        timeResolution: slide.timeResolution || '',
        dataTime: slide.dataTime || '',
        description: slide.description || '',
        tags: Array.isArray(slide.tags) ? slide.tags.filter(Boolean) : [],
        route: mapRoutePath(slide.route, RoutePath.HOME),
      }));
  }, [lang, publishedContent]);

  const highlightSection = publishedContent?.highlightSection?.[lang] || {};
  const productSection = publishedContent?.productSection?.[lang] || {};

  const quickStats = useMemo<QuickStat[]>(() => {
    const contentStats = publishedContent?.quickStats?.[lang];
    const source = Array.isArray(contentStats) ? contentStats : [];
    return source.map((item, index) => ({
      icon: iconByIndex(index),
      label: item.label || '',
      value: item.value || '',
    }));
  }, [lang, publishedContent]);

  const highlightCards = useMemo<HighlightCard[]>(() => {
    const contentCards = publishedContent?.highlightCards?.[lang];
    if (!Array.isArray(contentCards)) return [];
    return contentCards
      .filter((item) => item && item.image)
      .map((item) => ({
        title: item.title || '',
        desc: item.description || '',
        image: resolveMediaUrl(item.image || ''),
        tag: item.tag || '',
        route: mapRoutePath(item.route, RoutePath.HOME),
      }));
  }, [lang, publishedContent]);

  const productEntries = useMemo<ProductEntry[]>(() => {
    const contentEntries = publishedContent?.productEntries?.[lang];
    if (!Array.isArray(contentEntries)) return [];
    return contentEntries
      .filter((item) => item && item.title)
      .map((item) => ({
        title: item.title || '',
        desc: item.description || '',
        image: resolveMediaUrl(item.image || ''),
        route: mapRoutePath(item.route, RoutePath.HOME),
      }));
  }, [lang, publishedContent]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    setActiveSlide(0);
  }, [lang, heroSlides.length]);

  const currentSlide = heroSlides.length > 0 ? heroSlides[activeSlide % heroSlides.length] : null;

  const formatMeetingTime = (value?: string | null) => {
    if (!value) return lang === 'cn' ? '\u65f6\u95f4\u5f85\u5b9a' : 'Time TBD';
    return new Date(value).toLocaleString(lang === 'cn' ? 'zh-CN' : 'en-US', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const featuredMeetingNotice = meetingNotices[0] || null;

  const heroMeetingNotice = featuredMeetingNotice ? (
    <div className="mt-auto border-t border-slate-200 bg-white/80 pt-4">
      <button
        onClick={() => onNavigate(RoutePath.LEARNING)}
        className="group flex w-full flex-col gap-3 text-left sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-amber-100 text-amber-700 ring-1 ring-amber-200">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">
                {lang === 'cn' ? '\u7ec4\u4f1a\u901a\u77e5' : 'Meeting notice'}
              </span>
              {featuredMeetingNotice.isPinned ? (
                <span className="inline-flex items-center gap-1 rounded-none bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  <Pin className="h-3 w-3" />
                  {lang === 'cn' ? '\u7f6e\u9876' : 'Pinned'}
                </span>
              ) : null}
            </div>
            <h3 className="mt-1 line-clamp-2 text-base font-bold leading-6 text-slate-950 transition group-hover:text-amber-700">
              {featuredMeetingNotice.title || featuredMeetingNotice.titleCn}
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-amber-600" />
                {formatMeetingTime(featuredMeetingNotice.meetingTime)}
              </span>
              {featuredMeetingNotice.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-600" />
                  {featuredMeetingNotice.location}
                </span>
              ) : null}
              {featuredMeetingNotice.speaker ? (
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5 text-amber-600" />
                  {featuredMeetingNotice.speaker}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center text-xs font-semibold text-slate-900 transition group-hover:text-amber-700">
          {lang === 'cn' ? '\u67e5\u770b\u5168\u90e8' : 'View all'}
          <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  ) : null;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (el.dataset.fallbackApplied) return;
    el.dataset.fallbackApplied = '1';
    el.src = '/images/dataset-cover-default.jpg';
  };

  const heroSection = currentSlide ? (
    <section className="bg-slate-100">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pt-10">
        <div className="mb-5">
          <h1 className="text-3xl font-bold leading-tight text-slate-950 md:text-5xl">
            {heroTitle}
          </h1>
          {heroDesc ? (
            <p className="mt-3 text-lg leading-8 text-slate-600">{heroDesc}</p>
          ) : null}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.88fr)] lg:items-stretch">
          <div className="relative h-full min-h-[300px] overflow-hidden rounded-none border border-slate-200 bg-slate-900 shadow-xl md:min-h-[340px] lg:min-h-[390px]">
            <div className="relative h-full overflow-hidden">
              {heroSlides.map((slide, index) => (
                <img
                  key={`${slide.title || 'slide'}-${index}`}
                  src={slide.image}
                  alt={slide.title}
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ${
                    activeSlide % heroSlides.length === index ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                  }`}
                  onError={handleImageError}
                />
              ))}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.06)_0%,rgba(15,23,42,0.26)_100%)]" />

              <div className="absolute bottom-4 left-4 z-10 flex gap-2">
                {heroSlides.map((slide, index) => (
                  <button
                    key={`${slide.title || 'slide'}-dot-${index}`}
                    onClick={() => setActiveSlide(index)}
                    className={`h-2.5 rounded-none transition-all ${
                      activeSlide % heroSlides.length === index ? 'w-8 bg-sky-500' : 'w-2.5 bg-white/55'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>

              <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
                <button
                  onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                  className="rounded-none border border-white/30 bg-slate-900/70 p-2 text-white backdrop-blur transition hover:bg-slate-900"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                  className="rounded-none border border-white/30 bg-slate-900/70 p-2 text-white backdrop-blur transition hover:bg-slate-900"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex h-full flex-col rounded-none border border-slate-200 bg-white p-5 shadow-lg lg:p-6">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">
                {lang === 'cn' ? '当前重点内容' : 'Current featured entry'}
              </div>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">{currentSlide.title}</h2>
            </div>

            <div className="mt-5 grid gap-4 rounded-none bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  {lang === 'cn' ? '时间分辨率' : 'Time resolution'}
                </div>
                <div className="mt-2 text-sm font-semibold text-slate-900">{currentSlide.timeResolution}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                  {lang === 'cn' ? '数据时间' : 'Data period'}
                </div>
                <div className="mt-2 inline-flex items-center text-sm font-semibold text-slate-900">
                  <Clock3 className="mr-2 h-4 w-4 text-sky-600" />
                  {currentSlide.dataTime}
                </div>
              </div>
            </div>

            {currentSlide.description ? (
              <p className="mt-5 text-base leading-7 text-slate-600">{currentSlide.description}</p>
            ) : null}

            {currentSlide.tags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {currentSlide.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-none border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <button
              onClick={() => onNavigate(currentSlide.route)}
              className="mt-6 inline-flex items-center rounded-none bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {lang === 'cn' ? '查看详情' : 'View details'}
              <ArrowRight className="ml-2 h-4 w-4" />
            </button>

            {quickStats.length > 0 ? (
              <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-3">
                {quickStats.map((item) => (
                  <div key={`${item.label}-${item.value}`} className="rounded-none border border-slate-200 bg-slate-50 p-3">
                    <div className="inline-flex rounded-none bg-white p-2 text-sky-700 shadow-sm">{item.icon}</div>
                    <div className="mt-3 text-sm font-semibold text-slate-900">{item.value}</div>
                    <div className="mt-1 text-xs leading-5 text-slate-500">{item.label}</div>
                  </div>
                ))}
              </div>
            ) : null}

            {heroMeetingNotice}
          </div>
        </div>
      </div>
    </section>
  ) : null;

  const quadSection =
    highlightCards.length > 0 ? (
      <section className="bg-slate-50 py-10 md:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 rounded-none border border-amber-100 bg-gradient-to-r from-amber-50 via-white to-yellow-50 px-5 py-5 md:px-7 md:py-6">
            <div className="max-w-3xl">
              {highlightSection.eyebrow ? (
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
                  {highlightSection.eyebrow}
                </div>
              ) : null}
              {highlightSection.title ? (
                <h2 className="mt-2 text-3xl font-bold text-slate-900">{highlightSection.title}</h2>
              ) : null}
              {highlightSection.description ? (
                <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
                  {highlightSection.description}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {highlightCards.map((item) => (
              <button
                key={`${item.title}-${item.route}`}
                onClick={() => onNavigate(item.route)}
                className="group overflow-hidden rounded-none border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-2 w-full bg-amber-300" />
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      onError={handleImageError}
                  />
                  {item.tag ? (
                    <div className="absolute left-4 top-4 rounded-none bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                      {item.tag}
                    </div>
                  ) : null}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    ) : null;

  const cardsSection =
    productEntries.length > 0 ? (
      <section className="bg-white py-12 md:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)] xl:items-stretch">
            <aside className="xl:sticky xl:top-28">
              <div className="rounded-none border border-slate-200 bg-slate-50 p-5 shadow-sm md:p-6">
                {productSection.eyebrow ? (
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">
                    {productSection.eyebrow}
                  </div>
                ) : null}
                {productSection.title ? (
                  <h2 className="mt-3 text-3xl font-bold text-slate-900">{productSection.title}</h2>
                ) : null}
                {productSection.description ? (
                  <p className="mt-4 text-base leading-7 text-slate-600">{productSection.description}</p>
                ) : null}

                <div className="mt-6 space-y-3">
                  {productEntries.map((item) => (
                    <button
                      key={`${item.title}-${item.route}`}
                      onClick={() => onNavigate(item.route)}
                      className="group flex w-full items-center justify-between rounded-none border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-sky-300 hover:bg-sky-50 hover:shadow-sm"
                    >
                      <div>
                        <div className="text-base font-semibold text-slate-900">{item.title}</div>
                        <div className="mt-1 text-sm text-slate-500">{item.desc}</div>
                      </div>
                      <ArrowRight className="ml-4 h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-sky-700" />
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <div className="grid auto-rows-fr gap-6 md:grid-cols-2 xl:grid-cols-3">
              {productEntries.map((item) => (
                <button
                  key={`${item.title}-${item.image}-${item.route}`}
                  onClick={() => onNavigate(item.route)}
                  className="group flex h-full flex-col overflow-hidden rounded-none border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-[220px] overflow-hidden bg-slate-200 md:h-[240px]">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={handleImageError}
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col px-5 py-5">
                    <h3 className="text-2xl font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{item.desc}</p>
                    <div className="mt-5 inline-flex items-center text-sm font-semibold text-slate-900 transition group-hover:text-sky-700">
                      {lang === 'cn' ? '进入模块' : 'Open module'}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    ) : null;

  const sectionMap: Record<string, React.ReactNode> = {
    hero: heroSection,
    stats: quadSection,
    news: cardsSection,
  };

  const order = publishedSchema?.sections || [];

  return (
    <div className="flex flex-col">
      {isLoading ? (
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-none border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
            {language === 'cn' ? '正在加载首页内容...' : 'Loading homepage content...'}
          </div>
        </div>
      ) : loadError ? (
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {loadError}
          </div>
        </div>
      ) : null}

      {order.map((key, index) => (
        <React.Fragment key={`${key}-${index}`}>{sectionMap[key] ?? null}</React.Fragment>
      ))}
    </div>
  );
};
