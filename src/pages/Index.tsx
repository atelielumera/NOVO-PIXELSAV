import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import LoginPage from '@/components/LoginPage';
import ChatList from '@/components/ChatList';
import ChatConversation from '@/components/ChatConversation';
import ProductCatalog from '@/components/ProductCatalog';
import AdminDashboard from '@/components/AdminDashboard';
import ProfilePage from '@/components/ProfilePage';
import RoleManagement from '@/components/RoleManagement';
import SalesPanel from '@/components/SalesPanel';
import BotSettingsPanel from '@/components/BotSettingsPanel';
import SecurityPanel from '@/components/SecurityPanel';
import PixPayment from '@/components/PixPayment';
import ContactsPage from '@/components/ContactsPage';
import PricingConfigurator from '@/components/PricingConfigurator';
import CompaniesPage from '@/components/CompaniesPage';
import CustomersPage from '@/components/CustomersPage';
import PipelineKanban from '@/components/PipelineKanban';
import ProposalsList from '@/components/ProposalsList';
import ProposalBuilder from '@/components/ProposalBuilder';
import OrdersList from '@/components/OrdersList';
import OrderDetails from '@/components/OrderDetails';
import BIDashboard from '@/components/BIDashboard';
import QuotationsPage from '@/components/QuotationsPage';
import SuppliersPage from '@/components/SuppliersPage';
import SettingsPage from '@/components/SettingsPage';
import DisasterRecoveryPanel from '@/components/DisasterRecoveryPanel';
import { supabase } from '@/integrations/supabase/client';
import type { Contact } from '@/hooks/use-contacts';
import { MessageSquare, BarChart3, ShoppingBag, User, Loader2, ShoppingCart, Users, Shield, Building2, KanbanSquare, FileText, Package, TrendingUp, ClipboardList, Truck, Settings } from 'lucide-react';
import { useSendMessage, useProducts } from '@/hooks/use-chat-data';
import { useNotificationPermission, useMessageNotifications } from '@/hooks/use-notifications';
import type { Customer } from '@/hooks/use-crm';

type View = 'chatList' | 'conversation' | 'catalog' | 'dashboard' | 'profile' | 'roleManagement' | 'sales' | 'botSettings' | 'pix' | 'contacts' | 'security' | 'pricingConfigurator' | 'companies' | 'customers' | 'pipeline' | 'proposals' | 'proposalBuilder' | 'orders' | 'orderDetails' | 'bi' | 'quotations' | 'suppliers' | 'settings' | 'disasterRecovery';

const Index = () => {
  const { user, isAdmin, loading } = useAuth();
  const [view, setView] = useState<View>('chatList');
  const [selectedChatId, setSelectedChatId] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<'chats' | 'dashboard' | 'catalog' | 'profile' | 'sales' | 'contacts' | 'security' | 'companies' | 'customers' | 'pipeline' | 'proposals' | 'orders' | 'bi' | 'quotations' | 'suppliers' | 'settings'>('chats');
  const [editingProposalId, setEditingProposalId] = useState<string | undefined>();
  const [proposalInitialCustomerId, setProposalInitialCustomerId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | undefined>();
  const queryClient = useQueryClient();
  const sendMessage = useSendMessage();
  const { data: products } = useProducts();
  useNotificationPermission();
  useMessageNotifications(selectedChatId);

  const normalizePhone = (value?: string | null) => value?.replace(/\D/g, '') ?? '';

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  const handleSelectChat = async (chatId: string) => {
    setSelectedChatId(chatId);
    setView('conversation');
    try {
      const { data: chat } = await supabase
        .from('chats')
        .select('id, client_phone, customer_id')
        .eq('id', chatId)
        .maybeSingle();
      if (chat && !chat.customer_id && chat.client_phone) {
        const { data: customerId } = await supabase.rpc('find_customer_by_phone', { _phone: chat.client_phone });
        if (customerId) {
          await supabase.from('chats').update({ customer_id: customerId } as any).eq('id', chatId);
          queryClient.invalidateQueries({ queryKey: ['chats'] });
        }
      }
    } catch (err) {
      console.error('Auto-link customer failed:', err);
    }
  };

  const handleOpenContactChat = async (contact: Contact) => {
    if (!user) return;
    const openConversation = (chatId: string) => {
      setSelectedChatId(chatId);
      setActiveTab('chats');
      setView('conversation');
    };
    const normalizedPhone = normalizePhone(contact.phone);
    const phoneCandidates = [contact.phone?.trim(), normalizedPhone].filter(
      (value, index, array): value is string => Boolean(value) && array.indexOf(value) === index
    );
    let existingByContactQuery = supabase
      .from('chats').select('id, status').eq('contact_id', contact.id)
      .order('updated_at', { ascending: false }).limit(1);
    if (!isAdmin) existingByContactQuery = existingByContactQuery.eq('seller_id', user.id);
    const { data: existingByContact, error: existingByContactError } = await existingByContactQuery.maybeSingle();
    if (existingByContactError) throw existingByContactError;
    if (existingByContact) {
      if (existingByContact.status === 'archived') {
        await supabase.from('chats').update({ status: 'active', updated_at: new Date().toISOString() } as any).eq('id', existingByContact.id);
        await queryClient.invalidateQueries({ queryKey: ['chats'] });
      }
      openConversation(existingByContact.id);
      return;
    }
    if (phoneCandidates.length) {
      let existingByPhoneQuery = supabase
        .from('chats').select('id, status, contact_id').in('client_phone', phoneCandidates)
        .order('updated_at', { ascending: false }).limit(1);
      if (!isAdmin) existingByPhoneQuery = existingByPhoneQuery.eq('seller_id', user.id);
      const { data: existingByPhone, error: existingByPhoneError } = await existingByPhoneQuery.maybeSingle();
      if (existingByPhoneError) throw existingByPhoneError;
      if (existingByPhone) {
        const updates: Record<string, string> = {};
        if (existingByPhone.status === 'archived') updates.status = 'active';
        if (!existingByPhone.contact_id) updates.contact_id = contact.id;
        if (Object.keys(updates).length > 0) {
          await supabase.from('chats').update({ ...updates, updated_at: new Date().toISOString() } as any).eq('id', existingByPhone.id);
          await queryClient.invalidateQueries({ queryKey: ['chats'] });
        }
        openConversation(existingByPhone.id);
        return;
      }
    }
    const { data: createdChat, error: createdChatError } = await supabase
      .from('chats').insert({
        client_name: contact.name,
        client_phone: normalizedPhone || contact.phone?.trim(),
        client_email: contact.email,
        seller_id: user.id,
        label: 'pendente',
        status: 'active',
        contact_id: contact.id,
      } as any).select('id').single();
    if (createdChatError) throw createdChatError;
    await queryClient.invalidateQueries({ queryKey: ['chats'] });
    openConversation(createdChat.id);
  };

  const handleSendProduct = async (productId: string, chatId: string) => {
    const product = products?.find(p => p.id === productId);
    if (!product) return;
    const price = Number(product.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const originalPrice = product.original_price ? Number(product.original_price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : null;
    const caption = originalPrice
      ? `*${product.name}*\n💰 *${price}* ~${originalPrice}~${product.description ? '\n\n' + product.description : ''}`
      : `*${product.name}*\n💰 *${price}*${product.description ? '\n\n' + product.description : ''}`;
    if (product.image_url?.startsWith('http')) {
      await sendMessage({ chatId, content: caption, productId, messageType: 'image', attachmentUrl: product.image_url, attachmentName: product.name });
    } else {
      await sendMessage({ chatId, content: caption, productId });
    }
    setSelectedChatId(chatId);
    setView('conversation');
  };

  const showBottomNav = !['conversation', 'roleManagement', 'botSettings', 'pix', 'pricingConfigurator', 'proposalBuilder', 'orderDetails', 'settings', 'disasterRecovery'].includes(view);

  const renderContent = () => {
    switch (view) {
      case 'conversation':
        if (!selectedChatId) return null;
        return <ChatConversation chatId={selectedChatId} onBack={() => { setView('chatList'); setActiveTab('chats'); }} onOpenCatalog={() => setView('catalog')} onOpenPix={() => setView('pix')} onOpenProposal={(customerId) => { setEditingProposalId(undefined); setProposalInitialCustomerId(customerId); setView('proposalBuilder'); }} />;
      case 'pix':
        return <PixPayment onBack={() => setView(selectedChatId ? 'conversation' : 'chatList')} onSendToChat={selectedChatId ? async (pixPayload: string, amount?: number) => {
          const formattedAmount = amount && amount > 0 ? amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : null;
          await sendMessage({ chatId: selectedChatId, content: formattedAmount ? `Pagamento PIX • ${formattedAmount}` : 'Pagamento PIX', messageType: 'pix', attachmentUrl: pixPayload, attachmentName: amount && amount > 0 ? amount.toFixed(2) : undefined });
          setView('conversation');
        } : undefined} />;
      case 'catalog':
        return <ProductCatalog onClose={() => setView(selectedChatId && activeTab === 'chats' ? 'conversation' : 'chatList')} onSendProduct={handleSendProduct} />;
      case 'dashboard': return <AdminDashboard />;
      case 'security': return <SecurityPanel />;
      case 'profile':
        return <ProfilePage onBack={() => { setActiveTab('chats'); setView('chatList'); }} onOpenRoleManagement={() => setView('roleManagement')} onOpenBotSettings={() => setView('botSettings')} onOpenPricingConfigurator={() => setView('pricingConfigurator')} onOpenDisasterRecovery={() => setView('disasterRecovery')} />;
      case 'disasterRecovery':
        return <DisasterRecoveryPanel onBack={() => { setView('profile'); setActiveTab('profile'); }} />;
      case 'pricingConfigurator':
        return <PricingConfigurator onBack={() => { setView('profile'); setActiveTab('profile'); }} />;
      case 'roleManagement':
        return <RoleManagement onBack={() => { setView('profile'); setActiveTab('profile'); }} />;
      case 'sales':
        return <SalesPanel onBack={() => { setActiveTab('chats'); setView('chatList'); }} onOpenChat={(chatId) => { setSelectedChatId(chatId); setView('conversation'); }} />;
      case 'botSettings':
        return <BotSettingsPanel onBack={() => { setView('profile'); setActiveTab('profile'); }} />;
      case 'contacts': return <ContactsPage onOpenChat={handleOpenContactChat} />;
      case 'companies': return <CompaniesPage />;
      case 'customers':
        return <CustomersPage onOpenChat={(c: Customer) => handleOpenContactChat({ id: c.id, name: c.name, phone: c.whatsapp || c.phone || '', email: c.email } as Contact)} />;
      case 'pipeline': return <PipelineKanban />;
      case 'proposals':
        return <ProposalsList onNew={() => { setEditingProposalId(undefined); setView('proposalBuilder'); }} onOpen={(id) => { setEditingProposalId(id); setView('proposalBuilder'); }} onConverted={(orderId) => { setSelectedOrderId(orderId); setActiveTab('orders'); setView('orderDetails'); }} />;
      case 'proposalBuilder':
        return <ProposalBuilder proposalId={editingProposalId} initialCustomerId={editingProposalId ? null : proposalInitialCustomerId} onBack={() => { setProposalInitialCustomerId(null); setView('proposals'); setActiveTab('proposals'); }} onSendToChat={selectedChatId ? async (text: string) => { await sendMessage({ chatId: selectedChatId, content: text }); } : undefined} />;
      case 'orders': return <OrdersList onOpen={(id) => { setSelectedOrderId(id); setView('orderDetails'); }} />;
      case 'orderDetails':
        if (!selectedOrderId) return null;
        return <OrderDetails orderId={selectedOrderId} onBack={() => { setView('orders'); setActiveTab('orders'); }} />;
      case 'bi': return <BIDashboard />;
      case 'quotations': return <QuotationsPage />;
      case 'suppliers': return <SuppliersPage />;
      case 'settings': return <SettingsPage onBack={() => { setActiveTab('chats'); setView('chatList'); }} />;
      default: return <ChatList onSelectChat={handleSelectChat} selectedChatId={selectedChatId} />;
    }
  };

  const handleTabClick = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (tab === 'chats') setView('chatList');
    else if (tab === 'dashboard') setView('dashboard');
    else if (tab === 'catalog') setView('catalog');
    else if (tab === 'profile') setView('profile');
    else if (tab === 'sales') setView('sales');
    else if (tab === 'contacts') setView('contacts');
    else if (tab === 'security') setView('security');
    else if (tab === 'companies') setView('companies');
    else if (tab === 'customers') setView('customers');
    else if (tab === 'pipeline') setView('pipeline');
    else if (tab === 'proposals') setView('proposals');
    else if (tab === 'orders') setView('orders');
    else if (tab === 'bi') setView('bi');
    else if (tab === 'quotations') setView('quotations');
    else if (tab === 'suppliers') setView('suppliers');
    else if (tab === 'settings') setView('settings');
  };

  const tabs = [
    { id: 'chats' as const, label: 'Chats', icon: MessageSquare },
    { id: 'customers' as const, label: 'Clientes', icon: Users },
    { id: 'companies' as const, label: 'Empresas', icon: Building2 },
    { id: 'pipeline' as const, label: 'Pipeline', icon: KanbanSquare },
    { id: 'proposals' as const, label: 'Propostas', icon: FileText },
    { id: 'orders' as const, label: 'Pedidos', icon: Package },
    { id: 'quotations' as const, label: 'Cotações', icon: ClipboardList },
    { id: 'suppliers' as const, label: 'Fornec.', icon: Truck },
    { id: 'sales' as const, label: 'Vendas', icon: ShoppingCart },
    { id: 'catalog' as const, label: 'Catálogo', icon: ShoppingBag },
    ...(isAdmin ? [
      { id: 'bi' as const, label: 'BI', icon: TrendingUp },
      { id: 'dashboard' as const, label: 'Dashboard', icon: BarChart3 },
      { id: 'security' as const, label: 'Segurança', icon: Shield },
      { id: 'settings' as const, label: 'Config.', icon: Settings },
    ] : []),
    { id: 'profile' as const, label: 'Perfil', icon: User },
  ];

  return (
    <div className="h-[100dvh] flex flex-col max-w-lg mx-auto bg-background shadow-2xl overflow-hidden">
      <div className="flex-1 min-h-0 overflow-hidden">{renderContent()}</div>
      {showBottomNav && (
        <div className="relative shrink-0 border-t border-border bg-card">
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-card to-transparent z-10" aria-hidden />
          <nav
            className="flex items-center gap-0.5 overflow-x-auto scrollbar-none px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
            style={{ scrollbarWidth: 'none' }}
            aria-label="Navegação principal"
          >
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg transition-colors shrink-0 min-w-[58px] ${activeTab === tab.id ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <tab.icon className="w-[18px] h-[18px]" />
                <span className="text-[9.5px] font-medium leading-tight">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
};

export default Index;
