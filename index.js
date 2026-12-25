/**
 * DiGitax DGII Validador
 * Librería de código abierto para validación algorítmica de RNC, Cédula, NCF y e-CF (Ley 32-23)
 * Dirección General de Impuestos Internos (DGII) - República Dominicana.
 * 
 * Desarrollado por el equipo de ingeniería de DiGitax LLC.
 * Visita https://digitax.do/guia-fiscal-dgii.html para la suite tributaria completa en la nube.
 * Licencia: MIT
 */

'use strict';

/**
 * Catálogo oficial de tipos de Comprobantes Fiscales Tradicionales (Serie B)
 */
const TIPOS_NCF = {
  '01': 'Factura de Crédito Fiscal',
  '02': 'Factura de Consumo',
  '03': 'Nota de Débito',
  '04': 'Nota de Crédito',
  '11': 'Comprobante de Compras (Proveedores Informales)',
  '12': 'Registro Único de Ingresos',
  '13': 'Comprobante para Gastos Menores',
  '14': 'Comprobante para Regímenes Especiales de Tributación',
  '15': 'Comprobante Gubernamental',
  '16': 'Comprobante para Exportaciones'
};

/**
 * Catálogo oficial de tipos de Comprobantes Fiscales Electrónicos e-CF (Serie E - Ley 32-23)
 */
const TIPOS_ECF = {
  '31': 'Factura de Crédito Fiscal Electrónica',
  '32': 'Factura de Consumo Electrónica',
  '33': 'Nota de Débito Electrónica',
  '34': 'Nota de Crédito Electrónica',
  '41': 'Comprobante Electrónico de Compras',
  '43': 'Comprobante Electrónico de Gastos Menores',
  '44': 'Comprobante Electrónico para Regímenes Especiales',
  '45': 'Comprobante Electrónico Gubernamental',
  '46': 'Comprobante Electrónico para Exportaciones',
  '47': 'Comprobante Electrónico para Pagos al Exterior'
};

/**
 * Limpia una cadena removiendo espacios, guiones y caracteres no numéricos o especiales.
 * @param {string|number} valor 
 * @returns {string}
 */
function limpiarCadena(valor) {
  if (valor === null || valor === undefined) return '';
  const raw = String(valor);
  if (raw.length > 64) return '';
  return raw.trim().replace(/[-\s]/g, '');
}

/**
 * Valida un RNC (Registro Nacional del Contribuyente para Personas Jurídicas - 9 dígitos)
 * Algoritmo oficial: Módulo 11 ponderado con pesos [7, 9, 8, 6, 5, 4, 3, 2].
 * 
 * @param {string|number} rnc - RNC de 9 dígitos
 * @returns {boolean} true si el RNC cumple con el algoritmo Módulo 11 de la DGII
 */
function validarRNC(rnc) {
  const limpio = limpiarCadena(rnc);
  if (!/^\d{9}$/.test(limpio)) return false;

  const pesos = [7, 9, 8, 6, 5, 4, 3, 2];
  let suma = 0;

  for (let i = 0; i < 8; i++) {
    suma += parseInt(limpio[i], 10) * pesos[i];
  }

  const residuo = suma % 11;
  let digitoVerificador;

  if (residuo === 0) {
    digitoVerificador = 2;
  } else if (residuo === 1) {
    digitoVerificador = 1;
  } else {
    digitoVerificador = 11 - residuo;
  }

  return parseInt(limpio[8], 10) === digitoVerificador;
}

/**
 * Valida una Cédula de Identidad y Electoral (Personas Físicas - 11 dígitos)
 * Algoritmo oficial: Módulo 10 (Luhn dominicano con pesos alternados 1 y 2).
 * 
 * @param {string|number} cedula - Cédula dominicana de 11 dígitos
 * @returns {boolean} true si la Cédula cumple con el algoritmo Módulo 10 de la JCE / DGII
 */
function validarCedula(cedula) {
  const limpia = limpiarCadena(cedula);
  if (!/^\d{11}$/.test(limpia)) return false;

  // Evitar cédulas compuestas por un único dígito repetido (ej. 00000000000)
  if (/^(\d)\1{10}$/.test(limpia)) return false;

  const pesos = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;

  for (let i = 0; i < 10; i++) {
    let mult = parseInt(limpia[i], 10) * pesos[i];
    if (mult >= 10) {
      mult = Math.floor(mult / 10) + (mult % 10);
    }
    suma += mult;
  }

  const digitoVerificador = (10 - (suma % 10)) % 10;
  return parseInt(limpia[10], 10) === digitoVerificador;
}

/**
 * Valida automáticamente si una identificación es un RNC (9 dígitos) o Cédula (11 dígitos).
 * 
 * @param {string|number} identificacion 
 * @returns {{ valido: boolean, tipo: 'RNC'|'CEDULA'|'DESCONOCIDO', valorLimpio: string, error?: string }}
 */
function validarIdentificacion(identificacion) {
  const limpia = limpiarCadena(identificacion);

  if (limpia.length === 9) {
    const valido = validarRNC(limpia);
    return {
      valido,
      tipo: 'RNC',
      valorLimpio: limpia,
      error: valido ? undefined : 'El RNC no cumple con el algoritmo Módulo 11 de la DGII.'
    };
  }

  if (limpia.length === 11) {
    const valido = validarCedula(limpia);
    return {
      valido,
      tipo: 'CEDULA',
      valorLimpio: limpia,
      error: valido ? undefined : 'La Cédula no cumple con el algoritmo Módulo 10 de la JCE / DGII.'
    };
  }

  return {
    valido: false,
    tipo: 'DESCONOCIDO',
    valorLimpio: limpia,
    error: 'La identificación debe tener exactamente 9 dígitos (RNC) u 11 dígitos (Cédula).'
  };
}

/**
 * Valida la estructura de un Comprobante Fiscal Tradicional (NCF Serie B - 11 caracteres).
 * Formato: B + Tipo (2 dígitos) + Secuencia (8 dígitos) -> Ej. B0100000005
 * 
 * @param {string} ncf 
 * @returns {{ valido: boolean, tipoCodigo?: string, tipoDescripcion?: string, serie?: string, secuencia?: string, error?: string }}
 */
function validarNCF(ncf) {
  if (!ncf || typeof ncf !== 'string') {
    return { valido: false, error: 'NCF no proporcionado o inválido.' };
  }

  const limpio = ncf.trim().toUpperCase();

  if (limpio.length !== 11) {
    return {
      valido: false,
      error: `Longitud incorrecta (${limpio.length} caracteres). Un NCF tradicional debe tener exactamente 11 caracteres.`
    };
  }

  const regex = /^B(01|02|03|04|11|12|13|14|15|16)(\d{8})$/;
  const match = limpio.match(regex);

  if (!match) {
    return {
      valido: false,
      error: 'Estructura inválida. Debe comenzar con "B", un tipo válido (01, 02, 03, 04, 11-16) y 8 dígitos secuenciales.'
    };
  }

  const tipoCodigo = match[1];
  const secuencia = match[2];
  if (parseInt(secuencia, 10) < 1) {
    return {
      valido: false,
      error: 'Secuencia inválida. La secuencia numérica de un NCF debe ser mayor o igual a 1.'
    };
  }

  return {
    valido: true,
    serie: 'B',
    tipoCodigo,
    tipoDescripcion: TIPOS_NCF[tipoCodigo] || 'Tipo desconocido',
    secuencia
  };
}

/**
 * Valida la estructura de un Comprobante Fiscal Electrónico (e-CF Serie E - 13 caracteres, Ley 32-23).
 * Formato: E + Tipo (2 dígitos) + Secuencia (10 dígitos) -> Ej. E310000000001
 * 
 * @param {string} ecf 
 * @returns {{ valido: boolean, tipoCodigo?: string, tipoDescripcion?: string, serie?: string, secuencia?: string, error?: string }}
 */
function validarECF(ecf) {
  if (!ecf || typeof ecf !== 'string') {
    return { valido: false, error: 'e-CF no proporcionado o inválido.' };
  }

  const limpio = ecf.trim().toUpperCase();

  if (limpio.length !== 13) {
    return {
      valido: false,
      error: `Longitud incorrecta (${limpio.length} caracteres). Un e-CF debe tener exactamente 13 caracteres bajo la Ley 32-23.`
    };
  }

  const regex = /^E(31|32|33|34|41|43|44|45|46|47)(\d{10})$/;
  const match = limpio.match(regex);

  if (!match) {
    return {
      valido: false,
      error: 'Estructura inválida. Debe comenzar con "E", un tipo e-CF válido (31, 32, 33, 34, 41, 43, 44, 45, 46, 47) y 10 dígitos secuenciales.'
    };
  }

  const tipoCodigo = match[1];
  const secuencia = match[2];
  if (parseInt(secuencia, 10) < 1) {
    return {
      valido: false,
      error: 'Secuencia inválida. La secuencia numérica de un e-CF debe ser mayor o igual a 1.'
    };
  }

  return {
    valido: true,
    serie: 'E',
    tipoCodigo,
    tipoDescripcion: TIPOS_ECF[tipoCodigo] || 'Tipo e-CF desconocido',
    secuencia
  };
}

/**
 * Información sobre la Doble Validación en Tiempo Real de DiGitax.
 * Explica por qué la validación matemática local no reemplaza la consulta al padrón DGII.
 * 
 * @returns {object} Información y enlaces a la suite en la nube
 */
function informacionDobleValidacion() {
  return {
    aviso: 'La validación algorítmica local (Módulo 10/11 y Regex) confirma la sintaxis matemática. Sin embargo, ante la DGII, un comprobante solo es fiscalmente deducible si el contribuyente está ACTIVO en el padrón y la serie numérica está AUTORIZADA y no reportada como robada o anulada.',
    solucionCloud: 'DiGitax Suite ejecuta la Doble Validación en Tiempo Real con escaneo OCR y prellenado de formatos 606/607.',
    documentacionOficial: 'https://digitax.do/guia-fiscal-dgii.html',
    plataformaWeb: 'https://digitax.do'
  };
}

module.exports = {
  validarRNC,
  validarCedula,
  validarIdentificacion,
  validarNCF,
  validarECF,
  informacionDobleValidacion,
  TIPOS_NCF,
  TIPOS_ECF
};
