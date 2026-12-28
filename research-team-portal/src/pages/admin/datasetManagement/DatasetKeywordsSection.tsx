import type React from 'react';
import { Plus, Tag, X } from 'lucide-react';
import type { DatasetDto, KeywordDto } from '../../../services/adminDatasetService';
import type { LanguageCode } from './types';

interface DatasetKeywordsSectionProps {
  language: LanguageCode;
  selectedDataset: DatasetDto;
  keywords: KeywordDto[];
  newKeyword: string;
  onNewKeywordChange: (value: string) => void;
  onAddKeyword: (datasetId: string, keywordName: string) => void;
  onRemoveKeyword: (datasetId: string, keywordId: number) => void;
}

export const DatasetKeywordsSection: React.FC<DatasetKeywordsSectionProps> = ({
  language,
  selectedDataset,
  keywords,
  newKeyword,
  onNewKeywordChange,
  onAddKeyword,
  onRemoveKeyword,
}) => {
  return (
                  <div className="space-y-6">
                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '当前关键词' : 'Current Keywords'}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedDataset.keywords?.map((keyword) => {
                          const keywordObj = keywords.find((item) => item.name === keyword);
                          return (
                            <span
                              key={keyword}
                              className="inline-flex items-center gap-1 rounded-none bg-blue-100 px-3 py-1 text-sm text-blue-700"
                            >
                              <Tag className="h-3 w-3" />
                              {keyword}
                              <button
                                onClick={() =>
                                  keywordObj && onRemoveKeyword(selectedDataset.id, keywordObj.id)
                                }
                                className="ml-1 hover:text-red-600"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          );
                        })}
                        {(!selectedDataset.keywords || selectedDataset.keywords.length === 0) && (
                          <span className="text-sm text-slate-400">
                            {language === 'cn' ? '暂无关键词' : 'No keywords'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '添加关键词' : 'Add Keyword'}
                      </h3>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newKeyword}
                          onChange={(e) => onNewKeywordChange(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && newKeyword.trim()) {
                              onAddKeyword(selectedDataset.id, newKeyword.trim());
                            }
                          }}
                          placeholder={language === 'cn' ? '输入关键词名称...' : 'Enter keyword name...'}
                          className="flex-1 rounded-none border border-slate-300 px-3 py-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => newKeyword.trim() && onAddKeyword(selectedDataset.id, newKeyword.trim())}
                          disabled={!newKeyword.trim()}
                          className="rounded-none bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        {language === 'cn' ? '按回车可快速添加关键词。' : 'Press Enter to add a keyword.'}
                      </p>
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-medium text-slate-700">
                        {language === 'cn' ? '全部关键词' : 'All Keywords'}
                      </h3>
                      <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                        {keywords.map((keyword) => (
                          <span
                            key={keyword.id}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-none bg-slate-100 px-2 py-1 text-sm text-slate-600 hover:bg-slate-200"
                            onClick={() => onAddKeyword(selectedDataset.id, keyword.name)}
                          >
                            <Plus className="h-3 w-3" />
                            {keyword.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
  );
};
