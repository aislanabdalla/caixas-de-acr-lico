import { BoxState, CalculationResult } from '../types';
import { PRICING } from '../constants';

export const generateQuoteId = () => {
  // Generates a random 4-digit ID, e.g., "ORC-4812"
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ORC-${random}`;
};

export const calculatePrice = (state: BoxState): CalculationResult => {
  const { width: L, height: A, depth: P, thickness, lidType, basePrice } = state;

  // 1. Calculate Base Piece Dimensions (Peça dobrada)
  const dim1_cm = (A * 2) + L;
  const dim2_cm = (A * 2) + P;
  
  const baseAreaM2 = (dim1_cm / 100) * (dim2_cm / 100);

  // 2. Calculate Lid Area and Logic based on Type
  let lidL_cm = 0;
  let lidP_cm = 0;
  let hasLid = false;
  let extrasPrice = 0;
  let multiplier = 1.0;

  if (lidType === 'shoe') {
    hasLid = true;
    lidL_cm = L + PRICING.LID_OVERSIZE_CM;
    lidP_cm = P + PRICING.LID_OVERSIZE_CM;
    multiplier = PRICING.LID_MULTIPLIER; // 1.25
  } else if (lidType === 'hinged') {
    hasLid = true;
    lidL_cm = L; // Exact measure
    lidP_cm = P; // Exact measure
    multiplier = PRICING.LID_MULTIPLIER; // 1.25
    extrasPrice = PRICING.HINGE_PRICE; // R$ 15.00 fixed
  } else if (lidType === 'hinged_simple') {
    hasLid = true;
    lidL_cm = L; // Exact measure
    lidP_cm = P; // Exact measure
    multiplier = PRICING.LID_MULTIPLIER_SIMPLE; // 1.10
    extrasPrice = 0;
  } else if (lidType === 'mdf_base') {
    // MDF Base logic:
    // No extra acrylic area (the base is wood).
    // Price increases by 10% of the base box value.
    hasLid = false; 
    multiplier = PRICING.LID_MULTIPLIER_MDF; // 1.10
    extrasPrice = 0;
  }

  const lidAreaM2 = hasLid ? (lidL_cm / 100) * (lidP_cm / 100) : 0;

  // 3. Price per m2
  // Uses the user-defined basePrice (default 390) scaled by thickness
  const pricePerM2 = basePrice * (thickness / PRICING.BASE_THICKNESS);

  // 4. Value Calculation
  let basePriceCalc = baseAreaM2 * pricePerM2;
  let lidPrice = 0; // Conceptual separation
  let totalPrice = 0;

  if (hasLid) {
    // Formula: (Area_base + Area_tampa) * Preco_m2 * Multiplier
    const totalArea = baseAreaM2 + lidAreaM2;
    totalPrice = totalArea * pricePerM2 * multiplier;
  } else {
    // Formula: Area_base * Preco_m2 (* Multiplier if MDF)
    totalPrice = basePriceCalc * multiplier;
  }

  // 5. Add Extras (Hinges/Latch cost)
  totalPrice += extrasPrice;

  return {
    baseAreaM2,
    lidAreaM2,
    pricePerM2,
    basePrice: basePriceCalc,
    lidPrice, 
    extrasPrice,
    totalPrice
  };
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatArea = (value: number) => {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};