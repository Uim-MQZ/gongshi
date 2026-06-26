import React, { useState, useCallback } from 'react';
import { X, Search, Replace, History, Trash2, ArrowRight } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import {
  performReplace,
  addReplaceRecord,
  deleteReplaceRecord,
  clearReplaceHistory,
} from '../utils/replaceHistory';

interface ReplaceModalProps {
  onClose: () => void;
}

export const ReplaceModal: React.FC<ReplaceModalProps> = ({ onClose }) => {
  const {
    code,
    setCode,
    replaceHistory,
    setReplaceHistory,
    searchText,
    replaceText,
    setSearchText,
    setReplaceText,
  } = useEditorStore();

  const [findCount, setFindCount] = useState(0);
  const [localSearch, setLocalSearch] = useState(searchText);
  const [localReplace, setLocalReplace] = useState(replaceText);

  const handleFind = useCallback(() => {
    if (!localSearch) {
      setFindCount(0);
      return;
    }
    const regex = new RegExp(
      localSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'g'
    );
    const matches = code.match(regex);
    setFindCount(matches ? matches.length : 0);
    setSearchText(localSearch);
  }, [code, localSearch, setSearchText]);

  const handleReplace = useCallback(
    (replaceAll: boolean) => {
      if (!localSearch) return;

      const { newCode, count } = performReplace(
        code,
        localSearch,
        localReplace,
        replaceAll
      );

      if (count > 0) {
        setCode(newCode);
        const newHistory = addReplaceRecord(localSearch, localReplace);
        setReplaceHistory(newHistory);
        setSearchText(localSearch);
        setReplaceText(localReplace);
        setFindCount(0);
      }
    },
    [code, localSearch, localReplace, setCode, setReplaceHistory, setSearchText, setReplaceText]
  );

  const handleHistoryClick = useCallback(
    (search: string, replace: string) => {
      setLocalSearch(search);
      setLocalReplace(replace);
      setSearchText(search);
      setReplaceText(replace);
    },
    [setSearchText, setReplaceText]
  );

  const handleDeleteHistory = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const newHistory = deleteReplaceRecord(id);
      setReplaceHistory(newHistory);
    },
    [setReplaceHistory]
  );

  const handleClearHistory = useCallback(() => {
    if (confirm('确定要清空所有历史记录吗？')) {
      const newHistory = clearReplaceHistory();
      setReplaceHistory(newHistory);
    }
  }, [setReplaceHistory]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-tokyo-bg-dark rounded-xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden border border-tokyo-bg-highlight">
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-tokyo-bg-highlight">
          <h2 className="text-lg font-semibold text-tokyo-fg flex items-center gap-2">
            <Replace className="w-5 h-5 text-tokyo-cyan" />
            查找替换
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-tokyo-bg-highlight text-tokyo-comment hover:text-tokyo-fg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-4">
          {/* 查找输入 */}
          <div>
            <label className="block text-sm text-tokyo-comment mb-2">查找内容</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tokyo-comment" />
                <input
                  type="text"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleFind()}
                  placeholder="输入要查找的内容..."
                  className="w-full pl-10 pr-4 py-2.5 bg-tokyo-bg border border-tokyo-bg-highlight rounded-lg text-tokyo-fg placeholder-tokyo-comment focus:outline-none focus:border-tokyo-cyan focus:ring-1 focus:ring-tokyo-cyan/50 transition-all"
                />
              </div>
              <button
                onClick={handleFind}
                className="px-4 py-2.5 bg-tokyo-cyan/20 hover:bg-tokyo-cyan/30 text-tokyo-cyan rounded-lg transition-colors"
              >
                查找
              </button>
            </div>
            {findCount > 0 && (
              <p className="mt-2 text-sm text-tokyo-green">
                找到 {findCount} 个匹配项
              </p>
            )}
          </div>

          {/* 替换输入 */}
          <div>
            <label className="block text-sm text-tokyo-comment mb-2">替换为</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <ArrowRight className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tokyo-comment" />
                <input
                  type="text"
                  value={localReplace}
                  onChange={(e) => setLocalReplace(e.target.value)}
                  placeholder="输入替换内容..."
                  className="w-full pl-10 pr-4 py-2.5 bg-tokyo-bg border border-tokyo-bg-highlight rounded-lg text-tokyo-fg placeholder-tokyo-comment focus:outline-none focus:border-tokyo-purple focus:ring-1 focus:ring-tokyo-purple/50 transition-all"
                />
              </div>
              <button
                onClick={() => handleReplace(false)}
                className="px-4 py-2.5 bg-tokyo-purple/20 hover:bg-tokyo-purple/30 text-tokyo-purple rounded-lg transition-colors whitespace-nowrap"
              >
                替换
              </button>
              <button
                onClick={() => handleReplace(true)}
                className="px-4 py-2.5 bg-tokyo-green/20 hover:bg-tokyo-green/30 text-tokyo-green rounded-lg transition-colors whitespace-nowrap"
              >
                全部替换
              </button>
            </div>
          </div>

          {/* 历史记录 */}
          {replaceHistory.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-tokyo-comment flex items-center gap-2">
                  <History className="w-4 h-4" />
                  最近替换记录
                </label>
                <button
                  onClick={handleClearHistory}
                  className="text-xs text-tokyo-red hover:text-tokyo-red/80 transition-colors"
                >
                  清空历史
                </button>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {replaceHistory.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleHistoryClick(item.search, item.replace)}
                    className="flex items-center justify-between p-3 bg-tokyo-bg rounded-lg hover:bg-tokyo-bg-highlight cursor-pointer transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-tokyo-cyan truncate">{item.search}</span>
                        <ArrowRight className="w-3 h-3 text-tokyo-comment flex-shrink-0" />
                        <span className="text-tokyo-purple truncate">{item.replace}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteHistory(item.id, e)}
                      className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-tokyo-red/20 text-tokyo-red transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};