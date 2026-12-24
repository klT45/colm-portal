import {
  PAGE_SCHEMA_VERSION,
  TrainingDownloadCategory,
  TrainingDownloadSection,
  TrainingIntroSection,
  TrainingPageContentV1,
} from '../admin/pageManagement/config';

type Translate = (key: string) => string;

const mergeTrainingIntroSection = (
  base: TrainingIntroSection | undefined,
  override: TrainingIntroSection | undefined
): TrainingIntroSection => ({
  ...base,
  ...override,
  courses: override?.courses?.length ? override.courses : (base?.courses || []),
  featureCards: override?.featureCards?.length ? override.featureCards : (base?.featureCards || []),
});

const mergeTrainingDownloadSection = (
  base: TrainingDownloadSection | undefined,
  override: TrainingDownloadSection | undefined
): TrainingDownloadSection => ({
  ...base,
  ...override,
  categories: override?.categories?.length ? override.categories : (base?.categories || []),
  note: {
    ...(base?.note || {}),
    ...(override?.note || {}),
  },
});

export const buildTrainingFallbackContent = (t: Translate): TrainingPageContentV1 => ({
  version: PAGE_SCHEMA_VERSION,
  intro: {
    en: {
      courses: [
        {
          id: 'course1',
          title: t('training.intro.course1.title'),
          description: t('training.intro.course1.desc'),
          duration: t('training.intro.course1.duration'),
          level: t('training.intro.course1.level'),
          iconKey: 'book-open',
          color: 'blue',
        },
        {
          id: 'course2',
          title: t('training.intro.course2.title'),
          description: t('training.intro.course2.desc'),
          duration: t('training.intro.course2.duration'),
          level: t('training.intro.course2.level'),
          iconKey: 'graduation-cap',
          color: 'emerald',
        },
        {
          id: 'course3',
          title: t('training.intro.course3.title'),
          description: t('training.intro.course3.desc'),
          duration: t('training.intro.course3.duration'),
          level: t('training.intro.course3.level'),
          iconKey: 'users',
          color: 'purple',
        },
      ],
      featureCards: [
        {
          title: 'Expert Instructors',
          description: 'Learn from leading researchers in land-atmosphere interaction modeling.',
          iconKey: 'graduation-cap',
          color: 'blue',
        },
        {
          title: 'Hands-on Practice',
          description: 'Work with real datasets and models in practical sessions.',
          iconKey: 'book-open',
          color: 'emerald',
        },
      ],
    },
    cn: {
      courses: [
        {
          id: 'course1',
          title: t('training.intro.course1.title'),
          description: t('training.intro.course1.desc'),
          duration: t('training.intro.course1.duration'),
          level: t('training.intro.course1.level'),
          iconKey: 'book-open',
          color: 'blue',
        },
        {
          id: 'course2',
          title: t('training.intro.course2.title'),
          description: t('training.intro.course2.desc'),
          duration: t('training.intro.course2.duration'),
          level: t('training.intro.course2.level'),
          iconKey: 'graduation-cap',
          color: 'emerald',
        },
        {
          id: 'course3',
          title: t('training.intro.course3.title'),
          description: t('training.intro.course3.desc'),
          duration: t('training.intro.course3.duration'),
          level: t('training.intro.course3.level'),
          iconKey: 'users',
          color: 'purple',
        },
      ],
      featureCards: [
        {
          title: '资深导师',
          description: '由陆气相互作用研究方向的一线科研人员带领学习。',
          iconKey: 'graduation-cap',
          color: 'blue',
        },
        {
          title: '实践训练',
          description: '结合真实数据集与模型环境开展上机练习。',
          iconKey: 'book-open',
          color: 'emerald',
        },
      ],
    },
  },
  download: {
    en: {
      categories: [
        {
          id: 'materials',
          title: t('training.download.category1'),
          iconKey: 'file-text',
          color: 'blue',
          items: [
            { name: 'CoLM User Guide', size: '5.2 MB', format: 'PDF' },
            { name: 'Data Assimilation Handbook', size: '3.8 MB', format: 'PDF' },
            { name: 'Climate Analysis Tutorial', size: '2.1 MB', format: 'PDF' },
            { name: 'Model Parameters Reference', size: '1.5 MB', format: 'PDF' },
          ],
        },
        {
          id: 'software',
          title: t('training.download.category2'),
          iconKey: 'monitor',
          color: 'emerald',
          items: [
            { name: 'CoLM Model Package', size: '120 MB', format: 'ZIP' },
            { name: 'Visualization Toolkit', size: '45 MB', format: 'ZIP' },
            { name: 'Analysis Scripts', size: '15 MB', format: 'ZIP' },
          ],
        },
        {
          id: 'data',
          title: t('training.download.category3'),
          iconKey: 'database',
          color: 'purple',
          items: [
            { name: 'Sample Dataset 1', size: '250 MB', format: 'NC' },
            { name: 'Sample Dataset 2', size: '180 MB', format: 'NC' },
            { name: 'Climate Indices', size: '45 MB', format: 'CSV' },
          ],
        },
      ],
      note: {
        title: 'Note',
        description:
          'Some materials may require authentication to download. If you encounter any issues, please contact us for assistance.',
      },
    },
    cn: {
      categories: [
        {
          id: 'materials',
          title: t('training.download.category1'),
          iconKey: 'file-text',
          color: 'blue',
          items: [
            { name: 'CoLM 用户手册', size: '5.2 MB', format: 'PDF' },
            { name: '数据同化手册', size: '3.8 MB', format: 'PDF' },
            { name: '气候分析教程', size: '2.1 MB', format: 'PDF' },
            { name: '模型参数参考', size: '1.5 MB', format: 'PDF' },
          ],
        },
        {
          id: 'software',
          title: t('training.download.category2'),
          iconKey: 'monitor',
          color: 'emerald',
          items: [
            { name: 'CoLM 模型包', size: '120 MB', format: 'ZIP' },
            { name: '可视化工具集', size: '45 MB', format: 'ZIP' },
            { name: '分析脚本', size: '15 MB', format: 'ZIP' },
          ],
        },
        {
          id: 'data',
          title: t('training.download.category3'),
          iconKey: 'database',
          color: 'purple',
          items: [
            { name: '示例数据集 1', size: '250 MB', format: 'NC' },
            { name: '示例数据集 2', size: '180 MB', format: 'NC' },
            { name: '气候指数', size: '45 MB', format: 'CSV' },
          ],
        },
      ],
      note: {
        title: '说明',
        description: '部分资料下载前需要认证。如遇到问题，请联系团队获取协助。',
      },
    },
  },
});

export const mergeTrainingContent = (
  content: TrainingPageContentV1 | null | undefined,
  fallback: TrainingPageContentV1
): TrainingPageContentV1 => ({
  version: PAGE_SCHEMA_VERSION,
  intro: {
    cn: mergeTrainingIntroSection(fallback.intro?.cn, content?.intro?.cn),
    en: mergeTrainingIntroSection(fallback.intro?.en, content?.intro?.en),
  },
  download: {
    cn: mergeTrainingDownloadSection(fallback.download?.cn, content?.download?.cn),
    en: mergeTrainingDownloadSection(fallback.download?.en, content?.download?.en),
  },
});

export const getTrainingDownloadItemsCount = (categories: TrainingDownloadCategory[] = []) =>
  categories.reduce((count, category) => count + (category.items?.length || 0), 0);
