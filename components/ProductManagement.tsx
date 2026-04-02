
import React, { useState } from 'react';
import { Search, RotateCcw, Plus, Download, ChevronDown, Calendar, ArrowRight } from 'lucide-react';
import DataTable from './DataTable';
import { TabStatus, Product } from '../types';

interface ProductManagementProps {
  onCreateProduct: (type: string) => void;
  onEditProduct: (product: Product) => void;
}

const ProductManagement: React.FC<ProductManagementProps> = ({ onCreateProduct, onEditProduct }) => {
  const [activeTab, setActiveTab] = useState<TabStatus>(TabStatus.ALL);
  const [isAdvanced, setIsAdvanced] = useState(false);
  const [selectedType, setSelectedType] = useState('实物商品');
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);

  const productTypes = ['实物商品', '二创商品', '3D模型商品'];

  // Mock data
  const products: Product[] = [
    {
      id: '631',
      image: 'https://picsum.photos/id/237/100/100',
      name: '测试袜',
      type: '实物商品',
      category: '手办-全球站',
      price: '1-1',
      stock: 99,
      isCommissionEnabled: false,
      isListed: false
    },
    {
      id: '628',
      image: 'https://picsum.photos/id/238/100/100',
      name: '划线价格',
      type: '实物商品',
      category: '一级分类/二级分类/三级...',
      price: '400-580',
      stock: 158,
      isCommissionEnabled: false,
      isListed: true
    },
    {
      id: '618',
      image: 'https://picsum.photos/id/239/100/100',
      name: '主图对应sku-多个款式',
      type: '实物商品',
      category: '手办-全球站/全球站002',
      price: '11-88',
      stock: 25,
      isCommissionEnabled: false,
      isListed: true
    },
    {
      id: '617',
      image: 'https://picsum.photos/id/240/100/100',
      name: '主图不对应sku-多个款式',
      type: '实物商品',
      category: '手办-全球站/全球站003',
      price: '11-88',
      stock: 0,
      isCommissionEnabled: false,
      isListed: true
    }
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Search and Tabs Container */}
      <div className="bg-white rounded-md shadow-sm p-5 pb-0">
        <div className="flex justify-between items-end border-b border-gray-100 mb-6">
          <div className="flex gap-8">
            {Object.values(TabStatus).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-[15px] font-medium transition-all relative ${
                  activeTab === tab ? 'text-blue-500' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500 rounded-full" />
                )}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 pb-3">
            <span className="text-[14px] text-gray-500">请选择商品类型:</span>
            <div className="relative">
              <div 
                onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                className="flex items-center border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-600 cursor-pointer min-w-[120px] justify-between hover:border-blue-400 transition-colors bg-white"
              >
                <span>{selectedType}</span>
                <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${isTypeDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
              
              {isTypeDropdownOpen && (
                <div className="absolute top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded shadow-lg z-50 py-1 animate-in fade-in zoom-in-95 duration-100">
                  {productTypes.map((type) => (
                    <div
                      key={type}
                      onClick={() => {
                        setSelectedType(type);
                        setIsTypeDropdownOpen(false);
                      }}
                      className={`px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 transition-colors ${selectedType === type ? 'text-blue-600 bg-blue-50 font-medium' : 'text-gray-600'}`}
                    >
                      {type}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button 
              onClick={() => onCreateProduct(selectedType)}
              className="flex items-center gap-1.5 bg-[#1890ff] text-white px-4 py-1.5 rounded text-sm hover:bg-blue-600 transition-colors"
            >
              <Plus size={16} />
              <span>新建商品</span>
            </button>
          </div>
        </div>

        {/* Filter Form */}
        {!isAdvanced ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-6">
            <div className="flex items-center gap-2">
              <div className="flex-1 flex border border-gray-300 rounded overflow-hidden">
                 <div className="bg-gray-50 px-3 py-2 border-r border-gray-300 text-sm text-gray-600 flex items-center gap-1 cursor-pointer whitespace-nowrap">
                   全部类型 <ChevronDown size={12} />
                 </div>
                 <input 
                  type="text" 
                  placeholder="请输入搜索的关键字" 
                  className="flex-1 px-3 py-2 text-sm focus:outline-none"
                 />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 shrink-0">更新时间 :</span>
              <div className="flex-1 flex border border-gray-300 rounded overflow-hidden items-center">
                <div className="px-3 py-2 border-r border-gray-300 text-sm text-gray-600 flex items-center gap-1 cursor-pointer whitespace-nowrap">
                   更新时间 <ChevronDown size={12} />
                </div>
                <div className="flex-1 flex items-center px-3 justify-between">
                  <span className="text-gray-400 text-sm">开始日期 — 结束日期</span>
                  <Calendar size={14} className="text-gray-400" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 shrink-0">商品组 :</span>
              <div className="flex-1 flex border border-gray-300 rounded px-3 py-2 text-sm text-gray-400 justify-between items-center cursor-pointer">
                <span>请选择商品组</span>
                <ChevronDown size={14} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 flex border border-gray-300 rounded px-3 py-2 text-sm text-gray-600 justify-between items-center cursor-pointer">
                <span>全部商品</span>
                <ChevronDown size={14} />
              </div>
              <div className="flex gap-2 shrink-0 ml-4">
                <button className="bg-[#1890ff] text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-600 transition-colors">搜索</button>
                <button className="bg-white border border-gray-300 text-gray-600 px-4 py-2 rounded text-sm font-medium hover:bg-gray-50 transition-colors">重置</button>
                <button onClick={() => setIsAdvanced(true)} className="text-blue-500 text-sm hover:underline ml-2 whitespace-nowrap">高级筛选</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5 pb-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex border border-gray-300 rounded overflow-hidden h-9 w-[320px]">
                <div className="bg-white px-3 py-1.5 border-r border-gray-300 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
                  更新时间 <ChevronDown size={14} />
                </div>
                <div className="flex-1 flex items-center px-3 justify-between bg-white">
                  <span className="text-gray-300 text-sm">开始日期</span>
                  <span className="text-gray-400 mx-2">→</span>
                  <span className="text-gray-300 text-sm">结束日期</span>
                  <Calendar size={16} className="text-gray-300 ml-auto" />
                </div>
              </div>

              <div className="flex items-center border border-gray-300 rounded px-3 py-1.5 h-9 w-[180px] justify-between text-sm bg-white cursor-pointer">
                <span>全部商品</span>
                <ChevronDown size={14} className="text-gray-400" />
              </div>

              <div className="flex border border-gray-300 rounded overflow-hidden h-9 flex-1 min-w-[300px]">
                <div className="bg-white px-3 py-1.5 border-r border-gray-300 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
                  SPU <ChevronDown size={14} />
                </div>
                <input 
                  type="text" 
                  placeholder="请输入你要搜索的商品内容" 
                  className="flex-1 px-3 text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex border border-gray-300 rounded overflow-hidden h-9 w-[320px]">
                <div className="bg-white px-3 py-1.5 border-r border-gray-300 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
                  售价 <ChevronDown size={14} />
                </div>
                <div className="flex-1 flex items-center px-3 justify-between bg-white">
                  <input type="text" placeholder="最小价格" className="w-full text-center text-sm outline-none placeholder-gray-300" />
                  <span className="text-gray-400 mx-2">~</span>
                  <input type="text" placeholder="最大价格" className="w-full text-center text-sm outline-none placeholder-gray-300" />
                </div>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm text-gray-700 whitespace-nowrap">商品类型 :</span>
                <div className="flex-1 flex items-center border border-gray-300 rounded px-3 py-1.5 h-9 justify-between text-sm bg-white cursor-pointer text-gray-300">
                  <span>请选择商品类型</span>
                  <ChevronDown size={14} className="text-gray-400" />
                </div>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm text-gray-700 whitespace-nowrap">商品名称 :</span>
                <input 
                  type="text" 
                  placeholder="多个英文逗号隔开" 
                  className="flex-1 border border-gray-300 rounded px-3 h-9 text-sm focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2 w-[320px]">
                <span className="text-sm text-gray-700 whitespace-nowrap w-14 text-right">备注:</span>
                <input 
                  type="text" 
                  className="flex-1 border border-gray-300 rounded px-3 h-9 text-sm focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 flex-1">
                <span className="text-sm text-gray-700 whitespace-nowrap">商品组 :</span>
                <div className="flex-1 flex items-center border border-[#d1e9ff] rounded px-3 py-1.5 h-9 justify-between text-sm bg-white cursor-pointer text-gray-300">
                  <span>请选择商品组</span>
                  <ChevronDown size={14} className="text-gray-400" />
                </div>
              </div>
              <div className="flex-1"></div>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex border border-gray-300 rounded overflow-hidden h-9 w-[320px]">
                <div className="bg-white px-3 py-1.5 border-r border-gray-300 text-sm text-gray-700 flex items-center gap-2 cursor-pointer whitespace-nowrap">
                  操作人 <ChevronDown size={14} />
                </div>
                <div className="flex-1 flex items-center px-3 justify-between bg-white text-gray-300 text-sm cursor-pointer">
                  <span>请选择账号</span>
                  <ChevronDown size={14} className="text-gray-400" />
                </div>
              </div>

              <div className="flex gap-3 ml-4">
                <button className="bg-[#1890ff] text-white px-8 py-2 rounded text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm">搜 索</button>
                <button className="bg-white border border-gray-300 text-gray-700 px-8 py-2 rounded text-sm font-medium hover:bg-gray-50 transition-colors">重 置</button>
                <button onClick={() => setIsAdvanced(false)} className="text-blue-500 text-sm hover:underline ml-4 whitespace-nowrap">基础筛选</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-md shadow-sm flex flex-col">
        <div className="p-4 flex justify-end">
          <button className="flex items-center gap-1.5 border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            <Download size={14} />
            <span>导出</span>
          </button>
        </div>
        <DataTable data={products} onEdit={onEditProduct} />
      </div>
    </div>
  );
};

export default ProductManagement;
