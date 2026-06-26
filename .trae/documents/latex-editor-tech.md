## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层"]
        UI["React UI组件"]
        State["状态管理 (useState/useReducer)"]
        Utils["工具函数"]
    end

    subgraph Libraries["第三方库"]
        KaTeX["KaTeX渲染引擎"]
        CodeMirror["CodeMirror编辑器"]
    end

    subgraph Storage["本地存储"]
        LocalStorage["LocalStorage"]
    end

    UI --> State
    State --> Utils
    Utils --> KaTeX
    Utils --> LocalStorage
    UI --> CodeMirror
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript + Vite
- **样式方案**: Tailwind CSS@3
- **初始化工具**: Vite (react-ts模板)
- **后端服务**: 无需后端，纯前端应用
- **数据库**: 使用LocalStorage存储替换历史记录
- **核心依赖**:
  - katex: LaTeX公式渲染
  - @codemirror/lang-latex: LaTeX语法支持
  - @uiw/react-codemirror: CodeMirror React封装

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 编辑器主页面 |

## 4. 核心模块设计

### 4.1 括号检测模块

```typescript
interface BracketInfo {
  type: 'left' | 'right';
  position: number;
  matched: boolean;
  pairId: number | null;
}

interface BracketAnalysis {
  leftCount: number;
  rightCount: number;
  unmatchedBrackets: BracketInfo[];
  hasError: boolean;
}
```

### 4.2 查找替换模块

```typescript
interface ReplaceHistory {
  id: string;
  search: string;
  replace: string;
  timestamp: number;
}

interface ReplaceState {
  history: ReplaceHistory[];
  maxHistory: number; // 10
}
```

### 4.3 格式化模块

```typescript
interface FormatOptions {
  indentSize: number;
  breakOnBraces: boolean;
  breakOnBrackets: boolean;
  alignEquals: boolean;
}
```

## 5. 数据模型

### 5.1 本地存储结构

```typescript
// LocalStorage Keys
const STORAGE_KEYS = {
  REPLACE_HISTORY: 'latex-editor-replace-history',
  THEME: 'latex-editor-theme',
  LAST_CODE: 'latex-editor-last-code'
};
```

### 5.2 状态管理结构

```typescript
interface EditorState {
  code: string;
  theme: 'dark' | 'light';
  replaceHistory: ReplaceHistory[];
  bracketAnalysis: BracketAnalysis | null;
  isFormatModalOpen: boolean;
  isReplaceModalOpen: boolean;
}
```

## 6. 组件架构

```mermaid
flowchart TD
    App["App"]
    Editor["Editor组件"]
    Toolbar["Toolbar组件"]
    CodeEditor["CodeEditor组件"]
    Preview["Preview组件"]
    BracketStatus["BracketStatus组件"]
    ReplaceModal["ReplaceModal组件"]
    FormatModal["FormatModal组件"]

    App --> Editor
    Editor --> Toolbar
    Editor --> CodeEditor
    Editor --> Preview
    Editor --> BracketStatus
    Editor --> ReplaceModal
    Editor --> FormatModal
```

## 7. 关键算法

### 7.1 括号匹配算法

使用栈结构进行括号匹配：
1. 扫描代码中的所有 `\left` 和 `\right`
2. 使用栈记录未匹配的左括号位置
3. 遇到右括号时弹出栈顶左括号进行配对
4. 最终栈中剩余的即为未匹配的左括号
5. 记录所有未配对的括号位置用于高亮

### 7.2 代码格式化算法

基于规则的格式化：
1. 识别LaTeX结构（环境、分组、矩阵等）
2. 按层级缩进
3. 在适当位置添加换行
4. 保持内部元素对齐