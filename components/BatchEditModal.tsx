
import React, { useState, useRef, useEffect } from 'react';
import { X, Plus, ChevronDown, Move, Maximize2, Trash2, AlertCircle } from 'lucide-react';
import type { AppSettings } from '../types';
import ImageGalleryModal from './ImageGalleryModal';
interface BatchEditModalProps {
  onClose: () => void;
  onConfirm: (
    price: string,
    cost: string,
    image?: string,
    appSettings?: AppSettings
  ) => void;
}

const APPS = [
  { id: '1', name: '「衣」创空间' },
  { id: '2', name: '「鞋」创空间' },
  { id: '3', name: '「帽」创空间' },
];

const BatchEditModal: React.FC<BatchEditModalProps> = ({ onClose, onConfirm }) => {
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [image, setImage] = useState<string | undefined>(undefined);
  
  // App Association State
  const [isAssociateApp, setIsAssociateApp] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [pixelWidth, setPixelWidth] = useState('408');
  const [pixelHeight, setPixelHeight] = useState('408');
  const [physicalWidth, setPhysicalWidth] = useState('30.0');
  const [physicalHeight, setPhysicalHeight] = useState('30.0');
  const [rect, setRect] = useState({ x: 30, y: 30, width: 40, height: 40 }); // Percentage based for preview

  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, rectX: 0, rectY: 0 });

  const [isUploading, setIsUploading] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);

  const [isCustomAreaConfirmed, setIsCustomAreaConfirmed] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  // Reset confirmation when settings change
  useEffect(() => {
    setIsCustomAreaConfirmed(false);
  }, [rect, pixelWidth, pixelHeight, physicalWidth, physicalHeight, image, selectedAppId]);

  const simulateUpload = () => {
    setIsUploading(true);
    // Simulate a 1.5s upload delay
    setTimeout(() => {
      setImage('https://picsum.photos/seed/batch/800/800');
      setIsUploading(false);
    }, 1500);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      rectX: rect.x,
      rectY: rect.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const deltaX = ((e.clientX - dragStart.x) / (containerRef.current?.clientWidth || 1)) * 100;
      const deltaY = ((e.clientY - dragStart.y) / (containerRef.current?.clientHeight || 1)) * 100;
      
      setRect(prev => ({
        ...prev,
        x: Math.max(0, Math.min(100 - prev.width, dragStart.rectX + deltaX)),
        y: Math.max(0, Math.min(100 - prev.height, dragStart.rectY + deltaY))
      }));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  const handleConfirm = () => {
    if (isAssociateApp && selectedAppId && image) {
      if (!isCustomAreaConfirmed) {
        setToastMessage('请确认定制区域');
        setShowToast(true);
        return;
      }
    }

    let appSettings: AppSettings | undefined = undefined;
    if (isAssociateApp && selectedAppId) {
      appSettings = {
        appId: selectedAppId,
        pixelWidth: parseInt(pixelWidth),
        pixelHeight: parseInt(pixelHeight),
        physicalWidth: parseFloat(physicalWidth),
        physicalHeight: parseFloat(physicalHeight),
        rect: rect
      };
    }
    onConfirm(price, cost, selectedAsset || undefined, appSettings);
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[300] animate-in slide-in-from-top-4 duration-300">
          <div className="bg-white px-5 py-3 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-50 flex items-center gap-3 min-w-[260px]">
            <div className="flex items-center justify-center w-5 h-5 bg-[#faad14] rounded-full text-white font-bold text-[12px]">
              !
            </div>
            <span className="text-[15px] text-gray-800 font-medium">{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-40 animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Drawer Panel */}
      <div className="relative w-full max-w-[400px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <span className="text-[16px] font-semibold text-gray-800">批量修改</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 scrollbar-hide">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-800">售价修改（批量）</h4>
            <p className="text-xs text-gray-500">单位为美元（$）。留空则不覆盖已选款式的原售价。</p>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 w-20 shrink-0">新的售价</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="请输入"
                  className="w-full border border-gray-300 rounded pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-800">采购价修改</h4>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 w-20">新的价格</span>
              <div className="relative flex-1">
                <input
                  type="text"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="请输入"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Product Assets Section */}
          <div className="space-y-4 border-t border-gray-100 pt-8">
            <h4 className="text-sm font-semibold text-gray-800">商品素材修改</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-4">
                <span className="text-sm text-gray-500 w-20 pt-2">新的商品素材</span>
                <div className="flex-1 flex flex-wrap gap-2">
                  {selectedAsset && (
                    <div className="relative w-16 h-16 group">
                      <img src={selectedAsset} alt="asset" className="w-full h-full object-cover rounded border border-gray-200" referrerPolicy="no-referrer" />
                      <button 
                        onClick={() => setSelectedAsset(null)}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  )}
                  {!selectedAsset && (
                    <div 
                      onClick={() => setIsGalleryOpen(true)}
                      className="w-16 h-16 border border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 hover:text-blue-400 transition-colors"
                    >
                      <Plus size={20} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* App Association Section */}
          <div className="space-y-6 border-t border-gray-100 pt-8">
            <h4 className="text-[15px] font-bold text-gray-800">选择关联的应用类型</h4>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600 w-20">应用名称：</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    checked={isAssociateApp} 
                    onChange={() => setIsAssociateApp(true)}
                    className="w-4 h-4 text-blue-500 focus:ring-0" 
                  />
                  <span className="text-sm text-gray-700">关联应用</span>
                </label>
              </div>

              {isAssociateApp && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200 space-y-6">
                  {/* Step 1: Select App */}
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 w-20">请选择应用：</span>
                    <div className="relative flex-1 max-w-[300px]">
                      <select 
                        value={selectedAppId}
                        onChange={(e) => setSelectedAppId(e.target.value)}
                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm appearance-none focus:outline-none focus:border-blue-400 bg-white"
                      >
                        <option value="">请选择</option>
                        {APPS.map(app => (
                          <option key={app.id} value={app.id}>{app.name}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {selectedAppId && (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <h5 className="text-sm font-bold text-gray-800">二创关联应用设置</h5>
                      
                      {!image ? (
                        /* Step 2: Upload Image */
                        <div 
                          onClick={!isUploading ? simulateUpload : undefined}
                          className={`w-full h-[120px] bg-white border-2 border-dashed border-blue-200 rounded-lg flex flex-col items-center justify-center gap-2 text-gray-400 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all ${isUploading ? 'opacity-50 cursor-wait' : ''}`}
                        >
                          {isUploading ? (
                            <div className="flex flex-col items-center gap-2">
                              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                              <span className="text-sm text-blue-500">正在上传...</span>
                            </div>
                          ) : (
                            <>
                              <Plus size={24} />
                              <span className="text-sm">添加图片</span>
                            </>
                          )}
                        </div>
                      ) : (
                        /* Step 3: Customization Area */
                        <div className="flex flex-col gap-6 animate-in zoom-in-95 duration-300">
                          <div className="flex gap-4">
                            {/* Left Thumbnail */}
                            <div className="w-16 h-16 flex-shrink-0 bg-white border border-gray-200 rounded p-1">
                              <img 
                                src={image} 
                                alt="Thumb" 
                                className="w-full h-full object-contain" 
                                referrerPolicy="no-referrer"
                              />
                            </div>

                            {/* Center Preview Area */}
                            <div className="flex-1 aspect-square bg-white rounded border border-gray-200 relative overflow-hidden" ref={containerRef}>
                              <img 
                                src={image} 
                                alt="Preview" 
                                className="w-full h-full object-contain" 
                                referrerPolicy="no-referrer"
                              />
                              {/* Customization Area Box */}
                              <div 
                                style={{
                                  left: `${rect.x}%`,
                                  top: `${rect.y}%`,
                                  width: `${rect.width}%`,
                                  height: `${rect.height}%`,
                                }}
                                onMouseDown={handleMouseDown}
                                className="absolute border-2 border-blue-400 bg-blue-400/20 cursor-move flex flex-col items-center justify-center group"
                              >
                                <div className="bg-green-500 text-white text-[10px] px-1 py-0.5 rounded absolute -top-6 whitespace-nowrap">
                                  定制区域 (可拖拽调整)
                                </div>
                                <div className="flex gap-1">
                                  <div className="w-1.5 h-1.5 bg-white border border-blue-400 rounded-full" />
                                  <div className="w-1.5 h-1.5 bg-white border border-blue-400 rounded-full" />
                                  <div className="w-1.5 h-1.5 bg-white border border-blue-400 rounded-full" />
                                </div>
                                
                                {/* Resize Handles */}
                                <div className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute left-1/2 -top-1 -translate-x-1/2 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                                <div className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 bg-white border border-blue-400 rounded-full" />
                              </div>

                              {/* Change Image Trigger */}
                              <button 
                                onClick={() => setImage(undefined)}
                                className="absolute top-2 right-2 bg-white/80 hover:bg-white p-1 rounded shadow-sm text-gray-500 transition-colors"
                                title="更换图片"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>

                          {/* Bottom Controls Area */}
                          <div className="space-y-6">
                            <h6 className="text-[13px] font-bold text-gray-800">定制区域调整</h6>
                            
                            <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-500">像素宽度 (PX)</label>
                                <input 
                                  type="text" 
                                  value={pixelWidth}
                                  onChange={(e) => setPixelWidth(e.target.value)}
                                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs bg-gray-50" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-500">像素高度 (PX)</label>
                                <input 
                                  type="text" 
                                  value={pixelHeight}
                                  onChange={(e) => setPixelHeight(e.target.value)}
                                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs bg-gray-50" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-500">物理宽度 (CM)</label>
                                <input 
                                  type="text" 
                                  value={physicalWidth}
                                  onChange={(e) => setPhysicalWidth(e.target.value)}
                                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs" 
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-500">物理高度 (CM)</label>
                                <input 
                                  type="text" 
                                  value={physicalHeight}
                                  onChange={(e) => setPhysicalHeight(e.target.value)}
                                  className="w-full border border-gray-200 rounded px-2 py-1.5 text-xs" 
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-3">
                              <div className="grid grid-cols-2 gap-3">
                                <button 
                                  onClick={() => setRect(prev => ({ ...prev, y: (100 - prev.height) / 2 }))}
                                  className="flex items-center justify-center gap-1 border border-gray-200 rounded py-2 text-xs hover:bg-gray-50"
                                >
                                  <span className="rotate-90">⇳</span> 垂直居中
                                </button>
                                <button 
                                  onClick={() => setRect(prev => ({ ...prev, x: (100 - prev.width) / 2 }))}
                                  className="flex items-center justify-center gap-1 border border-gray-200 rounded py-2 text-xs hover:bg-gray-50"
                                >
                                  ⇳ 水平居中
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <button 
                                  onClick={() => setIsCustomAreaConfirmed(true)}
                                  className={`w-full rounded py-2 text-xs font-medium transition-colors ${
                                    isCustomAreaConfirmed 
                                      ? 'bg-green-50 text-green-600 border border-green-200' 
                                      : 'bg-blue-500 text-white hover:bg-blue-600'
                                  }`}
                                >
                                  {isCustomAreaConfirmed ? '已确认定制区域' : '确认定制区域'}
                                </button>
                                <button 
                                  onClick={() => setRect({ x: 30, y: 30, width: 40, height: 40 })}
                                  className="w-full border border-gray-200 text-gray-500 rounded py-2 text-xs hover:bg-gray-50"
                                >
                                  重置为默认
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Image Gallery Modal */}
        {isGalleryOpen && (
          <ImageGalleryModal 
            onClose={() => setIsGalleryOpen(false)}
            singleSelect={true}
            onConfirm={(urls) => {
              if (urls.length > 0) {
                setSelectedAsset(urls[0]);
              }
              setIsGalleryOpen(false);
            }}
          />
        )}

        {/* Footer */}
        <div className="border-t border-gray-100 p-4 flex justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-8 py-2 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button 
            onClick={handleConfirm}
            className="px-8 py-2 bg-[#1890ff] text-white rounded text-sm hover:bg-blue-600 transition-colors shadow-sm font-medium"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatchEditModal;
