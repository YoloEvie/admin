
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProductManagement from './components/ProductManagement';
import CreateProduct from './components/CreateProduct';
import InventoryList from './components/InventoryList';
import CashierConfig from './components/CashierConfig';
import ProductSettings from './components/ProductSettings';
import MetafieldManagement from './components/MetafieldManagement';
import { Product } from './types';

export type ViewType =
  | 'list'
  | 'create'
  | 'inventory'
  | 'edit'
  | 'cashier'
  | 'productSettings'
  | 'metafields';

const App: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [view, setView] = useState<ViewType>('list');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [creatingType, setCreatingType] = useState('实物商品');

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product);
    setView('edit');
  };

  const handleCreateProduct = (type: string) => {
    setSelectedProduct(null);
    setCreatingType(type);
    setView('create');
  };

  return (
    <div className="flex h-screen w-full bg-[#f0f2f5] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        activeView={view === 'edit' ? 'create' : view}
        onNavigate={(newView) => setView(newView)}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onToggleSidebar={() => setCollapsed(!collapsed)} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {view === 'list' && (
            <ProductManagement 
              onCreateProduct={handleCreateProduct} 
              onEditProduct={handleEditProduct}
            />
          )}
          {(view === 'create' || view === 'edit') && (
            <CreateProduct 
              onBack={() => setView('list')} 
              initialData={selectedProduct || undefined}
              productType={view === 'edit' ? (selectedProduct?.type || '实物商品') : creatingType}
            />
          )}
          {view === 'inventory' && (
            <InventoryList />
          )}
          {view === 'cashier' && <CashierConfig />}
          {view === 'productSettings' && (
            <ProductSettings
              onNavigate={(dest) => {
                if (dest === 'metafields') setView('metafields');
              }}
            />
          )}
          {view === 'metafields' && (
            <MetafieldManagement onBack={() => setView('productSettings')} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
