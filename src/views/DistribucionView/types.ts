// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ConsolidationDetail {
  cdCarga: string;
  numCarga: string;
  codRuta: string;
  subruta: string;
  bultos: number;
  volumen: number;
}

export interface ScheduleItem {
  id: string;
  proveedor: string;
  codRuta: string;
  ruta: string;
  horaCita: string;
  bultosSimulados: number;
  volumenSimulado: string;
  origen: string;
  unidadSolicitada: string;
  confirmacionProveedor: string;
  status: 'Confirmado' | 'Pendiente';
  subrutas?: ConsolidationDetail[];
}

export interface ResumenItem {
  id: string;
  proveedor: string;
  nombreRuta: string;
  horaCita: string;
  bultosTotal: number;
  pesoProgramado: number;
  volumenM3: number;
  utSolicitada: string;
  t1Solicitados: number;
}

export interface ProveedorInfo {
  id: string;
  nombre: string;
  totalFlotilla: number;
  rutasAsignadas: string[];
  nivelCumplimiento: number; // percentage
  demoraSLA: string; // e.g., "12 min"
  conductoresActivos: number;
  contacto: string;
  telefono: string;
  status: 'Activo' | 'Inactivo';
}

export interface RutaItem {
  id: string;
  codRuta: string;
  origen: string;
  destino: string;
  distancia: string; // e.g., "345 km"
  tiempoEstimado: string; // e.g., "4h 30m"
  docksDisponibles: number;
  unidadesEnTransito: number;
  coordenadasSvg: { x: number; y: number }; // For visual mapping simulation
  gravedadCarga: 'Alta' | 'Media' | 'Baja';
}

export type ActiveView = 'dashboard' | 'programacion' | 'rutas' | 'proveedores' | 'personal' | 'reportes' | 'ajustes';
export type SubViewFilter = 'envios' | 'flota' | 'almacen';
