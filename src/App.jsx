import React, { useState, useEffect } from 'react';
import { Clock, Utensils, CheckCircle, ArrowRight, ShoppingBag } from 'lucide-react';

export default function App() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' ou 'kitchen'
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  const menuItems = [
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

  // Buscar pedidos do backend
  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:3000/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Erro ao buscar pedidos:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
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

    // Formata o cliente para incluir o telefone se for informado
    const customerFormatted = customerPhone 
      ? `${customerName} (Tel: ${customerPhone})` 
      : customerName;

    const newOrder = {
      customer: customerFormatted,
      address: customerAddress,
      items: itemsSummary,
      total: total,
      status: 'pendente'
    };

    try {
      const res = await fetch('http://localhost:3000/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });

      if (res.ok) {
        setCart([]);
        setCustomerName('');
        setCustomerPhone('');
        setCustomerAddress('');
        await fetchOrders();
        alert('Pedido enviado com sucesso!');
      } else {
        alert(`Erro no servidor ao enviar pedido (Status ${res.status}).`);
      }
    } catch (err) {
      console.error('Erro ao enviar pedido:', err);
      alert('Servidor indisponível na porta 3000.');
    }
  };

  // Mover status do pedido
  const moveOrderStatus = async (id, newStatus) => {
    try {
      await fetch(`http://localhost:3000/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchOrders();
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 text-slate-800">
      {/* Cabeçalho */}
      <header className="bg-red-600 text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black italic tracking-wider flex items-center gap-2">
              <Utensils className="w-8 h-8 text-amber-300" />
              FLASH-LANCHES
            </h1>
            <p className="text-xs text-amber-200 font-medium">O lanche mais rápido da cidade!</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'menu' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              Cardápio
            </button>
            <button
              onClick={() => setActiveTab('kitchen')}
              className={`px-4 py-2 rounded-xl font-bold text-sm transition ${
                activeTab === 'kitchen' ? 'bg-amber-400 text-red-950 shadow-md' : 'bg-red-700 hover:bg-red-800 text-white'
              }`}
            >
              👨‍🍳 Cozinha
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-6xl mx-auto p-4 md:p-6">
        {activeTab === 'menu' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Lista de Produtos */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl font-black text-red-700 border-b-2 border-red-200 pb-2">CARDÁPIO RELÂMPAGO</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {menuItems.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-amber-100 overflow-hidden flex flex-col justify-between">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-36 object-cover" 
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-extrabold text-slate-800">{item.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    <div className="mt-3 text-right">
                      <span className="text-xs font-extrabold text-slate-500 uppercase">Finalizado</span>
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