import { row, catalogValue, catalogOtroRows, RowOptions } from '../helpers/row.helper';

export function renderDatosGenerales(data: any, color: string, opts: RowOptions): string {
  if (!data) return '';

  const nombreCompleto = [data.nombre, data.primerApellido, data.segundoApellido].filter(Boolean).join(' ');

  const rows = [
    `<tr style="background-color: black; color: white;">
      <td colspan="2" style="padding: 5px; font-size: 11pt; font-weight: bold;">Nombre: ${nombreCompleto}</td>
    </tr>`,
    row('Clave Única de registro de población (CURP)', data.curp, { ...opts, censored: true }),
    row('Registro Federal de Contribuyentes (RFC)', data.rfc ? `${data.rfc.rfc}${data.rfc.homoClave}` : null, { ...opts, censored: true }),
    row('Homoclave', data.rfc?.homoClave, { ...opts, censored: true }),
    row('Correo electrónico institucional', data.correoElectronico?.institucional, opts),
    row('Correo electrónico personal/alterno', data.correoElectronico?.personal, { ...opts, censored: true }),
    row('Número telefónico de casa', data.telefono?.casa, { ...opts, censored: true }),
    row('Número celular personal', data.telefono?.celularPersonal, { ...opts, censored: true }),
    row('Situación personal/estado civil', catalogValue(data.situacionPersonalEstadoCivil), { ...opts, censored: true }),
    catalogOtroRows(data.regimenMatrimonial, 'Régimen Matrimonial', { ...opts, censored: true }, ['OTR']),
    row('País de Nacimiento', data.paisNacimiento, { ...opts, censored: true }),
    row('Nacionalidad', data.nacionalidad, { ...opts, censored: true }),
    row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true }),
  ];

  return `<table class="table">
    <thead>
      <tr style="background-color: ${color};">
        <th colspan="2" style="color: white; text-align: left; padding: 5px;"><h2 style="margin:0; font-size:12pt;">Mis Datos</h2></th>
      </tr>
    </thead>
    <tbody>${rows.join('')}</tbody>
  </table>`;
}
