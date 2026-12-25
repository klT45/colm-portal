import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Section } from '../components/ui/Section';
import { PageHero } from '../components/ui/PageHero';
import { useLanguage } from '../contexts/LanguageContext';
import { useSecondaryNav } from '../contexts/SecondaryNavContext';
import { ProductsOverview } from './products/ProductsOverview';
import { DatasetDistribution } from './products/DatasetDistribution';
import { ModelsList } from './products/ModelsList';
import { ProductsSystems } from './products/ProductsSystems';

export const Products: React.FC = () => {
  const { language, t } = useLanguage();
  const { setItems, activeKey, setActiveKey } = useSecondaryNav();
  const location = useLocation();

  // 用于追踪是否是首次挂载
  const isFirstMount = React.useRef(true);

  useEffect(() => {
    setItems([
      { key: 'dataset', label: 'products.tab.dataset' },
      { key: 'model', label: 'products.tab.model' },
      { key: 'system', label: 'products.tab.system' },
    ]);
    // 如果是从模式详情页返回，恢复 model tab
    if (isFirstMount.current) {
      const fromState = location.state as { fromModelDetail?: boolean } | null;
      if (fromState?.fromModelDetail) {
        setActiveKey('model');
      } else {
        setActiveKey(null);
      }
      isFirstMount.current = false;
    }
  }, [setItems, setActiveKey, location.state]);

  const handleNavigateToSection = (key: string) => {
    setActiveKey(key);
  };

  const isOverview = !activeKey;
  const subPageHeroByKey: Record<string, { titleKey: string; descKey: string }> = {
    model: { titleKey: 'products.tab.model', descKey: 'products.overview.modelDesc' },
    system: { titleKey: 'products.tab.system', descKey: 'products.overview.systemDesc' },
  };
  const subPageHero = activeKey ? subPageHeroByKey[activeKey] : null;

  return (
    <div className="min-h-screen bg-slate-50">
      {isOverview ? (
        <Section
          title={t('products.title')}
          subtitle={t('products.desc')}
          background="gray"
          className="py-10 md:py-12"
          compactHeader
        >
          <ProductsOverview t={t} onNavigate={handleNavigateToSection} />
        </Section>
      ) : (
        <>
          {activeKey === 'dataset' && <DatasetDistribution />}
          {activeKey === 'model' && (
            <>
              {subPageHero && (
                <PageHero title={t(subPageHero.titleKey)} subtitle={t(subPageHero.descKey)} />
              )}
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <ModelsList t={t} />
              </div>
            </>
          )}
          {activeKey === 'system' && (
            <>
              {subPageHero && (
                <PageHero title={t(subPageHero.titleKey)} subtitle={t(subPageHero.descKey)} />
              )}
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <ProductsSystems t={t} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};
