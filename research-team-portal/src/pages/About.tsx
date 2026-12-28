import React, { useEffect, useState } from 'react';
import { apiService } from '../services/apiService';
import { TeamMember } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useSecondaryNav } from '../contexts/SecondaryNavContext';
import { useAuth } from '../contexts/AuthContext';
import { AboutOverview } from './about/AboutOverview';
import { AboutHistory } from './about/AboutHistory';
import { AboutTeam } from './about/AboutTeam';
import { AboutResearch } from './about/AboutResearch';
import { AboutCareers } from './about/AboutCareers';

const aboutTabKeys = ['overview', 'history', 'team', 'research', 'careers'];

const aboutHeroContentByKey: Record<string, { titleKey: string; descKey: string }> = {
  history: { titleKey: 'about.tab.history', descKey: 'about.overview.historyDesc' },
  team: { titleKey: 'about.tab.team', descKey: 'about.overview.teamDesc' },
  research: { titleKey: 'about.tab.research', descKey: 'about.overview.researchDesc' },
  careers: { titleKey: 'about.tab.careers', descKey: 'about.overview.careersDesc' },
};

export const About: React.FC = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState('');
  const { language, t } = useLanguage();
  const { setItems, activeKey, setActiveKey } = useSecondaryNav();
  const { isAuthenticated } = useAuth();

  // 用于追踪是否是首次挂载
  const isFirstMount = React.useRef(true);

  useEffect(() => {
    setItems(
      [
        { key: 'overview', label: 'nav.overview' },
        { key: 'history', label: 'about.tab.history' },
        { key: 'team', label: 'about.tab.team' },
        { key: 'research', label: 'about.tab.research' },
        { key: 'careers', label: 'about.tab.careers' },
      ]
    );
    if (isFirstMount.current) {
      setActiveKey('overview');
      isFirstMount.current = false;
    }
  }, [setItems, setActiveKey]);

  useEffect(() => {
    let cancelled = false;
    setTeamLoading(true);
    setTeamError('');

    apiService
      .getTeam(language)
      .then((result) => {
        if (!cancelled) {
          setTeam(result);
        }
      })
      .catch((error: any) => {
        if (!cancelled) {
          setTeam([]);
          setTeamError(String(error?.message || (language === 'cn' ? '团队成员数据加载失败。' : 'Failed to load team members.')));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setTeamLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  const handleNavigateToSection = (key: string) => {
    setActiveKey(key);
  };

  const resolvedKey =
    activeKey && aboutTabKeys.includes(activeKey) ? activeKey : 'overview';
  const heroContent = resolvedKey !== 'overview' ? aboutHeroContentByKey[resolvedKey] : null;
  const heroTitle = heroContent ? t(heroContent.titleKey) : t('about.title');
  const heroDesc = heroContent ? t(heroContent.descKey) : t('about.desc');

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-100 via-white to-slate-50">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-none bg-blue-600/10 blur-3xl" />
          <div className="absolute -bottom-28 -left-24 w-96 h-96 rounded-none bg-slate-900/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="max-w-4xl">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{heroTitle}</h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600 md:text-lg">{heroDesc}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
        <div className="rounded-none border border-slate-200/80 bg-white px-5 py-6 shadow-sm md:px-7 md:py-7 lg:px-8">
          {resolvedKey === 'overview' && <AboutOverview t={t} onNavigate={handleNavigateToSection} />}
          {resolvedKey === 'history' && <AboutHistory t={t} />}
          {resolvedKey === 'team' && (
            teamError ? (
              <div className="rounded-none border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                {teamError}
              </div>
            ) : teamLoading ? (
              <div className="rounded-none border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
                {language === 'cn' ? '正在加载团队成员数据...' : 'Loading team members...'}
              </div>
            ) : (
              <AboutTeam team={team} />
            )
          )}
          {resolvedKey === 'research' && <AboutResearch language={language} />}
          {resolvedKey === 'careers' && <AboutCareers t={t} />}
        </div>
      </div>
    </div>
  );
};
