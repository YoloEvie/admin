import React, { useMemo, useState } from 'react';
import AddMetafieldModal, {
  type AddMetafieldConfirmPayload,
  type MetafieldTypeOption,
} from './AddMetafieldModal';

interface MetafieldRow {
  id: string;
  name: string;
  valueDisplay: string;
  typeLabel: string;
  createdAt: string;
}

const TYPE_LABELS: Record<MetafieldTypeOption, string> = {
  single: '单行文本',
  multi: '多行文本',
  image: '图片',
};

const INITIAL_ROWS: MetafieldRow[] = [
  {
    id: '1',
    name: '材质',
    valueDisplay: 'PVC、植绒',
    typeLabel: '单行文本',
    createdAt: '2024-01-15 10:30:00',
  },
  {
    id: '2',
    name: '品牌',
    valueDisplay: 'POP MART',
    typeLabel: '单行文本',
    createdAt: '2024-01-16 14:20:00',
  },
  {
    id: '3',
    name: '图片',
    valueDisplay: '—',
    typeLabel: '图片',
    createdAt: '2024-01-17 09:00:00',
  },
];

interface MetafieldManagementProps {
  onBack: () => void;
}

const MetafieldManagement: React.FC<MetafieldManagementProps> = ({ onBack }) => {
  const [nameQuery, setNameQuery] = useState('');
  const [rows, setRows] = useState<MetafieldRow[]>(INITIAL_ROWS);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = nameQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(q));
  }, [rows, nameQuery]);

  const handleAddConfirm = (payload: AddMetafieldConfirmPayload) => {
    const valueDisplay =
      payload.type === 'image'
        ? '—'
        : payload.presetOnly && payload.values.length > 0
          ? payload.values.join('、')
          : '—';
    const newRow: MetafieldRow = {
      id: `mf-${Date.now()}`,
      name: payload.name,
      valueDisplay,
      typeLabel: TYPE_LABELS[payload.type],
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };
    setRows((prev) => [newRow, ...prev]);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm('确定删除该元字段？')) return;
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="animate-in fade-in duration-300 flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="text-sm text-[#1890ff] hover:underline"
        >
          ← 返回商品设置
        </button>
      </div>

      <h1 className="text-lg font-semibold text-gray-800">元字段管理</h1>

      <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 md:p-5">
        <div className="flex flex-col lg:flex-row lg:items-end gap-4 lg:justify-between mb-4">
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">名称</label>
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                className="w-48 border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-[#1890ff]"
                placeholder="请输入"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">创建时间</label>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <input
                  type="date"
                  className="border border-gray-200 rounded px-2 py-1.5 text-sm"
                  disabled
                />
                <span>→</span>
                <input
                  type="date"
                  className="border border-gray-200 rounded px-2 py-1.5 text-sm"
                  disabled
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="px-4 py-2 text-sm rounded bg-[#1890ff] text-white hover:bg-blue-600"
              >
                搜索
              </button>
              <button
                type="button"
                onClick={() => setNameQuery('')}
                className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                重置
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="self-start lg:self-auto px-4 py-2 text-sm rounded bg-[#1890ff] text-white hover:bg-blue-600 shadow-sm"
          >
            新增元字段
          </button>
        </div>

        <div className="border border-gray-200 rounded-md overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[640px]">
            <thead className="bg-[#fafafa] text-gray-600 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-medium">名称</th>
                <th className="px-4 py-3 font-medium">元字段值</th>
                <th className="px-4 py-3 font-medium">元字段类型</th>
                <th className="px-4 py-3 font-medium">创建时间</th>
                <th className="px-4 py-3 font-medium w-32">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/80">
                  <td className="px-4 py-3 text-gray-800">{row.name}</td>
                  <td className="px-4 py-3 text-gray-700">{row.valueDisplay}</td>
                  <td className="px-4 py-3 text-gray-600">{row.typeLabel}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {row.createdAt}
                  </td>
                  <td className="px-4 py-3">
                    <button type="button" className="text-[#1890ff] text-sm hover:underline mr-3">
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(row.id)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-4 text-xs text-gray-500">
          <span>共 {filtered.length} 条记录</span>
          <div className="flex items-center gap-2">
            <button type="button" className="px-2 py-1 border border-gray-200 rounded disabled:opacity-40" disabled>
              上一页
            </button>
            <span className="px-2">1</span>
            <button type="button" className="px-2 py-1 border border-gray-200 rounded disabled:opacity-40" disabled>
              下一页
            </button>
            <select className="border border-gray-200 rounded px-2 py-1 text-xs bg-white" disabled>
              <option>10 条/页</option>
            </select>
          </div>
        </div>
      </div>

      {addOpen && (
        <AddMetafieldModal onClose={() => setAddOpen(false)} onConfirm={handleAddConfirm} />
      )}
    </div>
  );
};

export default MetafieldManagement;
