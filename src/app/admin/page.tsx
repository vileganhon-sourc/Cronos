'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext } from '@/context/StudyContext';
import {
  Shield,
  UserCheck,
  UserX,
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  UserPlus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { UserProfile } from '@/types/database';

export default function AdminPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { soundEnabled, toggleSound } = useStudyContext();

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved'>('all');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Carrega e valida se o usuário é administrador
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setCurrentUserId(user.id);

      const { data: myProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (myProfile?.role !== 'admin') {
        setIsAdmin(false);
        router.push('/');
        return;
      }

      setIsAdmin(true);

      const { data: allUsers, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers((allUsers as UserProfile[]) || []);
    } catch (err: unknown) {
      console.error('Erro ao carregar usuários:', err);
      setFeedbackMessage({ type: 'error', text: 'Não foi possível carregar a lista de usuários.' });
    } finally {
      setLoading(false);
    }
  }, [supabase, router]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Métricas
  const metrics = useMemo(() => {
    const total = users.length;
    const pending = users.filter((u) => !u.is_approved && u.role !== 'admin').length;
    const approved = users.filter((u) => u.is_approved || u.role === 'admin').length;
    const admins = users.filter((u) => u.role === 'admin').length;
    return { total, pending, approved, admins };
  }, [users]);

  // Filtros
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.full_name?.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      if (activeTab === 'pending') return !user.is_approved && user.role !== 'admin';
      if (activeTab === 'approved') return user.is_approved || user.role === 'admin';
      return true;
    });
  }, [users, searchQuery, activeTab]);

  // Ações de Usuário
  const handleToggleApproval = async (user: UserProfile) => {
    setActionLoadingId(user.id);
    setFeedbackMessage(null);
    const newStatus = !user.is_approved;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_approved: newStatus, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, is_approved: newStatus } : u))
      );

      setFeedbackMessage({
        type: 'success',
        text: newStatus
          ? `Acesso de ${user.full_name || user.email} foi AUTORIZADO com sucesso!`
          : `Acesso de ${user.full_name || user.email} foi REVOGADO.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao atualizar status do usuário.';
      setFeedbackMessage({ type: 'error', text: msg });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleRole = async (user: UserProfile) => {
    if (user.id === currentUserId) {
      alert('Você não pode alterar seu próprio perfil de administrador.');
      return;
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const confirmMsg =
      newRole === 'admin'
        ? `Tem certeza que deseja promover ${user.full_name || user.email} a ADMINISTRADOR?`
        : `Tem certeza que deseja remover os privilégios de administrador de ${user.full_name || user.email}?`;

    if (!confirm(confirmMsg)) return;

    setActionLoadingId(user.id);
    setFeedbackMessage(null);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          role: newRole,
          is_approved: true, // Administrador é sempre aprovado
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: newRole, is_approved: true } : u))
      );

      setFeedbackMessage({
        type: 'success',
        text: `Perfil de ${user.full_name || user.email} atualizado para ${newRole === 'admin' ? 'ADMINISTRADOR' : 'CONCURSEIRO'}.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao alterar papel do usuário.';
      setFeedbackMessage({ type: 'error', text: msg });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async (user: UserProfile) => {
    if (user.id === currentUserId) {
      alert('Você não pode excluir sua própria conta aqui.');
      return;
    }

    if (!confirm(`ATENÇÃO: Deseja realmente excluir o cadastro de ${user.full_name || user.email}? Esta ação não pode ser desfeita.`)) {
      return;
    }

    setActionLoadingId(user.id);
    setFeedbackMessage(null);

    try {
      const { error } = await supabase.from('profiles').delete().eq('id', user.id);
      if (error) throw error;

      setUsers((prev) => prev.filter((u) => u.id !== user.id));
      setFeedbackMessage({ type: 'success', text: `Usuário ${user.full_name || user.email} removido do sistema.` });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao excluir usuário.';
      setFeedbackMessage({ type: 'error', text: msg });
    } finally {
      setActionLoadingId(null);
    }
  };

  if (isAdmin === false) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-12">
      <Navbar soundEnabled={soundEnabled} onToggleSound={toggleSound} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <Shield className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Painel do Administrador
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Gestão de Acesso e Usuários
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Controle quem pode acessar o sistema Cronos e autorize novos concurseiros cadastrados.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-border bg-background-card px-3.5 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:border-primary transition active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar Lista</span>
          </button>
        </div>

        {/* Feedback visual */}
        {feedbackMessage && (
          <div
            className={`mb-6 flex items-center gap-3 rounded-2xl border p-4 text-xs sm:text-sm animate-in fade-in duration-200 ${
              feedbackMessage.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
            }`}
          >
            {feedbackMessage.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-rose-400" />
            )}
            <span>{feedbackMessage.text}</span>
          </div>
        )}

        {/* Cards de Métricas */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8">
          {/* Card 1: Total */}
          <div className="rounded-2xl border border-border bg-background-card p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total de Usuários</span>
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">{metrics.total}</div>
          </div>

          {/* Card 2: Pendentes */}
          <div className={`rounded-2xl border p-4 sm:p-5 shadow-lg ${
            metrics.pending > 0
              ? 'border-amber-500/50 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
              : 'border-border bg-background-card'
          }`}>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Aguardando Aprovação
              </span>
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 flex items-center gap-2">
              <span>{metrics.pending}</span>
              {metrics.pending > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Ação necessária
                </span>
              )}
            </div>
          </div>

          {/* Card 3: Aprovados */}
          <div className="rounded-2xl border border-border bg-background-card p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Acessos Ativos
              </span>
              <UserCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">{metrics.approved}</div>
          </div>

          {/* Card 4: Administradores */}
          <div className="rounded-2xl border border-border bg-background-card p-4 sm:p-5 shadow-lg">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                Administradores
              </span>
              <Shield className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-purple-300">{metrics.admins}</div>
          </div>
        </div>

        {/* Barra de Filtros e Busca */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          {/* Abas */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-background-card border border-border">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'all'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Todos ({metrics.total})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'pending'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Pendentes ({metrics.pending})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('approved')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeTab === 'approved'
                  ? 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Aprovados ({metrics.approved})
            </button>
          </div>

          {/* Busca */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nome ou e-mail..."
              className="w-full rounded-xl border border-border bg-background-card pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
            />
          </div>
        </div>

        {/* Tabela / Lista de Usuários */}
        <div className="rounded-2xl border border-border bg-background-card overflow-hidden shadow-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs">Carregando usuários do sistema...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-slate-400 text-center">
              <Users className="h-10 w-10 text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-300">Nenhum usuário encontrado</p>
              <p className="text-xs text-slate-500 mt-1">
                {searchQuery ? 'Tente alterar os termos da sua busca.' : 'Não há usuários com os filtros selecionados.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {filteredUsers.map((user) => {
                const isSelf = user.id === currentUserId;
                const isApproved = user.is_approved || user.role === 'admin';
                const isProcessing = actionLoadingId === user.id;

                return (
                  <div
                    key={user.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:bg-background-elevated/40"
                  >
                    {/* Dados do Usuário */}
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-800 to-indigo-600 font-bold text-white text-sm shadow-md border border-primary/30">
                        {user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white truncate">
                            {user.full_name || 'Sem nome informado'}
                          </span>
                          {isSelf && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-700 text-slate-300">
                              Você
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              user.role === 'admin'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-primary/20 text-primary-light border border-primary/30'
                            }`}
                          >
                            {user.role === 'admin' ? (
                              <>
                                <Shield className="h-2.5 w-2.5" />
                                ADMIN
                              </>
                            ) : (
                              'CONCURSEIRO'
                            )}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{user.email}</p>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Cadastrado em: {new Date(user.created_at).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(user.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>

                    {/* Status e Ações */}
                    <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap justify-end">
                      {/* Badge de Status */}
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border ${
                          isApproved
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse'
                        }`}
                      >
                        {isApproved ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            Acesso Liberado
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5 text-amber-400" />
                            Pendente
                          </>
                        )}
                      </span>

                      {/* Botão de Autorização / Revogação */}
                      {!isSelf && user.role !== 'admin' && (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleToggleApproval(user)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 disabled:opacity-50 ${
                            user.is_approved
                              ? 'border border-border bg-background-elevated/60 text-slate-300 hover:border-amber-500/60 hover:text-amber-300 hover:bg-amber-500/10'
                              : 'bg-emerald-500 text-slate-950 font-bold hover:brightness-110 shadow-[0_0_15px_rgba(16,185,129,0.35)]'
                          }`}
                        >
                          {isProcessing ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          ) : user.is_approved ? (
                            <>
                              <UserX className="h-3.5 w-3.5 text-amber-400" />
                              <span>Revogar</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Autorizar Acesso</span>
                            </>
                          )}
                        </button>
                      )}

                      {/* Botão Promover/Demover Admin */}
                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleToggleRole(user)}
                          title={user.role === 'admin' ? 'Remover privilégio de Admin' : 'Promover a Administrador'}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-border bg-background-elevated/40 text-xs text-slate-400 hover:text-amber-300 hover:border-amber-500/40 transition active:scale-95 disabled:opacity-50"
                        >
                          <Shield className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">
                            {user.role === 'admin' ? 'Tornar Usuário' : 'Tornar Admin'}
                          </span>
                        </button>
                      )}

                      {/* Botão Excluir Usuário */}
                      {!isSelf && (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleDeleteUser(user)}
                          title="Excluir cadastro"
                          className="p-1.5 rounded-xl border border-border text-slate-500 hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-400 transition active:scale-95 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Rodapé com Copyright */}
      <Footer />
    </div>
  );
}
