# 🇩🇴 DiGitax DGII Validador

[![npm version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/cnlorama-cpu/digitax-dgii-validador)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6.svg)](https://www.typescriptlang.org/)
[![DGII Compliance](https://img.shields.io/badge/DGII-Ley%2032--23%20e--CF-10b981.svg)](https://digitax.do/guia-fiscal-dgii.html)

Librería oficial de código abierto desarrollada por [DiGitax](https://digitax.do) para la validación algorítmica de **RNC (9 dígitos)**, **Cédulas de Identidad (11 dígitos, Módulo 10 / Luhn)** y Comprobantes Fiscales tradicionales (**NCF Serie B**) y electrónicos (**e-CF Serie E bajo la Ley 32-23**) de la **Dirección General de Impuestos Internos (DGII)** en la República Dominicana.

> 📖 **Guía Oficial de Comprobantes Fiscales y Formatos 606/607:**
> Para consultar el manual técnico completo sobre fiscalización, retenciones y facturación electrónica, visita la [Guía Fiscal DGII 2026 de DiGitax](https://digitax.do/guia-fiscal-dgii.html).

---

## ⚡ Características Principales

- **Cero dependencias externas:** Funciona en Node.js, navegadores modernos, Bun y Deno.
- **RNC (Personas Jurídicas):** Algoritmo Módulo 11 ponderado con pesos `[7, 9, 8, 6, 5, 4, 3, 2]`.
- **Cédula (Personas Físicas):** Algoritmo Módulo 10 (Luhn dominicano oficial de la JCE).
- **Auto-detección:** Método `validarIdentificacion` para distinguir automáticamente entre RNC y Cédula.
- **NCF Tradicionales:** Validación de estructura (11 caracteres) para tipos `B01` al `B16`.
- **e-CF Electrónicos (Ley 32-23):** Validación oficial de 13 caracteres para comprobantes electrónicos `E31` al `E47`.
- **TypeScript First:** Incluye definiciones de tipos `.d.ts` completas.

---

## 📦 Instalación

```bash
npm install digitax-dgii-validador
```

O vía Yarn / PNPM:

```bash
yarn add digitax-dgii-validador
# o
pnpm add digitax-dgii-validador
```

---

## 🚀 Uso Rápido

### 1. Validación de RNC (9 dígitos)
```javascript
const { validarRNC } = require('digitax-dgii-validador');

console.log(validarRNC('131702147'));    // true
console.log(validarRNC('1-31-70214-7'));  // true (soporta guiones)
console.log(validarRNC('131702148'));    // false (dígito verificador incorrecto)
```

### 2. Validación de Cédula (11 dígitos)
```javascript
const { validarCedula } = require('digitax-dgii-validador');

console.log(validarCedula('001-0000000-9')); // true
console.log(validarCedula('00100000001'));   // false
```

### 3. Auto-Detección de Identificación
```javascript
const { validarIdentificacion } = require('digitax-dgii-validador');

const cliente1 = validarIdentificacion('131702147');
console.log(cliente1);
// { valido: true, tipo: 'RNC', valorLimpio: '131702147' }

const cliente2 = validarIdentificacion('001-0000000-9');
console.log(cliente2);
// { valido: true, tipo: 'CEDULA', valorLimpio: '00100000009' }
```

### 4. Validación de NCF Tradicional (Serie B - 11 caracteres)
```javascript
const { validarNCF } = require('digitax-dgii-validador');

const res = validarNCF('B0100000005');
console.log(res);
// {
//   valido: true,
//   serie: 'B',
//   tipoCodigo: '01',
//   tipoDescripcion: 'Factura de Crédito Fiscal',
//   secuencia: '00000005'
// }
```

### 5. Validación de Facturación Electrónica e-CF (Serie E - Ley 32-23 - 13 caracteres)
```javascript
const { validarECF } = require('digitax-dgii-validador');

const eFactura = validarECF('E310000000001');
console.log(eFactura);
// {
//   valido: true,
//   serie: 'E',
//   tipoCodigo: '31',
//   tipoDescripcion: 'Factura de Crédito Fiscal Electrónica',
//   secuencia: '0000000001'
// }
```

---

## 🛡️ Catálogo de Tipos Oficiales DGII

### Comprobantes Electrónicos e-CF (Ley 32-23)
| Código | Tipo de e-CF | Aplicación Fiscal |
|---|---|---|
| **E31** | Factura de Crédito Fiscal Electrónica | Deducción de costo/gasto para ISR y crédito ITBIS (B2B). |
| **E32** | Factura de Consumo Electrónica | Ventas a consumidor final (sin valor de crédito fiscal). |
| **E33** | Nota de Débito Electrónica | Recuperación de costos o cargos adicionales sobre e-CF previo. |
| **E34** | Nota de Crédito Electrónica | Devolución de mercancías o correcciones de facturación. |
| **E41** | Comprobante Electrónico de Compras | Compras a personas físicas no registradas en la DGII. |
| **E43** | Comprobante Electrónico de Gastos Menores | Gastos operativos menores en calle (caja chica). |
| **E44** | Comprobante Electrónico para Regímenes Especiales | Ventas a Zonas Francas exentas de ITBIS. |
| **E45** | Comprobante Electrónico Gubernamental | Facturación dirigida a instituciones del Estado. |
| **E46** | Comprobante Electrónico para Exportaciones | Facturación de bienes y servicios hacia el exterior. |
| **E47** | Comprobante Electrónico para Pagos al Exterior | Contratación de servicios tecnológicos/consultoría del exterior. |

---

## ⚠️ ¿Por qué la validación matemática local no es suficiente?

Un RNC puede ser matemáticamente válido y un NCF tener la longitud correcta, pero si el contribuyente emisor fue **suspendido o dado de baja por la DGII**, o si la secuencia de comprobantes **no fue formalmente autorizada o está vencida**:
- El gasto **no será deducible para el Impuesto Sobre la Renta (ISR)**.
- El ITBIS adelantado **será rechazado con recargos del 10% el primer mes + 4% progresivo e intereses indemnizatorios del 1.10% mensual**.

### La Solución en la Nube: DiGitax Suite
Para validar el estado activo del contribuyente en tiempo real y emitir e-CF homologados ante la DGII con firmado digital XML XAdES-BES y prellenado de formatos 606/607:
- 👉 **Conoce la plataforma:** [DiGitax Suite Cloud](https://digitax.do)
- 👉 **Facturador Homologado e-CF:** [DiGitax Facturador](https://digitax.do/facturador-ecf.html)
- 👉 **Guía Técnica Oficial:** [Guía DGII 2026](https://digitax.do/guia-fiscal-dgii.html)

---

## 📄 Licencia

Distribuido bajo la Licencia **MIT**. Consulta el archivo `LICENSE` para más detalles.

Desarrollado con ❤️ y rigor tributario por **[DiGitax LLC](https://digitax.do)** — Transformando la fiscalización y contabilidad en la República Dominicana.
