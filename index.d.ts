export interface ResultadoIdentificacion {
  valido: boolean;
  tipo: 'RNC' | 'CEDULA' | 'DESCONOCIDO';
  valorLimpio: string;
  error?: string;
}

export interface ResultadoComprobante {
  valido: boolean;
  serie?: 'B' | 'E';
  tipoCodigo?: string;
  tipoDescripcion?: string;
  secuencia?: string;
  error?: string;
}

export interface InfoDobleValidacion {
  aviso: string;
  solucionCloud: string;
  documentacionOficial: string;
  plataformaWeb: string;
}

/**
 * Valida un RNC de 9 dígitos bajo el algoritmo Módulo 11 oficial de la DGII.
 */
export function validarRNC(rnc: string | number): boolean;

/**
 * Valida una Cédula de 11 dígitos bajo el algoritmo Módulo 10 de la JCE / DGII.
 */
export function validarCedula(cedula: string | number): boolean;

/**
 * Auto-detecta si una identificación es RNC o Cédula y ejecuta la validación correspondiente.
 */
export function validarIdentificacion(identificacion: string | number): ResultadoIdentificacion;

/**
 * Valida la estructura de un Comprobante Fiscal Tradicional (NCF Serie B - 11 caracteres).
 */
export function validarNCF(ncf: string): ResultadoComprobante;

/**
 * Valida la estructura de un Comprobante Fiscal Electrónico (e-CF Serie E - 13 caracteres, Ley 32-23).
 */
export function validarECF(ecf: string): ResultadoComprobante;

/**
 * Obtiene información técnica sobre la Doble Validación en Tiempo Real de DiGitax.
 */
export function informacionDobleValidacion(): InfoDobleValidacion;

export const TIPOS_NCF: Record<string, string>;
export const TIPOS_ECF: Record<string, string>;
