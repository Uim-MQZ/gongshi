import React, { useCallback, useEffect, useRef } from 'react';
import CodeMirror, { ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { EditorView, Decoration, DecorationSet, ViewPlugin, ViewUpdate } from '@codemirror/view';
import { Range } from '@codemirror/state';
import { useEditorStore } from '../store/editorStore';
import { analyzeBrackets, BRACKET_DISPLAY, type BracketInfo, type BracketKind } from '../utils/bracketAnalyzer';

// 每种括号类型的颜色（CSS 值）
const BRACKET_COLORS: Record<BracketKind, { text: string; bg: string }> = {
  paren: { text: '#22d3ee', bg: 'rgba(34, 211, 238, 0.18)' },       // cyan
  brace: { text: '#a855f7', bg: 'rgba(168, 85, 247, 0.18)' },        // purple
  bracket: { text: '#22c55e', bg: 'rgba(34, 197, 94, 0.18)' },       // green
  bar: { text: '#f97316', bg: 'rgba(249, 115, 22, 0.18)' },          // orange
  dot: { text: '#eab308', bg: 'rgba(234, 179, 8, 0.18)' },           // yellow
  other: { text: '#ef4444', bg: 'rgba(239, 68, 68, 0.18)' },
};

// 根据括号信息创建装饰
function createBracketDecorations(
  brackets: BracketInfo[],
  selectedId: string | null,
  pairedId: string | null
): DecorationSet {
  const decorations: Range<Decoration>[] = [];

  for (const bracket of brackets) {
    const colors = BRACKET_COLORS[bracket.kind];
    const isSelected = bracket.id === selectedId;
    const isPaired = bracket.id === pairedId;
    const isError = !bracket.matched;

    let bgColor = colors.bg;
    let fontWeight = '500';
    let underline = '';

    if (isSelected) {
      // 选中：更深的背景和粗体
      bgColor = colors.text + '40';  // 增强不透明度
      fontWeight = '700';
      underline = `border-bottom: 2px solid ${colors.text};`;
    } else if (isPaired) {
      // 配对括号：轻微高亮
      bgColor = colors.text + '25';
      underline = `border-bottom: 1px dashed ${colors.text};`;
    } else if (isError) {
      // 未匹配：红色背景
      bgColor = 'rgba(239, 68, 68, 0.25)';
      underline = `border-bottom: 2px solid #ef4444;`;
    }

    const decoration = Decoration.mark({
      class: `cm-bracket-${bracket.kind}-${bracket.type}`,
      attributes: {
        style: `color: ${colors.text}; background-color: ${bgColor}; font-weight: ${fontWeight}; ${underline} border-radius: 2px; padding: 0 1px;`,
      },
    });

    // 装饰范围：从 \left 或 \right 的开头到结尾
    decorations.push(decoration.range(bracket.position, bracket.position + bracket.length));
  }

  return Decoration.set(decorations.sort((a, b) => a.from - b.from));
}

// CodeMirror 视图插件：动态生成装饰
function createBracketHighlightPlugin(
  getBrackets: () => BracketInfo[],
  getSelectedId: () => string | null,
  getPairedId: () => string | null
) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = createBracketDecorations(getBrackets(), getSelectedId(), getPairedId());
      }

      update(update: ViewUpdate) {
        if (
          update.docChanged ||
          update.viewportChanged ||
          getSelectedId() !== (this as any)._lastSelected
        ) {
          this.decorations = createBracketDecorations(getBrackets(), getSelectedId(), getPairedId());
          (this as any)._lastSelected = getSelectedId();
        }
      }
    },
    {
      decorations: (v) => v.decorations,
    }
  );
}

export const CodeEditor: React.FC = () => {
  const { code, setCode, bracketAnalysis, selectedBracketId, theme, setBracketAnalysis } = useEditorStore();
  const editorRef = useRef<ReactCodeMirrorRef>(null);

  // 分析括号
  useEffect(() => {
    const analysis = analyzeBrackets(code);
    setBracketAnalysis(analysis);
  }, [code, setBracketAnalysis]);

  // 当选中括号时，滚动到该位置
  useEffect(() => {
    if (!selectedBracketId || !bracketAnalysis || !editorRef.current?.view) {
      return;
    }
    const bracket = bracketAnalysis.allBrackets.find((b) => b.id === selectedBracketId);
    if (bracket) {
      const view = editorRef.current.view;
      view.dispatch({
        selection: { anchor: bracket.position, head: bracket.position + bracket.length },
        scrollIntoView: true,
      });
      view.focus();
    }
  }, [selectedBracketId, bracketAnalysis]);

  const handleChange = useCallback(
    (value: string) => {
      setCode(value);
    },
    [setCode]
  );

  // 创建动态插件（每次代码/选中变化时重新创建装饰）
  const [extensions, setExtensions] = React.useState<any[]>([]);

  useEffect(() => {
    const allBrackets = bracketAnalysis?.allBrackets || [];
    const pairedBracket = selectedBracketId && bracketAnalysis
      ? bracketAnalysis.allBrackets.find((b) => b.id === selectedBracketId)?.pairId
      : null;

    const bracketPlugin = createBracketHighlightPlugin(
      () => bracketAnalysis?.allBrackets || [],
      () => selectedBracketId,
      () => pairedBracket
    );

    setExtensions([
      bracketPlugin,
      EditorView.lineWrapping,
      EditorView.theme({
        '&': {
          backgroundColor: theme === 'dark' ? '#1a1b26' : '#ffffff',
          height: '100%',
        },
        '.cm-content': {
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '14px',
          lineHeight: '1.8',
          caretColor: theme === 'dark' ? '#c0caf5' : '#1a1b26',
          padding: '8px 0',
        },
        '.cm-gutters': {
          backgroundColor: theme === 'dark' ? '#16161e' : '#f0f0f0',
          color: theme === 'dark' ? '#565f89' : '#888',
          border: 'none',
        },
        '.cm-activeLineGutter': {
          backgroundColor: theme === 'dark' ? '#292e42' : '#e0e0e0',
        },
        '.cm-activeLine': {
          backgroundColor: theme === 'dark' ? 'rgba(41, 46, 66, 0.3)' : 'rgba(224, 224, 224, 0.3)',
        },
        '.cm-selectionBackground': {
          backgroundColor: theme === 'dark' ? 'rgba(122, 162, 247, 0.25)' : 'rgba(122, 162, 247, 0.2)',
        },
        '.cm-cursor': {
          borderLeftColor: theme === 'dark' ? '#7dcfff' : '#1a1b26',
        },
        '.cm-scroller': {
          overflow: 'auto',
        },
      }),
    ]);
  }, [bracketAnalysis, selectedBracketId, theme]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-tokyo-bg-dark border-b border-tokyo-bg-highlight">
        <span className="text-sm text-tokyo-fg">LaTeX 代码</span>
        <span className="text-xs text-tokyo-comment">{code.length} 字符</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          ref={editorRef}
          value={code}
          height="100%"
          extensions={extensions}
          onChange={handleChange}
          theme={theme === 'dark' ? 'dark' : 'light'}
          className="h-full"
          basicSetup={{
            lineNumbers: true,
            highlightActiveLine: true,
            highlightActiveLineGutter: true,
            foldGutter: false,
            dropCursor: true,
            allowMultipleSelections: true,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: false,
            rectangularSelection: true,
            crosshairCursor: false,
            highlightSelectionMatches: true,
          }}
        />
      </div>
    </div>
  );
};