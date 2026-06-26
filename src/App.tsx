import React, { useState } from 'react';
import { Toolbar } from './components/Toolbar';
import { CodeEditor } from './components/CodeEditor';
import { Preview } from './components/Preview';
import { BracketStatus } from './components/BracketStatus';
import { BracketPanel } from './components/BracketPanel';
import { ReplaceModal } from './components/ReplaceModal';
import { useEditorStore } from './store/editorStore';

function App() {
  const { isReplaceModalOpen, closeReplaceModal, code } = useEditorStore();
  const [formatMessage, setFormatMessage] = useState<string | null>(null);
  const [showBracketPanel, setShowBracketPanel] = useState(true);

  const handleFormat = () => {
    setFormatMessage('代码已格式化');
    setTimeout(() => setFormatMessage(null), 2000);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setFormatMessage('代码已复制到剪贴板');
      setTimeout(() => setFormatMessage(null), 2000);
    } catch (err) {
      setFormatMessage('复制失败');
      setTimeout(() => setFormatMessage(null), 2000);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-tokyo-bg overflow-hidden">
      <Toolbar onFormat={handleFormat} onCopy={handleCopy} />

      {/* 提示消息 */}
      {formatMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 px-4 py-2 bg-tokyo-green/20 text-tokyo-green rounded-lg shadow-lg animate-fadeIn z-50 border border-tokyo-green/30">
          {formatMessage}
        </div>
      )}

      {/* 主内容区：三栏布局 */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* 左侧：代码编辑器 */}
        <div className="flex-1 min-w-0 border-r border-tokyo-bg-highlight">
          <CodeEditor />
        </div>

        {/* 中间：公式预览 */}
        <div className="flex-1 min-w-0">
          <Preview />
        </div>

        {/* 右侧：括号控制面板 */}
        {showBracketPanel && (
          <div className="w-72 flex-shrink-0">
            <BracketPanel />
          </div>
        )}
      </div>

      {/* 括号状态栏 */}
      <BracketStatus />

      {/* 查找替换模态框 */}
      {isReplaceModalOpen && <ReplaceModal onClose={closeReplaceModal} />}
    </div>
  );
}

export default App;