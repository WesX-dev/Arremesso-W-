import type { KeyRechargePackageDef, PaymentMethodId, RechargePackageDef } from './types';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodId, string> = {
  pix: 'PIX Instantâneo',
  credit_card: 'Cartão de Crédito',
  debit_card: 'Cartão de Débito',
  boleto: 'Boleto Bancário',
  wallet: 'Carteira Digital',
};

export const RECHARGE_PACKAGES: RechargePackageDef[] = [
  {
    id: 'pack_w_100',
    label: 'Pacote Iniciante W',
    priceBrl: 2.9,
    wDiamonds: 120,
    bonusW: 20,
    tag: 'Libera VIP 1',
  },
  {
    id: 'pack_w_280',
    label: 'Bolsa de Diamantes W',
    priceBrl: 6.9,
    wDiamonds: 300,
    bonusW: 60,
    tag: 'Libera VIP 2',
  },
  {
    id: 'pack_w_620',
    label: 'Baú Real W',
    priceBrl: 14.9,
    wDiamonds: 700,
    bonusW: 160,
    popular: true,
    tag: 'Mais vendido',
  },
  {
    id: 'pack_w_1350',
    label: 'Cofre de Elite W',
    priceBrl: 29.9,
    wDiamonds: 1500,
    bonusW: 380,
    tag: '+25% bônus',
  },
  {
    id: 'pack_w_3000',
    label: 'Tesouro Campeão W',
    priceBrl: 59.9,
    wDiamonds: 3300,
    bonusW: 950,
    tag: '+29% bônus',
  },
  {
    id: 'pack_w_6500',
    label: 'Coroa Suprema W',
    priceBrl: 99.9,
    wDiamonds: 6200,
    bonusW: 2100,
    tag: 'Máximo valor',
  },
];

export const KEY_RECHARGE_PACKAGES: KeyRechargePackageDef[] = [
  {
    id: 'pack_key_3',
    label: 'Molho Inicial de Chaves',
    priceBrl: 2.9,
    keys: 3,
    bonusKeys: 0,
    tag: 'Libera VIP 1',
  },
  {
    id: 'pack_key_8',
    label: 'Chaveiro do Caçador',
    priceBrl: 6.9,
    keys: 7,
    bonusKeys: 1,
    tag: '+1 Bônus',
  },
  {
    id: 'pack_key_18',
    label: 'Cofre de Chaves Real',
    priceBrl: 13.9,
    keys: 15,
    bonusKeys: 3,
    popular: true,
    tag: 'Mais vendido',
  },
  {
    id: 'pack_key_40',
    label: 'Arsenais & Pets (40 Chaves)',
    priceBrl: 27.9,
    keys: 32,
    bonusKeys: 8,
    tag: '+25% Bônus',
  },
  {
    id: 'pack_key_90',
    label: 'Baú do Mestre (90 Chaves)',
    priceBrl: 54.9,
    keys: 70,
    bonusKeys: 20,
    tag: '+29% Bônus',
  },
  {
    id: 'pack_key_200',
    label: 'Relíquia Mítica (200 Chaves)',
    priceBrl: 99.9,
    keys: 150,
    bonusKeys: 50,
    tag: 'Máximo valor',
  },
];

export const RECHARGE_PACKAGE_MAP: Record<string, RechargePackageDef> = Object.fromEntries(
  RECHARGE_PACKAGES.map((p) => [p.id, p])
);

export const KEY_PACKAGE_MAP: Record<string, KeyRechargePackageDef> = Object.fromEntries(
  KEY_RECHARGE_PACKAGES.map((p) => [p.id, p])
);
