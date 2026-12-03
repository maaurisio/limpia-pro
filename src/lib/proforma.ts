import type { ProformaFrequency, ProformaQuote } from '../types';
import { uid } from './utils';

export const FREQUENCY_LABELS: Record<ProformaFrequency, string> = {
  diaria: 'Diaria (22 visitas/mes)',
  '3x_semana': '3 veces por semana (12 visitas/mes)',
  semanal: 'Semanal (4 visitas/mes)',
  mensual: 'Mensual (1 visita/mes)',
};

export const SUPPLY_OPTIONS = ['Desinfectante', 'Papel higiénico', 'Jabón dispenser', 'Bolsas de desecho', 'Guantes de nitrilo'];

const VISITS: Record<ProformaFrequency, number> = { diaria: 22, '3x_semana': 12, semanal: 4, mensual: 1 };
const PRICE_PER_M2 = 0.85;
const DAILY_RATE = 42;

export interface ProformaInput {
  leadId: string;
  areaM2: number;
  auxiliaries: number;
  frequency: ProformaFrequency;
  supplies: string[];
}

export function calculateProforma(input: ProformaInput): Omit<ProformaQuote, 'id' | 'code' | 'createdAt' | 'leadId' | 'status'> {
  const visits = VISITS[input.frequency];
  const serviceMonthly = Math.round(input.areaM2 * PRICE_PER_M2 * visits);
  const personnelMonthly = Math.round(input.auxiliaries * DAILY_RATE * visits);
  const suppliesMonthly = input.supplies.length ? Math.round(input.areaM2 * 0.12 * visits + input.supplies.length * 25) : 0;
  const subtotal = serviceMonthly + personnelMonthly + suppliesMonthly;
  const iva = Math.round(subtotal * 0.12);
  return { areaM2: input.areaM2, auxiliaries: input.auxiliaries, frequency: input.frequency, supplies: input.supplies, serviceMonthly, personnelMonthly, suppliesMonthly, subtotal, iva, total: subtotal + iva };
}

export function newProformaQuote(input: ProformaInput): ProformaQuote {
  const totals = calculateProforma(input);
  return {
    ...totals,
    id: uid('pf'),
    code: `PF-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
    leadId: input.leadId,
    createdAt: new Date().toISOString(),
    status: 'borrador',
  };
}
