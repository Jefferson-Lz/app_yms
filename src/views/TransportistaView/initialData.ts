// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Carga, UnidadCiclo, OperacionLog, RegistroPersonal, RegistroVehiculo } from './types';

export const INITIAL_CARGAS: Carga[] = [
  {
    id: 'CRG-101',
    fecha: '24/10 08:30',
    ruta: 'AREQUIPA',
    bultos: 450,
    volumen: 120,
    placaConf: null,
    estado: 'Pendiente'
  },
  {
    id: 'CRG-102',
    fecha: '24/10 09:15',
    ruta: 'CHICLAYO',
    bultos: 220,
    volumen: 65,
    placaConf: 'XYZ-789',
    estado: 'En Proceso',
    placaAlerta: true
  },
  {
    id: 'CRG-103',
    fecha: '23/10 16:40',
    ruta: 'CAJAMARCA',
    bultos: 890,
    volumen: 310,
    placaConf: 'ABC-123',
    estado: 'Asignado',
    chofer: 'Juan Carlos Pérez',
    choferDni: '45678123',
    choferLicencia: 'Q45678123',
    choferMtc: 'MTC-45678123',
    estibas: 3
  },
  {
    id: 'CRG-104',
    fecha: '24/10 11:00',
    ruta: 'CUSCO',
    bultos: 150,
    volumen: 45,
    placaConf: null,
    estado: 'Pendiente Placa'
  },
  // Additional for pagination and filters
  {
    id: 'CRG-105',
    fecha: '24/10 12:30',
    ruta: 'IQUITOS',
    bultos: 380,
    volumen: 110,
    placaConf: 'DEF-456',
    estado: 'Asignado',
    chofer: 'Oscar Eduardo Benitez',
    choferDni: '56789012',
    choferLicencia: 'Q56789012',
    choferMtc: 'MTC-56789012',
    estibas: 4
  },
  {
    id: 'CRG-106',
    fecha: '24/10 14:00',
    ruta: 'PIURA',
    bultos: 500,
    volumen: 140,
    placaConf: 'PQR-777',
    estado: 'En Proceso'
  },
  {
    id: 'CRG-107',
    fecha: '24/10 15:15',
    ruta: 'TRUJILLO',
    bultos: 120,
    volumen: 35,
    placaConf: null,
    estado: 'Pendiente'
  },
  {
    id: 'CRG-108',
    fecha: '24/10 16:45',
    ruta: 'HUANCAYO',
    bultos: 420,
    volumen: 95,
    placaConf: null,
    estado: 'Pendiente Placa'
  },
  {
    id: 'CRG-109',
    fecha: '24/10 18:00',
    ruta: 'TACNA',
    bultos: 600,
    volumen: 180,
    placaConf: 'XYZ-101',
    estado: 'Asignado',
    chofer: 'Felipe Manuel Rojas',
    choferDni: '67890123',
    choferLicencia: 'Q67890123',
    choferMtc: 'MTC-67890123',
    estibas: 2
  },
  {
    id: 'CRG-110',
    fecha: '24/10 19:30',
    ruta: 'CHIMBOTE',
    bultos: 210,
    volumen: 50,
    placaConf: 'ABC-999',
    estado: 'En Proceso'
  },
  {
    id: 'CRG-111',
    fecha: '24/10 21:00',
    ruta: 'PUNO',
    bultos: 90,
    volumen: 25,
    placaConf: null,
    estado: 'Pendiente'
  },
  {
    id: 'CRG-112',
    fecha: '25/10 01:20',
    ruta: 'ICA',
    bultos: 310,
    volumen: 85,
    placaConf: 'YUB-889',
    estado: 'Asignado',
    chofer: 'Juan Carlos Pérez',
    choferDni: '45678123',
    choferLicencia: 'Q45678123',
    choferMtc: 'MTC-45678123',
    estibas: 3
  }
];

export const INITIAL_UNIDADES: UnidadCiclo[] = [
  {
    id: 'U-001',
    placa: 'ABC-1234',
    ruta: 'AREQUIPA',
    horaCita: '08:30',
    ingreso: '08:15:32',
    inicioCarga: '08:45:10',
    finCarga: '09:30:05',
    salidaCD: '09:45:12',
    tiempoCicloTotal: '01:30 h',
    estado: 'COMPLETADO',
    progresoBultos: 100,
    muelle: 'Muelle 04',
    conductor: 'Carlos Mendoza',
    agenciaTransp: 'TransExpress S.A.'
  },
  {
    id: 'U-002',
    placa: 'XYZ-7890',
    ruta: 'CHICLAYO',
    horaCita: '09:15',
    ingreso: '09:10:45',
    inicioCarga: '09:25:00',
    finCarga: '--:--:--',
    salidaCD: '--:--:--',
    tiempoCicloTotal: '00:45 h',
    estado: 'INICIADO',
    progresoBultos: 50,
    muelle: 'Muelle 12',
    conductor: 'Jorge Díaz',
    agenciaTransp: 'Logística Rápida F&B'
  },
  {
    id: 'U-003',
    placa: 'HJK-5542',
    ruta: 'CAJAMARCA',
    horaCita: '09:30',
    ingreso: '09:40:12',
    ingresoAlerta: true,
    inicioCarga: 'Pendiente',
    finCarga: '--:--:--',
    salidaCD: 'Pendiente',
    tiempoCicloTotal: 'Pending',
    estado: 'TARDE',
    progresoBultos: 10,
    muelle: 'Muelle 01',
    conductor: 'Ernesto Valdéz',
    agenciaTransp: 'MLT Logistics Int'
  },
  {
    id: 'U-004',
    placa: 'LOM-0021',
    ruta: 'CUSCO',
    horaCita: '07:45',
    ingreso: '07:50:00',
    ingresoAlerta: true,
    inicioCarga: '08:10:00',
    finCarga: 'Detenido',
    salidaCD: 'Alerta',
    tiempoCicloTotal: '03:15 h',
    estado: 'EXCESO TIEMPO',
    progresoBultos: 15,
    muelle: 'Muelle 09',
    conductor: 'Raúl Cáceres',
    agenciaTransp: 'Transportes del Sur'
  },
  // Additional for pagination and state filters
  {
    id: 'U-005',
    placa: 'DEF-5678',
    ruta: 'IQUITOS',
    horaCita: '10:00',
    ingreso: '09:55:12',
    inicioCarga: '10:15:00',
    finCarga: '11:00:22',
    salidaCD: '11:15:24',
    tiempoCicloTotal: '01:20 h',
    estado: 'COMPLETADO',
    progresoBultos: 100,
    muelle: 'Muelle 03',
    conductor: 'Miguel Torres',
    agenciaTransp: 'TransAmazonas'
  },
  {
    id: 'U-006',
    placa: 'PLI-2401',
    ruta: 'PIURA',
    horaCita: '11:30',
    ingreso: '11:45:00',
    ingresoAlerta: true,
    inicioCarga: '11:55:00',
    finCarga: '--:--:--',
    salidaCD: '--:--:--',
    tiempoCicloTotal: '00:15 h',
    estado: 'INICIADO',
    progresoBultos: 40,
    muelle: 'Muelle 07',
    conductor: 'Juan Pérez',
    agenciaTransp: 'MLT Logistics Int'
  },
  {
    id: 'U-007',
    placa: 'WTR-8902',
    ruta: 'TRUJILLO',
    horaCita: '12:00',
    ingreso: '11:58:34',
    inicioCarga: 'Pendiente',
    finCarga: '--:--:--',
    salidaCD: 'Pendiente',
    tiempoCicloTotal: 'Pending',
    estado: 'TARDE',
    progresoBultos: 5,
    muelle: 'Muelle 06',
    conductor: 'Luis Gomez',
    agenciaTransp: 'TransExpress S.A.'
  },
  {
    id: 'U-008',
    placa: 'NOM-4431',
    ruta: 'PUNO',
    horaCita: '06:30',
    ingreso: '06:45:12',
    ingresoAlerta: true,
    inicioCarga: '07:00:00',
    finCarga: 'Detenido',
    salidaCD: 'Alerta',
    tiempoCicloTotal: '02:15 h',
    estado: 'EXCESO TIEMPO',
    progresoBultos: 80,
    muelle: 'Muelle 10',
    conductor: 'Fernando Castro',
    agenciaTransp: 'MLT Logistics Int'
  },
  {
    id: 'U-009',
    placa: 'KHY-9921',
    ruta: 'TACNA',
    horaCita: '13:00',
    ingreso: '12:50:30',
    inicioCarga: '13:10:00',
    finCarga: '14:20:15',
    salidaCD: '14:35:10',
    tiempoCicloTotal: '01:45 h',
    estado: 'COMPLETADO',
    progresoBultos: 100,
    muelle: 'Muelle 11',
    conductor: 'Pedro Morales',
    agenciaTransp: 'Logística Rápida F&B'
  },
  {
    id: 'U-010',
    placa: 'JHN-8711',
    ruta: 'HUANCAYO',
    horaCita: '13:45',
    ingreso: '13:35:00',
    inicioCarga: '13:50:00',
    finCarga: '--:--:--',
    salidaCD: '--:--:--',
    tiempoCicloTotal: '00:25 h',
    estado: 'INICIADO',
    progresoBultos: 25,
    muelle: 'Muelle 05',
    conductor: 'Armando Soto',
    agenciaTransp: 'MLT Logistics Int'
  }
];

export const INITIAL_LOGS: OperacionLog[] = [
  {
    id: 'log-1',
    timestamp: '08:15:32',
    unidad: 'ABC-1234',
    mensaje: 'Ingresó a patio de maniobras para cita de las 08:30 y fue asignado al Muelle 04.',
    tipo: 'success'
  },
  {
    id: 'log-2',
    timestamp: '08:45:10',
    unidad: 'ABC-1234',
    mensaje: 'Inició proceso de carga de bultos (Ruta: AREQUIPA).',
    tipo: 'info'
  },
  {
    id: 'log-3',
    timestamp: '09:10:45',
    unidad: 'XYZ-7890',
    mensaje: 'Ingresó a patio de maniobras para cita de las 09:15 y fue asignado al Muelle 12.',
    tipo: 'success'
  },
  {
    id: 'log-4',
    timestamp: '09:25:00',
    unidad: 'XYZ-7890',
    mensaje: 'Inició proceso de carga de bultos (Ruta: CHICLAYO).',
    tipo: 'info'
  },
  {
    id: 'log-5',
    timestamp: '09:30:05',
    unidad: 'ABC-1234',
    mensaje: 'Completó la carga de 450 bultos.',
    tipo: 'success'
  },
  {
    id: 'log-6',
    timestamp: '09:40:12',
    unidad: 'HJK-5542',
    mensaje: 'ALERTA: Unidad registra ingreso tardío para cita de las 09:30.',
    tipo: 'warning'
  },
  {
    id: 'log-7',
    timestamp: '09:45:12',
    unidad: 'ABC-1234',
    mensaje: 'Salió de las instalaciones del centro de distribución con destino a AREQUIPA.',
    tipo: 'success'
  },
  {
    id: 'log-8',
    timestamp: '09:55:00',
    unidad: 'LOM-0021',
    mensaje: 'ALERTA: Carga detenida temporalmente en Muelle 09 por revisión de pallet.',
    tipo: 'error'
  }
];

export const INITIAL_PERSONAL: RegistroPersonal[] = [
  {
    id: 'PERS-001',
    dni: '45678123',
    nombre: 'Juan Carlos Pérez',
    rol: 'Chofer',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '07:30:15',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Listo para despacho de ruta AREQUIPA',
    licenciaConducir: 'Q45678123',
    codigoMTC: 'MTC-45678123',
    homologado: true
  },
  {
    id: 'PERS-002',
    dni: '70231945',
    nombre: 'Sandro Miguel Torres',
    rol: 'Estiba',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '08:00:00',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Asignado a muelle de carga Norte',
    homologado: true
  },
  {
    id: 'PERS-003',
    dni: '12345678',
    nombre: 'Ana María Medina',
    rol: 'Coordinador',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '08:15:22',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Asignado a despacho general',
    homologado: true
  },
  {
    id: 'PERS-004',
    dni: '44558899',
    nombre: 'Julio Cesar Rivas',
    rol: 'Chofer',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '08:45:10',
    eppAprobado: false,
    induccionAprobada: true,
    estado: 'Acceso Restringido',
    observaciones: 'Falta renovación anual de ficha de homologación',
    licenciaConducir: 'Q44558899',
    codigoMTC: 'MTC-44558899',
    homologado: false
  },
  {
    id: 'PERS-005',
    dni: '10987654',
    nombre: 'Carlos Augusto Mendoza',
    rol: 'Coordinador',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '06:30:00',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Coordinador MLT de turno mañana',
    homologado: true
  },
  {
    id: 'PERS-006',
    dni: '78901234',
    nombre: 'Raúl Antonio Castro',
    rol: 'Estiba',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '07:15:00',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Asignado a Cuadrilla A (Norte)',
    homologado: true
  },
  {
    id: 'PERS-007',
    dni: '67890123',
    nombre: 'Felipe Manuel Rojas',
    rol: 'Estiba',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '07:22:15',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Asignado a Cuadrilla B (Sur)',
    homologado: true
  },
  {
    id: 'PERS-008',
    dni: '56789012',
    nombre: 'Oscar Eduardo Benitez',
    rol: 'Chofer',
    empresa: 'MLT Logistics',
    fechaIngreso: '2026-05-25',
    horaIngreso: '07:10:00',
    eppAprobado: true,
    induccionAprobada: true,
    estado: 'Activo',
    observaciones: 'Licencia AIIIC Vigente',
    licenciaConducir: 'Q56789012',
    codigoMTC: 'MTC-56789012',
    homologado: true
  }
];

export const INITIAL_VEHICULOS: RegistroVehiculo[] = [
  {
    id: 'VEH-001',
    placa: 'ABC-1234',
    tipo: 'Semitrailer',
    capacidadM3: 90,
    capacidadTn: 30,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Carlos Mendoza',
    homologado: true,
    estado: 'Activo',
    fechaIngreso: '2026-05-25',
    observaciones: 'Furgón Isotérmico en óptimo estado'
  },
  {
    id: 'VEH-002',
    placa: 'XYZ-7890',
    tipo: 'Furgón',
    capacidadM3: 45,
    capacidadTn: 12,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Jorge Díaz',
    homologado: true,
    estado: 'Activo',
    fechaIngreso: '2026-05-25',
    observaciones: 'Unidad homologada'
  },
  {
    id: 'VEH-003',
    placa: 'HJK-5542',
    tipo: 'Tracto',
    capacidadM3: 80,
    capacidadTn: 28,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Ernesto Valdéz',
    homologado: false,
    estado: 'Acceso Restringido',
    fechaIngreso: '2026-05-25',
    observaciones: 'Falta homologar placa'
  },
  {
    id: 'VEH-004',
    placa: 'LOM-0021',
    tipo: 'Sencillo',
    capacidadM3: 20,
    capacidadTn: 5,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Raúl Cáceres',
    homologado: true,
    estado: 'Activo',
    fechaIngreso: '2026-05-25',
    observaciones: 'Vehículo para distritos con restricción'
  },
  {
    id: 'VEH-005',
    placa: 'DEF-5678',
    tipo: 'Semitrailer',
    capacidadM3: 90,
    capacidadTn: 30,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Miguel Torres',
    homologado: true,
    estado: 'Activo',
    fechaIngreso: '2026-05-25',
    observaciones: 'Habilitado MTC'
  },
  {
    id: 'VEH-006',
    placa: 'PLI-2401',
    tipo: 'Furgón',
    capacidadM3: 30,
    capacidadTn: 8,
    empresa: 'MLT Logistics',
    conductorAsignado: 'Juan Pérez',
    homologado: false,
    estado: 'Acceso Restringido',
    fechaIngreso: '2026-05-25',
    observaciones: 'Falta inducción/homologación de unidad'
  }
];
