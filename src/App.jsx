import { Employees } from './Login.jsx';
import React, { useState, useEffect } from 'react';
import { api } from './services.js';
import { Clock, Utensils, CheckCircle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';

export default function Dashboard({user, onLogout}) {
  const admin = user.role === "ADMIN";
  const kitchen = user.role === "COZINHA";
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [apiError, setApiError] = useState('');
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', image: '' });
  const [customers, setCustomers] = useState([]);
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '', address: '' });
  const [activeTab, setActiveTab] = useState(kitchen ? 'kitchen' : 'menu'); // 'menu' ou 'kitchen'
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const fallbackMenuItems = [
    { 
      id: 1, 
      name: 'Monstro X-Flash', 
      price: 28.90, 
      desc: 'Hambúrguer artesanal 180g, queijo duplo, bacon crocante, salada e molho especial.',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60'
    },
    { 
      id: 2, 
      name: 'Combo Super Flash', 
      price: 34.90, 
      desc: 'X-Flash + Batata Rústica Pequena + Refrigerante Lata.',
      image: 'https://images.unsplash.com/photo-1610614819513-58e34989848b?w=500&auto=format&fit=crop&q=60'
    },
    { 
      id: 3, 
      name: 'Batata Rústica Suprema', 
      price: 18.50, 
      desc: 'Batatas rústicas fritas com cheddar cremoso e bacon em cubos.',
      image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop&q=60'
    },
    { 
      id: 4, 
      name: 'Milkshake de Morango', 
      price: 14.00, 
      desc: 'Milkshake cremoso de 400ml com calda de morango artesanal.',
      image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&auto=format&fit=crop&q=60'
    }
  ];

  const menuItems = products.length ? products : fallbackMenuItems;

  // Buscar pedidos do backend
  const fetchOrders = async () => {
    try { setOrders(await api.getOrders()); setApiError(''); }
    catch (err) { console.error(err); setApiError(err.message); }
  };

  const fetchCustomers = async () => {
    try { setCustomers(await api.getCustomers()); }
    catch (err) { console.error(err); setApiError(err.message); }
  };

  const fetchProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
      setApiError('');
    } catch (err) {
      console.error(err); setProducts([]); setApiError(err.message);
    }
  };

  useEffect(() => {
    fetchOrders();
    if (!kitchen) { fetchProducts(); fetchCustomers(); }
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  // Adicionar item ao carrinho
  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  // Enviar novo pedido
  const handleSendOrder = async (e) => {
    e.preventDefault();

    if (!customerName.trim()) {
      alert('Por favor, digite seu nome.');
      return;
    }

    if (cart.length === 0) {
      alert('Adicione ao menos um item ao carrinho!');
      return;
    }

    const itemsSummary = cart.map(i => i.name).join(', ');
    const total = cart.reduce((acc, i) => acc + i.price, 0);

    const newOrder = { customer: customerName, phone: customerPhone, address: customerAddress, items: itemsSummary, total };

    try {
      await api.createOrder(newOrder);
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerAddress('');
        await fetchOrders();
        alert('Pedido enviado com sucesso!');
    } catch (err) {
      console.error('Erro ao enviar pedido:', err);
      alert(err.message || 'Não foi possível enviar o pedido.');
    }
  };

  // Mover status do pedido
  const moveOrderStatus = async (id, newStatus) => {
    try { await api.updateOrderStatus(id, newStatus); await fetchOrders(); }
    catch (err) { alert(err.message); }
  };

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    try {
      await api.createProduct({ ...productForm, price: Number(productForm.price) });
      setProductForm({ name: '', description: '', price: '', image: '' });
      await fetchProducts();
      alert('Produto cadastrado com sucesso!');
    } catch (err) { alert(err.message); }
  };

  const handleCreateCustomer = async (event) => {
    event.preventDefault();
    try {
      await api.createCustomer(customerForm);
      setCustomerForm({ name: '', phone: '', address: '' });
      await fetchCustomers();
      alert('Cliente cadastrado com sucesso!');
    } catch (err) { alert(err.message); }
  };

  const handleDeleteCustomer = async (customer) => {
    const confirmed = window.confirm(`Tem certeza que deseja excluir o cliente ${customer.name}? Esta ação não poderá ser desfeita.`);
    if (!confirmed) return;
    try {
      await api.deleteCustomer(customer.id);
      await fetchCustomers();
      alert('Cliente excluído com sucesso!');
    } catch (err) { alert(err.message); }
  };

  const handleDeleteDeliveredOrder = async (order) => {
    const confirmed = window.confirm(`Excluir o pedido #${String(order.id).slice(0, 5)} de ${order.customer} do histórico? Esta ação não poderá ser desfeita.`);
    if (!confirmed) return;
    try {
      await api.deleteOrder(order.id);
      await fetchOrders();
      alert('Pedido removido do histórico com sucesso!');
    } catch (err) { alert(err.message); }
  };

  const handleDeactivateProduct = async (id) => {
    if (!window.confirm('Deseja desativar este produto?')) return;
    try { await api.deactivateProduct(id); await fetchProducts(); }
    catch (err) { alert(err.message); }
  };

  return (
    <div className="flash-dashboard min-h-screen bg-amber-50 text-slate-800">
      {/* Cabeçalho */}
      <header className="bg-red-600 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="flash-header max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black italic tracking-wider flex items-center gap-2">
              <Utensils className="w-8 h-8 text-amber-300" />
              FLASH-LANCHES
            </h1>
            <p className="text-xs text-amber-200 font-medium">O lanche mais rápido da cidade!</p>
          </div>
          <div className="flash-nav flex gap-2 flex-wrap">
            {!kitchen && <button
              onClick={() => setActiveTab('menu')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'menu' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              Cardápio
            </button>}
            {admin && <button
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'products' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              Produtos
            </button>}
            {!kitchen && <button
              onClick={() => setActiveTab('customers')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'customers' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              Clientes
            </button>}
            <button
              onClick={() => setActiveTab('kitchen')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'kitchen' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              👨‍🍳 Cozinha
            </button>
            {admin && <button onClick={() => setActiveTab("users")} className="px-4 py-2 rounded-xl bg-red-700 font-bold">Funcionários</button>}
            <button onClick={onLogout} className="px-4 py-2 rounded-xl bg-red-950 font-bold">Sair</button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto p-4 md:p-6">
        {apiError && <div role="alert" className="mb-4 rounded-lg bg-red-100 border border-red-300 p-3 text-sm text-red-800">{apiError}</div>}
        {activeTab === 'users' ? <Employees currentUser={user} /> : activeTab === 'customers' ? (
          <section className="space-y-6">
            <div className="bg-white rounded-2xl p-5 shadow">
              <h2 className="text-xl font-black text-red-700 mb-4">CADASTRO DE CLIENTES</h2>
              <form onSubmit={handleCreateCustomer} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input required placeholder="Nome do cliente" value={customerForm.name} onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })} className="border rounded-lg p-3" />
                <input required type="tel" placeholder="Telefone / WhatsApp" value={customerForm.phone} onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })} className="border rounded-lg p-3" />
                <input placeholder="Endereço (opcional)" value={customerForm.address} onChange={e => setCustomerForm({ ...customerForm, address: e.target.value })} className="border rounded-lg p-3" />
                <button className="md:col-span-3 bg-red-600 hover:bg-red-700 text-white rounded-lg p-3 font-bold">Cadastrar cliente</button>
              </form>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow">
              <h3 className="font-bold mb-3">Clientes cadastrados ({customers.length})</h3>
              {customers.length === 0 ? <p className="text-sm text-slate-500">Nenhum cliente cadastrado.</p> : customers.map(customer => (
                <div key={customer.id} className="border-b py-3 flex flex-wrap items-center justify-between gap-3">
                  <div><strong>{customer.name}</strong><p className="text-sm text-slate-600">{customer.phone} {customer.address ? `— ${customer.address}` : ''}</p></div>
                  <button disabled={!admin} type="button" onClick={() => handleDeleteCustomer(customer)} aria-label={`Excluir cliente ${customer.name}`} title="Excluir cliente" className="inline-flex items-center gap-2 rounded-lg bg-red-100 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-200">
                    <Trash2 className="h-4 w-4" /> Excluir
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : activeTab === 'products' ? (
          <section className="space-y-6">
            <div className="bg-white rounded-2xl p-5 shadow">
              <h2 className="text-xl font-black text-red-700 mb-4">GERENCIAR PRODUTOS</h2>
              <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input required placeholder="Nome do produto" value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} className="border rounded-lg p-3" />
                <input required type="number" min="0.01" step="0.01" placeholder="Preço (R$)" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: e.target.value })} className="border rounded-lg p-3" />
                <input placeholder="Descrição" value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} className="border rounded-lg p-3" />
                <input type="url" placeholder="URL da imagem (opcional)" value={productForm.image} onChange={e => setProductForm({ ...productForm, image: e.target.value })} className="border rounded-lg p-3" />
                <button className="md:col-span-2 bg-red-600 hover:bg-red-700 text-white rounded-lg p-3 font-bold">Cadastrar produto</button>
              </form>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map(product => <article key={product.id} className="bg-white rounded-xl p-4 shadow flex justify-between gap-3"><div><h3 className="font-bold">{product.name}</h3><p className="text-sm text-slate-500">{product.description}</p><strong className="text-red-600">R$ {Number(product.price).toFixed(2)}</strong></div>{product.id && <button onClick={() => handleDeactivateProduct(product.id)} className="text-xs text-red-700 font-bold">Desativar</button>}</article>)}
            </div>
          </section>
        ) : activeTab === 'menu' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lista de Produtos */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-black text-red-700 border-b-2 border-red-200 pb-2">CARDÁPIO RELÂMPAGO</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {menuItems.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden flex flex-col justify-between">
                    <img 
                      src={item.image || 'https://placehold.co/600x400?text=Flash-Lanches'} 
                      alt={item.name} 
                      className="w-full h-36 object-cover" 
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-extrabold text-slate-800">{item.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{item.description || item.desc}</p>
                      </div>
                      <div className="mt-4 flex justify-between items-center pt-2 border-t">
                        <span className="font-black text-red-600">R$ {item.price.toFixed(2)}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="bg-amber-400 hover:bg-amber-500 text-red-950 px-3 py-1.5 rounded-lg text-xs font-black transition shadow"
                        >
                          + Adicionar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Carrinho de Compras */}
            <div className="bg-white p-5 rounded-2xl shadow-md border border-amber-200 h-fit">
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-4 border-b pb-2">
                <ShoppingBag className="w-5 h-5 text-red-600" />
                Seu Pedido
              </h2>

              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Seu carrinho está vazio</p>
              ) : (
                <form onSubmit={handleSendOrder} className="space-y-4">
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {cart.map((item, index) => (
                      <div key={index} className="flex justify-between text-xs font-bold border-b pb-1">
                        <span>{item.name}</span>
                        <span className="text-red-600">R$ {item.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t">
                    <div className="flex justify-between font-black text-sm">
                      <span>Total:</span>
                      <span className="text-red-600">R$ {cart.reduce((a, b) => a + b.price, 0).toFixed(2)}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Seu Nome</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-500"
                      placeholder="Ex: João Silva"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Telefone / WhatsApp</label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-500"
                      placeholder="(86) 99999-9999"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Endereço de Entrega</label>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-red-500"
                      placeholder="Rua, Número e Bairro"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm py-3 rounded-xl transition shadow"
                  >
                    Enviar Pedido
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Kanban Board da Cozinha */
          <div>
            <div className="bg-red-600 text-white p-4 rounded-2xl mb-6 shadow-md border-b-4 border-amber-400">
              <h2 className="text-2xl font-black uppercase">Painel de Pedidos da Cozinha 👨‍🍳</h2>
              <p className="text-xs text-amber-200">Gerencie a preparação dos lanches em tempo real</p>
            </div>

            <div className="flash-kitchen grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* 1. Pendentes */}
              <div className="bg-amber-100 p-4 rounded-2xl border-2 border-amber-300">
                <div className="flex items-center gap-2 mb-4 text-amber-900 font-black text-lg border-b-2 border-amber-300 pb-2">
                  <Clock className="w-6 h-6 text-amber-600" />
                  <h3>1. PENDENTES</h3>
                </div>
                {orders.filter(o => o.status === 'pendente').map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-8 border-amber-500">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-amber-600">#{String(order.id).slice(0, 5)}</span>
                      <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">{order.customer}</span>
                    </div>
                    {order.address && (
                      <p className="text-xs text-slate-500 mt-1">📍 {order.address}</p>
                    )}
                    <p className="text-sm font-bold text-slate-800 mt-2">{order.items}</p>
                    <div className="mt-4 flex justify-between items-center pt-2 border-t">
                      <span className="font-extrabold text-sm text-red-600">R$ {Number(order.total).toFixed(2)}</span>
                      <button
                        disabled={!admin && !kitchen}
                        onClick={() => moveOrderStatus(order.id, 'preparacao')}
                        className="bg-amber-400 hover:bg-amber-500 text-red-900 font-extrabold text-xs px-3 py-2 rounded-lg flex items-center gap-1 transition shadow"
                      >
                        Preparar <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 2. Em Preparação */}
              <div className="bg-orange-100 p-4 rounded-2xl border-2 border-orange-300">
                <div className="flex items-center gap-2 mb-4 text-orange-900 font-black text-lg border-b-2 border-orange-300 pb-2">
                  <Utensils className="w-6 h-6 text-orange-600" />
                  <h3>2. EM PREPARAÇÃO</h3>
                </div>
                {orders.filter(o => o.status === 'preparacao').map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-8 border-orange-500">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-orange-600">#{String(order.id).slice(0, 5)}</span>
                      <span className="text-xs bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full">{order.customer}</span>
                    </div>
                    {order.address && (
                      <p className="text-xs text-slate-500 mt-1">📍 {order.address}</p>
                    )}
                    <p className="text-sm font-bold text-slate-800 mt-2">{order.items}</p>
                    <div className="mt-4 flex justify-between items-center pt-2 border-t">
                      <span className="font-extrabold text-sm text-red-600">R$ {Number(order.total).toFixed(2)}</span>
                      <button
                        disabled={!admin && !kitchen}
                        onClick={() => moveOrderStatus(order.id, 'concluido')}
                        className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold text-xs px-3 py-2 rounded-lg flex items-center gap-1 transition shadow"
                      >
                        Concluir <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 3. Prontos */}
              <div className="bg-green-100 p-4 rounded-2xl border-2 border-green-300">
                <div className="flex items-center gap-2 mb-4 text-green-900 font-black text-lg border-b-2 border-green-300 pb-2">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <h3>3. PRONTOS</h3>
                </div>
                {orders.filter(o => o.status === 'concluido').map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-8 border-green-500">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-green-600">#{String(order.id).slice(0, 5)}</span>
                      <span className="text-xs bg-green-100 text-green-800 font-bold px-2 py-0.5 rounded-full">{order.customer}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-800 mt-2">{order.items}</p>
                    <div className="mt-4 pt-2 border-t flex justify-end">
                      <button
                        disabled={!admin && !kitchen}
                        onClick={() => moveOrderStatus(order.id, 'entregue')}
                        className="bg-green-600 hover:bg-green-700 text-white font-black text-xs px-3 py-2 rounded-lg transition shadow flex items-center gap-1"
                      >
                        Marcar como Entregue ✓
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. Entregues */}
              <div className="bg-slate-200 p-4 rounded-2xl border-2 border-slate-300">
                <div className="flex items-center gap-2 mb-4 text-slate-700 font-black text-lg border-b-2 border-slate-300 pb-2">
                  <CheckCircle className="w-6 h-6 text-slate-500" />
                  <h3>4. ENTREGUES</h3>
                </div>
                {orders.filter(o => o.status === 'entregue').map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-4 border-l-8 border-slate-400 opacity-60">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-slate-500">#{String(order.id).slice(0, 5)}</span>
                      <span className="text-xs bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded-full">{order.customer}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-700 mt-2">{order.items}</p>
                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                      <span className="text-xs font-extrabold text-slate-500 uppercase">Finalizado</span>
                      <button
                        type="button"
                        disabled={!admin}
                        onClick={() => handleDeleteDeliveredOrder(order)}
                        aria-label={`Excluir pedido ${String(order.id).slice(0, 5)}`}
                        title="Excluir pedido entregue"
                        className="inline-flex items-center gap-2 rounded-lg bg-red-100 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-200"
                      >
                        <Trash2 className="h-4 w-4" /> Excluir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}