import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Upload, X, Image, Clipboard, Trash2 } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';

export const ImageUploader: React.FC = () => {
  const { referenceImage, setReferenceImage } = useEditorStore();
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件上传
  const handleFileUpload = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setReferenceImage(result);
    };
    reader.readAsDataURL(file);
  }, [setReferenceImage]);

  // 处理拖拽事件
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, [handleFileUpload]);

  // 处理点击上传
  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // 处理粘贴上传
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            handleFileUpload(file);
          }
          break;
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [handleFileUpload]);

  // 清除图片
  const handleClear = useCallback(() => {
    setReferenceImage(null);
  }, [setReferenceImage]);

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-4 transition-all duration-200 cursor-pointer ${
        isDragging
          ? 'border-cyan-400 bg-cyan-400/10'
          : 'border-tokyo-bg-highlight hover:border-tokyo-cyan hover:bg-tokyo-bg'
      } ${referenceImage ? 'border-transparent bg-transparent cursor-default' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={referenceImage ? undefined : handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
      />

      {referenceImage ? (
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Image className="w-4 h-4 text-tokyo-fg-dark" />
            <span className="text-sm text-tokyo-fg-dark">参考图片</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="ml-auto p-1 rounded hover:bg-tokyo-red/20 text-tokyo-red transition-colors"
              title="清除图片"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="relative overflow-hidden rounded-lg bg-tokyo-bg">
            <img
              src={referenceImage}
              alt="参考图片"
              className="w-full max-h-64 object-contain"
            />
            {/* 提示文字 */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent px-3 py-2">
              <p className="text-xs text-white/80">
                可拖拽、点击上传或直接粘贴图片
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-8">
          <div className={`p-4 rounded-full mb-4 transition-colors ${isDragging ? 'bg-cyan-400/20' : 'bg-tokyo-bg-highlight'}`}>
            <Upload className={`w-8 h-8 ${isDragging ? 'text-cyan-400' : 'text-tokyo-fg-dark'}`} />
          </div>
          <h3 className="text-sm font-medium text-tokyo-fg mb-2">
            {isDragging ? '释放以上传图片' : '上传参考图片'}
          </h3>
          <p className="text-xs text-tokyo-comment mb-4">
            支持拖拽、点击上传或直接粘贴图片
          </p>
          <div className="flex items-center gap-4 text-xs text-tokyo-comment">
            <span className="flex items-center gap-1">
              <Clipboard className="w-3 h-3" />
              粘贴图片
            </span>
            <span className="flex items-center gap-1">
              <Image className="w-3 h-3" />
              支持 JPG、PNG、GIF
            </span>
          </div>
        </div>
      )}
    </div>
  );
};