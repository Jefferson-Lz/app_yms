// @ts-nocheck
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VehicleEntry {
  id: string;
  plate: string;
  provider: string;
  route: string;
  driverName: string;
  driverDni: string;
  driverValidated: boolean;
  vehicleValidated: boolean;
  status: 'pendiente' | 'autorizado' | 'rechazado';
  timestamp: string;
  date: string;
  homologationAlert?: boolean;
  comments?: string;
  authorizedBy?: string;
  authorizedTime?: string;
  exitTime?: string;
  mtcCode?: string;
  driverLicense?: string;
  appointmentTime?: string;
  estibaStatus?: 'pendiente_estiba' | 'en_estiba' | 'completado_estiba';
  estibaDock?: string;
  estibaStevedores?: string;
  estibaStartTime?: string;
  estibaEndTime?: string;
}

export interface StevedoreEntry {
  id: string;
  name: string;
  dni: string;
  provider: string;
  entryType: 'Peatonal' | 'En Camión';
  profileValidated: boolean;
  status: 'pendiente' | 'autorizado' | 'rechazado';
  timestamp: string;
  date: string;
  homologationAlert?: boolean;
  comments?: string;
  authorizedBy?: string;
  authorizedTime?: string;
  exitTime?: string;
  estibaStatus?: 'pendiente_estiba' | 'en_estiba' | 'completado_estiba';
  estibaStartTime?: string;
  estibaEndTime?: string;
}

export interface SecurityAlert {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  time: string;
  resolved: boolean;
}

export const INITIAL_VEHICLES: VehicleEntry[] = [
  {
    id: 'v-user',
    plate: 'ACY124',
    provider: 'MLT Logistics',
    route: 'Lima Sur',
    driverName: 'FREDI LEON',
    driverDni: '1234433',
    driverValidated: false,
    vehicleValidated: false,
    status: 'pendiente',
    timestamp: '08:15',
    date: '2026-05-26',
    homologationAlert: false,
    mtcCode: '1347384',
    driverLicense: 'A3 1334422',
    appointmentTime: '08:30',
  },
  {
    id: 'v-1',
    plate: 'ABC-123',
    provider: 'MLT Logistics',
    route: 'Cusco',
    driverName: 'Carlos Mendoza',
    driverDni: '45678901',
    driverValidated: false,
    vehicleValidated: false,
    status: 'pendiente',
    timestamp: '08:30',
    date: '2026-05-26',
    homologationAlert: true,
    mtcCode: '1049283',
    driverLicense: 'A2 9384729',
    appointmentTime: '09:00',
  },
  {
    id: 'v-2',
    plate: 'XPZ-982',
    provider: 'DHL Express',
    route: 'Arequipa',
    driverName: 'Luis Torres',
    driverDni: '71239845',
    driverValidated: true,
    vehicleValidated: false,
    status: 'pendiente',
    timestamp: '09:12',
    date: '2026-05-26',
    homologationAlert: false,
    mtcCode: '1029384',
    driverLicense: 'A3 2938437',
    appointmentTime: '09:30',
  },
  {
    id: 'v-3',
    plate: 'HJK-456',
    provider: 'Transp. Rápido',
    route: 'Lima Norte',
    driverName: 'Julio Cesar Huamán',
    driverDni: '10482938',
    driverValidated: false,
    vehicleValidated: true,
    status: 'pendiente',
    timestamp: '09:45',
    date: '2026-05-26',
    homologationAlert: false,
    mtcCode: '1839284',
    driverLicense: 'A1 1029384',
    appointmentTime: '10:00',
  },
  {
    id: 'v-4',
    plate: 'PDF-789',
    provider: 'MLT Logistics',
    route: 'Huancayo',
    driverName: 'Renato Silva',
    driverDni: '09876543',
    driverValidated: true,
    vehicleValidated: true,
    status: 'autorizado',
    timestamp: '07:15',
    date: '2026-05-26',
    authorizedBy: 'Oficial Ramírez',
    authorizedTime: '07:22',
    mtcCode: '1293847',
    driverLicense: 'A3 1029384',
    appointmentTime: '07:30',
  },
  {
    id: 'v-5',
    plate: 'EFG-654',
    provider: 'Cargos del Perú',
    route: 'Ica',
    driverName: 'Alberto Quispe',
    driverDni: '23847561',
    driverValidated: true,
    vehicleValidated: true,
    status: 'autorizado',
    timestamp: '07:45',
    date: '2026-05-26',
    authorizedBy: 'Oficial Ramírez',
    authorizedTime: '07:50',
    mtcCode: '1029384',
    driverLicense: 'A2 2384756',
    appointmentTime: '08:00',
  },
  {
    id: 'v-6',
    plate: 'TYU-432',
    provider: 'DHL Express',
    route: 'Trujillo',
    driverName: 'Miguel Flores',
    driverDni: '98453210',
    driverValidated: false,
    vehicleValidated: false,
    status: 'rechazado',
    timestamp: '08:05',
    date: '2026-05-26',
    comments: 'DNI no coincide con registro de seguridad',
    authorizedBy: 'Oficial Ramírez',
    authorizedTime: '08:10',
    mtcCode: '1023912',
    driverLicense: 'A3 2938102',
    appointmentTime: '08:15',
  }
];

export const INITIAL_STEVEDORES: StevedoreEntry[] = [
  {
    id: 's-1',
    name: 'Juan Perez Soto',
    dni: '10293847',
    provider: 'Servicios Lima',
    entryType: 'Peatonal',
    profileValidated: true,
    status: 'pendiente',
    timestamp: '08:15',
    date: '2026-05-26',
  },
  {
    id: 's-2',
    name: 'Roberto Diaz',
    dni: '44332211',
    provider: 'Transp. Rápido',
    entryType: 'En Camión',
    profileValidated: false,
    status: 'pendiente',
    timestamp: '08:40',
    date: '2026-05-26',
  },
  {
    id: 's-3',
    name: 'Andrés Quispe',
    dni: '72381940',
    provider: 'Estibas del Sur',
    entryType: 'Peatonal',
    profileValidated: false,
    status: 'pendiente',
    timestamp: '09:20',
    date: '2026-05-26',
    homologationAlert: true,
  },
  {
    id: 's-4',
    name: 'Gabriel Flores',
    dni: '08371264',
    provider: 'Servicios Lima',
    entryType: 'Peatonal',
    profileValidated: true,
    status: 'autorizado',
    timestamp: '06:50',
    date: '2026-05-26',
    authorizedBy: 'Oficial Ramírez',
    authorizedTime: '06:55',
  },
  {
    id: 's-5',
    name: 'Manuel Sifuentes',
    dni: '38194829',
    provider: 'Estibas del Sur',
    entryType: 'En Camión',
    profileValidated: false,
    status: 'rechazado',
    timestamp: '07:30',
    date: '2026-05-26',
    comments: 'Eps vencido',
    authorizedBy: 'Oficial Ramírez',
    authorizedTime: '07:35',
  }
];

export const INITIAL_ALERTS: SecurityAlert[] = [
  {
    id: 'a-1',
    title: 'Alerta de Homologación',
    description: 'La placa ABC-123 de MLT Logistics tiene pendiente de actualizar su certificado anual de homologación.',
    severity: 'medium',
    time: '08:30',
    resolved: false,
  },
  {
    id: 'a-2',
    title: 'Conductor sin registro EPS',
    description: 'El estibador Manuel Sifuentes no cuenta con un seguro complementario de trabajo de riesgo (SCTR) vigente.',
    severity: 'high',
    time: '07:30',
    resolved: true,
  },
  {
    id: 'a-3',
    title: 'Falta Homologación Estibas',
    description: 'El estibador Andrés Quispe cuenta con un certificado de operación de montacargas vencido.',
    severity: 'medium',
    time: '09:20',
    resolved: false,
  }
];
