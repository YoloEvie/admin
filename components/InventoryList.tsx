
import React, { useState } from 'react';
import { ChevronDown, Calendar, Upload, Download, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface InventoryItem {
  id: number;
  image: string;
  sku: string;
  name: string;
  variant: string;
  pending: number;
  stock: number;
}

const InventoryList: React.FC = () => {
  const [activeTab, setActiveTab] = useState('全部');
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { id: 1, image: 'https://picsum.photos/id/101/40/40', sku: '-黑-A001001', name: '复制商品2', variant: '黑', pending: 0, stock: 18 },
    { id: 2, image: 'https://picsum.photos/id/102/40/40', sku: '-白-A001002', name: '复制商品2', variant: '白', pending: 0, stock: -11 },
    { id: 3, image: 'https://picsum.photos/id/103/40/40', sku: '-灰-A001003', name: '复制商品2', variant: '灰', pending: 0, stock: 232 },
    { id: 4, image: 'https://picsum.photos/id/104/40/40', sku: '-蓝-A001004', name: '复制商品2', variant: '蓝', pending: 5, stock: 45 },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<InventoryItem | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);

  const handleOpenEdit = (item: InventoryItem) => {
    setCurrentItem(item);
    setTempStock(item.stock);
    setIsModalOpen(true);
  };

  const handleSaveStock = () => {
    if (currentItem) {
      setInventory(prev => prev.map(item => 
        item.id === currentItem.id ? { ...item, stock: tempStock } : item
      ));
      setIsModalOpen(false);
      setCurrentItem(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300">
      {/* Filter Card */}
      <div className="bg-white rounded shadow-sm overflow-hidden border border-gray-100">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          {['全部', '上架', '下架'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-4 text-sm font-medium transition-all relative ${
                activeTab === tab ? 'text-blue-500' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center border border-gray-200 rounded overflow-hidden h-9">
            <div className="bg-white px-3 py-1.5 border-r border-gray-200 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
              全部类型 <ChevronDown size={14} className="text-gray-400" />
            </div>
            <input 
              type="text" 
              placeholder="请输入商品信息" 
              className="px-3 text-sm focus:outline-none w-64 h-full"
            />
          </div>

          <div className="flex items-center border border-gray-200 rounded overflow-hidden h-9">
            <div className="bg-white px-3 py-1.5 border-r border-gray-200 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
              创建时间 <ChevronDown size={14} className="text-gray-400" />
            </div>
            <div className="flex items-center px-3 gap-2 bg-white text-gray-300 text-sm h-full w-[240px]">
              <span>开始时间</span>
              <span className="text-gray-400">—</span>
              <span>结束时间</span>
              <Calendar size={14} className="ml-auto text-gray-400" />
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button className="px-5 h-9 border border-gray-200 rounded text-sm text-gray-700 hover:bg-gray-50 transition-colors">
              重置
            </button>
            <button className="px-4 h-9 border border-gray-200 rounded text-sm text-gray-700 flex items-center gap-2 hover:bg-gray-50 transition-colors">
              <Upload size={14} />
              <span>导入</span>
            </button>
            <button className="px-4 h-9 border border-gray-200 rounded text-sm text-gray-700 flex items-center gap-2 hover:bg-gray-50 transition-colors">
              <Download size={14} />
              <span>导出</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded shadow-sm overflow-hidden min-h-[500px] flex flex-col border border-gray-100">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#fafafa] border-b border-gray-100 text-[13px] text-gray-600 font-medium">
              <th className="px-4 py-4 w-10">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
              </th>
              <th className="px-4 py-4 w-20">图片</th>
              <th className="px-4 py-4">SKU</th>
              <th className="px-4 py-4">商品名称</th>
              <th className="px-4 py-4">商品款式</th>
              <th className="px-4 py-4 text-center">待入库</th>
              <th className="px-4 py-4 w-32">库存</th>
              <th className="px-4 py-4 w-36">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {inventory.map((item) => (
              <tr key={item.id} className="text-[13px] hover:bg-gray-50 transition-colors">
                <td className="px-4 py-5">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
                </td>
                <td className="px-4 py-5">
                  <div className="w-10 h-10 rounded overflow-hidden bg-gray-100 border border-gray-200">
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  </div>
                </td>
                <td className="px-4 py-5 text-gray-600">{item.sku}</td>
                <td className="px-4 py-5 text-gray-800 font-medium">{item.name}</td>
                <td className="px-4 py-5 text-gray-600">{item.variant}</td>
                <td className="px-4 py-5 text-center text-gray-500">{item.pending}</td>
                <td className="px-4 py-5 text-gray-700 font-medium">
                  {item.stock}
                </td>
                <td className="px-4 py-5">
                  <div className="flex gap-3">
                    <span 
                      onClick={() => handleOpenEdit(item)}
                      className="text-blue-500 cursor-pointer hover:underline"
                    >
                      修改库存
                    </span>
                    <span className="text-blue-500 cursor-pointer hover:underline">库存历史</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer with Pagination */}
        <div className="mt-auto p-4 border-t border-gray-50 flex justify-center">
          <div className="flex items-center gap-2">
            <button className="p-1 text-gray-400 hover:text-gray-600">
              <ChevronLeft size={18} />
            </button>
            <button className="w-8 h-8 rounded bg-blue-50 text-blue-600 font-medium text-sm">
              1
            </button>
            <button className="p-1 text-gray-400 hover:text-gray-600">
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Stock Modal */}
      {isModalOpen && currentItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black bg-opacity-40 animate-in fade-in duration-200"
            onClick={() => setIsModalOpen(false)}
          ></div>
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-800">修改库存</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-gray-50 p-3 rounded text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>商品名称:</span>
                  <span className="text-gray-800 font-medium">{currentItem.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>SKU:</span>
                  <span className="text-gray-800 font-medium">{currentItem.sku}</span>
                </div>
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-700">库存数量</label>
                <input 
                  type="number" 
                  value={tempStock}
                  onChange={(e) => setTempStock(parseInt(e.target.value) || 0)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
                  autoFocus
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-100 transition-colors bg-white"
              >
                取消
              </button>
              <button 
                onClick={handleSaveStock}
                className="px-6 py-2 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors shadow-sm font-medium"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryList;
