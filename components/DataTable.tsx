
import React from 'react';
import { Product } from '../types';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface DataTableProps {
  data: Product[];
  onEdit: (product: Product) => void;
}

const DataTable: React.FC<DataTableProps> = ({ data, onEdit }) => {
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left border-collapse">
        <thead className="bg-[#fafafa] border-y border-gray-100">
          <tr className="text-sm font-medium text-gray-600">
            <th className="px-4 py-4 w-10">
              <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
            </th>
            <th className="px-4 py-4 w-32">操作</th>
            <th className="px-4 py-4 w-24">商品ID</th>
            <th className="px-4 py-4 w-24">商品素材</th>
            <th className="px-4 py-4">商品名称</th>
            <th className="px-4 py-4">商品类型</th>
            <th className="px-4 py-4">商品分类</th>
            <th className="px-4 py-4">
               <div className="flex items-center gap-1">
                 售价($)
                 <div className="flex flex-col -gap-1">
                    <ChevronUp size={10} className="text-gray-300" />
                    <ChevronDown size={10} className="text-gray-300" />
                 </div>
               </div>
            </th>
            <th className="px-4 py-4">库存</th>
            <th className="px-4 py-4">是否分佣</th>
            <th className="px-4 py-4">上架</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.map((item) => (
            <tr key={item.id} className="text-[13px] hover:bg-gray-50 transition-colors group">
              <td className="px-4 py-5">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300" />
              </td>
              <td className="px-4 py-5">
                <div className="flex flex-col gap-1.5 text-blue-500 font-medium">
                  <span 
                    className="cursor-pointer hover:underline"
                    onClick={() => onEdit(item)}
                  >
                    编辑
                  </span>
                  <span className="cursor-pointer hover:underline">预览</span>
                  <span className="cursor-pointer hover:underline">记录</span>
                </div>
              </td>
              <td className="px-4 py-5 text-gray-500">{item.id}</td>
              <td className="px-4 py-5">
                <div className="w-16 h-16 rounded overflow-hidden bg-gray-100">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
              </td>
              <td className="px-4 py-5 text-gray-700 font-medium">{item.name}</td>
              <td className="px-4 py-5 text-gray-600">{item.type}</td>
              <td className="px-4 py-5 text-gray-500 max-w-[150px] truncate">{item.category}</td>
              <td className="px-4 py-5 text-gray-700">{item.price}</td>
              <td className="px-4 py-5 text-gray-700 font-medium">{item.stock}</td>
              <td className="px-4 py-5">
                <Switch active={item.isCommissionEnabled} />
              </td>
              <td className="px-4 py-5">
                <Switch active={item.isListed} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Footer/Pagination */}
      <div className="p-4 border-t border-gray-100 flex items-center justify-end gap-2 text-sm text-gray-500">
        <span>共 225 条</span>
        <div className="flex gap-1">
          <button className="px-2 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50" disabled>&lt;</button>
          <button className="px-3 py-1 bg-blue-500 text-white rounded">1</button>
          <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">2</button>
          <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">3</button>
          <span className="px-1">...</span>
          <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">23</button>
          <button className="px-2 py-1 border border-gray-200 rounded hover:bg-gray-50">&gt;</button>
        </div>
        <div className="flex items-center gap-2 ml-4">
          <span>跳至</span>
          <input type="text" className="w-10 border border-gray-300 rounded px-1 py-1 text-center" defaultValue="1" />
          <span>页</span>
        </div>
      </div>
    </div>
  );
};

const Switch: React.FC<{ active: boolean }> = ({ active }) => (
  <div 
    className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors duration-200 ease-in-out ${active ? 'bg-blue-500' : 'bg-gray-300'}`}
  >
    <div 
      className={`absolute top-0.5 bottom-0.5 w-4 h-4 bg-white rounded-full transition-all duration-200 ease-in-out ${active ? 'left-[calc(100%-1.125rem)]' : 'left-0.5'}`}
    />
  </div>
);

export default DataTable;
