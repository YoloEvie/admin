
import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, ChevronLeft, Filter, X, Calendar, GripVertical } from 'lucide-react';
import VariantModal from './VariantModal';
import BatchEditModal from './BatchEditModal';
import CustomizationRegionEditor, { type CustomizationRegionEditorHandle } from './CustomizationRegionEditor';

import { Product, AppSettings } from '../types';

const DERIVATIVE_APPS = [
  { id: '1', name: '「衣」创空间' },
  { id: '2', name: '「鞋」创空间' },
  { id: '3', name: '「帽」创空间' },
];

const SERVICE_OPTIONS = [
  { id: 's1', name: '7天无理由退货' },
  { id: 's2', name: '正品保证' },
  { id: 's3', name: '顺丰包邮' },
  { id: 's4', name: '上门安装' },
];

interface CreateProductProps {
  onBack: () => void;
  initialData?: Product;
  productType?: string;
}

export interface VariantValueEntry {
  id: string;
  label: string;
}

export interface VariantDefinition {
  name: string;
  values: VariantValueEntry[];
}

export function newVariantValueId() {
  return `vv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** 将历史 string[] 或完整条目统一为 VariantValueEntry[] */
export function normalizeVariantDefinition(def: {
  name: string;
  values: unknown[];
}): VariantDefinition {
  if (def.values.length === 0) {
    return {
      name: def.name,
      values: [],
    };
  }

  const isLegacyStrings = typeof def.values[0] === 'string';

  if (isLegacyStrings) {
    return {
      name: def.name,
      values: (def.values as string[]).map((label) => ({
        id: newVariantValueId(),
        label,
      })),
    };
  }

  return {
    name: def.name,
    values: (def.values as VariantValueEntry[]).map((v) => ({
      id: v.id || newVariantValueId(),
      label: v.label,
    })),
  };
}

export type { AppSettings };

interface VariantRow {
  id: string;
  values: Record<string, string>; // e.g. { "颜色": "黑色", "尺寸": "大" }
  /** 售价（美元 $） */
  price: string;
  cost: string;
  weight: string;
  sku: string;
  erpCode: string;
  image?: string;
  note?: string;
  appSettings?: AppSettings;
}

type VariantRowTextField = 'price' | 'cost' | 'weight' | 'sku' | 'erpCode' | 'image' | 'note';
type RequiredRowError = { price?: boolean };

/** 商品详情：多行文本 / 图片 */
interface ProductDetailBlock {
  id: string;
  kind: 'multi' | 'image';
  label: string;
  value: string;
}

const cartesianProduct = (definitions: VariantDefinition[]) => {
  if (definitions.length === 0) return [];

  let result: Record<string, string>[] = [{}];

  definitions.forEach((def) => {
    const temp: Record<string, string>[] = [];
    result.forEach((row) => {
      def.values.forEach((entry) => {
        temp.push({ ...row, [def.name]: entry.label });
      });
    });
    result = temp;
  });

  return result;
};

const CreateProduct: React.FC<CreateProductProps> = ({ onBack, initialData, productType = '实物商品' }) => {
  const isDerivative = productType === '二创商品';
  const isEdit = !!initialData;
  const [productName, setProductName] = useState(() => initialData?.name ?? '');
  const [categoryLabel, setCategoryLabel] = useState(() => initialData?.category ?? '');

  const [creationTool, setCreationTool] = useState<'same' | 'different'>('same');
  const [derivativeAppType, setDerivativeAppType] = useState<'link' | 'package'>('link');
  const [derivativeAppId, setDerivativeAppId] = useState('1');
  const [needPackaging, setNeedPackaging] = useState(false);
  const [needWeight, setNeedWeight] = useState(false);
  const [sameToolRegionConfirmed, setSameToolRegionConfirmed] = useState(false);
  const sameToolEditorRef = useRef<CustomizationRegionEditorHandle>(null);
  const [derivativeModalRowId, setDerivativeModalRowId] = useState<string | null>(null);
  const [modalAppId, setModalAppId] = useState('');
  const [modalRegionConfirmed, setModalRegionConfirmed] = useState(false);
  const modalEditorRef = useRef<CustomizationRegionEditorHandle>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setSameToolRegionConfirmed(false);
  }, [creationTool, derivativeAppId, derivativeAppType]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3000);
  };
  const [variantType, setVariantType] = useState<'single' | 'multiple'>('multiple');
  const [needImages, setNeedImages] = useState(isEdit);
  const [needNotes, setNeedNotes] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const initialDefinitions: VariantDefinition[] = isEdit
    ? [
        normalizeVariantDefinition({ name: '颜色', values: ['黑色', '白色'] }),
        normalizeVariantDefinition({ name: '尺寸', values: ['S', 'M', 'L'] }),
      ]
    : [];

  const [variantDefinitions, setVariantDefinitions] = useState<VariantDefinition[]>(initialDefinitions);

  const initialRows: VariantRow[] = isEdit
    ? [
        {
          id: 'row-1',
          values: { 颜色: '黑色', 尺寸: 'S' },
          price: '199',
          cost: '100',
          weight: '0.5',
          sku: 'SKU001',
          erpCode: 'ERP001',
          image: 'https://picsum.photos/seed/1/200',
          note: '',
        },
        {
          id: 'row-2',
          values: { 颜色: '黑色', 尺寸: 'M' },
          price: '199',
          cost: '100',
          weight: '0.5',
          sku: 'SKU002',
          erpCode: 'ERP002',
          image: 'https://picsum.photos/seed/2/200',
          note: '',
        },
        {
          id: 'row-3',
          values: { 颜色: '白色', 尺寸: 'L' },
          price: '209',
          cost: '110',
          weight: '0.6',
          sku: 'SKU003',
          erpCode: 'ERP003',
          image: 'https://picsum.photos/seed/3/200',
          note: '',
        },
      ]
    : [];

  const [tableRows, setTableRows] = useState<VariantRow[]>(initialRows);
  const [nameRequiredError, setNameRequiredError] = useState(false);
  const [rowRequiredErrors, setRowRequiredErrors] = useState<Record<string, RequiredRowError>>({});
  const [rowErpCodeLengthErrors, setRowErpCodeLengthErrors] = useState<Record<string, boolean>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isListed, setIsListed] = useState(initialData?.isListed || false);
  const [listingTime, setListingTime] = useState('');
  const [commissionEnabled, setCommissionEnabled] = useState(initialData?.isCommissionEnabled ?? false);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const serviceMenuRef = useRef<HTMLDivElement>(null);
  const [productGroupId, setProductGroupId] = useState('');
  const [freeShippingId, setFreeShippingId] = useState('');
  const [listingTimeFocused, setListingTimeFocused] = useState(false);

  const [detailBlocks, setDetailBlocks] = useState<ProductDetailBlock[]>([]);
  const [detailAddOpen, setDetailAddOpen] = useState(false);
  const detailAddRef = useRef<HTMLDivElement>(null);
  const [detailDragIndex, setDetailDragIndex] = useState<number | null>(null);
  const [multiLabelSeq, setMultiLabelSeq] = useState(1);
  const [imageLabelSeq, setImageLabelSeq] = useState(1);
  const detailFileInputRef = useRef<HTMLInputElement>(null);
  const detailImageTargetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!detailAddOpen) return;
    const close = (e: MouseEvent) => {
      if (detailAddRef.current && !detailAddRef.current.contains(e.target as Node)) {
        setDetailAddOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [detailAddOpen]);

  const addProductDetailBlock = (kind: 'multi' | 'image') => {
    const id = `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    if (kind === 'multi') {
      setDetailBlocks((prev) => [
        ...prev,
        {
          id,
          kind: 'multi',
          label: `多行文本${multiLabelSeq}`,
          value: '',
        },
      ]);
      setMultiLabelSeq((n) => n + 1);
    } else {
      setDetailBlocks((prev) => [
        ...prev,
        { id, kind: 'image', label: `图片${imageLabelSeq}`, value: '' },
      ]);
      setImageLabelSeq((n) => n + 1);
    }
    setDetailAddOpen(false);
  };

  const updateDetailBlock = (
    id: string,
    patch: Partial<Pick<ProductDetailBlock, 'label' | 'value'>>
  ) => {
    setDetailBlocks((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const removeDetailBlock = (id: string) => {
    setDetailBlocks((prev) => prev.filter((f) => f.id !== id));
  };

  const reorderDetailBlocks = (from: number, to: number) => {
    setDetailBlocks((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const openDetailImagePicker = (blockId: string) => {
    detailImageTargetIdRef.current = blockId;
    detailFileInputRef.current?.click();
  };

  const onDetailImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = detailImageTargetIdRef.current;
    e.target.value = '';
    if (!file || !file.type.startsWith('image/') || !targetId) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      updateDetailBlock(targetId, { value: dataUrl });
    };
    reader.readAsDataURL(file);
    detailImageTargetIdRef.current = null;
  };

  useEffect(() => {
    if (!serviceMenuOpen) return;
    const close = (e: MouseEvent) => {
      if (serviceMenuRef.current && !serviceMenuRef.current.contains(e.target as Node)) {
        setServiceMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [serviceMenuOpen]);

  const handleUpdateVariants = (definitions: VariantDefinition[]) => {
    setVariantDefinitions(definitions.map((d) => normalizeVariantDefinition(d)));
    
    // Generate Cartesian product rows
    const combinations = cartesianProduct(definitions);
    const newRows: VariantRow[] = combinations.map((combo, index) => ({
      id: `row-${index}-${Math.random().toString(36).substr(2, 5)}`,
      values: combo,
      price: '',
      cost: '',
      weight: '',
      sku: '',
      erpCode: '',
      note: '',
    }));
    
    setTableRows(newRows);
    setRowRequiredErrors({});
    setRowErpCodeLengthErrors({});
    setSelectedIds([]);
    setIsModalOpen(false);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === tableRows.length && tableRows.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(tableRows.map(row => row.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleBatchConfirm = (
    price: string,
    cost: string,
    image?: string,
    appSettings?: AppSettings
  ) => {
    setTableRows((prev) =>
      prev.map((row) => {
        if (!selectedIds.includes(row.id)) return row;
        return {
          ...row,
          price: price !== '' ? price : row.price,
          cost: cost !== '' ? cost : row.cost,
          image: image !== undefined ? image : row.image,
          appSettings: appSettings !== undefined ? appSettings : row.appSettings,
        };
      })
    );
    setIsBatchModalOpen(false);
    setSelectedIds([]);
  };

  const removeRow = (id: string) => {
    setTableRows(prev => prev.filter(row => row.id !== id));
    setSelectedIds(prev => prev.filter(i => i !== id));
    setRowRequiredErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setRowErpCodeLengthErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const updateRowField = (id: string, field: VariantRowTextField, value: string) => {
    const normalizedValue = field === 'erpCode' ? value.slice(0, 50) : value;
    setTableRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: normalizedValue } : row)));
    if (field === 'erpCode') {
      setRowErpCodeLengthErrors((prev) => {
        if (value.length > 50) return { ...prev, [id]: true };
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
    if (field === 'price') {
      setRowRequiredErrors((prev) => {
        const current = prev[id];
        if (!current) return prev;
        const isFilled = normalizedValue.trim().length > 0;
        if (!isFilled) return prev;
        const nextForRow: RequiredRowError = { ...current, price: false };
        if (!nextForRow.price) {
          const next = { ...prev };
          delete next[id];
          return next;
        }
        return { ...prev, [id]: nextForRow };
      });
    }
  };

  const updateRowAppSettings = (id: string, settings: AppSettings | undefined) => {
    setTableRows((prev) => prev.map((row) => (row.id === id ? { ...row, appSettings: settings } : row)));
  };

  const openDerivativeRowModal = (rowId: string) => {
    const row = tableRows.find((r) => r.id === rowId);
    setDerivativeModalRowId(rowId);
    setModalAppId(row?.appSettings?.appId || derivativeAppId || '1');
    setModalRegionConfirmed(!!row?.appSettings);
  };

  const closeDerivativeRowModal = () => {
    setDerivativeModalRowId(null);
    setModalRegionConfirmed(false);
  };

  const previewImageForDerivative =
    tableRows.find((r) => r.image)?.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop';

  const modalRow = derivativeModalRowId ? tableRows.find((r) => r.id === derivativeModalRowId) : undefined;
  const modalPreviewImage =
    modalRow?.image || 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop';

  const handleSaveClick = () => {
    const nameMissing = !productName.trim();
    const nextRowRequiredErrors: Record<string, RequiredRowError> = {};
    for (const row of tableRows) {
      const rowError: RequiredRowError = {};
      if (!row.price.trim()) rowError.price = true;
      if (rowError.price) nextRowRequiredErrors[row.id] = rowError;
    }
    setNameRequiredError(nameMissing);
    setRowRequiredErrors(nextRowRequiredErrors);
    if (nameMissing || Object.keys(nextRowRequiredErrors).length > 0) {
      // showToast('请完善必填项');
      return;
    }

    if (isDerivative && creationTool === 'same' && !sameToolRegionConfirmed) {
      showToast('请确认定制区域');
      return;
    }
    showToast('保存成功');
  };

  const handleDerivativeModalConfirm = () => {
    if (!derivativeModalRowId) return;
    if (!modalRegionConfirmed) {
      showToast('请确认定制区域');
      return;
    }
    if (!modalAppId) {
      showToast('请选择应用');
      return;
    }
    const built = modalEditorRef.current?.buildAppSettings(modalAppId);
    if (built) {
      updateRowAppSettings(derivativeModalRowId, built);
    }
    closeDerivativeRowModal();
    showToast('设置已保存');
  };

  const tableColSpan =
    2 +
    (needImages ? 1 : 0) +
    variantDefinitions.length +
    (needNotes ? 1 : 0) +
    (isDerivative && creationTool === 'different' ? 1 : 0) +
    4;

  const toggleServiceOption = (id: string) => {
    setSelectedServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const serviceDisplayText =
    selectedServiceIds.length === 0
      ? '请选择服务信息'
      : selectedServiceIds
          .map((id) => SERVICE_OPTIONS.find((o) => o.id === id)?.name)
          .filter(Boolean)
          .join('、');

  return (
    <div className="flex flex-col gap-4 animate-in fade-in duration-300 relative pb-10">
      {/* Header */}
      <div className="flex items-center justify-between bg-white px-6 py-4 rounded-md shadow-sm">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <ChevronLeft size={20} className="text-gray-600" />
          </button>
          <h1 className="text-[16px] font-semibold text-gray-800">
            {isEdit ? '编辑商品' : '新建商品'}（{productType}）
          </h1>
        </div>
        <button
          type="button"
          onClick={handleSaveClick}
          className="bg-[#1890ff] text-white px-6 py-1.5 rounded text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm"
        >
          保 存
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Left Column - Main Form */}
        <div className="flex-1 flex flex-col gap-4">
          {/* 基本信息 */}
          <section className="bg-white rounded-md shadow-sm p-6">
            <h2 className="text-[14px] font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
              基本信息
            </h2>
            
            <div className="space-y-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-gray-700">
                  <span className="text-red-500 mr-1">*</span>商品名称
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => {
                      const nextValue = e.target.value.slice(0, 250);
                      setProductName(nextValue);
                      if (nextValue.trim()) setNameRequiredError(false);
                    }}
                    className={`w-full border rounded px-3 py-2 text-sm focus:outline-none pr-16 ${
                      nameRequiredError
                        ? 'border-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:border-blue-400'
                    }`}
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-gray-400">
                    {productName.length} / 250
                  </span>
                </div>
                {nameRequiredError && (
                  <p className="text-xs text-red-500">请输入商品名称</p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-gray-700">
                  <span className="text-red-500 mr-1">*</span>商品分类
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="请选择或输入分类"
                    className="w-full border border-gray-300 rounded px-3 py-2 pr-9 text-sm focus:outline-none focus:border-blue-400 text-gray-800 placeholder:text-gray-400"
                  />
                  <ChevronDown
                    size={14}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 商品详情 */}
          <section className="bg-white rounded-md shadow-sm p-6 border border-gray-100">
            <input
              ref={detailFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onDetailImageFile}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[14px] font-semibold text-gray-800 flex items-center gap-2">
                  <div className="w-1 h-4 bg-blue-500 rounded-full" />
                  商品详情
                </h2>
                <div className="relative" ref={detailAddRef}>
                  <button
                    type="button"
                    onClick={() => setDetailAddOpen((o) => !o)}
                    className="px-3 py-1 text-xs font-medium border border-gray-300 rounded text-gray-700 bg-white hover:border-[#1890ff] hover:text-[#1890ff] transition-colors"
                  >
                    新增
                  </button>
                  {detailAddOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 w-40 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => addProductDetailBlock('multi')}
                        className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                      >
                        多行文本
                      </button>
                      <button
                        type="button"
                        onClick={() => addProductDetailBlock('image')}
                        className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                      >
                        图片文件字段
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <button type="button" className="text-sm text-[#1890ff] hover:underline">
                新增元字段
              </button>
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">商品介绍</h3>
              {detailBlocks.length === 0 ? (
                <div className="min-h-[120px] rounded border border-gray-200 bg-white" />
              ) : (
                <div className="space-y-3">
                  {detailBlocks.map((f, index) => (
                    <div
                      key={f.id}
                      draggable
                      onDragStart={() => setDetailDragIndex(index)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'move';
                      }}
                      onDrop={() => {
                        if (detailDragIndex === null || detailDragIndex === index) {
                          setDetailDragIndex(null);
                          return;
                        }
                        reorderDetailBlocks(detailDragIndex, index);
                        setDetailDragIndex(null);
                      }}
                      onDragEnd={() => setDetailDragIndex(null)}
                      className="flex gap-3 rounded-lg border border-gray-200 bg-white p-3"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          type="text"
                          value={f.label}
                          onChange={(e) => updateDetailBlock(f.id, { label: e.target.value })}
                          className="w-full border-0 border-b border-transparent px-0 py-0.5 text-sm font-medium text-gray-800 placeholder:text-gray-400 focus:border-b focus:border-[#1890ff] focus:outline-none bg-transparent"
                          placeholder="字段标题"
                        />
                        {f.kind === 'multi' ? (
                          <div className="relative">
                            <textarea
                              value={f.value}
                              onChange={(e) => updateDetailBlock(f.id, { value: e.target.value })}
                              rows={6}
                              maxLength={5000}
                              className="w-full resize-y border border-gray-200 rounded px-3 py-2 pb-7 text-sm focus:outline-none focus:border-blue-400 min-h-[120px]"
                              placeholder="请输入内容"
                            />
                            <span className="pointer-events-none absolute bottom-2 right-3 text-xs text-gray-400">
                              {f.value.length} / 5000
                            </span>
                          </div>
                        ) : f.value ? (
                          <div className="space-y-2">
                            <div className="relative inline-block max-w-full">
                              <img
                                src={f.value}
                                alt=""
                                className="max-h-48 max-w-full rounded-lg border border-gray-200 object-contain"
                              />
                              <button
                                type="button"
                                onClick={() => updateDetailBlock(f.id, { value: '' })}
                                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-800 text-white text-xs hover:bg-gray-700"
                                aria-label="清除图片"
                              >
                                ×
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => openDetailImagePicker(f.id)}
                              className="text-sm text-[#1890ff] hover:underline"
                            >
                              更换图片
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openDetailImagePicker(f.id)}
                            className="flex w-full max-w-[200px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#1890ff] bg-[#fafafa] py-8 text-sm text-[#1890ff] hover:bg-blue-50/80"
                          >
                            <Plus className="h-8 w-8" strokeWidth={1.5} />
                            <span>添加图片</span>
                          </button>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-center justify-center gap-2 border-l border-gray-100 pl-3">
                        <button
                          type="button"
                          onClick={() => removeDetailBlock(f.id)}
                          className="text-sm text-[#1890ff] hover:underline"
                        >
                          删除
                        </button>
                        <GripVertical className="w-5 h-5 cursor-grab text-gray-300 active:cursor-grabbing" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 二创关联应用设置 */}
          {isDerivative && (
            <section className="bg-white rounded-md shadow-sm p-6 border border-gray-100">
              <h2 className="text-[14px] font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-blue-500 rounded-full" />
                二创关联应用设置
              </h2>
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="creationTool"
                      checked={creationTool === 'same'}
                      onChange={() => setCreationTool('same')}
                      className="w-4 h-4 text-blue-500 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-gray-900">所有款式使用同一创作工具</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      name="creationTool"
                      checked={creationTool === 'different'}
                      onChange={() => setCreationTool('different')}
                      className="w-4 h-4 text-blue-500 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600 group-hover:text-gray-900">每个款式使用不同创作工具</span>
                  </label>
                </div>

                {creationTool === 'same' && (
                  <>
                    <div className="space-y-2">
                      <p className="text-xs text-gray-400">应用名称</p>
                      <div className="flex flex-wrap items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="radio"
                            name="derivativeAppType"
                            checked={derivativeAppType === 'link'}
                            onChange={() => setDerivativeAppType('link')}
                            className="w-4 h-4 text-blue-500 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-600 group-hover:text-gray-900">关联应用</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input
                            type="radio"
                            name="derivativeAppType"
                            checked={derivativeAppType === 'package'}
                            onChange={() => setDerivativeAppType('package')}
                            className="w-4 h-4 text-blue-500 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-600 group-hover:text-gray-900">关联应用包</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2 max-w-sm">
                      <p className="text-xs text-gray-400">请选择应用</p>
                      <div className="relative">
                        <select
                          value={derivativeAppId}
                          onChange={(e) => setDerivativeAppId(e.target.value)}
                          className="w-full border border-gray-200 rounded px-3 py-2 text-sm appearance-none bg-white focus:border-blue-500 outline-none pr-9"
                        >
                          {DERIVATIVE_APPS.map((app) => (
                            <option key={app.id} value={app.id}>
                              {app.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {isDerivative && creationTool === 'same' && (
            <section className="bg-white rounded-md shadow-sm p-6 border border-gray-100">
              <h2 className="text-[14px] font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <div className="w-1 h-4 bg-blue-500 rounded-full" />
                定制区域设置
              </h2>
              <CustomizationRegionEditor
                ref={sameToolEditorRef}
                imageUrl={previewImageForDerivative}
                confirmed={sameToolRegionConfirmed}
                onConfirmedChange={setSameToolRegionConfirmed}
              />
            </section>
          )}

          {isDerivative && creationTool === 'different' && (
            <section className="bg-white rounded-md shadow-sm p-6 border border-gray-100">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <h2 className="text-[14px] font-semibold text-gray-800 flex items-center gap-2">
                  <div className="w-1 h-4 bg-blue-500 rounded-full" />
                  包装设置
                </h2>
                <button
                  type="button"
                  className="px-4 py-1 border border-gray-200 rounded text-sm text-gray-600 hover:bg-gray-50"
                >
                  管理商品包装
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needPackaging}
                    onChange={(e) => setNeedPackaging(e.target.checked)}
                    className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">需要商品包装</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needWeight}
                    onChange={(e) => setNeedWeight(e.target.checked)}
                    className="w-4 h-4 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">需要商品重量</span>
                </label>
              </div>
            </section>
          )}

          {/* 款式设置 */}
          <section className="bg-white rounded-md shadow-sm p-6 border border-gray-100">
            <h2 className="text-[14px] font-semibold text-gray-800 mb-2 flex items-center gap-2">
              <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
              款式设置
              <span className="text-[12px] font-normal text-gray-400 ml-2">在这里你可以设置该商品多种款式的细节</span>
            </h2>
            
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center gap-y-4 gap-x-6">
                <label className="flex items-center gap-2 cursor-pointer" onClick={() => setVariantType('single')}>
                  <input type="radio" name="variant" checked={variantType === 'single'} className="w-4 h-4 text-blue-500 focus:ring-0" onChange={() => {}} />
                  <span className="text-sm text-gray-700">单一款式</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer" onClick={() => setVariantType('multiple')}>
                  <input type="radio" name="variant" checked={variantType === 'multiple'} className="w-4 h-4 text-blue-500 focus:ring-0" onChange={() => {}} />
                  <span className="text-sm text-gray-700">添加多个款式</span>
                </label>
                <div className="flex items-center gap-4 ml-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={needImages}
                      onChange={(e) => setNeedImages(e.target.checked)}
                      className="w-4 h-4 text-blue-500 rounded border-gray-300 focus:ring-0" 
                    />
                    <span className="text-sm text-gray-700">需要配图</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={needNotes}
                      onChange={(e) => setNeedNotes(e.target.checked)}
                      className="w-4 h-4 text-blue-500 rounded border-gray-300 focus:ring-0" 
                    />
                    <span className="text-sm text-gray-700">需要款式备注</span>
                  </label>
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsBatchModalOpen(true)}
                    disabled={selectedIds.length === 0}
                    className={`px-3 py-1.5 rounded text-xs border transition-colors ${selectedIds.length > 0 ? 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50' : 'bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed'}`}
                  >
                    批量修改
                  </button>
                  <button 
                    onClick={() => {
                      setTableRows(prev => prev.filter(row => !selectedIds.includes(row.id)));
                      setSelectedIds([]);
                    }}
                    disabled={selectedIds.length === 0}
                    className={`px-3 py-1.5 rounded text-xs border transition-colors ${selectedIds.length > 0 ? 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50' : 'bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed'}`}
                  >
                    批量删除
                  </button>
                </div>
                <div className="flex gap-2">
                  <button className="bg-[#1890ff] text-white px-3 py-1.5 rounded text-xs hover:bg-blue-600">独立款式</button>
                  <button onClick={() => setIsModalOpen(true)} className="bg-[#1890ff] text-white px-3 py-1.5 rounded text-xs hover:bg-blue-600">款式修改</button>
                  <button className="bg-[#1890ff] text-white px-3 py-1.5 rounded text-xs hover:bg-blue-600">子款式属性修改</button>
                </div>
              </div>

              <div className="border border-gray-200 rounded-md overflow-x-auto min-h-[160px]">
                <table className="w-full text-left text-[13px] border-collapse whitespace-nowrap">
                  <thead className="bg-[#fafafa] border-b border-gray-200">
                    <tr className="text-gray-600">
                      <th className="px-4 py-3 w-10">
                        <input 
                          type="checkbox" 
                          className="rounded" 
                          checked={tableRows.length > 0 && selectedIds.length === tableRows.length}
                          onChange={toggleSelectAll}
                        />
                      </th>
                      <th className="px-4 py-3 w-20">操作</th>
                      {needImages && <th className="px-4 py-3">商品素材</th>}
                      {variantDefinitions.map(def => (
                        <th key={def.name} className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            {def.name}
                            <ChevronDown size={14} className="text-gray-400" />
                          </div>
                        </th>
                      ))}
                      {needNotes && <th className="px-4 py-3 min-w-[120px]">备注</th>}
                      {isDerivative && creationTool === 'different' && (
                        <th className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            二创关联
                            <Filter size={14} className="text-gray-400" />
                          </div>
                        </th>
                      )}
                      <th className="px-4 py-3">
                        <div className="font-medium text-gray-800">售价</div>
                        <div className="text-[11px] text-gray-500 font-normal">($)</div>
                      </th>
                      <th className="px-4 py-3">采购价</th>
                      <th className="px-4 py-3">商品编码</th>
                      <th className="px-4 py-3">sku</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {tableRows.length > 0 ? (
                      tableRows.map((row) => (
                        <tr key={row.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.includes(row.id) ? 'bg-blue-50' : ''}`}>
                          <td className="px-4 py-4">
                            <input 
                              type="checkbox" 
                              className="rounded" 
                              checked={selectedIds.includes(row.id)}
                              onChange={() => toggleSelectRow(row.id)}
                            />
                          </td>
                          <td className="px-4 py-4">
                            <button onClick={() => removeRow(row.id)} className="text-red-500 hover:text-red-700">删除</button>
                          </td>
                          {needImages && (
                            <td className="px-4 py-4">
                              <div
                                onClick={() => {
                                  const url = prompt(
                                    '请输入图片链接 (或留空使用默认图):',
                                    'https://picsum.photos/seed/' + row.id + '/200'
                                  );
                                  if (url !== null) updateRowField(row.id, 'image', url);
                                }}
                                className="w-10 h-10 bg-gray-100 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 hover:text-blue-500 transition-all overflow-hidden"
                              >
                                {row.image ? (
                                  <img
                                    src={row.image}
                                    alt="Product"
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <Plus size={16} />
                                )}
                              </div>
                            </td>
                          )}
                          {variantDefinitions.map(def => (
                            <td key={def.name} className="px-4 py-4 text-gray-800">
                              <div className="flex items-center gap-2">
                                {row.values[def.name]}
                                {row.appSettings && !(isDerivative && creationTool === 'different') && (
                                  <div
                                    className="bg-blue-50 text-blue-500 text-[10px] px-1 rounded border border-blue-200 flex items-center gap-0.5"
                                    title="已关联应用"
                                  >
                                    APP
                                  </div>
                                )}
                              </div>
                            </td>
                          ))}
                          {needNotes && (
                            <td className="px-4 py-4">
                              <input
                                type="text"
                                value={row.note ?? ''}
                                onChange={(e) => updateRowField(row.id, 'note', e.target.value)}
                                placeholder="款式备注"
                                className="w-full min-w-[100px] max-w-[200px] border border-gray-300 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-400"
                              />
                            </td>
                          )}
                          {isDerivative && creationTool === 'different' && (
                            <td className="px-4 py-4">
                              <button
                                type="button"
                                onClick={() => openDerivativeRowModal(row.id)}
                                className="flex flex-col items-center gap-1 cursor-pointer group min-w-[72px]"
                              >
                                <img
                                  src={
                                    row.image ||
                                    'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=100&auto=format&fit=crop'
                                  }
                                  alt=""
                                  className="w-10 h-10 object-cover rounded border border-gray-200 group-hover:border-blue-400 transition-colors"
                                  referrerPolicy="no-referrer"
                                />
                                <span className="text-[10px] text-blue-500 group-hover:underline text-center leading-tight">
                                  {row.appSettings
                                    ? DERIVATIVE_APPS.find((a) => a.id === row.appSettings!.appId)?.name ?? '已设置'
                                    : '点击设置'}
                                </span>
                              </button>
                            </td>
                          )}
                          <td className="px-4 py-4">
                            <div className="relative">
                              {/* <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none">
                                $
                              </span> */}
                              <input
                                type="text"
                                inputMode="decimal"
                                value={row.price}
                                onChange={(e) => updateRowField(row.id, 'price', e.target.value)}
                                className={`w-24 border rounded pl-5 pr-2 py-1.5 text-sm outline-none ${
                                  rowRequiredErrors[row.id]?.price
                                    ? 'border-red-500 focus:border-red-500'
                                    : 'border-gray-300 focus:border-blue-400'
                                }`}
                              />
                            </div>
                            {rowRequiredErrors[row.id]?.price && (
                              <p className="mt-1 text-xs text-red-500">请输入商品售价</p>
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <input 
                              type="text" 
                              value={row.cost}
                              onChange={(e) => updateRowField(row.id, 'cost', e.target.value)}
                              className="w-20 border border-gray-300 rounded px-2 py-1.5 text-sm outline-none focus:border-blue-400" 
                            />
                          </td>
                          <td className="px-4 py-4">
                            <input
                              type="text"
                              value={row.erpCode}
                              onChange={(e) => updateRowField(row.id, 'erpCode', e.target.value)}
                              className={`w-full min-w-[120px] bg-white rounded px-2 py-1.5 text-sm outline-none border ${
                                rowErpCodeLengthErrors[row.id]
                                  ? 'border-red-500 focus:border-red-500'
                                  : 'border-gray-200 focus:border-blue-400'
                              }`}
                            />
                            {rowErpCodeLengthErrors[row.id] ? (
                              <p className="mt-1 text-xs text-red-500">商品编码最长字符数为50个字符</p>
                            ) : null}
                          </td>
                          <td className="px-4 py-4">
                            <input
                              type="text"
                              value={row.sku}
                              disabled
                              readOnly
                              className="w-full min-w-[120px] bg-gray-50 text-gray-500 rounded px-2 py-1.5 text-sm outline-none border border-gray-200 cursor-not-allowed"
                            />
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={tableColSpan} className="px-4 py-16 text-center text-gray-400">
                          <div className="flex flex-col items-center gap-3">
                            <button 
                              onClick={() => setIsModalOpen(true)}
                              className="bg-[#1890ff] text-white px-8 py-2 rounded text-sm hover:bg-blue-600 transition-colors shadow-sm"
                            >
                              配置款式
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Attributes */}
        <div className="w-full lg:w-[320px] flex flex-col gap-4">
          <section className="bg-white rounded-md shadow-sm p-6 sticky top-6">
            <h2 className="text-[14px] font-semibold text-gray-800 mb-4 pb-4 border-b border-gray-100 flex items-center gap-2">
              <div className="w-1 h-4 bg-blue-500 rounded-full" />
              基本属性
            </h2>

            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="text-sm text-gray-700">上架商品</span>
                  <div className="self-start cursor-pointer" onClick={() => setIsListed(!isListed)} role="presentation">
                    <Switch active={isListed} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 min-w-0">
                  <span className="text-sm text-gray-700">上架时间</span>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      value={listingTime}
                      onChange={(e) => setListingTime(e.target.value)}
                      onFocus={() => setListingTimeFocused(true)}
                      onBlur={() => setListingTimeFocused(false)}
                      className={`w-full min-w-0 border border-gray-200 rounded px-2 py-1.5 pr-8 text-sm focus:outline-none focus:border-blue-400 bg-white [color-scheme:light] ${
                        !listingTime && !listingTimeFocused ? 'text-transparent' : 'text-gray-800'
                      }`}
                    />
                    {!listingTime && !listingTimeFocused && (
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none">
                        选择时间
                      </span>
                    )}
                    <Calendar
                      size={16}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                      aria-hidden
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm text-gray-700">SPU</span>
                <input
                  type="text"
                  value={initialData?.id || ''}
                  readOnly
                  placeholder=""
                  className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                />
              </div>

              <div className="flex justify-between items-center gap-3">
                <span className="text-sm text-gray-700 shrink-0">是否分佣</span>
                <CommissionToggle
                  enabled={commissionEnabled}
                  onChange={() => setCommissionEnabled((v) => !v)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm text-gray-700">服务设置</span>
                <div className="relative" ref={serviceMenuRef}>
                  <button
                    type="button"
                    onClick={() => setServiceMenuOpen((o) => !o)}
                    className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm flex items-center justify-between gap-2 text-left bg-white hover:border-blue-400 focus:outline-none focus:border-blue-400 min-h-[38px]"
                  >
                    <span className={selectedServiceIds.length ? 'text-gray-800 line-clamp-2' : 'text-gray-400'}>
                      {serviceDisplayText}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-gray-400 shrink-0 transition-transform ${serviceMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {serviceMenuOpen && (
                    <div className="absolute left-0 right-0 top-full z-[80] mt-1 bg-white border border-gray-200 rounded-md shadow-lg py-1 max-h-52 overflow-y-auto">
                      {SERVICE_OPTIONS.map((opt) => (
                        <label
                          key={opt.id}
                          className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50 text-sm text-gray-700"
                        >
                          <input
                            type="checkbox"
                            checked={selectedServiceIds.includes(opt.id)}
                            onChange={() => toggleServiceOption(opt.id)}
                            className="w-4 h-4 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
                          />
                          <span>{opt.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button type="button" className="text-left text-xs text-[#1890ff] hover:underline">
                  管理服务信息
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm text-gray-700">商品组标签</span>
                <div className="relative">
                  <select
                    value={productGroupId}
                    onChange={(e) => setProductGroupId(e.target.value)}
                    className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm appearance-none bg-white text-gray-800 focus:outline-none focus:border-blue-400 pr-8"
                  >
                    <option value="">请选择商品组</option>
                    <option value="g1">默认商品组 A</option>
                    <option value="g2">默认商品组 B</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
                <button type="button" className="text-left text-xs text-[#1890ff] hover:underline">
                  管理商品组
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-sm text-gray-700">免邮服务</span>
                <div className="relative">
                  <select
                    value={freeShippingId}
                    onChange={(e) => setFreeShippingId(e.target.value)}
                    className="w-full border border-gray-200 rounded px-3 py-1.5 text-sm appearance-none bg-white text-gray-800 focus:outline-none focus:border-blue-400 pr-8"
                  >
                    <option value="">请选择免邮服务</option>
                    <option value="f1">满额包邮</option>
                    <option value="f2">全场包邮</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Variant Modal */}
      {isModalOpen && (
        <VariantModal 
          onClose={() => setIsModalOpen(false)} 
          onConfirm={handleUpdateVariants}
          initialDefinitions={variantDefinitions}
        />
      )}

      {/* Batch Edit Modal */}
      {isBatchModalOpen && (
        <BatchEditModal
          onClose={() => setIsBatchModalOpen(false)}
          onConfirm={handleBatchConfirm}
        />
      )}

      {/* 二创：按款式关联应用 */}
      {isDerivative && creationTool === 'different' && derivativeModalRowId && modalRow && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h2 className="text-base font-bold text-gray-800">选择关联的应用类型</h2>
              <button
                type="button"
                onClick={closeDerivativeRowModal}
                className="text-gray-400 hover:text-gray-600 p-1"
                aria-label="关闭"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm text-gray-500 w-20 shrink-0">应用名称：</span>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked readOnly className="w-4 h-4 text-blue-500 border-gray-300" />
                    <span className="text-sm text-gray-700 font-medium">关联应用</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm text-gray-500 w-20 shrink-0">请选择应用：</span>
                  <div className="relative w-full max-w-xs">
                    <select
                      value={modalAppId}
                      onChange={(e) => {
                        setModalAppId(e.target.value);
                        setModalRegionConfirmed(false);
                      }}
                      className="w-full border border-gray-200 rounded px-3 py-2 text-sm appearance-none bg-white focus:border-blue-500 outline-none pr-9"
                    >
                      {DERIVATIVE_APPS.map((app) => (
                        <option key={app.id} value={app.id}>
                          {app.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-800">定制区域设置</h3>
                <CustomizationRegionEditor
                  key={`${derivativeModalRowId}-${modalPreviewImage}`}
                  ref={modalEditorRef}
                  imageUrl={modalPreviewImage}
                  confirmed={modalRegionConfirmed}
                  onConfirmedChange={setModalRegionConfirmed}
                  initialAppSettings={modalRow.appSettings}
                  previewBoxClassName="w-full max-w-[400px] h-[320px] sm:h-[400px]"
                />
              </div>
            </div>

            <div className="px-8 py-6 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/30">
              <button
                type="button"
                onClick={closeDerivativeRowModal}
                className="px-8 py-2 border border-gray-200 text-gray-600 rounded text-sm hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleDerivativeModalConfirm}
                className="px-8 py-2 bg-[#1890ff] text-white rounded text-sm hover:bg-blue-600 shadow-sm"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-6 py-3 rounded-full shadow-lg z-[300] flex items-center gap-3">
          <div
            className={`w-2 h-2 rounded-full shrink-0 ${toast === '请确认定制区域' ? 'bg-red-400' : 'bg-green-400'}`}
          />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}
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

const CommissionToggle: React.FC<{ enabled: boolean; onChange: () => void }> = ({ enabled, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`relative h-7 w-[52px] rounded-full transition-colors duration-200 shrink-0 ${
      enabled ? 'bg-[#1890ff]' : 'bg-gray-200'
    }`}
    aria-pressed={enabled}
  >
    <span
      className={`absolute top-1/2 -translate-y-1/2 text-[11px] font-medium pointer-events-none select-none ${
        enabled ? 'left-2 text-white' : 'right-2 text-gray-500'
      }`}
    >
      {enabled ? '是' : '否'}
    </span>
    <span
      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${
        enabled ? 'right-0.5' : 'left-0.5'
      }`}
    />
  </button>
);

export default CreateProduct;
