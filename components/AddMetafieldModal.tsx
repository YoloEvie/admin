import React, { useState } from 'react';
import { X, GripVertical } from 'lucide-react';

export type MetafieldTypeOption = 'single' | 'multi' | 'image';

const TYPE_OPTIONS: { value: MetafieldTypeOption; label: string; hint: string }[] = [
  { value: 'single', label: '单行文本', hint: '单行文本内容字符数不超过50' },
  { value: 'multi', label: '多行文本', hint: '多行文本内容字符数不超过5000' },
  { value: 'image', label: '图片', hint: '请上传符合规范的图片资源' },
];

const NAME_ZH_MAX = 250;

function maxPresetValueZhLen(t: MetafieldTypeOption): number {
  if (t === 'single') return 50;
  return 5000;
}

export interface AddMetafieldConfirmPayload {
  name: string;
  type: MetafieldTypeOption;
  presetOnly: boolean;
  values: string[];
}

interface AddMetafieldModalProps {
  onClose: () => void;
  onConfirm?: (payload: AddMetafieldConfirmPayload) => void;
}

const AddMetafieldModal: React.FC<AddMetafieldModalProps> = ({ onClose, onConfirm }) => {
  const [nameZh, setNameZh] = useState('');
  const [type, setType] = useState<MetafieldTypeOption>('single');
  const [presetOnly, setPresetOnly] = useState(true);
  const [valueRows, setValueRows] = useState<string[]>(['']);

  const typeHint = TYPE_OPTIONS.find((t) => t.value === type)?.hint ?? '';
  const valueZhMax = maxPresetValueZhLen(type);

  const addValueRow = () => setValueRows((rows) => [...rows, '']);

  const updateValueRowZh = (index: number, v: string) => {
    const sliced = v.slice(0, valueZhMax);
    setValueRows((rows) => rows.map((row, i) => (i === index ? sliced : row)));
  };

  const handleConfirm = () => {
    const trimmed = nameZh.trim();
    if (!trimmed) return;
    const values = presetOnly ? valueRows.map((r) => r.trim()).filter(Boolean) : [];
    onConfirm?.({
      name: trimmed,
      type,
      presetOnly,
      values,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[280] flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-metafield-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 id="add-metafield-title" className="text-base font-semibold text-gray-800">
            新增元字段
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="关闭"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-gray-700">
              <span className="text-red-500">*</span> 元字段名称
            </label>
            <input
              type="text"
              value={nameZh}
              onChange={(e) => setNameZh(e.target.value.slice(0, NAME_ZH_MAX))}
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#1890ff] focus:ring-1 focus:ring-blue-100"
              placeholder="请输入"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1.5">
              <span className="text-red-500">*</span> 元字段类型
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as MetafieldTypeOption)}
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:border-[#1890ff] focus:ring-1 focus:ring-blue-100"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1.5">{typeHint}</p>
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={presetOnly}
              onChange={(e) => setPresetOnly(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#1890ff] focus:ring-[#1890ff]"
            />
            <span className="text-sm text-gray-700">限制为预设选项</span>
          </label>

          {presetOnly && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-gray-700">元字段值</span>
                <button
                  type="button"
                  onClick={addValueRow}
                  className="text-xs font-medium text-[#1890ff] hover:text-blue-600 px-2 py-1 rounded border border-[#1890ff]/40 hover:bg-blue-50 shrink-0"
                >
                  添加
                </button>
              </div>
              <div className="space-y-2">
                {valueRows.map((row, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <GripVertical size={16} className="text-gray-300 shrink-0" aria-hidden />
                    <input
                      type="text"
                      value={row}
                      onChange={(e) => updateValueRowZh(index, e.target.value)}
                      placeholder="请输入元字段值"
                      className="flex-1 min-w-0 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-[#1890ff]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!nameZh.trim()}
            className="px-5 py-2 text-sm rounded-md bg-[#1890ff] text-white hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMetafieldModal;
