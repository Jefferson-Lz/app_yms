/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CargaEstado = 'Pendiente' | 'En Proceso' | 'Asignado' | 'Pendiente Placa';

export interface Carga {
  id: string;
  fecha: string;
  ruta: string;
  bultos: number;
  volumen: number;
  placaConf: string | null;
  estado: CargaEstado;
  placaAlerta?: boolean;
  chofer?: string | null;
  choferDni?: string | null;
  choferLicencia?: string | null;
  choferMtc?: string | null;
  estibas?: number | null;
}

export type UnidadEstado = 'COMPLETADO' | 'INICIADO' | 'TARDE' | 'EXCESO TIEMPO';

export interface UnidadCiclo {
  id: string;
  placa: string;
  ruta: string;
  horaCita: string;
  ingreso: string;
  ingresoAlerta?: boolean; // True to highlight red
  inicioCarga: string; // "Pendiente", "Detenido" or actual time
  finCarga: string;
  salidaCD: string;
  tiempoCicloTotal: string;
  estado: UnidadEstado;
  progresoBultos: number; // 0-100 percentage
  muelle?: string;
  conductor?: string;
  agenciaTransp?: string;
}

export interface OperacionLog {
  id: string;
  timestamp: string;
  unidad: string;
  mensaje: string;
  tipo: 'info' | 'success' | 'warning' | 'error';
}

export type PersonalRol = 'Chofer' | 'Estiba' | 'Coordinador';
export type PersonalEstado = 'Activo' | 'Acceso Restringido';

export interface RegistroPersonal {
  id: string;
  dni: string;
  nombre: string;
  rol: PersonalRol;
  empresa: string;
  fechaIngreso: string;
  horaIngreso: string;
  eppAprobado: boolean;
  induccionAprobada: boolean;
  estado: PersonalEstado;
  temperatura?: string;
  observaciones?: string;
  licenciaConducir?: string;
  codigoMTC?: string;
  homologado?: boolean;
}

export type VehiculoTipo = 'Tracto' | 'Furgón' | 'Semitrailer' | 'Sencillo';
export type VehiculoEstado = 'Activo' | 'Acceso Restringido';

export interface RegistroVehiculo {
  id: string;
  placa: string;
  tipo: VehiculoTipo;
  capacidadM3: number;
  capacidadTn: number;
  empresa: string;
  conductorAsignado?: string;
  homologado: boolean;
  estado: VehiculoEstado;
  fechaIngreso: string;
  observaciones?: string;
}
