export type LidType = 'none' | 'shoe' | 'hinged' | 'hinged_simple' | 'mdf_base';

export interface BoxDimensions {
  width: number; // L in cm
  height: number; // A in cm
  depth: number; // P in cm
  thickness: number; // in mm
}

export interface BoxOptions {
  lidType: LidType;
}

export interface BoxState extends BoxDimensions, BoxOptions {
  basePrice: number; // User configurable base price for 3mm
  quantity: number; // Quantity for the quote (does not affect 3D preview count)
}

export interface CalculationResult {
  baseAreaM2: number;
  lidAreaM2: number;
  pricePerM2: number;
  basePrice: number;
  lidPrice: number;
  extrasPrice: number;
  totalPrice: number;
}

export interface QuoteItem {
  id: string;
  state: BoxState;
  result: CalculationResult;
  timestamp: number;
  thumbnail?: string; // Base64 image
}

export interface QuoteMetadata {
  id: string; // Ex: ORC-1234
  clientName: string;
  clientPhone: string;
}

export interface SavedQuote extends QuoteMetadata {
  timestamp: number;
  items: QuoteItem[];
  totalValue: number;
}