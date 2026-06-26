import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BracketAnalysis } from '../utils/bracketAnalyzer';
import type { ReplaceHistory } from '../utils/replaceHistory';

interface EditorState {
  // 代码
  code: string;
  setCode: (code: string) => void;

  // 主题
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // 括号分析
  bracketAnalysis: BracketAnalysis | null;
  setBracketAnalysis: (analysis: BracketAnalysis | null) => void;

  // 当前选中的括号ID（用于高亮和修改）
  selectedBracketId: string | null;
  setSelectedBracketId: (id: string | null) => void;

  // 替换历史
  replaceHistory: ReplaceHistory[];
  setReplaceHistory: (history: ReplaceHistory[]) => void;

  // 模态框状态
  isReplaceModalOpen: boolean;
  openReplaceModal: () => void;
  closeReplaceModal: () => void;

  // 查找替换状态
  searchText: string;
  replaceText: string;
  setSearchText: (text: string) => void;
  setReplaceText: (text: string) => void;

  // 高亮位置（保留）
  highlightPositions: number[];
  setHighlightPositions: (positions: number[]) => void;

  // 参考图片
  referenceImage: string | null;
  setReferenceImage: (image: string | null) => void;
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set) => ({
      // 代码
      code: '\\frac{d}{dx}\\left(e^x\\right) = \\left(a + b\\right) \\times \\left[c + d\\right] + \\left\\{x^2 + y^2\\right\\}',
      setCode: (code) => set({ code, selectedBracketId: null }),

      // 主题
      theme: 'dark',
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      // 括号分析
      bracketAnalysis: null,
      setBracketAnalysis: (analysis) => set({ bracketAnalysis: analysis }),

      // 选中括号
      selectedBracketId: null,
      setSelectedBracketId: (id) => set({ selectedBracketId: id }),

      // 替换历史
      replaceHistory: [],
      setReplaceHistory: (history) => set({ replaceHistory: history }),

      // 模态框
      isReplaceModalOpen: false,
      openReplaceModal: () => set({ isReplaceModalOpen: true }),
      closeReplaceModal: () => set({ isReplaceModalOpen: false }),

      // 查找替换
      searchText: '',
      replaceText: '',
      setSearchText: (text) => set({ searchText: text }),
      setReplaceText: (text) => set({ replaceText: text }),

      // 高亮
      highlightPositions: [],
      setHighlightPositions: (positions) => set({ highlightPositions: positions }),

      // 参考图片
      referenceImage: null,
      setReferenceImage: (image) => set({ referenceImage: image }),
    }),
    {
      name: 'latex-editor-storage',
      partialize: (state) => ({
        code: state.code,
        theme: state.theme,
        replaceHistory: state.replaceHistory,
      }),
    }
  )
);