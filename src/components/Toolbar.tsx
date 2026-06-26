import React from 'react';
import { useEditorStore } from '../store/editorStore';
import {
  AlignLeft,
  Replace,
  Copy,
  Trash2,
  Moon,
  Sun,
  FileCode,
  Type,
  Superscript,
  Parentheses,
  MoreHorizontal,
} from 'lucide-react';
import { formatLatex } from '../utils/formatter';
import { uprightGreekLetters } from '../utils/greekLetters';

interface ToolbarProps {
  onFormat: () => void;
  onCopy: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onFormat, onCopy }) => {
  const { theme, toggleTheme, openReplaceModal, code, setCode } = useEditorStore();

  const handleFormat = () => {
    const formatted = formatLatex(code);
    setCode(formatted);
    onFormat();
  };

  const handleUprightGreek = () => {
    const upright = uprightGreekLetters(code);
    setCode(upright);
  };

  // 还原分数：将 \frac 替换为 \dfrac
  const handleRestoreFractions = () => {
    const result = code.replace(/\\frac/g, '\\dfrac');
    setCode(result);
  };

  // 去除左右括号：移除所有 \left 和 \right
  const handleRemoveLeftRight = () => {
    let result = code;
    result = result.replace(/\\left/g, '');
    result = result.replace(/\\right/g, '');
    setCode(result);
  };

  // 将 \dots 替换为 \cdots
  const handleDotsToCdots = () => {
    const result = code.replace(/\\dots/g, '\\cdots');
    setCode(result);
  };

  const handleClear = () => {
    if (confirm('确定要清空代码吗？')) {
      setCode('');
    }
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-tokyo-bg-dark border-b border-tokyo-bg-highlight">
      <div className="flex items-center gap-2">
        <FileCode className="w-5 h-5 text-tokyo-cyan" />
        <h1 className="text-lg font-semibold text-tokyo-fg">LaTeX 公式编辑器</h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleFormat}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-purple/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-purple"
          title="格式化代码"
        >
          <AlignLeft className="w-4 h-4" />
          <span className="text-sm">格式化</span>
        </button>

        <button
          onClick={handleUprightGreek}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-orange/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-orange"
          title="将希腊字母转为正体"
        >
          <Type className="w-4 h-4" />
          <span className="text-sm">希腊字母转正</span>
        </button>

        <button
          onClick={handleRestoreFractions}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-blue/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-blue"
          title="将 \frac 还原为 \dfrac"
        >
          <Superscript className="w-4 h-4" />
          <span className="text-sm">还原分数</span>
        </button>

        <button
          onClick={handleRemoveLeftRight}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-purple/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-purple"
          title="去除所有 \left 和 \right"
        >
          <Parentheses className="w-4 h-4" />
          <span className="text-sm">去左右括号</span>
        </button>

        <button
          onClick={handleDotsToCdots}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-yellow/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-yellow"
          title="将 \dots 替换为 \cdots"
        >
          <MoreHorizontal className="w-4 h-4" />
          <span className="text-sm">点号转正</span>
        </button>

        <button
          onClick={openReplaceModal}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-cyan/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-cyan"
          title="查找替换"
        >
          <Replace className="w-4 h-4" />
          <span className="text-sm">查找替换</span>
        </button>

        <button
          onClick={onCopy}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-green/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-green"
          title="复制代码"
        >
          <Copy className="w-4 h-4" />
          <span className="text-sm">复制</span>
        </button>

        <button
          onClick={handleClear}
          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-red/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-red"
          title="清空代码"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-sm">清空</span>
        </button>

        <div className="w-px h-6 bg-tokyo-bg-highlight mx-2" />

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-tokyo-bg-highlight hover:bg-tokyo-yellow/20 text-tokyo-fg-dark transition-all duration-200 hover:text-tokyo-yellow"
          title={theme === 'dark' ? '切换到亮色主题' : '切换到暗色主题'}
        >
          {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};