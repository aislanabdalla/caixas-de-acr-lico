import { LidType } from './types';

export const PRICING = {
  BASE_PRICE_3MM: 390.00, // Updated default to R$ 390.00
  BASE_THICKNESS: 3, // mm
  LID_MULTIPLIER: 1.25, // 25% extra if standard lid/hinged-latch is present
  LID_MULTIPLIER_SIMPLE: 1.10, // 10% extra for simple hinged lid
  LID_MULTIPLIER_MDF: 1.10, // 10% extra for MDF Base
  HINGE_PRICE: 15.00, // Fixed price for hinge/latch
  LID_OVERSIZE_CM: 4, // Extra cm for shoe-box style lid
};

export const THICKNESS_OPTIONS = [
  { value: 3, label: '3mm' },
  { value: 4, label: '4mm' },
  { value: 5, label: '5mm' },
  { value: 6, label: '6mm' },
  { value: 8, label: '8mm' },
  { value: 10, label: '10mm' },
];

export const LID_OPTIONS: { value: LidType; label: string; description: string }[] = [
  { value: 'none', label: 'Sem Tampa', description: 'Apenas a caixa aberta' },
  { value: 'shoe', label: 'Tampa Sapato', description: 'Sobreposta (+4cm) com abas (+25%)' },
  { value: 'hinged_simple', label: 'Tampa Articulada (Sem Tranca)', description: 'Plana, com dobradiças (+10%)' },
  { value: 'hinged', label: 'Com Dobradiça e Tranca', description: 'Plana + Acessórios (+25% + R$15)' },
  { value: 'mdf_base', label: 'Base MDF 15mm', description: 'Caixa invertida + Base madeira (+10%)' },
];

export const INITIAL_STATE = {
  width: 20,
  height: 15,
  depth: 20,
  thickness: 3,
  lidType: 'none' as LidType,
  basePrice: PRICING.BASE_PRICE_3MM,
  quantity: 1,
};