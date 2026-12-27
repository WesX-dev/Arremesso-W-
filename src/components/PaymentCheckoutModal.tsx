import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  X,
} from './Icons';
import { useCallback, useEffect, useState } from 'react';
import { getApiUrl } from '../game/backendUrl';
import { formatBrl, PAYMENT_METHOD_LABELS } from '../game/cosmetics';
import { sound } from '../game/sound';
import { PaymentMethodId } from '../game/types';
import { WDiamondIcon } from './CurrencyBadges';
import {
  BoletoBarcodeIcon,
  CardPaymentIcon,
  DebitCardIcon,
  GachaKeyIcon,
  PixPaymentIcon,
  VipCrownIcon,
  WalletPayIcon,
} from './GameIcons';

export interface RealMoneyRechargeRequest {
  packageId: string;
  label: string;
  amountBrl: number;
  wDiamondsGranted: number;
  keysGranted?: number;
  targetVipLevel?: number;
  paymentMethod?: PaymentMethodId;
  orderId?: string;
  receiptCode?: string;
}

interface PaymentGatewayConfig {
  pixLive: boolean;
  pixStatic: boolean;
  cardLive: boolean;
  boletoLive: boolean;
  walletLive: boolean;
}

interface ServerOrderResponse {
  orderId: string;
  receiptCode: string;
  packageId: string;
  label: string;
  amountBrl: number;
  wDiamondsGranted: number;
  keysGranted: number;
  targetVipLevel?: number;
  paymentMethod: PaymentMethodId;
  paymentMethodLabel: string;
  installments: number;
  status: 'pending' | 'paid' | 'expired' | 'rejected';
  gatewayMode: 'mercadopago' | 'pix_brcode' | 'unconfigured';
  pixCode?: string;
  pixQrDataUrl?: string;
  pixKeyMasked?: string;
  expiresAt: number;
}

interface PaymentCheckoutModalProps {
  request: RealMoneyRechargeRequest | null;
  playerNick: string;
  playerEmail?: string;
  onClose: () => void;
  onPaymentConfirmed: (completed: RealMoneyRechargeRequest) => void;
}

const METHODS: Array<{
  id: PaymentMethodId;
  title: string;
  hint: string;
}> = [
  { id: 'pix', title: 'PIX', hint: 'Verificação bancária' },
  { id: 'credit_card', title: 'Crédito', hint: 'Em breve' },
  { id: 'debit_card', title: 'Débito', hint: 'Em breve' },
  { id: 'boleto', title: 'Boleto', hint: 'Em breve' },
  { id: 'wallet', title: 'Carteira', hint: 'Em breve' },
];

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function PaymentCheckoutModal({
  request,
  playerNick,
  playerEmail,
  onClose,
  onPaymentConfirmed,
}: PaymentCheckoutModalProps) {
  const [method, setMethod] = useState<PaymentMethodId>('pix');
  const [gatewayConfig, setGatewayConfig] = useState<PaymentGatewayConfig | null>(null);
  const [order, setOrder] = useState<ServerOrderResponse | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [receipt, setReceipt] = useState<RealMoneyRechargeRequest | null>(null);

  // Fetch real server-side gateway capabilities when opening checkout
  useEffect(() => {
    if (!request) return;
    let cancelled = false;
    setMethod('pix');
    setOrder(null);
    setReceipt(null);
    setErrorMsg(null);
    setInfoMsg(null);
    setCopiedPix(false);

    fetch(getApiUrl('/api/payments/config'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PaymentGatewayConfig | null) => {
        if (!cancelled && data) {
          setGatewayConfig(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGatewayConfig({
            pixLive: false,
            pixStatic: false,
            cardLive: false,
            boletoLive: false,
            walletLive: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [request]);

  const createPixOrder = useCallback(async () => {
    if (!request) return null;
    setLoadingOrder(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch(getApiUrl('/api/payments/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: request.packageId,
          label: request.label,
          amountBrl: request.amountBrl,
          wDiamondsGranted: request.wDiamondsGranted,
          keysGranted: request.keysGranted ?? 0,
          targetVipLevel: request.targetVipLevel,
          paymentMethod: 'pix',
          payerName: playerNick || 'Jogador W',
          payerEmail: playerEmail || '',
        }),
      });
      const data = (await res.json()) as ServerOrderResponse & {
        error?: string;
        gatewayConfigured?: boolean;
      };
      if (!res.ok) {
        setOrder(null);
        setErrorMsg(data.error || 'Gateway de pagamento não está ativo no servidor.');
        return null;
      }
      setOrder(data);
      setNowMs(Date.now());
      return data;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Falha de conexão com o servidor de pagamentos.';
      setErrorMsg(msg);
      return null;
    } finally {
      setLoadingOrder(false);
    }
  }, [request, playerNick, playerEmail]);

  // Auto-generate Pix QR Code only when Pix gateway is configured on the server
  useEffect(() => {
    if (!request || receipt || !gatewayConfig) return;
    if (method === 'pix') {
      if (gatewayConfig.pixLive || gatewayConfig.pixStatic) {
        void createPixOrder();
      } else {
        setOrder(null);
        setErrorMsg(null);
        setInfoMsg(null);
      }
    } else {
      setOrder(null);
      setErrorMsg(null);
      setInfoMsg(null);
    }
  }, [request, method, receipt, gatewayConfig, createPixOrder]);

  // Live countdown timer for Pix order
  useEffect(() => {
    if (!order || receipt) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [order, receipt]);

  // Auto-poll live Mercado Pago Pix bank approval every 5 seconds when active
  useEffect(() => {
    if (!order || receipt || order.gatewayMode !== 'mercadopago' || order.status !== 'pending') {
      return;
    }
    const pollId = window.setInterval(async () => {
      try {
        const res = await fetch(getApiUrl(`/api/payments/status/${order.orderId}`));
        if (!res.ok) return;
        const data = (await res.json()) as { status?: string; verified?: boolean };
        if (data.status === 'paid' && data.verified === true) {
          sound.playVipUnlock();
          const completed: RealMoneyRechargeRequest = {
            packageId: order.packageId,
            label: order.label,
            amountBrl: order.amountBrl,
            wDiamondsGranted: order.wDiamondsGranted,
            keysGranted: order.keysGranted,
            targetVipLevel: order.targetVipLevel,
            paymentMethod: order.paymentMethod,
            orderId: order.orderId,
            receiptCode: order.receiptCode,
          };
          setReceipt(completed);
          onPaymentConfirmed(completed);
        } else if (data.status === 'rejected') {
          setErrorMsg('Pagamento Pix recusado ou cancelado pela instituição financeira.');
          setOrder((prev) => (prev ? { ...prev, status: 'rejected' } : null));
        }
      } catch {
        // Ignore transient poll errors
      }
    }, 5000);
    return () => window.clearInterval(pollId);
  }, [order, receipt, onPaymentConfirmed]);

  if (!request) return null;

  const remainingMs = order ? Math.max(0, order.expiresAt - nowMs) : 0;
  const isExpired = Boolean(order && remainingMs <= 0);
  const pixConfigured = Boolean(gatewayConfig && (gatewayConfig.pixLive || gatewayConfig.pixStatic));

  const handleCopyPix = async (text: string) => {
    sound.playClick();
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPix(true);
      window.setTimeout(() => setCopiedPix(false), 2200);
    } catch {
      setErrorMsg('Não foi possível copiar automaticamente. Selecione o código manualmente.');
    }
  };

  const verifyPixWithBank = async (activeOrder: ServerOrderResponse) => {
    setCheckingPayment(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      const res = await fetch(getApiUrl('/api/payments/confirm'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: activeOrder.orderId }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        verified?: boolean;
        status?: string;
        message?: string;
        error?: string;
        orderId?: string;
        receiptCode?: string;
        packageId?: string;
        label?: string;
        amountBrl?: number;
        wDiamondsGranted?: number;
        keysGranted?: number;
        targetVipLevel?: number;
        paymentMethod?: PaymentMethodId;
      };

      if (res.status === 202 || data.status === 'pending') {
        setInfoMsg(
          data.message ||
            'Pagamento ainda não confirmado pelo banco. Finalize o Pix no app do seu banco e aguarde a aprovação.'
        );
        return;
      }

      // Only credit when the server explicitly confirms bank verification
      if (!res.ok || !data.ok || data.verified !== true || data.status !== 'paid') {
        throw new Error(
          data.error || 'Pagamento não confirmado pelo banco. Nenhum item foi liberado.'
        );
      }

      sound.playVipUnlock();
      const completed: RealMoneyRechargeRequest = {
        packageId: data.packageId ?? activeOrder.packageId,
        label: data.label ?? activeOrder.label,
        amountBrl: data.amountBrl ?? activeOrder.amountBrl,
        wDiamondsGranted: data.wDiamondsGranted ?? activeOrder.wDiamondsGranted,
        keysGranted: data.keysGranted ?? activeOrder.keysGranted,
        targetVipLevel: data.targetVipLevel ?? activeOrder.targetVipLevel,
        paymentMethod: data.paymentMethod ?? activeOrder.paymentMethod,
        orderId: data.orderId ?? activeOrder.orderId,
        receiptCode: data.receiptCode ?? activeOrder.receiptCode,
      };
      setReceipt(completed);
      onPaymentConfirmed(completed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao consultar pagamento no banco.');
    } finally {
      setCheckingPayment(false);
    }
  };

  const renderMethodIcon = (id: PaymentMethodId, size = 18) => {
    switch (id) {
      case 'pix':
        return <PixPaymentIcon size={size} />;
      case 'credit_card':
        return <CardPaymentIcon size={size} />;
      case 'debit_card':
        return <DebitCardIcon size={size} />;
      case 'boleto':
        return <BoletoBarcodeIcon size={size} />;
      case 'wallet':
        return <WalletPayIcon size={size} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#020612]/86 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout de Pagamento"
      onClick={() => {
        if (!checkingPayment) onClose();
      }}
    >
      <div
        className="tab-panel-enter w-full sm:max-w-xl max-h-[92dvh] flex flex-col bg-[#081226] border border-sky-400/28 rounded-t-3xl sm:rounded-2xl shadow-[0_24px_70px_rgba(2,6,23,0.92)] overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#0c1b38] to-[#081226] border-b border-sky-400/18 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#050d1e] border border-emerald-400/35 flex items-center justify-center shrink-0">
              {receipt ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              ) : (
                renderMethodIcon(method, 22)
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{receipt ? 'Pagamento Verificado' : 'Checkout Verificado · R$'}</span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-white truncate">
                {request.label}
              </h3>
            </div>
          </div>

          <button
            type="button"
            disabled={checkingPayment}
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-[#0f1f3d] hover:bg-[#172e58] border border-sky-400/20 text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            aria-label="Fechar checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 pb-safe">
          {/* Order Summary Strip */}
          <div className="p-3.5 rounded-xl bg-[#050c1b] border border-sky-400/18 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono-num">
              {(request.keysGranted ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300">
                  <GachaKeyIcon size={18} />
                  +{request.keysGranted} Chaves
                </span>
              )}
              {request.wDiamondsGranted > 0 && (
                <span className="inline-flex items-center gap-1.5 font-extrabold text-sky-300">
                  <WDiamondIcon size={18} />
                  +{request.wDiamondsGranted.toLocaleString('pt-BR')} Moedas W
                </span>
              )}
              {request.targetVipLevel && (
                <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-200">
                  <VipCrownIcon size={17} />
                  VIP {request.targetVipLevel}
                </span>
              )}
            </div>
            <div className="text-right font-mono-num">
              <div className="text-[10px] text-slate-400">Total a pagar</div>
              <div className="text-lg font-extrabold text-white">
                {formatBrl(request.amountBrl)}
              </div>
            </div>
          </div>

          {/* SUCCESS RECEIPT SCREEN (Only reachable after real bank confirmation) */}
          {receipt ? (
            <div className="space-y-4 py-2">
              <div className="p-5 rounded-2xl bg-emerald-500/12 border border-emerald-400/40 text-center space-y-2.5">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
                  <Check className="w-8 h-8 text-emerald-300 stroke-[3]" />
                </div>
                <h4 className="font-display text-xl font-extrabold text-white">
                  Pagamento Confirmado pelo Banco!
                </h4>
                <p className="text-xs sm:text-sm text-emerald-100/90">
                  Seus itens já foram creditados na sua conta e acumularam pontos no seu nível VIP.
                </p>

                <div className="pt-2 grid grid-cols-2 gap-2 text-left text-xs font-mono-num">
                  <div className="p-2.5 rounded-xl bg-[#061024]/80 border border-emerald-400/20">
                    <div className="text-[10px] text-slate-400">Comprovante</div>
                    <div className="font-bold text-white truncate">{receipt.receiptCode}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#061024]/80 border border-emerald-400/20">
                    <div className="text-[10px] text-slate-400">Método</div>
                    <div className="font-bold text-emerald-300 truncate">
                      {PAYMENT_METHOD_LABELS[receipt.paymentMethod ?? method]}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onClose();
                }}
                className="tab-btn-interactive w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-sm"
              >
                Voltar para a Loja
              </button>
            </div>
          ) : (
            <>
              {/* 5 Payment Method Selector Tabs */}
              <div className="grid grid-cols-5 gap-1.5">
                {METHODS.map((item) => {
                  const active = method === item.id;
                  const isLive = item.id === 'pix' && pixConfigured;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={checkingPayment}
                      onClick={() => {
                        sound.playClick();
                        setMethod(item.id);
                      }}
                      className={`tab-btn-interactive relative min-h-[60px] px-1 py-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-white shadow-sm'
                          : 'bg-[#060f22] border-sky-400/14 text-slate-400 hover:text-slate-100 hover:border-sky-400/30'
                      }`}
                    >
                      {renderMethodIcon(item.id, 20)}
                      <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                        {item.title}
                      </span>
                      {!isLive && gatewayConfig && (
                        <Lock className="w-2.5 h-2.5 text-slate-500 absolute top-1.5 right-1.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/14 border border-rose-400/40 text-rose-200 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {infoMsg && (
                <div className="p-3 rounded-xl bg-amber-500/14 border border-amber-400/40 text-amber-100 text-xs font-semibold flex items-start gap-2">
                  <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {/* METHOD 1: PIX COM VERIFICAÇÃO REAL */}
              {method === 'pix' && (
                <div className="space-y-3.5">
                  {!gatewayConfig || loadingOrder ? (
                    <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-slate-300">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                      <span>Verificando gateway PIX no servidor...</span>
                    </div>
                  ) : !pixConfigured ? (
                    <div className="p-5 rounded-2xl bg-[#050c1b] border border-amber-400/35 space-y-3 text-center">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 border border-amber-400/35 flex items-center justify-center">
                        <Lock className="w-6 h-6 text-amber-300" />
                      </div>
                      <h4 className="font-display text-base font-extrabold text-white">
                        Gateway PIX ainda não conectado
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                        Por segurança, compras nunca são liberadas sem confirmação real do banco.
                        Nenhuma cobrança foi gerada e nenhum item foi creditado.
                      </p>
                      <p className="text-[11px] text-slate-400 leading-relaxed max-w-md mx-auto">
                        Para ativar pagamentos PIX reais com validação automática, configure a chave{' '}
                        <strong className="text-sky-300 font-mono-num">
                          MERCADO_PAGO_ACCESS_TOKEN
                        </strong>{' '}
                        nos segredos do servidor.
                      </p>
                    </div>
                  ) : order ? (
                    <>
                      <div className="p-4 rounded-2xl bg-[#050c1b] border border-emerald-400/28 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-44 h-44 rounded-xl bg-white p-2 flex items-center justify-center shrink-0 shadow-md">
                          {order.pixQrDataUrl ? (
                            <img
                              src={order.pixQrDataUrl}
                              alt="QR Code PIX"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Loader2 className="w-6 h-6 animate-spin text-slate-700" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
                          <div className="flex items-center justify-center sm:justify-between gap-2 text-xs font-mono-num">
                            <span className="font-bold text-emerald-300">
                              Pedido #{order.orderId.slice(-8)}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                isExpired ? 'text-rose-400' : 'text-amber-300'
                              }`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              {isExpired ? 'Expirado' : formatCountdown(remainingMs)}
                            </span>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">
                            Abra o app do seu banco, escaneie o QR Code ou copie o código{' '}
                            <strong className="text-white">Pix Copia e Cola</strong> abaixo. O saldo
                            só é liberado após o banco confirmar o pagamento.
                          </p>

                          {order.pixKeyMasked && (
                            <div className="text-[11px] text-slate-400 font-mono-num">
                              Recebedor: Arremesso -W · Chave {order.pixKeyMasked}
                            </div>
                          )}

                          {order.pixCode && (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                readOnly
                                value={order.pixCode}
                                aria-label="Código Pix Copia e Cola"
                                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-[#0b1730] border border-sky-400/20 text-[11px] font-mono-num text-slate-300 truncate"
                              />
                              <button
                                type="button"
                                onClick={() => handleCopyPix(order.pixCode!)}
                                className="tab-btn-interactive h-9 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                              >
                                {copiedPix ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    Copiado
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    Copiar Pix
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {order.gatewayMode === 'pix_brcode' && (
                        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-400/35 text-amber-100 text-xs leading-relaxed">
                          Chave PIX estática ativa sem integração bancária automática. O botão
                          abaixo <strong>não libera saldo automaticamente</strong> até conectar o
                          Mercado Pago no servidor.
                        </div>
                      )}

                      {isExpired ? (
                        <button
                          type="button"
                          onClick={() => void createPixOrder()}
                          className="tab-btn-interactive w-full min-h-[46px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center gap-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Gerar Novo QR Code PIX
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={checkingPayment}
                          onClick={() => void verifyPixWithBank(order)}
                          className="tab-btn-interactive w-full min-h-[48px] rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-md"
                        >
                          {checkingPayment ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Consultando confirmação no banco...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-4 h-4" />
                              Verificar Pagamento no Banco · {formatBrl(request.amountBrl)}
                            </>
                          )}
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void createPixOrder()}
                      className="tab-btn-interactive w-full min-h-[46px] rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-extrabold text-sm flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Tentar gerar QR Code PIX novamente
                    </button>
                  )}
                </div>
              )}

              {/* OTHER METHODS: NEVER AUTO-APPROVE WITHOUT REAL BANK ACQUIRER */}
              {method !== 'pix' && (
                <div className="p-5 rounded-2xl bg-[#050c1b] border border-sky-400/25 space-y-3 text-center">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/12 border border-sky-400/30 flex items-center justify-center">
                    {renderMethodIcon(method, 24)}
                  </div>
                  <h4 className="font-display text-base font-extrabold text-white">
                    {PAYMENT_METHOD_LABELS[method]} indisponível no momento
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                    Esta forma de pagamento ainda não possui adquirente bancário conectado no
                    servidor. Nenhuma cobrança é feita e nenhum saldo é liberado sem aprovação real.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setMethod('pix');
                    }}
                    className="tab-btn-interactive min-h-[42px] px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold inline-flex items-center gap-2"
                  >
                    <PixPaymentIcon size={16} />
                    Voltar para PIX
                  </button>
                </div>
              )}

              <p className="text-[11px] text-slate-400 leading-relaxed text-center pt-1">
                Proteção anti-fraude ativa: nenhum saldo, chave ou nível VIP é creditado sem
                confirmação bancária real verificada no servidor.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
