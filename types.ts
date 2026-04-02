
// Import React to provide access to the React namespace used in SidebarItem interface
import React from 'react';

export interface Product {
  id: string;
  image: string;
  name: string;
  type: string;
  category: string;
  price: string;
  stock: number;
  isCommissionEnabled: boolean;
  isListed: boolean;
}

/** 二创关联应用 / 定制区域（与批量修改等模块共用） */
export interface AppSettings {
  appId: string;
  pixelWidth: number;
  pixelHeight: number;
  physicalWidth: number;
  physicalHeight: number;
  rect: { x: number; y: number; width: number; height: number };
}

export enum TabStatus {
  ALL = '全部',
  LISTED = '已上架',
  UNLISTED = '已下架'
}

export interface SidebarItem {
  id: string;
  title: string;
  icon: React.ReactNode;
  children?: SidebarItem[];
  isActive?: boolean;
}

export type PaymentMethodCategory = 'wallet' | 'card' | 'bank' | 'other';

export interface PaymentMethod {
  id: string;
  name: string;
  icon?: React.ReactNode;
  enabled: boolean;
  type: PaymentMethodCategory;
}

export interface RegionConfig {
  countryCode: string;
  countryName: string;
  currency: string;
  paymentMethods: string[];
}
