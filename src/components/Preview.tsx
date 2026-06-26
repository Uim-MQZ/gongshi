import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useEditorStore } from '../store/editorStore';
import { ImageUploader } from './ImageUploader';

export const Preview: React.FC = () => {
  const { code, theme, referenceImage } = useEditorStore();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      katex.render(code, containerRef.current, {
        throwOnError: false,
        displayMode: true,
        output: 'html',
        trust: true,
        strict: false,
      });
    } catch (error) {
      if (containerRef.current) {
        containerRef.current.innerHTML = `
          <div class="text-tokyo-red text-sm">
            渲染错误: ${error instanceof Error ? error.message : '未知错误'}
          </div>
        `;
      }
    }
  }, [code]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-tokyo-bg-dark border-b border-tokyo-bg-highlight">
        <span className="text-sm text-tokyo-comment">实时预览</span>
        {referenceImage && (
          <span className="text-xs text-tokyo-cyan">参考图片已加载</span>
        )}
      </div>
      <div className={`flex-1 overflow-auto ${theme === 'dark' ? 'bg-tokyo-bg' : 'bg-white'}`}>
        <div className="p-4 space-y-4">
          {/* 参考图片区域 */}
          <ImageUploader />

          {/* 公式渲染区域 */}
          <div
            ref={containerRef}
            className={`flex items-center justify-center min-h-[150px] py-6 rounded-lg ${
              theme === 'dark' ? 'text-tokyo-fg bg-tokyo-bg-dark' : 'text-gray-900 bg-gray-50'
            }`}
          />
        </div>
      </div>
    </div>
  );
};