import React from 'react';
import { AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { BRACKET_DISPLAY, getBracketErrorDescription, getFormattedCounts } from '../utils/bracketAnalyzer';

// 每种括号类型的颜色映射（Tailwind类）
const KIND_COLORS: Record<string, { bg: string; text: string }> = {
  paren: { bg: 'bg-cyan-500/20', text: 'text-cyan-400' },
  brace: { bg: 'bg-purple-500/20', text: 'text-purple-400' },
  bracket: { bg: 'bg-green-500/20', text: 'text-green-400' },
  bar: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
  dot: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
};

export const BracketStatus: React.FC = () => {
  const { bracketAnalysis } = useEditorStore();

  if (!bracketAnalysis) return null;

  const { leftCount, rightCount, hasError, countsByKind, errorsByKind } = bracketAnalysis;
  const errorDesc = getBracketErrorDescription(bracketAnalysis);

  // 获取按类型分类的计数（只显示有出现的类型）
  const formattedCounts = getFormattedCounts(countsByKind);

  // 判断每种类型是否匹配（用于高亮显示）
  const kindErrors = new Map(
    errorsByKind.map(e => [e.kind, Math.abs(e.leftDiff) || Math.abs(e.rightDiff)])
  );

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-tokyo-bg-dark border-t border-tokyo-bg-highlight">
      <div className="flex items-center gap-4 flex-wrap">
        <span className="text-xs text-tokyo-comment">括号统计:</span>

        {/* 按类型显示计数 */}
        {formattedCounts.map(({ kind, left, right, diff }) => {
          const display = BRACKET_DISPLAY[kind];
          const colors = KIND_COLORS[kind] || KIND_COLORS.brace;
          const hasKindError = diff !== 0;

          return (
            <div key={kind} className="flex items-center gap-1">
              <span className={`px-2 py-0.5 rounded ${colors.bg} ${colors.text} text-xs font-mono ${hasKindError ? 'ring-1 ring-red-500/50' : ''}`}>
                {display.symbol}
              </span>
              <span className={`text-xs font-mono ${hasKindError ? 'text-tokyo-red' : colors.text}`}>
                {left}/{right}
              </span>
            </div>
          );
        })}

        {/* 总数统计 */}
        <div className="flex items-center gap-1 ml-2">
          <span className="text-xs text-tokyo-comment">总计:</span>
          <span className={`text-xs font-mono ${leftCount !== rightCount ? 'text-tokyo-red' : 'text-tokyo-fg-dark'}`}>
            \\left: {leftCount}
          </span>
          <span className="text-xs text-tokyo-comment">/</span>
          <span className={`text-xs font-mono ${leftCount !== rightCount ? 'text-tokyo-red' : 'text-tokyo-fg-dark'}`}>
            \\right: {rightCount}
          </span>
        </div>

        <div className="w-px h-4 bg-tokyo-bg-highlight mx-2" />

        {/* 匹配状态 */}
        {hasError ? (
          <div className="flex items-center gap-2 text-tokyo-red">
            <AlertCircle className="w-4 h-4" />
            <span className="text-xs">{errorDesc}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-tokyo-green">
            <CheckCircle className="w-4 h-4" />
            <span className="text-xs">括号匹配正常</span>
          </div>
        )}
      </div>

      {hasError && bracketAnalysis.unmatchedBrackets.length > 0 && (
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-tokyo-yellow" />
          <span className="text-xs text-tokyo-yellow">
            {bracketAnalysis.unmatchedBrackets.length} 处不匹配
          </span>
        </div>
      )}
    </div>
  );
};