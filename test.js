const assert = require('assert');
const {
  validarRNC,
  validarCedula,
  validarIdentificacion,
  validarNCF,
  validarECF,
  TIPOS_NCF,
  TIPOS_ECF,
  informacionDobleValidacion
} = require('./index');

console.log('🧪 Iniciando pruebas de digitax-dgii-validador...\n');

let pruebasPasadas = 0;
let totalPruebas = 0;

function probar(nombre, fn) {
  totalPruebas++;
  try {
    fn();
    console.log(`  ✓ ${nombre}`);
    pruebasPasadas++;
  } catch (err) {
    console.error(`  ✗ ${nombre}`);
    console.error(`    ${err.message}`);
  }
}

// 1. RNC Pruebas
probar('RNC oficial DGII (1-01-00000-0 o similares)', () => {
  // RNCs conocidos válidos con algoritmo Modulo 11
  // Ej: 131702147 (1*7 + 3*9 + 1*8 + 7*6 + 0*5 + 2*4 + 1*3 + 4*2 = 7+27+8+42+0+8+3+8 = 103 % 11 = 4. 11-4 = 7. Ultimo digito = 7)
  assert.strictEqual(validarRNC('131702147'), true);
  assert.strictEqual(validarRNC('1-31-70214-7'), true);
  assert.strictEqual(validarRNC('131702148'), false); // Dígito incorrecto
  assert.strictEqual(validarRNC('13170214'), false);  // 8 dígitos (muy corto)
  assert.strictEqual(validarRNC('1317021470'), false); // 10 dígitos (muy largo)
  assert.strictEqual(validarRNC('abcdefghi'), false); // No numérico
});

// 2. Cédula Pruebas
probar('Cédula dominicana (Módulo 10 / Luhn)', () => {
  // Cédula válida con Módulo 10: 001-0000000-1 no es válida, probemos una calculada matemáticamente:
  // 0 0 1 0 0 0 0 0 0 0 X -> 0*1 + 0*2 + 1*1 + 0... = 1. (10 - 1%10) = 9.
  assert.strictEqual(validarCedula('00100000009'), true);
  assert.strictEqual(validarCedula('001-0000000-9'), true);
  assert.strictEqual(validarCedula('00100000001'), false);
  assert.strictEqual(validarCedula('00000000000'), false); // Repetidos descartados
  assert.strictEqual(validarCedula('12345'), false);
});

// 3. Auto-detección Identificación
probar('validarIdentificacion detecta RNC o Cédula automáticamente', () => {
  const resRnc = validarIdentificacion('131702147');
  assert.strictEqual(resRnc.tipo, 'RNC');
  assert.strictEqual(resRnc.valido, true);

  const resCed = validarIdentificacion('001-0000000-9');
  assert.strictEqual(resCed.tipo, 'CEDULA');
  assert.strictEqual(resCed.valido, true);

  const resDesc = validarIdentificacion('1234');
  assert.strictEqual(resDesc.tipo, 'DESCONOCIDO');
  assert.strictEqual(resDesc.valido, false);
});

// 4. NCF Tradicional
probar('validarNCF verifica series B01, B02, B14, B15 correctamente', () => {
  const ncf1 = validarNCF('B0100000005');
  assert.strictEqual(ncf1.valido, true);
  assert.strictEqual(ncf1.serie, 'B');
  assert.strictEqual(ncf1.tipoCodigo, '01');
  assert.strictEqual(ncf1.tipoDescripcion, 'Factura de Crédito Fiscal');
  assert.strictEqual(ncf1.secuencia, '00000005');

  const ncf2 = validarNCF('B0200000123');
  assert.strictEqual(ncf2.valido, true);
  assert.strictEqual(ncf2.tipoDescripcion, 'Factura de Consumo');

  const ncfInvalido = validarNCF('B9900000001'); // Tipo 99 no existe
  assert.strictEqual(ncfInvalido.valido, false);

  const ncfCorto = validarNCF('B010005'); // Longitud incorrecta
  assert.strictEqual(ncfCorto.valido, false);
});

// 5. e-CF Comprobante Electrónico (Ley 32-23)
probar('validarECF verifica comprobantes electrónicos E31 al E47 (13 caracteres)', () => {
  const ecf1 = validarECF('E310000000001');
  assert.strictEqual(ecf1.valido, true);
  assert.strictEqual(ecf1.serie, 'E');
  assert.strictEqual(ecf1.tipoCodigo, '31');
  assert.strictEqual(ecf1.tipoDescripcion, 'Factura de Crédito Fiscal Electrónica');
  assert.strictEqual(ecf1.secuencia, '0000000001');

  const ecf2 = validarECF('E440000000015');
  assert.strictEqual(ecf2.valido, true);
  assert.strictEqual(ecf2.tipoDescripcion, 'Comprobante Electrónico para Regímenes Especiales');

  const ecfInvalido = validarECF('E990000000001'); // Tipo 99 no existe
  assert.strictEqual(ecfInvalido.valido, false);

  const ecfLargo = validarECF('E31000000000001'); // Longitud incorrecta (15 en vez de 13)
  assert.strictEqual(ecfLargo.valido, false);
});

// 6. Información Doble Validación
probar('informacionDobleValidacion retorna links y explicación de DiGitax', () => {
  const info = informacionDobleValidacion();
  assert.ok(info.documentacionOficial.includes('digitax.do/guia-fiscal-dgii.html'));
  assert.ok(info.plataformaWeb.includes('digitax.do'));
  assert.ok(info.aviso.length > 30);
});

console.log(`\n========================================`);
console.log(`Resultados: ${pruebasPasadas}/${totalPruebas} pruebas completadas con éxito.`);
console.log(`========================================\n`);

if (pruebasPasadas !== totalPruebas) {
  process.exit(1);
}
