import React, { useState, useRef, useEffect, useCallback, useImperativeHandle, forwardRef } from 'react';
import { AlignCenter, Move } from 'lucide-react';
import type { AppSettings } from '../types';

const DISPLAY_SCALE = 0.15;
const CONTAINER_SIZE = 400;

export function appSettingsToEditorState(settings: AppSettings | undefined): {
  pxWidth: number;
  pxHeight: number;
  cmWidth: number;
  cmHeight: number;
  pos: { x: number; y: number };
} {
  if (!settings?.rect) {
    return {
      pxWidth: 875,
      pxHeight: 854,
      cmWidth: 20,
      cmHeight: 19.5,
      pos: { x: 100, y: 100 },
    };
  }
  const dw = (settings.rect.width / 100) * CONTAINER_SIZE;
  const dh = (settings.rect.height / 100) * CONTAINER_SIZE;
  const pxWidth = Math.max(50, Math.round(dw / DISPLAY_SCALE));
  const pxHeight = Math.max(50, Math.round(dh / DISPLAY_SCALE));
  return {
    pxWidth,
    pxHeight,
    cmWidth: settings.physicalWidth,
    cmHeight: settings.physicalHeight,
    pos: {
      x: (settings.rect.x / 100) * CONTAINER_SIZE,
      y: (settings.rect.y / 100) * CONTAINER_SIZE,
    },
  };
}

export function editorStateToAppSettings(
  appId: string,
  pxWidth: number,
  pxHeight: number,
  cmWidth: number,
  cmHeight: number,
  pos: { x: number; y: number }
): AppSettings {
  const displayWidth = pxWidth * DISPLAY_SCALE;
  const displayHeight = pxHeight * DISPLAY_SCALE;
  return {
    appId,
    pixelWidth: pxWidth,
    pixelHeight: pxHeight,
    physicalWidth: cmWidth,
    physicalHeight: cmHeight,
    rect: {
      x: (pos.x / CONTAINER_SIZE) * 100,
      y: (pos.y / CONTAINER_SIZE) * 100,
      width: (displayWidth / CONTAINER_SIZE) * 100,
      height: (displayHeight / CONTAINER_SIZE) * 100,
    },
  };
}

export type CustomizationRegionEditorHandle = {
  buildAppSettings: (appId: string) => AppSettings;
};

interface CustomizationRegionEditorProps {
  imageUrl: string;
  confirmed: boolean;
  onConfirmedChange: (confirmed: boolean) => void;
  initialAppSettings?: AppSettings;
  previewBoxClassName?: string;
}

const CustomizationRegionEditor = forwardRef<CustomizationRegionEditorHandle, CustomizationRegionEditorProps>(
  (
    { imageUrl, confirmed, onConfirmedChange, initialAppSettings, previewBoxClassName = 'w-[400px] h-[400px]' },
    ref
  ) => {
    const init = useCallback(() => appSettingsToEditorState(initialAppSettings), [initialAppSettings]);

    const [pxWidth, setPxWidth] = useState(() => init().pxWidth);
    const [pxHeight, setPxHeight] = useState(() => init().pxHeight);
    const [cmWidth, setCmWidth] = useState(() => init().cmWidth);
    const [cmHeight, setCmHeight] = useState(() => init().cmHeight);
    const [pos, setPos] = useState(() => init().pos);

    useEffect(() => {
      const s = appSettingsToEditorState(initialAppSettings);
      setPxWidth(s.pxWidth);
      setPxHeight(s.pxHeight);
      setCmWidth(s.cmWidth);
      setCmHeight(s.cmHeight);
      setPos(s.pos);
    }, [initialAppSettings]);

    useImperativeHandle(
      ref,
      () => ({
        buildAppSettings: (appId: string) =>
          editorStateToAppSettings(appId, pxWidth, pxHeight, cmWidth, cmHeight, pos),
      }),
      [pxWidth, pxHeight, cmWidth, cmHeight, pos]
    );

    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [resizeDir, setResizeDir] = useState<'right' | 'bottom' | 'both' | null>(null);
    const dragStart = useRef({ x: 0, y: 0 });
    const resizeStart = useRef({ w: 0, h: 0, x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const displayWidth = pxWidth * DISPLAY_SCALE;
    const displayHeight = pxHeight * DISPLAY_SCALE;

    const handleMouseDown = (e: React.MouseEvent) => {
      if (confirmed) return;
      setIsDragging(true);
      dragStart.current = {
        x: e.clientX - pos.x,
        y: e.clientY - pos.y,
      };
    };

    const handleResizeStart = (e: React.MouseEvent, dir: 'right' | 'bottom' | 'both') => {
      if (confirmed) return;
      e.stopPropagation();
      setIsResizing(true);
      setResizeDir(dir);
      resizeStart.current = {
        w: pxWidth,
        h: pxHeight,
        x: e.clientX,
        y: e.clientY,
      };
    };

    useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;

        if (isDragging) {
          const containerRect = containerRef.current.getBoundingClientRect();
          let newX = e.clientX - dragStart.current.x;
          let newY = e.clientY - dragStart.current.y;
          newX = Math.max(0, Math.min(newX, containerRect.width - displayWidth));
          newY = Math.max(0, Math.min(newY, containerRect.height - displayHeight));
          setPos({ x: newX, y: newY });
        } else if (isResizing) {
          const deltaX = (e.clientX - resizeStart.current.x) / DISPLAY_SCALE;
          const deltaY = (e.clientY - resizeStart.current.y) / DISPLAY_SCALE;
          const containerRect = containerRef.current.getBoundingClientRect();
          const maxPxWidth = (containerRect.width - pos.x) / DISPLAY_SCALE;
          const maxPxHeight = (containerRect.height - pos.y) / DISPLAY_SCALE;

          if (resizeDir === 'right' || resizeDir === 'both') {
            const newPxWidth = Math.max(50, Math.min(resizeStart.current.w + deltaX, maxPxWidth));
            setPxWidth(Math.round(newPxWidth));
          }
          if (resizeDir === 'bottom' || resizeDir === 'both') {
            const newPxHeight = Math.max(50, Math.min(resizeStart.current.h + deltaY, maxPxHeight));
            setPxHeight(Math.round(newPxHeight));
          }
        }
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        setIsResizing(false);
        setResizeDir(null);
      };

      if (isDragging || isResizing) {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
      }

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }, [isDragging, isResizing, resizeDir, displayWidth, displayHeight, pos.x, pos.y]);

    const centerVertical = () => {
      if (!containerRef.current) return;
      const containerHeight = containerRef.current.offsetHeight;
      setPos((prev) => ({ ...prev, y: (containerHeight - displayHeight) / 2 }));
    };

    const centerHorizontal = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.offsetWidth;
      setPos((prev) => ({ ...prev, x: (containerWidth - displayWidth) / 2 }));
    };

    const resetDefault = () => {
      setPxWidth(875);
      setPxHeight(854);
      setCmWidth(20);
      setCmHeight(19.5);
      onConfirmedChange(false);
      setPos({ x: 100, y: 100 });
    };

    return (
      <div className="flex flex-col sm:flex-row gap-6 lg:gap-8">
        <div className="flex gap-4 shrink-0">
          <div className="w-16 sm:w-20 space-y-2">
            <div className="w-16 h-16 sm:w-20 sm:h-20 border-2 border-blue-500 rounded p-1">
              <img
                src={imageUrl}
                alt=""
                className="w-full h-full object-cover rounded-sm"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div
            ref={containerRef}
            className={`relative bg-gray-50 rounded overflow-hidden border border-gray-100 cursor-crosshair ${previewBoxClassName}`}
          >
            <img
              src={imageUrl}
              alt="预览"
              className="w-full h-full object-cover pointer-events-none"
              referrerPolicy="no-referrer"
            />
            <div
              onMouseDown={handleMouseDown}
              style={{
                width: displayWidth,
                height: displayHeight,
                left: pos.x,
                top: pos.y,
                cursor: confirmed ? 'default' : isDragging ? 'grabbing' : 'grab',
                pointerEvents: confirmed ? 'none' : 'auto',
              }}
              className={`absolute border-2 transition-all ${
                confirmed ? 'border-green-500 bg-green-500/20' : 'border-blue-400 bg-blue-400/10 hover:shadow-lg'
              } group`}
            >
              <div
                className={`absolute -top-6 left-0 right-0 text-white text-[10px] py-0.5 px-2 text-center whitespace-nowrap ${
                  confirmed ? 'bg-green-600' : 'bg-blue-500'
                }`}
              >
                定制区域（{confirmed ? '已确认' : '可拖拽/拉伸'}）
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <Move size={24} className={confirmed ? 'text-green-600' : 'text-blue-600'} />
              </div>

              {!confirmed && (
                <>
                  <div
                    onMouseDown={(e) => handleResizeStart(e, 'both')}
                    className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize z-10 hover:scale-125 transition-transform"
                  />
                  <div
                    onMouseDown={(e) => handleResizeStart(e, 'right')}
                    className="absolute top-0 bottom-0 -right-1 w-2 cursor-ew-resize hover:bg-green-400/30"
                  />
                  <div
                    onMouseDown={(e) => handleResizeStart(e, 'bottom')}
                    className="absolute left-0 right-0 -bottom-1 h-2 cursor-ns-resize hover:bg-blue-400/30"
                  />
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-6 min-w-0">
          <h3 className="text-sm font-medium text-gray-800">定制区域调整</h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-gray-400 block">像素宽度 (px)</label>
              <input
                type="number"
                value={pxWidth}
                readOnly
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 block">像素高度 (px)</label>
              <input
                type="number"
                value={pxHeight}
                readOnly
                className="w-full border border-gray-200 rounded px-3 py-2 text-sm bg-gray-50 text-gray-500 cursor-not-allowed outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 block">物理宽度 (cm)</label>
              <input
                type="number"
                step="0.1"
                value={cmWidth}
                onChange={(e) => setCmWidth(Number(e.target.value))}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-gray-400 block">物理高度 (cm)</label>
              <input
                type="number"
                step="0.1"
                value={cmHeight}
                onChange={(e) => setCmHeight(Number(e.target.value))}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={centerVertical}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded text-sm text-gray-600 hover:bg-gray-50"
            >
              <AlignCenter size={16} className="rotate-90" />
              垂直居中
            </button>
            <button
              type="button"
              onClick={centerHorizontal}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded text-sm text-gray-600 hover:bg-gray-50"
            >
              <AlignCenter size={16} />
              水平居中
            </button>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => onConfirmedChange(true)}
              disabled={confirmed}
              className={`flex-1 px-4 py-2 rounded text-sm transition-all ${
                confirmed ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#1890ff] text-white hover:bg-blue-600'
              }`}
            >
              {confirmed ? '定制区域已确认' : '确认定制区域'}
            </button>
            <button
              type="button"
              onClick={resetDefault}
              className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded text-sm hover:bg-gray-50"
            >
              重置为默认
            </button>
          </div>
        </div>
      </div>
    );
  }
);

CustomizationRegionEditor.displayName = 'CustomizationRegionEditor';

export default CustomizationRegionEditor;
