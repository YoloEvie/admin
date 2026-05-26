import React from 'react';
import { ChevronRight } from 'lucide-react';

export type ProductSettingsDestination = 'metafields' | 'groups' | 'packaging' | 'services';

interface ProductSettingsProps {
  onNavigate: (dest: ProductSettingsDestination) => void;
}

const ROWS: { id: ProductSettingsDestination; title: string }[] = [
  { id: 'metafields', title: '元字段管理' },
  { id: 'groups', title: '商品组管理' },
  { id: 'packaging', title: '商品包装管理' },
  { id: 'services', title: '服务信息管理' },
];

const ProductSettings: React.FC<ProductSettingsProps> = ({ onNavigate }) => {
  return (
    <div className="animate-in fade-in duration-300 max-w-3xl">
      <h1 className="text-lg font-semibold text-gray-800 mb-6">商品设置</h1>
      <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
        {ROWS.map((row) =>
          row.id === 'metafields' ? (
            <button
              key={row.id}
              type="button"
              onClick={() => onNavigate('metafields')}
              className="w-full flex items-center justify-between px-5 py-4 text-left text-sm text-gray-800 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 cursor-pointer"
            >
              <span>{row.title}</span>
              <ChevronRight size={18} className="text-gray-400 shrink-0" />
            </button>
          ) : (
            <div
              key={row.id}
              className="w-full flex items-center justify-between px-5 py-4 text-sm text-gray-600 border-b border-gray-100 last:border-b-0 bg-white"
            >
              <span>{row.title}</span>
              <ChevronRight size={18} className="text-gray-300 shrink-0" />
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default ProductSettings;
