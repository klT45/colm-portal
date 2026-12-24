export type AboutHistoryLocalizedValue<T> = {
  cn?: T;
  en?: T;
};

export type AboutHistoryTimelineItem = {
  label: string;
  imageUrl: string;
  alt: string;
  caption?: string;
};

export type AboutHistoryPageContentV1 = {
  version: 1;
  timeline?: AboutHistoryLocalizedValue<AboutHistoryTimelineItem[]>;
};

export const aboutHistoryFallbackContent: AboutHistoryPageContentV1 = {
  version: 1,
  timeline: {
    cn: [
      { label: '2008', imageUrl: '/2008.jpg', alt: '2008 年团队历史影像' },
      { label: '2013', imageUrl: '/group_photo_2013.jpg', alt: '2013 年团队合影' },
      { label: '2016a', imageUrl: '/group_photo_2016a.jpg', alt: '2016 年团队活动影像 A' },
      { label: '2016b', imageUrl: '/group_photo_2016b.jpg', alt: '2016 年团队活动影像 B' },
    ],
    en: [
      { label: '2008', imageUrl: '/2008.jpg', alt: 'Research group archive image from 2008' },
      { label: '2013', imageUrl: '/group_photo_2013.jpg', alt: 'Research group photo from 2013' },
      { label: '2016a', imageUrl: '/group_photo_2016a.jpg', alt: 'Research group activity image A from 2016' },
      { label: '2016b', imageUrl: '/group_photo_2016b.jpg', alt: 'Research group activity image B from 2016' },
    ],
  },
};

export const mergeAboutHistoryContent = (
  content: AboutHistoryPageContentV1 | null | undefined,
  fallback: AboutHistoryPageContentV1 = aboutHistoryFallbackContent
): AboutHistoryPageContentV1 => ({
  version: 1,
  timeline: {
    cn: Array.isArray(content?.timeline?.cn) ? content.timeline.cn : fallback.timeline?.cn || [],
    en: Array.isArray(content?.timeline?.en) ? content.timeline.en : fallback.timeline?.en || [],
  },
});

export const safeParseAboutHistoryContent = (raw: string | null | undefined): AboutHistoryPageContentV1 | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as AboutHistoryPageContentV1;
  } catch {
    return null;
  }
};
