
import React, { useState, KeyboardEvent, useEffect } from 'react';
import { X, GripVertical, Plus } from 'lucide-react';
import { VariantDefinition } from './CreateProduct';

interface VariantModalProps {
  onClose: () => void;
  onConfirm: (definitions: VariantDefinition[]) => void;
  initialDefinitions?: VariantDefinition[];
}

interface InternalDefinition {
  id: string;
  name: string;
  tags: string[];
  inputValue: string;
}

const VariantModal: React.FC<VariantModalProps> = ({ onClose, onConfirm, initialDefinitions = [] }) => {
  const [definitions, setDefinitions] = useState<InternalDefinition[]>([]);

  useEffect(() => {
    if (initialDefinitions.length > 0) {
      setDefinitions(initialDefinitions.map((def, idx) => ({
        id: `def-${idx}`,
        name: def.name,
        tags: def.values,
        inputValue: ''
      })));
    } else {
      // Default initial block
      setDefinitions([{ id: 'def-0', name: '颜色', tags: ['黑色', '红色', '黄色'], inputValue: '' }]);
    }
  }, [initialDefinitions]);

  const addDefinitionBlock = () => {
    if (definitions.length >= 3) return;
    setDefinitions([...definitions, { 
      id: `def-${Date.now()}`, 
      name: '', 
      tags: [], 
      inputValue: '' 
    }]);
  };

  const removeDefinitionBlock = (id: string) => {
    setDefinitions(definitions.filter(d => d.id !== id));
  };

  const updateName = (id: string, name: string) => {
    setDefinitions(definitions.map(d => d.id === id ? { ...d, name } : d));
  };

  const updateInputValue = (id: string, inputValue: string) => {
    setDefinitions(definitions.map(d => d.id === id ? { ...d, inputValue } : d));
  };

  const addTag = (id: string) => {
    setDefinitions(definitions.map(d => {
      if (d.id === id && d.inputValue.trim()) {
        const trimmed = d.inputValue.trim();
        if (!d.tags.includes(trimmed)) {
          return { ...d, tags: [...d.tags, trimmed], inputValue: '' };
        }
        return { ...d, inputValue: '' };
      }
      return d;
    }));
  };

  const removeTag = (id: string, tagToRemove: string) => {
    setDefinitions(definitions.map(d => 
      d.id === id ? { ...d, tags: d.tags.filter(t => t !== tagToRemove) } : d
    ));
  };

  const handleKeyDown = (id: string, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag(id);
    }
  };

  const handleConfirm = () => {
    const validDefs = definitions
      .filter(d => d.name.trim() && d.tags.length > 0)
      .map(d => ({ name: d.name.trim(), values: d.tags }));
    
    if (validDefs.length > 0) {
      onConfirm(validDefs);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-40 animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Drawer Panel */}
      <div className="relative w-full max-w-[420px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
            <span className="text-[16px] font-semibold text-gray-800">
              {initialDefinitions.length > 0 ? '款式修改' : '添加款式'}
            </span>
          </div>
          <span className="text-xs text-gray-400">最多添加三个商品属性</span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 scrollbar-hide">
          {definitions.map((def, index) => (
            <div 
              key={def.id} 
              className={`rounded-lg p-4 relative border transition-all ${index === definitions.length - 1 ? 'bg-[#f0f7ff] border-blue-100' : 'bg-[#f9f9f9] border-gray-100'}`}
            >
              <button 
                onClick={() => removeDefinitionBlock(def.id)} 
                className="absolute -top-2 -right-2 w-5 h-5 bg-gray-400 text-white rounded-full flex items-center justify-center hover:bg-gray-500 transition-colors z-10"
              >
                <X size={12} />
              </button>
              
              <div className="space-y-4">
                <input 
                  type="text" 
                  value={def.name}
                  onChange={(e) => updateName(def.id, e.target.value)}
                  placeholder="请输入款式名称" 
                  className="w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                />
                
                <div className="w-full border border-gray-200 rounded p-2 bg-white flex flex-wrap gap-2 items-center min-h-[80px] content-start focus-within:border-blue-300">
                  {def.tags.map((tag) => (
                    <div key={tag} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded px-2 py-1 text-sm text-gray-700 shadow-sm">
                      <GripVertical size={12} className="text-gray-300 cursor-move" />
                      <span>{tag}</span>
                      <button onClick={() => removeTag(def.id, tag)} className="text-gray-400 hover:text-red-500">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  <input 
                    type="text" 
                    value={def.inputValue}
                    onChange={(e) => updateInputValue(def.id, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(def.id, e)}
                    onBlur={() => addTag(def.id)}
                    placeholder={def.tags.length === 0 ? "请输入款式值，回车确定" : ""}
                    className="flex-1 min-w-[120px] outline-none text-sm p-1"
                  />
                </div>
              </div>
            </div>
          ))}

          {definitions.length < 3 && (
            <button 
              onClick={addDefinitionBlock}
              className="w-full border-2 border-dashed border-gray-200 rounded-lg py-3 text-gray-400 flex items-center justify-center gap-1 hover:border-blue-300 hover:text-blue-500 transition-all text-sm group"
            >
               <Plus size={16} className="group-hover:text-blue-500" />
               <span>新 增</span>
            </button>
          )}
        </div>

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

export default VariantModal;
