/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { 
  Search, 
  Plus, 
  Minus, 
  CreditCard, 
  XCircle, 
  LayoutDashboard, 
  ClipboardList,
  History,
  BarChart3, 
  Package, 
  Settings,
  LogOut,
  Bell,
  User,
  Clock,
  Trash2,
  GripVertical,
  Edit2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { Cell, Pie, PieChart, Line, LineChart, ResponsiveContainer, Tooltip, CartesianGrid, YAxis, XAxis, Bar, BarChart } from 'recharts';
import * as XLSX from 'xlsx';
import { PRODUCTS, CATEGORIES } from './constants';
import { CartItem, Category, Product, Order, SuspendedOrder, PaymentMethod, User as UserType, StoreSettings } from './types';
import { Smartphone, Wallet, Shield, Users, Store, Save, Edit3, Key, Lock, Download, Upload } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('products');
    return saved ? JSON.parse(saved) : PRODUCTS;
  });
  const [activeCategoryId, setActiveCategoryId] = useState<string | 'all'>(() => localStorage.getItem('activeCategoryId') || 'all');
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'pos' | 'products' | 'reports' | 'settings'>(() => (localStorage.getItem('view') as any) || 'pos');
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('cash');
  const [suspendedOrders, setSuspendedOrders] = useState<SuspendedOrder[]>(() => {
    const saved = localStorage.getItem('suspendedOrders');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isSuspendedModalOpen, setIsSuspendedModalOpen] = useState(false);
  const [showSuspendPrompt, setShowSuspendPrompt] = useState(false);
  const [suspensionNameInput, setSuspensionNameInput] = useState('');
  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductCategory, setNewProductCategory] = useState('');
  const [newProductImage, setNewProductImage] = useState('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isOrderTypeModalOpen, setIsOrderTypeModalOpen] = useState(true);
  const [orderType, setOrderType] = useState<{ type: 'table' | 'takeaway', value?: string } | null>(() => {
    const saved = localStorage.getItem('orderType');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<UserType[]>(() => {
    const saved = localStorage.getItem('users');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'أحمد علي', username: 'admin', password: '123456', role: 'admin', permissions: ['all'] },
      { id: '2', name: 'سارة محمد', username: 'sara', password: '123', role: 'staff', permissions: ['pos'] }
    ];
  });

  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() => {
    const saved = localStorage.getItem('storeSettings');
    return saved ? JSON.parse(saved) : {
      name: 'رويال بريسيجين',
      address: 'القاهرة، مصر',
      phone: '0123456789',
      taxRate: 14,
      currency: 'ج.م'
    };
  });

  useEffect(() => {
    localStorage.setItem('isLoggedIn', JSON.stringify(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('view', view);
  }, [view]);

  useEffect(() => {
    localStorage.setItem('orderType', JSON.stringify(orderType));
  }, [orderType]);

  useEffect(() => {
    localStorage.setItem('activeCategoryId', activeCategoryId);
  }, [activeCategoryId]);

  // Save data to localStorage when state changes
  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('suspendedOrders', JSON.stringify(suspendedOrders));
  }, [suspendedOrders]);

  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('storeSettings', JSON.stringify(storeSettings));
  }, [storeSettings]);

  useEffect(() => {
    if (view === 'pos' && !orderType && cart.length === 0) {
      setIsOrderTypeModalOpen(true);
    }
  }, [view, orderType, cart.length]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategoryId === 'all' || p.category === activeCategoryId;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategoryId, searchQuery, products]);

  const moveCategory = (id: string, direction: 'up' | 'down') => {
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) return;
    const newCategories = [...categories];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < categories.length) {
      [newCategories[index], newCategories[newIndex]] = [newCategories[newIndex], newCategories[index]];
      setCategories(newCategories);
    }
  };

  const moveProduct = (id: string, direction: 'up' | 'down') => {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return;
    const newProducts = [...products];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex >= 0 && newIndex < products.length) {
      [newProducts[index], newProducts[newIndex]] = [newProducts[newIndex], newProducts[index]];
      setProducts(newProducts);
    }
  };

  const addToCart = (product: Product) => {
    if (!orderType) {
      setIsOrderTypeModalOpen(true);
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const updateItemNotes = (id: string, notes: string) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, notes } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
    setOrderType(null);
    setIsOrderTypeModalOpen(true);
  };

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const tax = total * (storeSettings.taxRate / 100);

  const handlePrintInvoice = (order: Order, step: 'barista' | 'payment') => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const dateStr = new Date(order.timestamp).toLocaleString('ar-EG');
    const title = step === 'barista' ? 'تذكرة تحضير (باريستا)' : storeSettings.name;
    const footer = step === 'barista' ? 'قسم التحضير - شكراً لعملكم' : 'شكراً لزيارتكم - نتمنى رؤيتكم قريباً';

    const content = `
      <html dir="rtl">
        <head>
          <title>${title} - #${order.id}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap');
            body { 
              font-family: 'Cairo', sans-serif; 
              padding: 20px; 
              color: #000; 
              max-width: 400px; 
              margin: 0 auto;
              text-align: center;
            }
            .header { 
              border-bottom: 2px dashed #000; 
              padding-bottom: 15px; 
              margin-bottom: 15px; 
            }
            .header h1 { margin: 0; font-size: 22px; }
            .header p { margin: 5px 0; font-size: 12px; }
            .info-grid { display: flex; justify-content: center; gap: 20px; margin-top: 10px; font-weight: bold; font-size: 14px; }
            .items { text-align: right; margin-bottom: 20px; }
            .item-row { border-bottom: 1px solid #eee; padding: 8px 0; display: flex; justify-content: space-between; align-items: flex-start; }
            .item-info { display: flex; gap: 10px; }
            .item-qty { font-weight: bold; font-size: 16px; }
            .item-name { font-size: 16px; }
            .item-notes { font-size: 12px; font-style: italic; color: #666; margin-top: 4px; padding-right: 25px; }
            .totals { border-top: 2px dashed #000; pt: 15px; text-align: right; }
            .total-line { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 14px; }
            .grand-total { font-size: 20px; font-weight: bold; border-top: 1px solid #eee; padding-top: 10px; margin-top: 10px; }
            .footer { margin-top: 30px; font-size: 12px; font-style: italic; border-top: 1px dashed #000; padding-top: 15px; }
            @media print {
              body { padding: 0; width: 100%; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title}</h1>
            ${step === 'payment' ? `<p>${storeSettings.address}</p>` : ''}
            <p>${dateStr}</p>
            <p><strong>طلب #${order.id}</strong></p>
            <div class="info-grid">
              <span>${order.isTakeaway ? 'نوع الطلب: تاك أواى' : `رقم الطاولة: ${order.tableNumber}`}</span>
              ${step === 'payment' ? `<span>الدفع: ${order.paymentMethod === 'cash' ? 'كاش' : order.paymentMethod === 'visa' ? 'فيزا' : 'فودافون كاش'}</span>` : ''}
            </div>
          </div>

          <div class="items">
            ${order.items.map(item => `
              <div class="item-row">
                <div class="item-info">
                  <span class="item-qty">x${item.quantity}</span>
                  <span class="item-name">${item.name}</span>
                </div>
                ${step === 'payment' ? `<span>${(item.price * item.quantity).toFixed(2)}</span>` : ''}
              </div>
              ${item.notes ? `<div class="item-notes">- ${item.notes}</div>` : ''}
            `).join('')}
          </div>

          ${step === 'payment' ? `
            <div class="totals">
              <div class="total-line">
                <span>المجموع الفرعي</span>
                <span>${(order.total - order.tax).toFixed(2)}</span>
              </div>
              ${(order.taxRate || storeSettings.taxRate) > 0 ? `
                <div class="total-line">
                  <span>الضريبة (${order.taxRate || storeSettings.taxRate}%)</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
              ` : ''}
              <div class="total-line grand-total">
                <span>الإجمالي</span>
                <span>${order.total.toFixed(2)} ${storeSettings.currency}</span>
              </div>
            </div>
          ` : ''}

          <div class="footer">
            ${footer}
          </div>

          <script>
            window.onload = () => {
              window.print();
              window.onafterprint = () => window.close();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const handlePayment = () => {
    if (cart.length === 0) return;
    
    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      items: [...cart],
      total: total + tax,
      tax: tax,
      taxRate: storeSettings.taxRate,
      timestamp: Date.now(),
      tableNumber: orderType?.type === 'table' ? orderType.value : undefined,
      isTakeaway: orderType?.type === 'takeaway',
      paymentMethod: selectedPaymentMethod
    };
    
    setOrders(prev => [newOrder, ...prev]);
    handlePrintInvoice(newOrder, 'payment');
    clearCart();
    setSelectedPaymentMethod('cash'); // Reset to default
  };

  const handlePrintBarista = () => {
    if (cart.length === 0) return;
    
    const tempOrder: Order = {
      id: "PREP-" + Math.random().toString(36).substr(2, 5).toUpperCase(),
      items: [...cart],
      total: total + tax,
      tax: tax,
      taxRate: storeSettings.taxRate,
      timestamp: Date.now(),
      tableNumber: orderType?.type === 'table' ? orderType.value : undefined,
      isTakeaway: orderType?.type === 'takeaway',
      paymentMethod: selectedPaymentMethod
    };
    
    handlePrintInvoice(tempOrder, 'barista');
  };

  const handleSuspend = () => {
    if (cart.length === 0) return;
    setSuspensionNameInput(`طلب ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`);
    setShowSuspendPrompt(true);
  };

  const confirmSuspend = () => {
    const newSuspended: SuspendedOrder = {
      id: "SUSP-" + Math.random().toString(36).substr(2, 5).toUpperCase(),
      items: [...cart],
      timestamp: Date.now(),
      name: suspensionNameInput.trim() || `طلب ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`,
      tableNumber: orderType?.type === 'table' ? orderType.value : undefined,
      isTakeaway: orderType?.type === 'takeaway'
    };
    
    setSuspendedOrders(prev => [newSuspended, ...prev]);
    clearCart();
    setShowSuspendPrompt(false);
    setSuspensionNameInput('');
  };

  const handleResume = (suspended: SuspendedOrder) => {
    setCart(suspended.items);
    setOrderType(suspended.isTakeaway ? { type: 'takeaway' } : { type: 'table', value: suspended.tableNumber });
    setSuspendedOrders(prev => prev.filter(s => s.id !== suspended.id));
    setIsSuspendedModalOpen(false);
    setIsOrderTypeModalOpen(false);
  };

  const handleExportExcel = () => {
    // Prepare data for export with clear headers
    const exportData = products.map(p => ({
      'ID': p.id,
      'Name': p.name,
      'Price': p.price,
      'Category': categories.find(c => c.id === p.category)?.name || p.category,
      'Image URL': p.image,
      'Description': p.description || ''
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");
    XLSX.writeFile(wb, "products_list.xlsx");
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawData = XLSX.utils.sheet_to_json(ws) as any[];
        
        // Map back from headers
        const data: Product[] = rawData.map(row => ({
          id: String(row['ID'] || Math.random().toString(36).substr(2, 9).toUpperCase()),
          name: String(row['Name'] || ''),
          price: Number(row['Price'] || 0),
          category: String(row['Category'] || 'General'),
          image: String(row['Image URL'] || 'https://picsum.photos/seed/food/200/200'),
          description: String(row['Description'] || '')
        }));

        // Basic validation: check if required fields exist
        const validData = data.filter(p => p.name && p.price);
        if (validData.length === 0) {
          alert('الملف لا يحتوي على بيانات منتجات صالحة');
          return;
        }

        // Merge with existing products (update if ID exists, otherwise add)
        setProducts(prev => {
          const newProducts = [...prev];
          validData.forEach(importedProduct => {
            const index = newProducts.findIndex(p => p.id === importedProduct.id);
            if (index !== -1) {
              newProducts[index] = importedProduct;
            } else {
              newProducts.push(importedProduct);
            }
          });
          return newProducts;
        });

        // Extract and add new categories from imported products
        const importedCategoryNames = Array.from(new Set(validData.map(p => p.category)));
        setCategories(prev => {
          const newCategories = [...prev];
          importedCategoryNames.forEach(catName => {
            const slug = catName.trim()
              .toLowerCase()
              .replace(/[^a-z0-9\u0600-\u06FF]/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-|-$/g, '');
            
            const exists = newCategories.some(c => c.id === slug || c.name === catName);
            if (!exists) {
              newCategories.push({
                id: slug || Math.random().toString(36).substr(2, 5),
                name: catName
              });
            }
          });
          return newCategories;
        });

        alert(`تم استيراد/تحديث ${validData.length} منتج بنجاح`);
      } catch (error) {
        console.error('Error importing Excel:', error);
        alert('حدث خطأ أثناء استيراد الملف. تأكد من استخدام التنسيق الصحيح.');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = ''; // Reset input
  };

  const handleDeleteSuspended = (id: string) => {
    setSuspendedOrders(prev => prev.filter(s => s.id !== id));
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    // Create a readable ID from the name
    const slug = newCategoryName.trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]/g, '-') // Support Arabic characters in slug if needed, or just replace non-alphanumeric
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    
    const newCat: Category = {
      id: slug || Math.random().toString(36).substr(2, 5),
      name: newCategoryName.trim()
    };
    setCategories(prev => [...prev, newCat]);
    setNewCategoryName('');
    setIsAddCategoryModalOpen(false);
  };

  const handleAddProduct = () => {
    if (!newProductName.trim() || !newProductPrice || !newProductCategory) return;
    const newProd: Product = {
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      name: newProductName.trim(),
      price: parseFloat(newProductPrice),
      category: newProductCategory,
      image: newProductImage.trim() || `https://picsum.photos/seed/${newProductName}/300/300`,
      description: ''
    };
    setProducts(prev => [...prev, newProd]);
    setNewProductName('');
    setNewProductPrice('');
    setNewProductCategory('');
    setNewProductImage('');
    setIsAddProductModalOpen(false);
  };

  const handleUpdateCategory = () => {
    if (!editingCategory || !editingCategory.name.trim()) return;
    setCategories(prev => prev.map(cat => cat.id === editingCategory.id ? editingCategory : cat));
    setEditingCategory(null);
  };

  const handleUpdateProduct = () => {
    if (!editingProduct || !editingProduct.name.trim() || editingProduct.price <= 0) return;
    setProducts(prev => prev.map(prod => prod.id === editingProduct.id ? editingProduct : prod));
    setEditingProduct(null);
  };

  const handleDeleteCategory = (id: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== id));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(prod => prod.id !== id));
  };

  const handleLogin = (user: UserType) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setView('pos');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    clearCart();
  };

  const hasPermission = (permission: string) => {
    if (!currentUser) return false;
    return currentUser.permissions.includes('all') || currentUser.permissions.includes(permission);
  };

  if (!isLoggedIn || !currentUser) {
    return <LoginView users={users} onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg-gray" dir="rtl">
      {/* Sidebar - Right side in RTL */}
      <aside className="w-20 lg:w-64 bg-white border-l border-slate-100 flex flex-col items-center lg:items-stretch py-6 px-4 z-20">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-royal-blue rounded-xl flex items-center justify-center text-white">
            <LayoutDashboard size={24} />
          </div>
          <div className="hidden lg:block">
            <h1 className="font-bold text-royal-blue text-lg leading-tight">رويال بريسيجين</h1>
            <p className="text-xs text-slate-400">نظام نقاط البيع</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {hasPermission('pos') && (
            <>
              <SidebarItem 
                icon={<LayoutDashboard size={20} />} 
                label="الرئيسية" 
                active={view === 'pos'} 
                onClick={() => setView('pos')}
              />
              <SidebarItem 
                icon={<Clock size={20} />} 
                label="المعلقة" 
                active={isSuspendedModalOpen}
                onClick={() => setIsSuspendedModalOpen(true)}
                badge={suspendedOrders.length > 0 ? suspendedOrders.length : undefined}
              />
            </>
          )}
          {hasPermission('reports') && (
            <SidebarItem 
              icon={<BarChart3 size={20} />} 
              label="التقارير" 
              active={view === 'reports'}
              onClick={() => setView('reports')}
            />
          )}
          {hasPermission('products') && (
            <SidebarItem 
              icon={<Package size={20} />} 
              label="المنتجات" 
              active={view === 'products'}
              onClick={() => setView('products')}
            />
          )}
          {hasPermission('settings') && (
            <SidebarItem 
              icon={<Settings size={20} />} 
              label="الإعدادات" 
              active={view === 'settings'}
              onClick={() => setView('settings')}
            />
          )}
        </nav>

        <div className="mt-auto space-y-2">
          <button 
            onClick={() => {
              clearCart();
              setView('pos');
            }}
            className="flex items-center justify-center gap-3 p-4 w-full bg-royal-blue text-white rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all mb-4"
          >
            <Plus size={20} />
            <span className="hidden lg:block">طلب جديد</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 p-3 w-full text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
          >
            <LogOut size={20} />
            <span className="hidden lg:block font-medium">خروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="ابحث عن منتج..." 
              className="w-full bg-bg-gray border-none rounded-2xl py-3 pr-12 pl-4 focus:ring-2 focus:ring-royal-blue/20 transition-all outline-none text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 pr-4 border-r border-slate-100">
              <div className="text-left hidden sm:block">
                <p className="text-sm font-bold text-slate-800">{currentUser.name}</p>
                <p className="text-[10px] text-slate-400">{currentUser.role === 'admin' ? 'مدير النظام' : 'موظف'}</p>
              </div>
              <div className="w-10 h-10 bg-ice-blue rounded-xl flex items-center justify-center text-royal-blue">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>

        {view === 'pos' ? (
          <>
            {/* Categories Bar */}
            <div className="px-8 py-6 shrink-0">
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                <button
                  onClick={() => setActiveCategoryId('all')}
                  className={`px-6 py-3 rounded-2xl font-semibold text-sm transition-all whitespace-nowrap ${
                    activeCategoryId === 'all' 
                    ? 'bg-royal-blue text-white shadow-lg shadow-royal-blue/20' 
                    : 'bg-white text-slate-500 hover:bg-ice-blue hover:text-royal-blue'
                  }`}
                >
                  الكل
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`px-6 py-3 rounded-2xl font-semibold text-sm transition-all whitespace-nowrap ${
                      activeCategoryId === cat.id 
                      ? 'bg-royal-blue text-white shadow-lg shadow-royal-blue/20' 
                      : 'bg-white text-slate-500 hover:bg-ice-blue hover:text-royal-blue'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="flex-1 overflow-y-auto px-8 pb-8 custom-scrollbar">
              <div className="grid grid-cols-4 gap-3">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      categories={categories}
                      onAdd={() => addToCart(product)} 
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </>
        ) : view === 'reports' ? (
          /* Reports View */
          <ReportsView orders={orders} categories={categories} products={products} storeSettings={storeSettings} />
        ) : view === 'settings' ? (
          /* Settings View */
          <SettingsView 
            storeSettings={storeSettings} 
            setStoreSettings={setStoreSettings}
            users={users}
            setUsers={setUsers}
            currentUser={currentUser}
            products={products}
            setProducts={setProducts}
            categories={categories}
            setCategories={setCategories}
            orders={orders}
            setOrders={setOrders}
            setSuspendedOrders={setSuspendedOrders}
          />
        ) : (
          /* Products View */
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
             {/* Categories Management */}
             <div className="mb-10">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">إدارة الفئات</h2>
                    <p className="text-sm text-slate-400">أضف أو عدل فئات المنتجات</p>
                  </div>
                  <button 
                    onClick={() => setIsAddCategoryModalOpen(true)}
                    className="bg-royal-blue text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    <Plus size={20} />
                    إضافة فئة جديدة
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {categories.map((cat, index) => (
                    <div 
                      key={cat.id} 
                      className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col items-center gap-3 shadow-sm hover:border-royal-blue/30 transition-all group relative"
                    >
                      <div className="absolute top-2 left-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => moveCategory(cat.id, 'up')}
                          disabled={index === 0}
                          className="p-1 text-slate-300 hover:text-royal-blue disabled:opacity-30 transition-all"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button 
                          onClick={() => moveCategory(cat.id, 'down')}
                          disabled={index === categories.length - 1}
                          className="p-1 text-slate-300 hover:text-royal-blue disabled:opacity-30 transition-all"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                      <div className="w-12 h-12 bg-ice-blue text-royal-blue rounded-2xl flex items-center justify-center mb-1">
                        <Package size={24} />
                      </div>
                      <span className="font-bold text-slate-800 text-center text-sm">{cat.name}</span>
                      <div className="flex items-center gap-2 w-full pt-2 border-t border-slate-50">
                        <button 
                          onClick={() => setEditingCategory(cat)}
                          className="flex-1 py-1.5 flex justify-center items-center text-slate-400 hover:text-royal-blue hover:bg-ice-blue rounded-lg transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCategory(cat.id);
                          }}
                          className="flex-1 py-1.5 flex justify-center items-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
             </div>

             {/* Products Management */}
             <div>
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">إدارة المنتجات</h2>
                    <p className="text-sm text-slate-400">أضف أو عدل المنتجات في القائمة</p>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleExportExcel}
                      className="bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                    >
                      <Download size={20} />
                      تصدير إكسيل
                    </button>
                    <label className="bg-amber-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all cursor-pointer">
                      <Upload size={20} />
                      استيراد إكسيل
                      <input type="file" accept=".xlsx, .xls" onChange={handleImportExcel} className="hidden" />
                    </label>
                    <button 
                      onClick={() => setIsAddProductModalOpen(true)}
                      className="bg-royal-blue text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                    >
                      <Plus size={20} />
                      إضافة منتج جديد
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                  {products.map((product, index) => (
                    <div 
                      key={product.id} 
                      className="bg-white p-3 rounded-2xl border border-slate-100 flex flex-col gap-2 shadow-sm hover:border-royal-blue/30 transition-all group relative"
                    >
                      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => moveProduct(product.id, 'up')}
                          disabled={index === 0}
                          className="w-8 h-8 bg-white/80 backdrop-blur-sm text-royal-blue rounded-lg flex items-center justify-center shadow-sm disabled:opacity-30"
                        >
                          <ChevronUp size={16} />
                        </button>
                        <button 
                          onClick={() => moveProduct(product.id, 'down')}
                          disabled={index === products.length - 1}
                          className="w-8 h-8 bg-white/80 backdrop-blur-sm text-royal-blue rounded-lg flex items-center justify-center shadow-sm disabled:opacity-30"
                        >
                          <ChevronDown size={16} />
                        </button>
                      </div>
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full aspect-square rounded-xl object-cover border border-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 text-[11px] line-clamp-1 leading-tight">{product.name}</h4>
                        <p className="text-[9px] text-slate-400 mb-0.5 truncate">
                          {categories.find(c => c.id === product.category)?.name || product.category}
                        </p>
                        <p className="text-[10px] font-bold text-royal-blue">{product.price.toFixed(2)} ج.م</p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-50">
                        <button 
                          onClick={() => setEditingProduct(product)}
                          className="flex-1 py-1.5 flex justify-center items-center text-slate-400 hover:text-royal-blue hover:bg-ice-blue rounded-lg transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="flex-1 py-1.5 flex justify-center items-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
             </div>
          </div>
        )}
      </main>

      {/* Invoice Panel - Narrower width */}
      {view === 'pos' && (
        <section className="w-[320px] bg-white border-r border-slate-100 flex flex-col shadow-2xl z-10">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-xl font-bold text-royal-blue">الطلب الحالي</h2>
            {orderType && (
              <button 
                onClick={() => setIsOrderTypeModalOpen(true)}
                className="text-[10px] bg-ice-blue text-royal-blue px-2 py-1 rounded-lg font-bold hover:bg-royal-blue/10 transition-colors"
              >
                {orderType.type === 'takeaway' ? 'تاك أواى' : `طاولة ${orderType.value}`}
              </button>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-50">
                <ClipboardList size={48} strokeWidth={1} className="mb-3" />
                <p className="text-sm">لا توجد طلبات حالياً</p>
              </div>
            ) : (
              cart.map(item => (
                  <motion.div 
                  layout
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={item.id} 
                  className="bg-bg-gray rounded-lg p-1.5 flex flex-col gap-1 group"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-800 text-[10px] truncate">{item.name}</h3>
                      <p className="text-royal-blue font-bold text-[8px]">{item.price.toFixed(2)} ج.م</p>
                    </div>
                    <div className="flex items-center gap-1 bg-white rounded-md p-0.5 shadow-sm shrink-0">
                      <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-royal-blue transition-colors"
                      >
                        <Minus size={10} />
                      </button>
                      <span className="w-4 text-center font-bold text-[10px]">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-royal-blue transition-colors"
                      >
                        <Plus size={10} />
                      </button>
                    </div>
                  </div>
                  <input 
                    type="text"
                    value={item.notes || ''}
                    onChange={(e) => updateItemNotes(item.id, e.target.value)}
                    placeholder="ملاحظات الصنف..."
                    className="w-full bg-white/50 border border-slate-100 rounded p-1 text-[8px] outline-none focus:ring-1 focus:ring-royal-blue/20"
                  />
                </motion.div>
              ))
            )}
          </div>

          {/* Summary & Actions */}
          <div className="p-3 bg-white border-t border-slate-100 space-y-2">
            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between text-slate-500">
                <span>المجموع الفرعي</span>
                <span>{total.toFixed(2)} ج.م</span>
              </div>
              {storeSettings.taxRate > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>الضريبة ({storeSettings.taxRate}%)</span>
                  <span>{tax.toFixed(2)} ج.م</span>
                </div>
              )}
            </div>

            <div className="bg-royal-blue rounded-lg p-2.5 text-white flex justify-between items-center shadow-lg shadow-royal-blue/10">
              <span className="text-xs opacity-80">الإجمالي</span>
              <span className="text-lg font-bold">{(total + tax).toFixed(2)} <span className="text-[10px] font-normal">ج.م</span></span>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-slate-500 text-right">طريقة الدفع</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button 
                  onClick={() => setSelectedPaymentMethod('cash')}
                  className={`py-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition-all ${
                    selectedPaymentMethod === 'cash' 
                    ? 'border-royal-blue bg-ice-blue text-royal-blue' 
                    : 'border-slate-100 text-slate-400 hover:border-royal-blue/20'
                  }`}
                >
                  <Wallet size={14} />
                  <span className="text-[9px] font-bold">كاش</span>
                </button>
                <button 
                  onClick={() => setSelectedPaymentMethod('visa')}
                  className={`py-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition-all ${
                    selectedPaymentMethod === 'visa' 
                    ? 'border-royal-blue bg-ice-blue text-royal-blue' 
                    : 'border-slate-100 text-slate-400 hover:border-royal-blue/20'
                  }`}
                >
                  <CreditCard size={14} />
                  <span className="text-[9px] font-bold">فيزا</span>
                </button>
                <button 
                  onClick={() => setSelectedPaymentMethod('vodafone')}
                  className={`py-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition-all ${
                    selectedPaymentMethod === 'vodafone' 
                    ? 'border-royal-blue bg-ice-blue text-royal-blue' 
                    : 'border-slate-100 text-slate-400 hover:border-royal-blue/20'
                  }`}
                >
                  <Smartphone size={14} />
                  <span className="text-[9px] font-bold">فودافون</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              <motion.button 
                whileTap={{ scale: 0.97 }}
                onClick={handlePrintBarista}
                className="w-full bg-ice-blue text-royal-blue py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 border border-royal-blue/20 hover:bg-royal-blue/5 transition-all"
              >
                <Package size={16} />
                طباعة للباريستا (تحضير)
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.97 }}
                onClick={handlePayment}
                className="w-full bg-royal-blue text-white py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-royal-blue/10 hover:bg-royal-blue-light transition-all"
              >
                <CreditCard size={16} />
                دفع وإصدار الفاتورة
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.97 }}
                onClick={handleSuspend}
                className="w-full bg-amber-50 text-amber-600 py-2 rounded-lg font-bold text-xs flex items-center justify-center gap-2 border border-amber-200 hover:bg-amber-100 transition-all"
              >
                <Clock size={16} />
                تعليق الطلب
              </motion.button>
            </div>
          </div>
        </section>
      )}

      {/* Order Type Modal */}
      <AnimatePresence>
        {isOrderTypeModalOpen && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-8 text-center border-b border-slate-100 bg-bg-gray">
                <h3 className="text-2xl font-bold text-slate-800 mb-2">نوع الطلب</h3>
                <p className="text-slate-400">يرجى اختيار نوع الطلب للمتابعة</p>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => {
                      setOrderType({ type: 'takeaway' });
                      setIsOrderTypeModalOpen(false);
                    }}
                    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
                      orderType?.type === 'takeaway' 
                      ? 'border-royal-blue bg-ice-blue text-royal-blue' 
                      : 'border-slate-100 hover:border-royal-blue/30 text-slate-600'
                    }`}
                  >
                    <Package size={32} />
                    <span className="font-bold">تاك أواى</span>
                  </button>
                  <button 
                    onClick={() => setOrderType({ type: 'table', value: '1' })}
                    className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${
                      orderType?.type === 'table' 
                      ? 'border-royal-blue bg-ice-blue text-royal-blue' 
                      : 'border-slate-100 hover:border-royal-blue/30 text-slate-600'
                    }`}
                  >
                    <LayoutDashboard size={32} />
                    <span className="font-bold">طاولة</span>
                  </button>
                </div>

                {orderType?.type === 'table' && (
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-slate-600 text-center">رقم الطاولة</label>
                    <div className="grid grid-cols-5 gap-2">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map(num => (
                        <button 
                          key={num}
                          onClick={() => setOrderType({ type: 'table', value: num })}
                          className={`py-3 rounded-xl font-bold transition-all ${
                            orderType.value === num 
                            ? 'bg-royal-blue text-white shadow-md' 
                            : 'bg-bg-gray text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  disabled={!orderType}
                  onClick={() => setIsOrderTypeModalOpen(false)}
                  className="w-full bg-royal-blue text-white py-4 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  بدء الطلب
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-bg-gray">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">تفاصيل الطلب #{selectedOrder.id}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-slate-400">
                      {new Date(selectedOrder.timestamp).toLocaleString('ar-EG')}
                    </p>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <p className="text-xs font-bold text-royal-blue">
                      {selectedOrder.isTakeaway ? 'تاك أواى' : `طاولة ${selectedOrder.tableNumber}`}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-white rounded-xl transition-all"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="py-2 border-b border-slate-50 last:border-0">
                      <div className="flex justify-between items-center">
                        <div className="flex gap-3 items-center">
                          <div className="w-8 h-8 bg-ice-blue rounded-lg flex items-center justify-center text-royal-blue font-bold text-xs">
                            {item.quantity}x
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 text-sm">{item.name}</p>
                            <p className="text-[10px] text-slate-400">{item.price.toFixed(2)} ج.م للوحدة</p>
                          </div>
                        </div>
                        <p className="font-bold text-slate-800 text-sm">{(item.price * item.quantity).toFixed(2)} ج.م</p>
                      </div>
                      {item.notes && (
                        <p className="text-[10px] text-royal-blue mt-1 italic pr-11">- {item.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-bg-gray space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>المجموع الفرعي</span>
                    <span>{(selectedOrder.total - selectedOrder.tax).toFixed(2)} ج.م</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>الضريبة (14%)</span>
                    <span>{selectedOrder.tax.toFixed(2)} ج.م</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>طريقة الدفع</span>
                    <span className="font-bold text-royal-blue">
                      {selectedOrder.paymentMethod === 'cash' ? 'كاش' : selectedOrder.paymentMethod === 'visa' ? 'فيزا' : 'فودافون كاش'}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-800">الإجمالي النهائي</span>
                  <span className="text-xl font-bold text-royal-blue">{selectedOrder.total.toFixed(2)} ج.م</span>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="w-full bg-royal-blue text-white py-3 rounded-xl font-bold mt-4 shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Printing Flow Modals - Removed to print directly */}
      
      {/* Suspended Orders Modal */}
      <AnimatePresence>
        {isSuspendedModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-bg-gray">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">الطلبات المعلقة</h3>
                  <p className="text-xs text-slate-400">يمكنك استدعاء الطلب لإكماله</p>
                </div>
                <button 
                  onClick={() => setIsSuspendedModalOpen(false)}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-white rounded-xl transition-all"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                {suspendedOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
                      <Clock size={32} />
                    </div>
                    <p className="text-slate-400 font-medium">لا توجد طلبات معلقة حالياً</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {suspendedOrders.map((suspended) => (
                      <div key={suspended.id} className="bg-bg-gray p-4 rounded-2xl border border-slate-100 flex justify-between items-center group hover:border-royal-blue/30 transition-all">
                        <div>
                          <p className="font-bold text-slate-800">{suspended.name}</p>
                          <div className="flex items-center gap-2">
                            <p className="text-[10px] text-slate-400">
                              {suspended.items.length} أصناف · {new Date(suspended.timestamp).toLocaleTimeString('ar-EG')}
                            </p>
                            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                            <p className="text-[10px] font-bold text-royal-blue">
                              {suspended.isTakeaway ? 'تاك أواى' : `طاولة ${suspended.tableNumber}`}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleDeleteSuspended(suspended.id)}
                            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleResume(suspended)}
                            className="bg-royal-blue text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md shadow-royal-blue/10 hover:bg-royal-blue-light transition-all"
                          >
                            استدعاء
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Suspend Name Prompt Modal */}
      <AnimatePresence>
        {showSuspendPrompt && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 bg-bg-gray">
                <h3 className="font-bold text-slate-800 text-lg">تسمية الطلب المعلق</h3>
                <p className="text-xs text-slate-400">أدخل اسماً للطلب للتعرف عليه لاحقاً</p>
              </div>

              <div className="p-6 space-y-4">
                <input 
                  autoFocus
                  type="text" 
                  value={suspensionNameInput}
                  onChange={(e) => setSuspensionNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && confirmSuspend()}
                  className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none text-center font-bold text-lg"
                  placeholder="اسم العميل أو رقم الطاولة..."
                />
                
                <div className="flex gap-3">
                  <button 
                    onClick={() => {
                      setShowSuspendPrompt(false);
                      setSuspensionNameInput('');
                    }}
                    className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={confirmSuspend}
                    className="flex-1 bg-royal-blue text-white py-4 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    تأكيد التعليق
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Category Modal */}
      <AnimatePresence>
        {isAddCategoryModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 bg-bg-gray">
                <h3 className="font-bold text-slate-800 text-lg">إضافة فئة جديدة</h3>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">اسم الفئة</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                    placeholder="مثلاً: مشروبات باردة"
                  />
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => {
                      setIsAddCategoryModalOpen(false);
                      setNewCategoryName('');
                    }}
                    className="flex-1 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={handleAddCategory}
                    className="flex-1 bg-royal-blue text-white py-3 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    إضافة
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddProductModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 bg-bg-gray">
                <h3 className="font-bold text-slate-800 text-lg">إضافة منتج جديد</h3>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">اسم المنتج</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                      placeholder="مثلاً: إسبريسو ماكياتو"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">السعر (ج.م)</label>
                    <input 
                      type="number" 
                      value={newProductPrice}
                      onChange={(e) => setNewProductPrice(e.target.value)}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">الفئة</label>
                    <select 
                      value={newProductCategory}
                      onChange={(e) => setNewProductCategory(e.target.value)}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none appearance-none"
                    >
                      <option value="">اختر فئة...</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">رابط الصورة (اختياري)</label>
                    <input 
                      type="text" 
                      value={newProductImage}
                      onChange={(e) => setNewProductImage(e.target.value)}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none text-xs"
                      placeholder="https://..."
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => {
                      setIsAddProductModalOpen(false);
                      setNewProductName('');
                      setNewProductPrice('');
                      setNewProductCategory('');
                      setNewProductImage('');
                    }}
                    className="flex-1 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={handleAddProduct}
                    className="flex-1 bg-royal-blue text-white py-3 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    إضافة المنتج
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Category Modal */}
      <AnimatePresence>
        {editingCategory && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 bg-bg-gray flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-lg">تعديل الفئة</h3>
                <button 
                  onClick={() => handleDeleteCategory(editingCategory.id)}
                  className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all"
                  title="حذف الفئة"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">اسم الفئة</label>
                  <input 
                    autoFocus
                    type="text" 
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                    className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                  />
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setEditingCategory(null)}
                    className="flex-1 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={handleUpdateCategory}
                    className="flex-1 bg-royal-blue text-white py-3 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    تحديث
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Product Modal */}
      <AnimatePresence>
        {editingProduct && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 bg-bg-gray flex justify-between items-center">
                <h3 className="font-bold text-slate-800 text-lg">تعديل المنتج</h3>
                <button 
                  onClick={() => handleDeleteProduct(editingProduct.id)}
                  className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all"
                  title="حذف المنتج"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">اسم المنتج</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={editingProduct.name}
                      onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">السعر (ج.م)</label>
                    <input 
                      type="number" 
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({...editingProduct, price: parseFloat(e.target.value) || 0})}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">الفئة</label>
                    <select 
                      value={editingProduct.category}
                      onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none appearance-none"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">رابط الصورة</label>
                    <input 
                      type="text" 
                      value={editingProduct.image}
                      onChange={(e) => setEditingProduct({...editingProduct, image: e.target.value})}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none text-xs"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-400 mb-2 mr-1">الوصف</label>
                    <textarea 
                      value={editingProduct.description || ''}
                      onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                      className="w-full bg-bg-gray border-2 border-slate-100 rounded-2xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue transition-all outline-none text-xs h-20 resize-none"
                    />
                  </div>
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setEditingProduct(null)}
                    className="flex-1 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    إلغاء
                  </button>
                  <button 
                    onClick={handleUpdateProduct}
                    className="flex-1 bg-royal-blue text-white py-3 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                  >
                    تحديث المنتج
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick, badge }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void, badge?: number }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-3 p-3 w-full rounded-xl transition-all group relative ${
      active 
      ? 'bg-royal-blue text-white shadow-lg shadow-royal-blue/20' 
      : 'text-slate-500 hover:bg-ice-blue hover:text-royal-blue'
    }`}>
      <span className={active ? 'text-white' : 'text-slate-400 group-hover:text-royal-blue transition-colors'}>
        {icon}
      </span>
      <span className="hidden lg:block font-medium">{label}</span>
      {badge !== undefined && (
        <span className="absolute top-2 right-2 lg:right-auto lg:left-3 w-5 h-5 bg-amber-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-sm">
          {badge}
        </span>
      )}
    </button>
  );
}

function ProductCard({ product, onAdd, categories }: { product: Product, onAdd: () => void, categories: Category[], key?: string }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onAdd}
      className="bg-white rounded-2xl p-2 shadow-sm hover:shadow-lg transition-all cursor-pointer group relative overflow-hidden"
    >
      <div className="aspect-square rounded-xl overflow-hidden mb-2 bg-bg-gray">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
        />
      </div>
      
      <div className="space-y-0.5 min-w-0">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-bold text-slate-800 text-[11px] truncate leading-tight">{product.name}</h3>
          <span className="bg-ice-blue text-royal-blue text-[7px] font-bold px-1.5 py-0.5 rounded-md uppercase w-fit truncate">
            {categories.find(c => c.id === product.category)?.name || product.category}
          </span>
        </div>
        <p className="text-[9px] text-slate-400 line-clamp-1">{product.description || 'وصف المشروب'}</p>
        <div className="pt-1.5 flex justify-between items-center">
          <span className="text-royal-blue font-extrabold text-sm">{product.price.toFixed(2)} <span className="text-[9px] font-normal">ج.م</span></span>
          <div className="w-6 h-6 bg-bg-gray group-hover:bg-royal-blue group-hover:text-white rounded-lg flex items-center justify-center transition-colors">
            <Plus size={12} />
          </div>
        </div>
      </div>

      {/* Ripple/Click Effect Overlay */}
      <div className="absolute inset-0 bg-royal-blue/5 opacity-0 group-active:opacity-100 transition-opacity pointer-events-none"></div>
    </motion.div>
  );
}

function ReportsView({ orders, categories, products, storeSettings }: { orders: Order[], categories: Category[], products: Product[], storeSettings: StoreSettings }) {
  const [activeTab, setActiveTab] = useState<'stats' | 'orders' | 'daily'>('daily');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const getLocalDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };
  const [selectedDate, setSelectedDate] = useState(getLocalDate());

  const stats = useMemo(() => {
    const reportDate = new Date(selectedDate);
    reportDate.setHours(0, 0, 0, 0);
    const reportDateEnd = new Date(selectedDate);
    reportDateEnd.setHours(23, 59, 59, 999);
    const referenceTime = reportDateEnd.getTime();

    const filteredByDateOrders = orders.filter(o => o.timestamp >= reportDate.getTime() && o.timestamp <= reportDateEnd.getTime());

    // Daily Report Data (Flattened)
    const itemMap = new Map();
    filteredByDateOrders.forEach(o => {
      o.items.forEach(item => {
        const itemKey = item.id;
        if (!itemMap.has(itemKey)) {
          itemMap.set(itemKey, { name: item.name, qty: 0, total: 0 });
        }
        const itemData = itemMap.get(itemKey);
        itemData.qty += item.quantity;
        itemData.total += item.price * item.quantity;
      });
    });

    const dailyReportData = Array.from(itemMap.values()).sort((a, b) => b.total - a.total);

    const todayTotalRevenue = filteredByDateOrders.reduce((sum, o) => sum + o.total, 0);

    const sevenDaysAgo = referenceTime - (7 * 24 * 60 * 60 * 1000);
    const filteredOrders = orders.filter(o => o.timestamp >= sevenDaysAgo && o.timestamp <= referenceTime);

    // Daily Sales (Last 7 days from selectedDate)
    const dailyMap = new Map();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(referenceTime - (i * 24 * 60 * 60 * 1000));
      const key = d.toLocaleDateString('ar-EG', { weekday: 'short' });
      dailyMap.set(key, 0);
    }
    filteredOrders.forEach(o => {
      const key = new Date(o.timestamp).toLocaleDateString('ar-EG', { weekday: 'short' });
      if (dailyMap.has(key)) {
        dailyMap.set(key, dailyMap.get(key) + o.total);
      }
    });
    const dailySales = Array.from(dailyMap.entries()).map(([name, total]) => ({ name, total }));

    // Top Products (Based on filteredOrders - 7 days)
    const prodMap = new Map();
    filteredOrders.forEach(o => {
      o.items.forEach(item => {
        const current = prodMap.get(item.id) || { name: item.name, qty: 0, revenue: 0, image: item.image };
        prodMap.set(item.id, { 
          ...current,
          qty: current.qty + item.quantity,
          revenue: current.revenue + (item.price * item.quantity)
        });
      });
    });
    const topProducts = Array.from(prodMap.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // Order Type Stats (Based on filteredOrders - 7 days)
    let takeaway = 0;
    let table = 0;
    filteredOrders.forEach(o => {
      if (o.isTakeaway) takeaway++;
      else table++;
    });
    const orderTypeData = [
      { name: 'تاك أواى', value: takeaway },
      { name: 'طاولة', value: table }
    ].filter(d => d.value > 0);

    // Payment Method Stats (Based on filteredOrders - 7 days)
    const payMap = new Map();
    payMap.set('cash', 0);
    payMap.set('visa', 0);
    payMap.set('vodafone', 0);
    filteredOrders.forEach(o => {
      payMap.set(o.paymentMethod, (payMap.get(o.paymentMethod) || 0) + 1);
    });
    const paymentMethodData = [
      { name: 'كاش', value: payMap.get('cash'), color: '#34A853' },
      { name: 'فيزا', value: payMap.get('visa'), color: '#4285F4' },
      { name: 'فودافون كاش', value: payMap.get('vodafone'), color: '#EA4335' }
    ].filter(d => d.value > 0);

    // Monthly Sales (Last 30 days from selectedDate)
    const monthlyMap = new Map();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(referenceTime - (i * 24 * 60 * 60 * 1000));
      const key = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
      monthlyMap.set(key, 0);
    }
    const thirtyDaysAgo = referenceTime - (30 * 24 * 60 * 60 * 1000);
    orders.filter(o => o.timestamp >= thirtyDaysAgo && o.timestamp <= referenceTime).forEach(o => {
      const d = new Date(o.timestamp);
      const key = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
      if (monthlyMap.has(key)) {
        monthlyMap.set(key, monthlyMap.get(key) + o.total);
      }
    });
    const monthlySales = Array.from(monthlyMap.entries()).map(([name, total]) => ({ name, total }));

    // Summary cards show data for the SELECTED DAY
    const totalRevenue = todayTotalRevenue;
    const totalOrders = filteredByDateOrders.length;

    return { 
      dailySales, 
      topProducts, 
      monthlySales, 
      totalRevenue, 
      totalOrders, 
      paymentMethodData,
      dailyReportData,
      todayTotalRevenue,
      filteredByDateOrders
    };
  }, [orders, categories, selectedDate]);

  const handlePrintDailyReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const reportDateStr = new Date(selectedDate).toLocaleDateString('ar-EG', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const content = `
      <html dir="rtl">
        <head>
          <title>التقرير اليومي - ${reportDateStr}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px; }
            .header h1 { margin: 0; color: #0f172a; }
            .header p { color: #64748b; margin: 5px 0 0; }
            .category-section { margin-bottom: 30px; }
            .category-header { background: #f8fafc; padding: 10px 15px; border-radius: 8px; font-weight: bold; margin-bottom: 10px; display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
            th { text-align: right; padding: 12px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px; text-transform: uppercase; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
            .total-row { background: #f1f5f9; font-weight: bold; }
            .footer { margin-top: 50px; border-top: 2px solid #0f172a; padding-top: 20px; text-align: left; }
            .footer h2 { margin: 0; font-size: 24px; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>التقرير اليومي للمبيعات</h1>
            <p>${reportDateStr}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>الصنف</th>
                <th>الكمية</th>
                <th>الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              ${stats.dailyReportData.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.qty}</td>
                  <td>${item.total.toFixed(2)} ج.م</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <p>إجمالي مبيعات اليوم</p>
            <h2>${stats.todayTotalRevenue.toFixed(2)} ج.م</h2>
          </div>

          <script>
            window.onload = () => {
              window.print();
              window.onafterprint = () => window.close();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  const COLORS = ['#4285F4', '#34A853', '#FBBC05', '#EA4335', '#9C27B0', '#00BCD4'];

  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-bg-gray">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">تقارير المبيعات</h2>
          <p className="text-sm text-slate-400">تحليلات الأداء للفترة المختارة</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-1 rounded-2xl border border-slate-100 shadow-sm flex items-center px-3 gap-2">
            <span className="text-xs font-bold text-slate-400">التاريخ:</span>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent border-none text-sm font-bold text-royal-blue outline-none cursor-pointer"
            />
            <button 
              onClick={() => setSelectedDate(getLocalDate())}
              className="text-[10px] font-bold bg-ice-blue text-royal-blue px-2 py-1 rounded-lg hover:bg-royal-blue hover:text-white transition-all"
            >
              اليوم
            </button>
          </div>
          <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
            <button 
              onClick={() => setActiveTab('stats')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'stats' 
                ? 'bg-royal-blue text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              الإحصائيات
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'orders' 
                ? 'bg-royal-blue text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              سجل الطلبات
            </button>
            <button 
              onClick={() => setActiveTab('daily')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === 'daily' 
                ? 'bg-royal-blue text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              التقرير اليومي
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'stats' ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
            >
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <BarChart3 size={24} />
              </div>
              <p className="text-slate-400 text-sm mb-1">إيرادات اليوم المختار</p>
              <h3 className="text-2xl font-bold text-slate-800">{stats.totalRevenue.toFixed(2)} ج.م</h3>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100"
            >
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                <ClipboardList size={24} />
              </div>
              <p className="text-slate-400 text-sm mb-1">طلبات اليوم المختار</p>
              <h3 className="text-2xl font-bold text-slate-800">{stats.totalOrders} طلب</h3>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Daily Sales Chart */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-6">المبيعات اليومية</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.dailySales}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Line type="monotone" dataKey="total" stroke="#4285F4" strokeWidth={3} dot={{ r: 4, fill: '#4285F4' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800">الأكثر مبيعاً</h3>
                <span className="text-xs text-slate-400">حسب الكمية</span>
              </div>
              <div className="flex-1 space-y-6">
                {stats.topProducts.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 py-12">
                    <Package size={48} className="mb-4 opacity-20" />
                    <p className="text-sm font-medium">لا توجد بيانات متاحة</p>
                  </div>
                ) : (
                  stats.topProducts.map((product, index) => (
                    <div key={product.name} className="relative">
                      <div className="flex items-center gap-4 mb-2">
                        <div className="relative">
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-12 h-12 rounded-xl object-cover shadow-sm border border-slate-100"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-royal-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                            {index + 1}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-slate-800 text-sm truncate">{product.name}</h4>
                            <span className="text-xs font-bold text-royal-blue">{product.qty} قطعة</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-[10px] text-slate-400">إجمالي الإيرادات</p>
                            <p className="text-[10px] font-medium text-emerald-600">{product.revenue.toFixed(2)} ج.م</p>
                          </div>
                        </div>
                      </div>
                      <div className="w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${(product.qty / stats.topProducts[0].qty) * 100}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                          className="h-full bg-royal-blue rounded-full"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Monthly Sales Statement */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
              <h3 className="font-bold text-slate-800 mb-6">بيان المبيعات للشهر</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Bar dataKey="total" fill="#4285F4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Payment Method Distribution */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 lg:col-span-2">
              <h3 className="font-bold text-slate-800 mb-6">توزيع طرق الدفع</h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {stats.paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                {stats.paymentMethodData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
                    <span className="text-xs text-slate-600 font-medium">{entry.name} ({entry.value})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : activeTab === 'orders' ? (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-50 bg-bg-gray flex justify-between items-center">
            <h3 className="font-bold text-slate-800">سجل الطلبات لليوم المختار</h3>
            <span className="text-xs text-slate-400">{stats.filteredByDateOrders.length} طلب</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right" dir="rtl">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">رقم الطلب</th>
                  <th className="px-6 py-4">التاريخ والوقت</th>
                  <th className="px-6 py-4">النوع</th>
                  <th className="px-6 py-4">طريقة الدفع</th>
                  <th className="px-6 py-4">الأصناف</th>
                  <th className="px-6 py-4">الإجمالي</th>
                  <th className="px-6 py-4">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.filteredByDateOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">لا توجد طلبات مسجلة لهذا التاريخ</td>
                  </tr>
                ) : (
                  stats.filteredByDateOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-all group">
                      <td className="px-6 py-4 font-bold text-slate-800">#{order.id}</td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {new Date(order.timestamp).toLocaleString('ar-EG')}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                          order.isTakeaway 
                          ? 'bg-amber-50 text-amber-600' 
                          : 'bg-blue-50 text-blue-600'
                        }`}>
                          {order.isTakeaway ? 'تاك أواى' : `طاولة ${order.tableNumber}`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                          order.paymentMethod === 'cash' 
                          ? 'bg-emerald-50 text-emerald-600' 
                          : order.paymentMethod === 'visa'
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-red-50 text-red-600'
                        }`}>
                          {order.paymentMethod === 'cash' ? 'كاش' : order.paymentMethod === 'visa' ? 'فيزا' : 'فودافون'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-sm">
                        {order.items.length} أصناف
                      </td>
                      <td className="px-6 py-4 font-bold text-royal-blue">
                        {order.total.toFixed(2)} ج.م
                      </td>
                      <td className="px-6 py-4">
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="text-royal-blue hover:text-royal-blue-light font-bold text-xs"
                        >
                          عرض التفاصيل
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div>
              <h3 className="text-xl font-bold text-slate-800">ملخص المبيعات اليومية</h3>
              <p className="text-sm text-slate-400">{new Date(selectedDate).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <button 
              onClick={handlePrintDailyReport}
              className="flex items-center gap-2 bg-royal-blue text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-royal-blue/20 hover:scale-105 transition-all"
            >
              <History size={20} />
              طباعة التقرير
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {stats.dailyReportData.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                <Package size={64} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">لا توجد مبيعات مسجلة لهذا التاريخ حتى الآن</p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-right" dir="rtl">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="px-6 py-4 font-medium">الصنف</th>
                        <th className="px-6 py-4 font-medium">الكمية المباعة</th>
                        <th className="px-6 py-4 font-medium text-left">إجمالي الإيراد</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {stats.dailyReportData.map((item: any) => (
                        <tr key={item.name} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-700">{item.name}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-slate-600 font-medium">{item.qty}</span>
                          </td>
                          <td className="px-6 py-4 text-left">
                            <span className="font-bold text-emerald-600">{item.total.toFixed(2)} ج.م</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {stats.dailyReportData.length > 0 && (
            <div className="bg-royal-blue p-8 rounded-3xl shadow-xl shadow-royal-blue/20 text-white flex justify-between items-center">
              <div>
                <p className="text-royal-blue-light text-sm font-medium mb-1">إجمالي مبيعات اليوم المختار</p>
                <h2 className="text-4xl font-black">{stats.todayTotalRevenue.toFixed(2)} <span className="text-lg font-normal">ج.م</span></h2>
              </div>
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                <BarChart3 size={32} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Order Details Modal (Internal to Reports) */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-bg-gray">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">تفاصيل الطلب #{selectedOrder.id}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-xs text-slate-400">
                      {new Date(selectedOrder.timestamp).toLocaleString('ar-EG')}
                    </p>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <p className="text-xs font-bold text-royal-blue">
                      {selectedOrder.isTakeaway ? 'تاك أواى' : `طاولة ${selectedOrder.tableNumber}`}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:bg-white rounded-xl transition-all"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <div className="space-y-4">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-bg-gray rounded-2xl border border-slate-50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-bold text-royal-blue shadow-sm">
                          x{item.quantity}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{item.name}</p>
                          <p className="text-[10px] text-slate-400">{item.price.toFixed(2)} ج.م للواحد</p>
                        </div>
                      </div>
                      <p className="font-bold text-slate-800">{(item.price * item.quantity).toFixed(2)} ج.م</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-bg-gray border-t border-slate-100 space-y-3">
                <div className="flex justify-between text-slate-500 text-sm">
                  <span>المجموع الفرعي</span>
                  <span>{(selectedOrder.total - selectedOrder.tax).toFixed(2)} ج.م</span>
                </div>
                <div className="flex justify-between text-slate-500 text-sm">
                  <span>الضريبة (14%)</span>
                  <span>{selectedOrder.tax.toFixed(2)} ج.م</span>
                </div>
                <div className="flex justify-between text-slate-500 text-sm">
                  <span>طريقة الدفع</span>
                  <span className="font-bold text-royal-blue">
                    {selectedOrder.paymentMethod === 'cash' ? 'كاش' : selectedOrder.paymentMethod === 'visa' ? 'فيزا' : 'فودافون'}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-slate-800 text-xl pt-3 border-t border-slate-200">
                  <span>الإجمالي</span>
                  <span>{selectedOrder.total.toFixed(2)} ج.م</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SettingsView({ 
  storeSettings, 
  setStoreSettings, 
  users, 
  setUsers, 
  currentUser,
  products,
  setProducts,
  categories,
  setCategories,
  orders,
  setOrders,
  setSuspendedOrders
}: { 
  storeSettings: StoreSettings, 
  setStoreSettings: (s: StoreSettings) => void,
  users: UserType[],
  setUsers: (u: UserType[]) => void,
  currentUser: UserType,
  products: Product[],
  setProducts: (p: Product[]) => void,
  categories: Category[],
  setCategories: (c: Category[]) => void,
  orders: Order[],
  setOrders: (o: Order[]) => void,
  setSuspendedOrders: (s: SuspendedOrder[]) => void
}) {
  const [activeTab, setActiveTab] = useState<'store' | 'users'>('store');
  const [tempStore, setTempStore] = useState<StoreSettings>(storeSettings);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [newUser, setNewUser] = useState<Partial<UserType>>({ role: 'staff', permissions: ['pos'] });
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  const handleClearAllData = () => {
    setProducts([]);
    setCategories([]);
    setOrders([]);
    setSuspendedOrders([]);
    // Reset store settings to default
    const defaultStore = {
      name: 'رويال بريسيجين',
      address: 'القاهرة، مصر',
      phone: '0123456789',
      taxRate: 14,
      currency: 'ج.م'
    };
    setStoreSettings(defaultStore);
    setTempStore(defaultStore);
    
    // Keep only the current user if they are an admin, or reset to default admin
    const currentAdmin = users.find(u => u.role === 'admin') || currentUser;
    setUsers([currentAdmin]);
    
    setIsConfirmingClear(false);
    alert('تم مسح جميع البيانات بنجاح');
  };

  const handleSaveStore = () => {
    setStoreSettings(tempStore);
    alert('تم حفظ بيانات المتجر بنجاح');
  };

  const handleBackup = () => {
    const data = {
      products,
      categories,
      orders,
      users,
      storeSettings,
      backupDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `royal_precision_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRestoreBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.products && data.categories && data.storeSettings) {
          setProducts(data.products);
          setCategories(data.categories);
          setOrders(data.orders || []);
          setUsers(data.users || []);
          setStoreSettings(data.storeSettings);
          setTempStore(data.storeSettings);
          alert('تم استعادة النسخة الاحتياطية بنجاح');
        } else {
          alert('ملف النسخة الاحتياطية غير صالح');
        }
      } catch (error) {
        console.error('Error restoring backup:', error);
        alert('حدث خطأ أثناء استعادة النسخة الاحتياطية');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleAddUser = () => {
    if (newUser.name && newUser.username) {
      const user: UserType = {
        id: Math.random().toString(36).substr(2, 9),
        name: newUser.name,
        username: newUser.username,
        role: newUser.role as 'admin' | 'staff',
        password: newUser.password || '123456',
        permissions: newUser.permissions || ['pos']
      };
      setUsers([...users, user]);
      setIsAddingUser(false);
      setNewUser({ role: 'staff', permissions: ['pos'] });
    }
  };

  const handleUpdateUser = () => {
    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? editingUser : u));
      setEditingUser(null);
      alert('تم تحديث بيانات المستخدم بنجاح');
    }
  };

  const togglePermission = (userId: string, permission: string) => {
    setUsers(users.map(u => {
      if (u.id === userId) {
        const newPermissions = u.permissions.includes(permission)
          ? u.permissions.filter(p => p !== permission)
          : [...u.permissions, permission];
        return { ...u, permissions: newPermissions };
      }
      return u;
    }));
  };

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-bg-gray">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">الإعدادات</h2>
          <p className="text-sm text-slate-400">إدارة المتجر والحسابات والصلاحيات</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
          <button 
            onClick={() => setActiveTab('store')}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
              activeTab === 'store' 
              ? 'bg-royal-blue text-white shadow-md' 
              : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Store size={18} />
            بيانات المتجر
          </button>
          {isAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('users')}
                className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${
                  activeTab === 'users' 
                  ? 'bg-royal-blue text-white shadow-md' 
                  : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Users size={18} />
                إدارة الحسابات
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'store' && (
          <motion.div 
            key="store"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-2xl"
          >
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
              <div className="w-10 h-10 bg-ice-blue text-royal-blue rounded-xl flex items-center justify-center">
                <Store size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">بيانات المتجر الأساسية</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">اسم المتجر</label>
                <input 
                  type="text" 
                  value={tempStore.name}
                  onChange={e => setTempStore({...tempStore, name: e.target.value})}
                  className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">رقم الهاتف</label>
                <input 
                  type="text" 
                  value={tempStore.phone}
                  onChange={e => setTempStore({...tempStore, phone: e.target.value})}
                  className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-bold text-slate-600">العنوان</label>
                <input 
                  type="text" 
                  value={tempStore.address}
                  onChange={e => setTempStore({...tempStore, address: e.target.value})}
                  className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">نسبة الضريبة (%)</label>
                <input 
                  type="number" 
                  value={tempStore.taxRate}
                  onChange={e => setTempStore({...tempStore, taxRate: Number(e.target.value)})}
                  className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-600">العملة</label>
                <input 
                  type="text" 
                  value={tempStore.currency}
                  onChange={e => setTempStore({...tempStore, currency: e.target.value})}
                  className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                />
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <div className="flex gap-3">
                  <button 
                    onClick={handleBackup}
                    className="bg-amber-500 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all"
                  >
                    <Save size={20} />
                    نسخة احتياطية للبيانات
                  </button>
                  <label className="bg-emerald-500 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-all cursor-pointer">
                    <Upload size={20} />
                    استعادة نسخة احتياطية
                    <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
                  </label>
                </div>
                <button 
                  onClick={handleSaveStore}
                  className="bg-royal-blue text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
                >
                  <Save size={20} />
                  حفظ التغييرات
                </button>
              </div>

              <div className="pt-6 border-t border-slate-100">
                {!isConfirmingClear ? (
                  <button 
                    onClick={() => setIsConfirmingClear(true)}
                    className="bg-red-50 text-red-500 px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-100 transition-all border border-red-100"
                  >
                    <Trash2 size={20} />
                    مسح جميع البيانات
                  </button>
                ) : (
                  <div className="bg-red-50 p-6 rounded-2xl border border-red-100 flex flex-col gap-4">
                    <p className="text-red-600 font-bold text-sm">هل أنت متأكد من مسح جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه.</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={handleClearAllData}
                        className="bg-red-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-red-600 transition-all"
                      >
                        نعم، امسح كل شيء
                      </button>
                      <button 
                        onClick={() => setIsConfirmingClear(false)}
                        className="bg-white text-slate-600 px-6 py-2 rounded-xl font-bold border border-slate-200 hover:bg-slate-50 transition-all"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'users' && isAdmin && (
          <motion.div 
            key="users"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-800">المستخدمين المسجلين</h3>
              <button 
                onClick={() => setIsAddingUser(true)}
                className="bg-royal-blue text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-royal-blue/20 hover:bg-royal-blue-light transition-all"
              >
                <Plus size={20} />
                إضافة مستخدم جديد
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map(user => (
                <div 
                  key={user.id} 
                  onClick={() => setEditingUser({...user})}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 cursor-pointer hover:border-royal-blue/30 transition-all group"
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${user.role === 'admin' ? 'bg-royal-blue text-white' : 'bg-ice-blue text-royal-blue'}`}>
                    {user.role === 'admin' ? <Shield size={28} /> : <User size={28} />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-800">{user.name}</h4>
                    <p className="text-xs text-slate-400">@{user.username}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                        {user.role === 'admin' ? 'مدير نظام' : 'موظف'}
                      </span>
                    </div>
                  </div>
                  <div className="text-slate-300 group-hover:text-royal-blue transition-colors">
                    <Edit3 size={18} />
                  </div>
                </div>
              ))}
            </div>

            {isAddingUser && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl"
                >
                  <h3 className="text-2xl font-bold text-slate-800 mb-6">إضافة مستخدم جديد</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">الاسم الكامل</label>
                      <input 
                        type="text" 
                        onChange={e => setNewUser({...newUser, name: e.target.value})}
                        className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">اسم المستخدم</label>
                      <input 
                        type="text" 
                        onChange={e => setNewUser({...newUser, username: e.target.value})}
                        className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">الرقم السري</label>
                      <input 
                        type="password" 
                        onChange={e => setNewUser({...newUser, password: e.target.value})}
                        className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                        placeholder="123456"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-600">الدور</label>
                      <select 
                        onChange={e => setNewUser({...newUser, role: e.target.value as any})}
                        className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                      >
                        <option value="staff">موظف</option>
                        <option value="admin">مدير نظام</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={handleAddUser}
                      className="flex-1 bg-royal-blue text-white py-4 rounded-2xl font-bold hover:bg-royal-blue-light transition-all shadow-lg shadow-royal-blue/20"
                    >
                      إضافة
                    </button>
                    <button 
                      onClick={() => setIsAddingUser(false)}
                      className="flex-1 bg-bg-gray text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      إلغاء
                    </button>
                  </div>
                </motion.div>
              </div>
            )}

            {editingUser && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 overflow-y-auto">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-[32px] p-8 w-full max-w-lg shadow-2xl my-8"
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-slate-800">تعديل بيانات المستخدم</h3>
                    <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-red-500 transition-colors">
                      <XCircle size={24} />
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-600">الاسم الكامل</label>
                        <input 
                          type="text" 
                          value={editingUser.name}
                          onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                          className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-600">اسم المستخدم</label>
                        <input 
                          type="text" 
                          value={editingUser.username}
                          onChange={e => setEditingUser({...editingUser, username: e.target.value})}
                          className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-600">الرقم السري الجديد</label>
                        <div className="relative">
                          <input 
                            type="password" 
                            value={editingUser.password || ''}
                            onChange={e => setEditingUser({...editingUser, password: e.target.value})}
                            className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                            placeholder="اتركه فارغاً لعدم التغيير"
                          />
                          <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-slate-600">الدور</label>
                        <select 
                          value={editingUser.role}
                          onChange={e => setEditingUser({...editingUser, role: e.target.value as any})}
                          className="w-full bg-bg-gray border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-royal-blue/20 outline-none text-sm"
                        >
                          <option value="staff">موظف</option>
                          <option value="admin">مدير نظام</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <h4 className="font-bold text-slate-700 text-sm flex items-center gap-2">
                        <Shield size={16} className="text-royal-blue" />
                        الصلاحيات
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'pos', label: 'نقطة البيع (POS)' },
                          { id: 'reports', label: 'التقارير' },
                          { id: 'products', label: 'المنتجات' },
                          { id: 'settings', label: 'الإعدادات' }
                        ].map(perm => (
                          <div 
                            key={perm.id}
                            onClick={() => {
                              const newPerms = editingUser.permissions.includes(perm.id)
                                ? editingUser.permissions.filter(p => p !== perm.id)
                                : [...editingUser.permissions, perm.id];
                              setEditingUser({...editingUser, permissions: newPerms});
                            }}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                              editingUser.permissions.includes(perm.id) || editingUser.permissions.includes('all')
                              ? 'bg-royal-blue/5 border-royal-blue text-royal-blue' 
                              : 'bg-white border-slate-100 text-slate-400 hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-xs font-bold">{perm.label}</span>
                            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              editingUser.permissions.includes(perm.id) || editingUser.permissions.includes('all')
                              ? 'border-royal-blue bg-royal-blue' 
                              : 'border-slate-200'
                            }`}>
                              {(editingUser.permissions.includes(perm.id) || editingUser.permissions.includes('all')) && (
                                <div className="w-1.5 h-1.5 bg-white rounded-full" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={handleUpdateUser}
                      className="flex-1 bg-royal-blue text-white py-4 rounded-2xl font-bold hover:bg-royal-blue-light transition-all shadow-lg shadow-royal-blue/20 flex items-center justify-center gap-2"
                    >
                      <Save size={20} />
                      حفظ التعديلات
                    </button>
                    <button 
                      onClick={() => setEditingUser(null)}
                      className="flex-1 bg-bg-gray text-slate-500 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      إلغاء
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'permissions' && isAdmin && (
          <motion.div 
            key="permissions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden"
          >
            <table className="w-full text-right">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-8 py-6">المستخدم</th>
                  <th className="px-8 py-6">نقطة البيع (POS)</th>
                  <th className="px-8 py-6">التقارير</th>
                  <th className="px-8 py-6">المنتجات</th>
                  <th className="px-8 py-6">الإعدادات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map(user => (
                  <tr 
                    key={user.id} 
                    onClick={() => setEditingUser({...user})}
                    className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-ice-blue text-royal-blue rounded-lg flex items-center justify-center font-bold text-xs">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{user.name}</p>
                          <p className="text-[10px] text-slate-400">{user.role === 'admin' ? 'مدير نظام' : 'موظف'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <PermissionToggle 
                        active={user.permissions.includes('pos') || user.permissions.includes('all')} 
                        disabled={user.role === 'admin'}
                        onClick={() => togglePermission(user.id, 'pos')}
                      />
                    </td>
                    <td className="px-8 py-6">
                      <PermissionToggle 
                        active={user.permissions.includes('reports') || user.permissions.includes('all')} 
                        disabled={user.role === 'admin'}
                        onClick={() => togglePermission(user.id, 'reports')}
                      />
                    </td>
                    <td className="px-8 py-6">
                      <PermissionToggle 
                        active={user.permissions.includes('products') || user.permissions.includes('all')} 
                        disabled={user.role === 'admin'}
                        onClick={() => togglePermission(user.id, 'products')}
                      />
                    </td>
                    <td className="px-8 py-6">
                      <PermissionToggle 
                        active={user.permissions.includes('settings') || user.permissions.includes('all')} 
                        disabled={user.role === 'admin'}
                        onClick={() => togglePermission(user.id, 'settings')}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PermissionToggle({ active, disabled, onClick }: { active: boolean, disabled: boolean, onClick: () => void }) {
  return (
    <div className="flex items-center">
      <button 
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className={`w-12 h-6 rounded-full transition-all relative ${active ? 'bg-royal-blue' : 'bg-slate-200'} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm ${active ? 'left-1' : 'left-7'}`} />
      </button>
    </div>
  );
}

function LoginView({ users, onLogin }: { users: UserType[], onLogin: (user: UserType) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-bg-gray p-4" dir="rtl">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-[40px] shadow-2xl shadow-royal-blue/10 p-10"
      >
        <div className="flex flex-col items-center mb-10">
          <div className="w-20 h-20 bg-royal-blue rounded-3xl flex items-center justify-center shadow-xl shadow-royal-blue/20 mb-6">
            <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-2">رويال بريسيجين</h1>
          <p className="text-slate-400 font-medium">نظام إدارة المبيعات الذكي</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 mr-2">اسم المستخدم</label>
            <div className="relative">
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-bg-gray border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-royal-blue/20 outline-none text-slate-700 font-medium transition-all text-right"
                placeholder="أدخل اسم المستخدم"
                required
              />
              <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-600 mr-2">كلمة المرور</label>
            <div className="relative">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg-gray border-none rounded-2xl py-4 px-6 focus:ring-2 focus:ring-royal-blue/20 outline-none text-slate-700 font-medium transition-all text-right"
                placeholder="••••••••"
                required
              />
              <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
            </div>
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-red-500 text-sm font-bold text-center bg-red-50 py-3 rounded-xl"
            >
              {error}
            </motion.p>
          )}

          <button 
            type="submit"
            className="w-full bg-royal-blue text-white py-5 rounded-2xl font-black text-lg hover:bg-royal-blue-light transition-all shadow-xl shadow-royal-blue/20 active:scale-[0.98]"
          >
            تسجيل الدخول
          </button>
        </form>
      </motion.div>
    </div>
  );
}
