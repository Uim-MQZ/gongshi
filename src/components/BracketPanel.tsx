import React, { useMemo } from 'react';
import { Braces, ArrowLeftRight, Check, AlertTriangle } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import {
  BRACKET_DISPLAY,
  BRACKET_CHARS,
  analyzeBrackets,
  changeBracketAt,
  changeBracketPair,
  type BracketKind,
  type BracketInfo,
} from '../utils/bracketAnalyzer';

// 可用于修改的括号类型
const EDITABLE_KINDS: BracketKind[] = ['paren', 'brace', 'bracket', 'bar', 'dblbar', 'dot'];

// 每种类型的颜色（用于UI显示）
const KIND_STYLES: Record<BracketKind, { bg: string; text: string; border: string; hover: string }> = {
  paren: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/50', hover: 'hover:bg-cyan-500/30' },
  brace: { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/50', hover: 'hover:bg-purple-500/30' },
  bracket: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/50', hover: 'hover:bg-green-500/30' },
  bar: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/50', hover: 'hover:bg-orange-500/30' },
  dblbar: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/50', hover: 'hover:bg-red-500/30' },
  dot: { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/50', hover: 'hover:bg-yellow-500/30' },
  other: { bg: 'bg-gray-500/15', text: 'text-gray-400', border: 'border-gray-500/50', hover: 'hover:bg-gray-500/30' },
};

export const BracketPanel: React.FC = () => {
  const {
    code,
    setCode,
    bracketAnalysis,
    selectedBracketId,
    setSelectedBracketId,
  } = useEditorStore();

  const allBrackets = bracketAnalysis?.allBrackets || [];
  const hasBrackets = allBrackets.length > 0;

  // 查找当前选中的括号及其配对
  const selectedBracket = useMemo(() => {
    if (!selectedBracketId || !bracketAnalysis) return null;
    return bracketAnalysis.allBrackets.find(b => b.id === selectedBracketId) || null;
  }, [selectedBracketId, bracketAnalysis]);

  const pairedBracket = useMemo(() => {
    if (!selectedBracket || !bracketAnalysis || !selectedBracket.pairId) return null;
    return bracketAnalysis.allBrackets.find(b => b.id === selectedBracket.pairId) || null;
  }, [selectedBracket, bracketAnalysis]);

  // 选择某个括号
  const handleSelectBracket = (bracket: BracketInfo) => {
    setSelectedBracketId(bracket.id === selectedBracketId ? null : bracket.id);
  };

  // 修改括号类型（仅当前括号）
  const handleChangeSingle = (newKind: BracketKind) => {
    if (!selectedBracket || !bracketAnalysis) return;
    const newCode = changeBracketAt(code, selectedBracket, newKind);
    setCode(newCode);
  };

  // 修改括号类型（同时修改配对括号）
  const handleChangePair = (newKind: BracketKind) => {
    if (!selectedBracket || !bracketAnalysis) return;
    const newCode = changeBracketPair(code, bracketAnalysis, selectedBracket.id, newKind);
    setCode(newCode);
  };

  // 显示格式：\left( 或 \right)
  const formatBracketText = (bracket: BracketInfo): string => {
    const display = BRACKET_DISPLAY[bracket.kind];
    return bracket.type === 'left' ? display.leftDisplay : display.rightDisplay;
  };

  return (
    <div className="h-full flex flex-col bg-tokyo-bg-dark border-l border-tokyo-bg-highlight">
      {/* 标题 */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-tokyo-bg-highlight">
        <Braces className="w-4 h-4 text-tokyo-fg" />
        <h3 className="text-sm font-medium text-tokyo-fg">括号管理</h3>
        <span className="ml-auto text-xs text-tokyo-comment">
          共 {allBrackets.length} 个
        </span>
      </div>

      {/* 当前选中的括号 - 修改区 */}
      {selectedBracket && (
        <div className="p-3 border-b border-tokyo-bg-highlight bg-tokyo-bg">
          <div className="flex items-center gap-2 mb-2">
            <ArrowLeftRight className="w-3.5 h-3.5 text-tokyo-comment" />
            <span className="text-xs text-tokyo-comment">修改括号类型</span>
          </div>

          <div className="flex items-center gap-1.5 mb-3">
            <span
              className={`px-2 py-1 rounded text-xs font-mono ${KIND_STYLES[selectedBracket.kind].bg} ${KIND_STYLES[selectedBracket.kind].text}`}
            >
              {formatBracketText(selectedBracket)}
            </span>
            <span className="text-tokyo-comment text-xs">
              {selectedBracket.matched ? '已配对' : '未配对'}
            </span>
          </div>

          {/* 单括号修改按钮 */}
          <div className="mb-2">
            <span className="text-xs text-tokyo-comment mb-1.5 block">仅修改此括号</span>
            <div className="flex flex-wrap gap-1.5">
              {EDITABLE_KINDS.map((kind) => {
                const style = KIND_STYLES[kind];
                const isCurrent = selectedBracket.kind === kind;
                return (
                  <button
                    key={kind}
                    onClick={() => handleChangeSingle(kind)}
                    disabled={isCurrent}
                    className={`px-2 py-1 rounded text-xs font-mono border transition-all ${
                      isCurrent
                        ? `${style.bg} ${style.text} ${style.border} cursor-default`
                        : `border-transparent ${style.bg} ${style.text} ${style.hover} cursor-pointer`
                    }`}
                  >
                    {BRACKET_DISPLAY[kind].symbol}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 配对括号同步修改 */}
          {pairedBracket && (
            <div>
              <span className="text-xs text-tokyo-comment mb-1.5 block">
                同步修改配对括号
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EDITABLE_KINDS.map((kind) => {
                  const style = KIND_STYLES[kind];
                  const isCurrent =
                    selectedBracket.kind === kind && pairedBracket.kind === kind;
                  return (
                    <button
                      key={kind}
                      onClick={() => handleChangePair(kind)}
                      disabled={isCurrent}
                      className={`px-2 py-1 rounded text-xs font-mono border transition-all ${
                        isCurrent
                          ? `${style.bg} ${style.text} ${style.border} cursor-default`
                          : `border-transparent ${style.bg} ${style.text} ${style.hover} cursor-pointer`
                      }`}
                    >
                      {BRACKET_DISPLAY[kind].leftDisplay}
                      {BRACKET_DISPLAY[kind].rightDisplay}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 括号列表 */}
      <div className="flex-1 overflow-y-auto">
        {!hasBrackets ? (
          <div className="p-4 text-center">
            <p className="text-xs text-tokyo-comment">
              代码中未发现 \left 或 \right 括号
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {allBrackets.map((bracket) => {
              const style = KIND_STYLES[bracket.kind];
              const isSelected = bracket.id === selectedBracketId;
              const isPairedSelected = selectedBracket?.pairId === bracket.id;

              return (
                <button
                  key={bracket.id}
                  onClick={() => handleSelectBracket(bracket)}
                  className={`w-full flex items-center gap-2 p-2 rounded text-left transition-all ${
                    isSelected
                      ? `${style.bg} ${style.border} border ring-1 ring-current`
                      : isPairedSelected
                      ? `bg-tokyo-bg-highlight/50 border border-transparent`
                      : `bg-transparent border border-transparent ${style.hover}`
                  }`}
                >
                  {/* 左/右标识 */}
                  <span
                    className={`text-xs font-bold font-mono w-8 ${
                      bracket.type === 'left' ? 'text-blue-300' : 'text-pink-300'
                    }`}
                  >
                    {bracket.type === 'left' ? 'L' : 'R'}
                  </span>

                  {/* 括号显示 */}
                  <span
                    className={`text-xs font-mono ${style.text}`}
                  >
                    {formatBracketText(bracket)}
                  </span>

                  {/* 匹配状态 */}
                  <span className="ml-auto">
                    {bracket.matched ? (
                      <Check className="w-3 h-3 text-tokyo-green" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 text-tokyo-red" />
                    )}
                  </span>

                  {/* 位置 */}
                  <span className="text-xs text-tokyo-comment font-mono">
                    @{bracket.position}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部说明 */}
      <div className="p-3 border-t border-tokyo-bg-highlight bg-tokyo-bg-dark">
        <div className="flex items-start gap-2 text-xs text-tokyo-comment">
          <span className="text-cyan-400 font-mono">L</span>
          <span>= \left 左括号</span>
        </div>
        <div className="flex items-start gap-2 text-xs text-tokyo-comment mt-1">
          <span className="text-pink-300 font-mono">R</span>
          <span>= \right 右括号</span>
        </div>
      </div>
    </div>
  );
};