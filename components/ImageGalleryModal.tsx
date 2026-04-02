
import React, { useState, useEffect } from 'react';
import { X, Plus, Check, AlertCircle } from 'lucide-react';

interface ImageItem {
  id: string;
  url: string;
  name: string;
  size: string;
}

const MOCK_IMAGES: ImageItem[] = [
  { id: '1', url: 'https://picsum.photos/seed/p1/200/200', name: '3D手办5.jpg', size: '135.0 KB' },
  { id: '2', url: 'https://picsum.photos/seed/p2/200/200', name: '6a6957f9b6d...', size: '167.6 KB' },
  { id: '3', url: 'https://picsum.photos/seed/p3/200/200', name: '1 拷贝 16-1.jpg', size: '366.9 KB' },
  { id: '4', url: 'https://picsum.photos/seed/p4/200/200', name: '1 拷贝 16.jpg', size: '468.8 KB' },
  { id: '5', url: 'https://picsum.photos/seed/p5/200/200', name: '画板 1.jpg', size: '373.3 KB' },
  { id: '6', url: 'https://picsum.photos/seed/p6/200/200', name: '画板2.jpg', size: '148.4 KB' },
  { id: '7', url: 'https://picsum.photos/seed/p7/200/200', name: '兔子.jpg', size: '120.0 KB' },
  { id: '8', url: 'https://picsum.photos/seed/p8/200/200', name: '树懒.jpg', size: '150.0 KB' },
  { id: '9', url: 'https://picsum.photos/seed/p9/200/200', name: '蛇.jpg', size: '110.0 KB' },
  { id: '10', url: 'https://picsum.photos/seed/p10/200/200', name: '女孩.jpg', size: '140.0 KB' },
  { id: '11', url: 'https://picsum.photos/seed/p11/200/200', name: '黑T恤.jpg', size: '90.0 KB' },
  { id: '12', url: 'https://picsum.photos/seed/p12/200/200', name: '白T恤.jpg', size: '85.0 KB' },
];

interface ImageGalleryModalProps {
  onClose: () => void;
  onConfirm: (selectedImages: string[]) => void;
  singleSelect?: boolean;
}

const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({ onClose, onConfirm, singleSelect = false }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => setShowToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [showToast]);

  const toggleSelect = (id: string) => {
    if (singleSelect) {
      if (selectedIds.length > 0 && !selectedIds.includes(id)) {
        setShowToast(true);
        return;
      }
      setSelectedIds(prev => prev.includes(id) ? [] : [id]);
      return;
    }
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    const urls = MOCK_IMAGES
      .filter(img => selectedIds.includes(img.id))
      .map(img => img.url);
    onConfirm(urls);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[300] animate-in slide-in-from-top-4 duration-300">
          <div className="bg-white px-5 py-3 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-50 flex items-center gap-3 min-w-[260px]">
            <div className="flex items-center justify-center w-5 h-5 bg-[#faad14] rounded-full text-white font-bold text-[12px]">
              !
            </div>
            <span className="text-[15px] text-gray-800 font-medium">最多只能选择 1 张图片</span>
          </div>
        </div>
      )}

      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      
      {/* Modal Content */}
      <div className="relative w-full max-w-[800px] bg-white rounded-lg shadow-xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-medium text-gray-900">选择图片</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4">
          <div className="flex border-b">
            <button className="px-4 py-2 text-blue-500 border-b-2 border-blue-500 font-medium text-sm">
              上传图片
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[600px]">
          {/* Upload Area */}
          <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 flex flex-col items-center justify-center gap-4 bg-gray-50/30">
            <div className="flex items-center gap-4">
              <button className="bg-blue-500 text-white px-4 py-1.5 rounded text-sm font-medium hover:bg-blue-600 transition-colors">
                添加文件
              </button>
              <span className="text-gray-400 text-sm">拖拽到此处添加图片</span>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-6 gap-4">
            {MOCK_IMAGES.map((img) => (
              <div 
                key={img.id} 
                className="group relative cursor-pointer"
                onClick={() => toggleSelect(img.id)}
              >
                <div className={`aspect-square rounded border-2 overflow-hidden transition-all ${selectedIds.includes(img.id) ? 'border-blue-500 shadow-sm' : 'border-gray-100 group-hover:border-gray-200'}`}>
                  <img src={img.url} alt={img.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  
                  {/* Selection Indicator */}
                  <div className={`absolute top-1 left-1 w-5 h-5 rounded border flex items-center justify-center transition-all ${selectedIds.includes(img.id) ? 'bg-blue-500 border-blue-500 text-white' : 'bg-white/80 border-gray-300'}`}>
                    {selectedIds.includes(img.id) && <Check size={12} strokeWidth={3} />}
                  </div>
                </div>
                <div className="mt-2">
                  <p className="text-[11px] text-gray-700 truncate" title={img.name}>{img.name}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{img.size}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex items-center justify-between bg-gray-50/50">
          <span className="text-sm text-gray-500">已选中 {selectedIds.length} 个图片</span>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-1.5 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button 
              onClick={handleConfirm}
              disabled={selectedIds.length === 0}
              className={`px-6 py-1.5 rounded text-sm font-medium transition-all ${selectedIds.length > 0 ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
            >
              完成
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageGalleryModal;
