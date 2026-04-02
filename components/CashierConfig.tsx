import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Wallet,
  Building2,
  CircleDollarSign,
  Gamepad2,
  Apple,
  Chrome,
  Zap,
  History,
  Globe,
  Plus,
  GripVertical,
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Trash2,
  Shield,
  Save,
} from 'lucide-react';
import type { PaymentMethod, RegionConfig } from '../types';

export const ALL_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'google_pay', name: 'Google Pay', icon: <Chrome className="w-6 h-6 text-blue-500" />, enabled: true, type: 'wallet' },
  { id: 'apple_pay', name: 'Apple Pay', icon: <Apple className="w-6 h-6 text-black" />, enabled: true, type: 'wallet' },
  { id: 'credit_card', name: '信用卡', icon: <CreditCard className="w-6 h-6 text-slate-600" />, enabled: true, type: 'card' },
  { id: 'paypal', name: 'PayPal', icon: <Wallet className="w-6 h-6 text-blue-700" />, enabled: true, type: 'wallet' },
  { id: 'alipay', name: '支付宝', icon: <CircleDollarSign className="w-6 h-6 text-cyan-500" />, enabled: true, type: 'wallet' },
  { id: 'wechat', name: '微信支付', icon: <Smartphone className="w-6 h-6 text-green-500" />, enabled: true, type: 'wallet' },
  { id: 'bank_transfer', name: '银行转账', icon: <Building2 className="w-6 h-6 text-slate-500" />, enabled: true, type: 'bank' },
  { id: 'klarna', name: 'Klarna 分期', icon: <Zap className="w-6 h-6 text-pink-400" />, enabled: true, type: 'other' },
  { id: 'pix', name: 'PIX (巴西)', icon: <Gamepad2 className="w-6 h-6 text-emerald-500" />, enabled: true, type: 'bank' },
];

export const DEPRECATED_PAYMENT_METHODS: Record<string, Partial<PaymentMethod>> = {
  old_wallet_v1: {
    name: '旧版电子钱包 V1',
    icon: <History className="w-5 h-5 text-slate-400" />,
    type: 'wallet',
  },
  legacy_bank: {
    name: '传统银行直连',
    icon: <Building2 className="w-5 h-5 text-slate-400" />,
    type: 'bank',
  },
};

export const INITIAL_REGIONS: RegionConfig[] = [
  {
    countryCode: 'GLO',
    countryName: '全球地区',
    currency: 'USD',
    paymentMethods: ['credit_card', 'paypal', 'google_pay', 'apple_pay'],
  },
  { countryCode: 'ID', countryName: '印度尼西亚', currency: 'IDR', paymentMethods: ['credit_card', 'google_pay'] },
  { countryCode: 'MY', countryName: '马来西亚', currency: 'MYR', paymentMethods: [] },
  { countryCode: 'JP', countryName: '日本', currency: 'JPY', paymentMethods: ['credit_card', 'apple_pay'] },
  { countryCode: 'PH', countryName: '菲律宾', currency: 'PHP', paymentMethods: [] },
  { countryCode: 'QA', countryName: '卡塔尔', currency: 'QAR', paymentMethods: [] },
  { countryCode: 'US', countryName: '美国', currency: 'USD', paymentMethods: ['google_pay', 'apple_pay', 'credit_card', 'paypal'] },
  { countryCode: 'TH', countryName: '泰国', currency: 'THB', paymentMethods: [] },
  { countryCode: 'CN', countryName: '中国', currency: 'CNY', paymentMethods: ['alipay', 'wechat', 'credit_card'] },
  { countryCode: 'BR', countryName: '巴西', currency: 'BRL', paymentMethods: ['pix', 'credit_card', 'google_pay'] },
  { countryCode: 'DE', countryName: '德国', currency: 'EUR', paymentMethods: ['klarna', 'bank_transfer', 'paypal', 'credit_card'] },
];

const REGION_LIST_SUBTITLE: Record<string, string> = {
  GLO: '默认兜底',
};

const METHOD_CARD_TITLE: Record<string, string> = {
  credit_card: 'CreditCard',
  paypal: 'PayPal',
  google_pay: 'GooglePay',
  apple_pay: 'Applepay',
  alipay: '支付宝',
  wechat: '微信支付',
  bank_transfer: 'BankTransfer',
  klarna: 'Klarna',
  pix: 'PIX',
};

const METHOD_PROVIDER: Record<string, string> = {
  credit_card: 'ADYEN',
  paypal: 'PAYPAL',
  google_pay: 'PAYERMAX',
  apple_pay: 'PAYERMAX',
  alipay: 'ALIPAY',
  wechat: 'WECHAT',
  bank_transfer: 'BANK',
  klarna: 'KLARNA',
  pix: 'PIX',
};

const methodById = (id: string) => ALL_PAYMENT_METHODS.find((m) => m.id === id);

function resolveMethodMeta(id: string): { name: string; cardTitle: string; icon: React.ReactNode; deprecated: boolean } {
  const active = methodById(id);
  if (active) {
    return {
      name: active.name,
      cardTitle: METHOD_CARD_TITLE[id] ?? active.name,
      icon: active.icon ?? null,
      deprecated: false,
    };
  }
  const dep = DEPRECATED_PAYMENT_METHODS[id];
  if (dep?.name) {
    return {
      name: dep.name,
      cardTitle: dep.name,
      icon: dep.icon ?? <History className="w-6 h-6 text-slate-400" />,
      deprecated: true,
    };
  }
  return { name: id, cardTitle: id, icon: <History className="w-6 h-6 text-slate-400" />, deprecated: true };
}

function cloneRegions(list: RegionConfig[]): RegionConfig[] {
  return list.map((r) => ({ ...r, paymentMethods: [...r.paymentMethods] }));
}

function paymentConfigSignature(regs: RegionConfig[]): string {
  return JSON.stringify(
    regs.map((r) => [r.countryCode, [...r.paymentMethods]] as const)
  );
}

const CashierConfig: React.FC = () => {
  const [regions, setRegions] = useState<RegionConfig[]>(() => cloneRegions(INITIAL_REGIONS));
  const [savedRegions, setSavedRegions] = useState<RegionConfig[]>(() => cloneRegions(INITIAL_REGIONS));
  const [activeCode, setActiveCode] = useState<string>('GLO');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [selectedEnabledIndex, setSelectedEnabledIndex] = useState(0);

  const activeRegion = useMemo(
    () => regions.find((r) => r.countryCode === activeCode) ?? regions[0],
    [regions, activeCode]
  );

  const hasUnsavedChanges = useMemo(
    () => paymentConfigSignature(regions) !== paymentConfigSignature(savedRegions),
    [regions, savedRegions]
  );

  useEffect(() => {
    setSelectedEnabledIndex(0);
  }, [activeCode]);

  useEffect(() => {
    if (!activeRegion) return;
    if (selectedEnabledIndex >= activeRegion.paymentMethods.length) {
      setSelectedEnabledIndex(Math.max(0, activeRegion.paymentMethods.length - 1));
    }
  }, [activeRegion, selectedEnabledIndex]);

  const setEnabledOrder = useCallback(
    (countryCode: string, nextIds: string[]) => {
      setRegions((prev) => prev.map((r) => (r.countryCode === countryCode ? { ...r, paymentMethods: nextIds } : r)));
    },
    []
  );

  const addMethod = (methodId: string) => {
    if (!activeRegion) return;
    if (activeRegion.paymentMethods.includes(methodId)) return;
    setEnabledOrder(activeRegion.countryCode, [...activeRegion.paymentMethods, methodId]);
  };

  const removeMethodAt = (index: number) => {
    if (!activeRegion) return;
    const next = activeRegion.paymentMethods.filter((_, i) => i !== index);
    setEnabledOrder(activeRegion.countryCode, next);
    setSelectedEnabledIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
  };

  const moveEnabled = (from: number, to: number) => {
    if (!activeRegion || to < 0 || to >= activeRegion.paymentMethods.length) return;
    const list = [...activeRegion.paymentMethods];
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    setEnabledOrder(activeRegion.countryCode, list);
    setSelectedEnabledIndex(to);
  };

  const pendingMethods = useMemo(() => {
    if (!activeRegion) return [];
    const set = new Set(activeRegion.paymentMethods);
    return ALL_PAYMENT_METHODS.filter((m) => m.enabled && !set.has(m.id));
  }, [activeRegion]);

  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const handleDrop = (targetIndex: number) => {
    if (dragIndex === null || !activeRegion || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    const list = [...activeRegion.paymentMethods];
    const [removed] = list.splice(dragIndex, 1);
    list.splice(targetIndex, 0, removed);
    setEnabledOrder(activeRegion.countryCode, list);
    setSelectedEnabledIndex(targetIndex);
    setDragIndex(null);
  };

  const handleSync = () => {
    if (!activeRegion) return;
    const template = regions.find((r) => r.countryCode === 'GLO');
    if (template && activeRegion.countryCode !== 'GLO') {
      setEnabledOrder(activeRegion.countryCode, [...template.paymentMethods]);
    }
  };

  const handleConfirmSave = () => {
    setSavedRegions(cloneRegions(regions));
  };

  const isGlobal = activeRegion?.countryCode === 'GLO';
  const enabledCount = activeRegion?.paymentMethods.length ?? 0;

  return (
    <div className="flex flex-col lg:flex-row gap-4 animate-in fade-in duration-300 min-h-[calc(100vh-7rem)]">
      {/* 左：约 20% — 选择国家/地区 */}
      <aside className="w-full lg:w-[220px] xl:w-[240px] shrink-0">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[480px]">
          <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-gray-800">选择国家/地区</span>
            <button
              type="button"
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-md bg-[#1890ff] text-white hover:bg-blue-600 shadow-sm"
              title="添加地区"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
          <ul className="flex-1 overflow-y-auto py-1">
            {regions.map((r) => {
              const selected = r.countryCode === activeCode;
              const sub = REGION_LIST_SUBTITLE[r.countryCode];
              return (
                <li key={r.countryCode}>
                  <button
                    type="button"
                    onClick={() => setActiveCode(r.countryCode)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      selected
                        ? 'bg-[#e6f7ff] border-r-[3px] border-[#1890ff]'
                        : 'border-r-[3px] border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Globe
                        className={`w-4 h-4 shrink-0 mt-0.5 ${selected ? 'text-[#1890ff]' : 'text-gray-400'}`}
                      />
                      <div className="flex-1 min-w-0 pr-1">
                        <div
                          className={`text-sm font-medium flex items-center gap-1 ${
                            selected ? 'text-[#1890ff]' : 'text-gray-800'
                          }`}
                        >
                          <span className="truncate">{r.countryName}</span>
                          {selected && (
                            <ChevronRight className="w-4 h-4 shrink-0 text-[#1890ff]" />
                          )}
                        </div>
                        {sub && (
                          <div className="text-[11px] text-gray-400 mt-0.5">{sub}</div>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* 右：主内容 ~80% — 单卡片：标题 + 两栏 */}
      <div className="flex-1 min-w-0">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 lg:p-8 min-h-[480px]">
          {activeRegion && (
            <>
              {/* 标题区 */}
              <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                      {activeRegion.countryName} 支付配置
                    </h1>
                    {isGlobal && (
                      <span className="text-xs font-medium inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                        <Shield className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                        兜底配置
                      </span>
                    )}
                  </div>
                  {hasUnsavedChanges ? (
                    <p className="text-sm text-amber-600 mt-2 flex items-center gap-2 font-medium">
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" aria-hidden />
                      您有未保存的更改
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500 mt-2">正在管理支付体验及排序逻辑</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSync}
                    disabled={isGlobal}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-700 bg-white hover:border-[#1890ff] hover:text-[#1890ff] disabled:opacity-40 disabled:pointer-events-none shadow-sm"
                  >
                    <RefreshCw className="w-4 h-4" />
                    一键同步支付方式
                  </button>
                  {hasUnsavedChanges && (
                    <button
                      type="button"
                      onClick={handleConfirmSave}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#1890ff] text-white hover:bg-blue-600 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      确认并保存
                    </button>
                  )}
                </div>
              </div>

              {/* 已启用 | 待添加 */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 xl:gap-10">
                {/* 已启用方式 */}
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h2 className="text-sm font-semibold text-gray-800">已启用方式 (拖拽排序)</h2>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#1890ff] text-white tabular-nums">
                      {enabledCount}个
                    </span>
                  </div>
                  <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                    {activeRegion.paymentMethods.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/80 py-14 text-center text-sm text-gray-400">
                        暂未启用支付方式，可从右侧添加
                      </div>
                    ) : (
                      activeRegion.paymentMethods.map((id, index) => {
                        const meta = resolveMethodMeta(id);
                        const provider = METHOD_PROVIDER[id] ?? '—';
                        const isSelected = index === selectedEnabledIndex;
                        return (
                          <div
                            key={`${id}-${index}`}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedEnabledIndex(index)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedEnabledIndex(index);
                              }
                            }}
                            draggable
                            onDragStart={() => handleDragStart(index)}
                            onDragOver={handleDragOver}
                            onDrop={() => handleDrop(index)}
                            onDragEnd={() => setDragIndex(null)}
                            className={`flex items-stretch gap-3 rounded-xl border-2 bg-white px-3 py-3.5 transition-all cursor-pointer ${
                              meta.deprecated
                                ? 'border-amber-200 bg-amber-50/30'
                                : isSelected
                                  ? 'border-[#1890ff] shadow-md ring-1 ring-[#1890ff]/20'
                                  : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'
                            }`}
                          >
                            <div className="flex items-center text-gray-300 cursor-grab active:cursor-grabbing px-0.5 shrink-0">
                              <GripVertical className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className="shrink-0">{meta.icon}</div>
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold text-gray-900">{meta.cardTitle}</div>
                                <div className="text-[11px] text-gray-400 mt-0.5 tracking-wide uppercase">
                                  {provider}
                                </div>
                                {id === 'credit_card' && !meta.deprecated && (
                                  <div className="flex gap-1.5 mt-2">
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1a1f71] text-white font-semibold">
                                      VISA
                                    </span>
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eb001b] text-white font-semibold">
                                      MC
                                    </span>
                                  </div>
                                )}
                                {meta.deprecated && (
                                  <span className="inline-block mt-1.5 text-[10px] text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                                    已下线
                                  </span>
                                )}
                              </div>
                            </div>
                            {isSelected && !meta.deprecated && (
                              <div className="flex flex-col items-center justify-center gap-0.5 shrink-0 border-l border-gray-100 pl-2 ml-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveEnabled(index, index - 1);
                                  }}
                                  disabled={index === 0}
                                  className="p-1 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30"
                                  title="上移"
                                >
                                  <ArrowUp className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveEnabled(index, index + 1);
                                  }}
                                  disabled={index === activeRegion.paymentMethods.length - 1}
                                  className="p-1 rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 disabled:opacity-30"
                                  title="下移"
                                >
                                  <ArrowDown className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeMethodAt(index);
                                  }}
                                  className="p-1 rounded text-red-500 hover:bg-red-50 mt-0.5"
                                  title="删除"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* 待添加 */}
                <div className="min-w-0 xl:border-l xl:border-gray-100 xl:pl-10">
                  <h2 className="text-sm font-semibold text-gray-800 mb-4">待添加支付方式</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {pendingMethods.length === 0 ? (
                      <p className="col-span-2 text-sm text-gray-400 py-10 text-center rounded-xl border border-dashed border-gray-100">
                        已全部添加到当前地区
                      </p>
                    ) : (
                      pendingMethods.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => addMethod(m.id)}
                          className="relative flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-100 bg-gray-50/60 hover:border-[#1890ff]/40 hover:bg-[#e6f7ff]/30 transition-all text-center min-h-[118px] shadow-sm"
                        >
                          <CheckCircle2
                            className="absolute top-2.5 right-2.5 w-5 h-5 text-emerald-500"
                            aria-hidden
                          />
                          <div className="scale-95">{m.icon}</div>
                          <span className="text-xs font-semibold text-gray-800">
                            {METHOD_CARD_TITLE[m.id] ?? m.name}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CashierConfig;
