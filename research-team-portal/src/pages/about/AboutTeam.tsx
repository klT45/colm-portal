import React, { useMemo, useState } from 'react';
import { TeamMember } from '../../types';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

interface AboutTeamProps {
  team: TeamMember[];
}

export const AboutTeam: React.FC<AboutTeamProps> = ({ team }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const hasLongBio = useMemo(() => {
    const map: Record<string, boolean> = {};
    for (const m of team) map[m.id] = (m.bio || '').length > 180;
    return map;
  }, [team]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6 animate-fade-in">
      {team.map((member) => {
        const clickable = Boolean(member.profileUrl);
        const isExpanded = Boolean(expanded[member.id]);
        const isChinese = /[\u4e00-\u9fff]/.test(`${member.name}${member.role}${member.bio}`);

        return (
          <div
            key={member.id}
            className={`group relative bg-white rounded-none border shadow-sm overflow-hidden transition-all ${
              clickable
                ? 'border-slate-200/70 hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                : 'border-slate-200/70'
            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30`}
            role={clickable ? 'link' : undefined}
            tabIndex={clickable ? 0 : undefined}
            onClick={() => {
              if (!member.profileUrl) return;
              window.open(member.profileUrl, '_blank', 'noopener,noreferrer');
            }}
            onKeyDown={(e) => {
              if (!member.profileUrl) return;
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              window.open(member.profileUrl, '_blank', 'noopener,noreferrer');
            }}
          >
            <div className="h-16 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700" />

            <div className="px-6 pb-6 -mt-10">
              <div className="flex items-end justify-between gap-3">
                <img
                  src={member.avatarUrl}
                  alt={member.name}
                  className="w-20 h-20 rounded-none object-cover bg-slate-200 ring-4 ring-white shadow-sm"
                />

                {member.profileUrl ? (
                  <button
                    type="button"
                    aria-label="Open profile"
                    className="h-9 w-9 inline-flex items-center justify-center rounded-none border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(member.profileUrl!, '_blank', 'noopener,noreferrer');
                    }}
                  >
                    <ExternalLink size={16} />
                  </button>
                ) : null}
              </div>

              <div className="mt-4">
                <h3 className="text-lg font-semibold text-slate-900 tracking-tight">{member.name}</h3>
                <div className="mt-2">
                  <span className="inline-flex items-center rounded-none bg-blue-50 text-blue-700 px-3 py-1 text-xs font-semibold border border-blue-100">
                    {member.role}
                  </span>
                </div>

                <div className="relative mt-4">
                  <p className={`text-sm text-slate-600 leading-relaxed ${isExpanded ? '' : 'max-h-24 overflow-hidden'}`}>
                    {member.bio}
                  </p>
                  {!isExpanded && hasLongBio[member.id] ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white to-white/0" />
                  ) : null}
                </div>

                {hasLongBio[member.id] ? (
                  <div className="mt-3">
                    <button
                      type="button"
                      aria-label={isExpanded ? 'Collapse bio' : 'Expand bio'}
                      className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpanded((prev) => ({ ...prev, [member.id]: !prev[member.id] }));
                      }}
                    >
                      {isExpanded ? <ChevronUp size={14} className="mr-1" /> : <ChevronDown size={14} className="mr-1" />}
                      {isExpanded ? (isChinese ? '收起' : 'Less') : isChinese ? '展开' : 'More'}
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
