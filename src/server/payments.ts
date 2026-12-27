import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import QRCode from 'qrcode';
import {
  KEY_PACKAGE_MAP,
  PAYMENT_METHOD_LABELS,
  RECHARGE_PACKAGE_MAP,
} from '../game/storeCatalog.ts';
import type { PaymentMethodId } from '../game/types.ts';

const VALID_METHODS = new Set<PaymentMethodId>([
  'pix',
  'credit_card',
  'debit_card',
  'boleto',
  'wallet',
]);

const ORDER_TTL_MS = 15 * 60 * 1000;
const MAX_STORED_ORDERS = 500;

export type PaymentGatewayMode = 'mercadopago' | 'pix_brcode' | 'unconfigured';

export interface ServerPaymentOrder {
  orderId: string;
  receiptCode: string;
  packageId: string;
  label: string;
  amountBrl: number;
  wDiamondsGranted: number;
  keysGranted: number;
  targetVipLevel?: number;
  paymentMethod: PaymentMethodId;
  installments: number;
  walletProvider?: 'google_pay' | 'apple_pay';
  cardBrand?: string;
  cardLast4?: string;
  status: 'pending' | 'paid' | 'expired' | 'rejected';
  gatewayMode: PaymentGatewayMode;
  externalPaymentId?: string;
  pixCode?: string;
  pixQrDataUrl?: string;
  pixKeyMasked?: string;
  createdAt: number;
  expiresAt: number;
  paidAt?: number;
}

const paymentOrders = new Map<string, ServerPaymentOrder>();

function getPaymentGatewayCapabilities() {
  const mpToken = (process.env.MERCADO_PAGO_ACCESS_TOKEN || '').trim();
  const pixKey = (process.env.PIX_KEY || '').trim();
  const pixLive = mpToken.length > 0;
  const pixStatic = !pixLive && pixKey.length > 0;
  return {
    pixLive,
    pixStatic,
    cardLive: false,
    boletoLive: false,
    walletLive: false,
  };
}

function pruneExpiredOrders() {
  const now = Date.now();
  for (const [id, order] of paymentOrders.entries()) {
    if (order.status === 'pending' && now > order.expiresAt) {
      order.status = 'expired';
    }
    if (now - order.createdAt > 60 * 60 * 1000) {
      paymentOrders.delete(id);
    }
  }
  while (paymentOrders.size > MAX_STORED_ORDERS) {
    const oldestKey = paymentOrders.keys().next().value;
    if (!oldestKey) break;
    paymentOrders.delete(oldestKey);
  }
}

function sanitizeAscii(input: string, maxLen: number): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 .\-]/g, '')
    .trim()
    .slice(0, maxLen)
    .toUpperCase();
}

function emvField(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * Standard CRC-16/CCITT-FALSE (polynomial 0x1021, initial 0xFFFF) required by BACEN Pix EMVCo spec.
 */
function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildPixBrCode(params: {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amountBrl: number;
  txid: string;
}): string {
  const merchantAccount =
    emvField('00', 'br.gov.bcb.pix') + emvField('01', params.pixKey.trim().slice(0, 77));
  const cleanName = sanitizeAscii(params.merchantName, 25) || 'ARREMESSO W GAMES';
  const cleanCity = sanitizeAscii(params.merchantCity, 15) || 'SAO PAULO';
  const cleanTxid =
    params.txid
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 25) || 'ARREMESSOW01';
  const formattedAmount = params.amountBrl.toFixed(2);
  const additionalData = emvField('05', cleanTxid);

  const withoutCrc =
    emvField('00', '01') +
    emvField('26', merchantAccount) +
    emvField('52', '0000') +
    emvField('53', '986') +
    emvField('54', formattedAmount) +
    emvField('58', 'BR') +
    emvField('59', cleanName) +
    emvField('60', cleanCity) +
    emvField('62', additionalData) +
    '6304';

  return withoutCrc + crc16Ccitt(withoutCrc);
}

function maskPixKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed.includes('@')) {
    const [user, domain] = trimmed.split('@');
    const safeUser = user.length <= 3 ? `${user[0] ?? '*'}**` : `${user.slice(0, 3)}***`;
    return `${safeUser}@${domain}`;
  }
  if (trimmed.length <= 8) return `${trimmed.slice(0, 2)}****`;
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

function resolveCatalogItem(body: Record<string, unknown>): {
  packageId: string;
  label: string;
  amountBrl: number;
  wDiamondsGranted: number;
  keysGranted: number;
  targetVipLevel?: number;
} | null {
  const packageId = typeof body.packageId === 'string' ? body.packageId.trim().slice(0, 48) : '';
  if (!packageId) return null;

  // 1. Server-authoritative W-Diamond package
  const wPack = RECHARGE_PACKAGE_MAP[packageId];
  if (wPack) {
    return {
      packageId: wPack.id,
      label: wPack.label,
      amountBrl: wPack.priceBrl,
      wDiamondsGranted: wPack.wDiamonds + wPack.bonusW,
      keysGranted: 0,
    };
  }

  // 2. Server-authoritative Gacha Key package
  const keyPack = KEY_PACKAGE_MAP[packageId];
  if (keyPack) {
    return {
      packageId: keyPack.id,
      label: keyPack.label,
      amountBrl: keyPack.priceBrl,
      wDiamondsGranted: 0,
      keysGranted: keyPack.keys + keyPack.bonusKeys,
    };
  }

  // 3. Direct VIP 1..16 upgrade (remaining difference verified within strict bounds)
  const vipMatch = /^vip_upgrade_(\d{1,2})$/.exec(packageId);
  if (vipMatch) {
    const targetVip = Number(vipMatch[1]);
    if (!Number.isInteger(targetVip) || targetVip < 1 || targetVip > 16) return null;
    const rawAmount = Number(body.amountBrl);
    const rawW = Number(body.wDiamondsGranted);
    if (!Number.isFinite(rawAmount) || rawAmount < 1.9 || rawAmount > 750) return null;
    if (!Number.isFinite(rawW) || rawW < 0 || rawW > 25000) return null;
    const safeLabel =
      typeof body.label === 'string' && body.label.trim().length > 0
        ? body.label.trim().slice(0, 80)
        : `Ativar VIP ${targetVip}`;
    return {
      packageId,
      label: safeLabel,
      amountBrl: Math.round(rawAmount * 100) / 100,
      wDiamondsGranted: Math.floor(rawW),
      keysGranted: 0,
      targetVipLevel: targetVip,
    };
  }

  return null;
}

async function tryCreateMercadoPagoPix(params: {
  orderId: string;
  amountBrl: number;
  label: string;
  payerEmail: string;
  payerName: string;
}): Promise<{
  externalPaymentId: string;
  pixCode: string;
  pixQrDataUrl: string;
} | null> {
  const token = (process.env.MERCADO_PAGO_ACCESS_TOKEN || '').trim();
  if (!token) return null;

  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.payerEmail)
    ? params.payerEmail
    : 'jogador@arremessow.app';
  const [firstName, ...rest] = (params.payerName || 'Jogador Arremesso').trim().split(/\s+/);
  const lastName = rest.join(' ') || 'W';

  const appUrl = (process.env.APP_URL || '').trim().replace(/\/$/, '');
  const notificationUrl =
    appUrl.startsWith('https://') ? `${appUrl}/api/payments/webhook` : undefined;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': params.orderId,
      },
      body: JSON.stringify({
        transaction_amount: Number(params.amountBrl.toFixed(2)),
        description: `Arremesso -W · ${params.label}`,
        payment_method_id: 'pix',
        external_reference: params.orderId,
        ...(notificationUrl ? { notification_url: notificationUrl } : {}),
        payer: {
          email,
          first_name: firstName.slice(0, 40),
          last_name: lastName.slice(0, 40),
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const data = (await res.json()) as {
      id?: number | string;
      point_of_interaction?: {
        transaction_data?: {
          qr_code?: string;
          qr_code_base64?: string;
        };
      };
    };
    const txData = data.point_of_interaction?.transaction_data;
    if (!data.id || !txData?.qr_code) return null;
    const qrDataUrl = txData.qr_code_base64
      ? `data:image/png;base64,${txData.qr_code_base64}`
      : await QRCode.toDataURL(txData.qr_code, { width: 240, margin: 1 });

    return {
      externalPaymentId: String(data.id),
      pixCode: txData.qr_code,
      pixQrDataUrl: qrDataUrl,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function checkMercadoPagoStatus(
  externalPaymentId: string,
  expectedOrderId: string,
  expectedAmountBrl: number
): Promise<'approved' | 'pending' | 'rejected' | null> {
  const token = (process.env.MERCADO_PAGO_ACCESS_TOKEN || '').trim();
  if (!token || !/^\d{1,32}$/.test(externalPaymentId)) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(`https://api.mercadopago.com/v1/payments/${externalPaymentId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      external_reference?: string;
      transaction_amount?: number;
    };

    // Strict server-side reconciliation: order ID and paid amount must match
    if (data.status === 'approved') {
      const refMatches = String(data.external_reference || '').trim() === expectedOrderId;
      const amountNum = Number(data.transaction_amount);
      const amountMatches = Number.isFinite(amountNum) && amountNum >= expectedAmountBrl - 0.01;
      if (refMatches && amountMatches) {
        return 'approved';
      }
      return 'rejected';
    }
    if (
      data.status === 'rejected' ||
      data.status === 'cancelled' ||
      data.status === 'refunded' ||
      data.status === 'charged_back'
    ) {
      return 'rejected';
    }
    return 'pending';
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export function registerPaymentRoutes(app: Express): void {
  // Public non-secret gateway readiness so UI never pretends a disconnected gateway works
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    res.json(getPaymentGatewayCapabilities());
  });

  app.post('/api/payments/create', async (req: Request, res: Response) => {
    try {
      pruneExpiredOrders();
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;

      const item = resolveCatalogItem(body);
      if (!item) {
        res.status(400).json({ error: 'Pacote inválido ou não encontrado no catálogo.' });
        return;
      }

      const rawMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod : '';
      if (!VALID_METHODS.has(rawMethod as PaymentMethodId)) {
        res.status(400).json({ error: 'Forma de pagamento inválida.' });
        return;
      }
      const paymentMethod = rawMethod as PaymentMethodId;

      const caps = getPaymentGatewayCapabilities();

      // Only methods backed by a real server-side gateway/key can issue payment orders.
      // Never fake card, boleto, or wallet charges or auto-credit unpaid purchases.
      if (paymentMethod !== 'pix') {
        res.status(503).json({
          gatewayConfigured: false,
          error: `${PAYMENT_METHOD_LABELS[paymentMethod]} ainda não possui gateway bancário ativo no servidor. Nenhuma cobrança foi realizada e nenhum item foi liberado.`,
        });
        return;
      }

      if (!caps.pixLive && !caps.pixStatic) {
        res.status(503).json({
          gatewayConfigured: false,
          error:
            'Gateway PIX ainda não configurado no servidor. Nenhuma cobrança foi gerada. Configure MERCADO_PAGO_ACCESS_TOKEN nos segredos do servidor para receber pagamentos reais.',
        });
        return;
      }

      const payerName =
        typeof body.payerName === 'string' ? body.payerName.trim().slice(0, 60) : 'Jogador W';
      const payerEmail =
        typeof body.payerEmail === 'string' ? body.payerEmail.trim().slice(0, 120) : '';

      const now = Date.now();
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      const orderId = `AW${now.toString(36).toUpperCase()}${randomHex}`;
      const receiptCode = `REC-${randomHex}-${String(now % 10000).padStart(4, '0')}`;

      const order: ServerPaymentOrder = {
        orderId,
        receiptCode,
        packageId: item.packageId,
        label: item.label,
        amountBrl: item.amountBrl,
        wDiamondsGranted: item.wDiamondsGranted,
        keysGranted: item.keysGranted,
        targetVipLevel: item.targetVipLevel,
        paymentMethod: 'pix',
        installments: 1,
        status: 'pending',
        gatewayMode: 'unconfigured',
        createdAt: now,
        expiresAt: now + ORDER_TTL_MS,
      };

      if (caps.pixLive) {
        const mpPix = await tryCreateMercadoPagoPix({
          orderId,
          amountBrl: item.amountBrl,
          label: item.label,
          payerEmail,
          payerName,
        });

        if (!mpPix) {
          res.status(502).json({
            gatewayConfigured: true,
            error:
              'Não foi possível gerar o QR Code PIX no Mercado Pago agora. Tente novamente em instantes.',
          });
          return;
        }

        order.gatewayMode = 'mercadopago';
        order.externalPaymentId = mpPix.externalPaymentId;
        order.pixCode = mpPix.pixCode;
        order.pixQrDataUrl = mpPix.pixQrDataUrl;
      } else if (caps.pixStatic) {
        const configuredPixKey = (process.env.PIX_KEY || '').trim();
        const merchantName = (process.env.PIX_MERCHANT_NAME || 'ARREMESSO W GAMES').trim();
        const merchantCity = (process.env.PIX_MERCHANT_CITY || 'SAO PAULO').trim();

        const brCode = buildPixBrCode({
          pixKey: configuredPixKey,
          merchantName,
          merchantCity,
          amountBrl: item.amountBrl,
          txid: orderId,
        });
        const qrDataUrl = await QRCode.toDataURL(brCode, {
          width: 248,
          margin: 2,
          color: {
            dark: '#061024',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'M',
        });

        order.gatewayMode = 'pix_brcode';
        order.pixCode = brCode;
        order.pixQrDataUrl = qrDataUrl;
        order.pixKeyMasked = maskPixKey(configuredPixKey);
      }

      paymentOrders.set(orderId, order);

      res.status(201).json({
        orderId: order.orderId,
        receiptCode: order.receiptCode,
        packageId: order.packageId,
        label: order.label,
        amountBrl: order.amountBrl,
        wDiamondsGranted: order.wDiamondsGranted,
        keysGranted: order.keysGranted,
        targetVipLevel: order.targetVipLevel,
        paymentMethod: order.paymentMethod,
        paymentMethodLabel: PAYMENT_METHOD_LABELS[order.paymentMethod],
        installments: order.installments,
        status: order.status,
        gatewayMode: order.gatewayMode,
        pixCode: order.pixCode,
        pixQrDataUrl: order.pixQrDataUrl,
        pixKeyMasked: order.pixKeyMasked,
        expiresAt: order.expiresAt,
      });
    } catch (err) {
      console.error('Erro ao criar pedido de pagamento:', err);
      res.status(500).json({ error: 'Não foi possível gerar o pagamento. Tente novamente.' });
    }
  });

  // Mercado Pago webhook — always re-queries Mercado Pago API server-side before marking paid
  app.post('/api/payments/webhook', async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
        data?: { id?: string | number };
        id?: string | number;
      };
      const rawId = String(body.data?.id ?? req.query['data.id'] ?? body.id ?? '').trim();
      if (/^\d{1,32}$/.test(rawId)) {
        for (const order of paymentOrders.values()) {
          if (
            order.status === 'pending' &&
            order.gatewayMode === 'mercadopago' &&
            order.externalPaymentId === rawId
          ) {
            const mpStatus = await checkMercadoPagoStatus(
              rawId,
              order.orderId,
              order.amountBrl
            );
            if (mpStatus === 'approved') {
              order.status = 'paid';
              order.paidAt = Date.now();
            } else if (mpStatus === 'rejected') {
              order.status = 'rejected';
            }
            break;
          }
        }
      }
      res.status(200).json({ received: true });
    } catch {
      res.status(200).json({ received: true });
    }
  });

  app.get('/api/payments/status/:orderId', async (req: Request, res: Response) => {
    pruneExpiredOrders();
    const orderId = String(req.params.orderId || '').trim();
    if (!/^[A-Z0-9]{6,32}$/.test(orderId)) {
      res.status(400).json({ error: 'Código de pedido inválido.' });
      return;
    }

    const order = paymentOrders.get(orderId);
    if (!order) {
      res.status(404).json({ error: 'Pedido não encontrado ou expirado.' });
      return;
    }

    if (order.status === 'pending' && Date.now() > order.expiresAt) {
      order.status = 'expired';
    }

    if (
      order.status === 'pending' &&
      order.gatewayMode === 'mercadopago' &&
      order.externalPaymentId
    ) {
      const mpStatus = await checkMercadoPagoStatus(
        order.externalPaymentId,
        order.orderId,
        order.amountBrl
      );
      if (mpStatus === 'approved') {
        order.status = 'paid';
        order.paidAt = Date.now();
      } else if (mpStatus === 'rejected') {
        order.status = 'rejected';
      }
    }

    res.json({
      orderId: order.orderId,
      receiptCode: order.receiptCode,
      status: order.status,
      verified: order.status === 'paid',
      gatewayMode: order.gatewayMode,
      expiresAt: order.expiresAt,
      paidAt: order.paidAt,
      amountBrl: order.amountBrl,
      wDiamondsGranted: order.wDiamondsGranted,
      keysGranted: order.keysGranted,
      targetVipLevel: order.targetVipLevel,
      paymentMethod: order.paymentMethod,
    });
  });

  app.post('/api/payments/confirm', async (req: Request, res: Response) => {
    try {
      pruneExpiredOrders();
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
      if (!/^[A-Z0-9]{6,32}$/.test(orderId)) {
        res.status(400).json({ error: 'Código de pedido inválido.' });
        return;
      }

      const order = paymentOrders.get(orderId);
      if (!order) {
        res.status(404).json({ error: 'Pedido não encontrado. Gere um novo pagamento.' });
        return;
      }

      if (order.status === 'paid') {
        res.status(409).json({ error: 'Este pagamento já foi confirmado e creditado.' });
        return;
      }

      if (order.status === 'rejected') {
        res.status(402).json({
          ok: false,
          verified: false,
          status: 'rejected',
          error: 'Pagamento recusado ou cancelado pela instituição financeira.',
        });
        return;
      }

      if (order.status === 'expired' || Date.now() > order.expiresAt) {
        order.status = 'expired';
        res.status(410).json({ error: 'Este código de pagamento expirou. Gere um novo.' });
        return;
      }

      // STRICT BANK VERIFICATION GATE:
      // NEVER auto-approve on user button click. Only credit when the live payment gateway
      // explicitly confirms settlement for this exact orderId and amount.
      if (order.gatewayMode !== 'mercadopago' || !order.externalPaymentId) {
        res.status(202).json({
          ok: false,
          verified: false,
          status: 'pending',
          message:
            'Pagamento ainda não confirmado automaticamente pelo banco. O saldo nunca é liberado sem confirmação bancária real (configure MERCADO_PAGO_ACCESS_TOKEN para validação automática do Pix).',
        });
        return;
      }

      const mpStatus = await checkMercadoPagoStatus(
        order.externalPaymentId,
        order.orderId,
        order.amountBrl
      );

      if (mpStatus === 'rejected') {
        order.status = 'rejected';
        res.status(402).json({
          ok: false,
          verified: false,
          status: 'rejected',
          error: 'O banco informou que este pagamento Pix foi recusado ou cancelado.',
        });
        return;
      }

      if (mpStatus !== 'approved') {
        res.status(202).json({
          ok: false,
          verified: false,
          status: 'pending',
          message:
            'Ainda não recebemos a confirmação do seu banco para este Pix. Pague no app do banco e aguarde alguns segundos para verificar novamente.',
        });
        return;
      }

      order.status = 'paid';
      order.paidAt = Date.now();

      res.json({
        ok: true,
        verified: true,
        status: 'paid',
        orderId: order.orderId,
        receiptCode: order.receiptCode,
        packageId: order.packageId,
        label: order.label,
        amountBrl: order.amountBrl,
        wDiamondsGranted: order.wDiamondsGranted,
        keysGranted: order.keysGranted,
        targetVipLevel: order.targetVipLevel,
        paymentMethod: order.paymentMethod,
        paymentMethodLabel: PAYMENT_METHOD_LABELS[order.paymentMethod],
        paidAt: order.paidAt,
      });
    } catch (err) {
      console.error('Erro ao confirmar pagamento:', err);
      res.status(500).json({ error: 'Falha ao verificar pagamento com o banco. Tente novamente.' });
    }
  });
}
