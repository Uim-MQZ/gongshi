# LaTeX 公式编辑器

一个功能丰富的在线 LaTeX 公式编辑器，支持实时预览、括号分析、代码格式化等功能。

## 功能特性

- 实时预览：实时渲染 LaTeX 公式，即时查看效果
- 代码编辑：基于 CodeMirror 的专业代码编辑器
- 括号分析：自动分析括号匹配情况
- 格式化：一键格式化 LaTeX 代码
- 希腊字母转正：一键将希腊字母转为正体
- 还原分数：将 \frac 还原为 \dfrac
- 去左右括号：一键去除所有 \left 和 \right
- 点号转正：将 \dots 替换为 \cdots
- 查找替换：支持查找和替换功能，保留历史记录
- 图片参考：支持上传参考图片
- 主题切换：支持深色/亮色主题

## 技术栈

- React 18
- TypeScript
- Vite
- KaTeX
- Zustand
- CodeMirror
- Tailwind CSS
- Lucide React

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── components/       # React 组件
│   ├── BracketPanel.tsx     # 括号面板
│   ├── BracketStatus.tsx    # 括号状态
│   ├── CodeEditor.tsx       # 代码编辑器
│   ├── ImageUploader.tsx     # 图片上传
│   ├── Preview.tsx          # 预览组件
│   ├── ReplaceModal.tsx      # 替换弹窗
│   └── Toolbar.tsx          # 工具栏
├── store/            # 状态管理
│   └── editorStore.ts
├── utils/            # 工具函数
│   ├── bracketAnalyzer.ts
│   ├── formatter.ts
│   ├── greekLetters.ts
│   └── replaceHistory.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 许可证

MIT
