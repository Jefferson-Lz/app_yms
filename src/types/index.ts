// ─── Empresas ────────────────────────────────────────────────────────────────

export interface Empresa {
  id: string;
  nombre: string;
  ruc?: string;
  total_flotilla?: number;
  nivel_cumplimiento?: number;
  demora_sla_min?: number;
  contacto_nombre?: string;
  contacto_telefono?: string;
  estado: 'activo' | 'inactivo';
}

// ─── Vehículos ───────────────────────────────────────────────────────────────

export type VehiculoTipo = 'Tracto' | 'Furgón' | 'Semitrailer' | 'Sencillo';
export type VehiculoEstado = 'Activo' | 'Acceso Restringido';

export interface Vehiculo {
  id: string;
  placa: string;
  tipo: VehiculoTipo;
  empresa_id: string;
  capacidad_m3?: number;
  capacidad_tn?: number;
  homologado: boolean;
  estado: VehiculoEstado;
  placa_alerta?: boolean;
  observaciones?: string;
}

// ─── Personal ────────────────────────────────────────────────────────────────

export type PersonalRol = 'Chofer' | 'Estiba' | 'Coordinador';
export type PersonalEstado = 'Activo' | 'Acceso Restringido';

export interface Personal {
  id: string;
  dni: string;
  nombre: string;
  rol: PersonalRol;
  empresa_id: string;
  epp_aprobado: boolean;
  induccion_aprobada: boolean;
  homologado: boolean;
  licencia_conducir?: string;
  codigo_mtc?: string;
  tipo_sangre?: string;
  estado: PersonalEstado;
  observaciones?: string;
}

// ─── Programación ────────────────────────────────────────────────────────────

export interface Subruta {
  cdCarga: string;
  numCarga: string;
  codRuta: string;
  subruta: string;
  bultos: number;
  volumen: number;
}

export interface Programacion {
  id: string;
  empresa_id: string;
  cod_ruta?: string;
  ruta: string;
  origen?: string;
  hora_cita: string;
  bultos_simulados: number;
  volumen_simulado_m3?: number;
  peso_programado_kg?: number;
  unidad_solicitada?: string;
  confirmacion_proveedor?: string;
  status: 'Confirmado' | 'Pendiente';
  subrutas?: Subruta[];
}

// ─── Rampas ──────────────────────────────────────────────────────────────────

export type RampaEstado = 'libre' | 'ocupada' | 'mantenimiento';

export interface Rampa {
  id: string;
  codigo: string;
  estado: RampaEstado;
  unidad_id?: string | null;
}

// ─── Unidades (ciclo de vida) ─────────────────────────────────────────────────

export type UnidadEstado =
  | 'programada'
  | 'en_garita'
  | 'esperando_rampa'
  | 'en_rampa'
  | 'cargando'
  | 'carga_completa'
  | 'precinto_colocado'
  | 'guias_en_preparacion'
  | 'guias_listas'
  | 'salida'
  | 'rechazado';

export interface Unidad {
  id: string;
  programacion_id?: string;
  placa: string;
  empresa_id?: string;
  empresa_nombre?: string;
  chofer_nombre?: string;
  chofer_dni?: string;
  chofer_licencia?: string;
  chofer_mtc?: string;
  ruta?: string;
  hora_cita?: string;
  estado: UnidadEstado;
  rampa_id?: string | null;
  rampa_codigo?: string;
  bultos_declarados: number;
  bultos_contados?: number;
  num_precinto?: string;
  estibas_asignadas?: number;
  progreso_bultos: number;
  driver_validated: boolean;
  vehicle_validated: boolean;
  homologation_alert: boolean;
  ingreso_alerta: boolean;
  t1_garita?: string;
  t2_rampa?: string;
  t3_carga_inicio?: string;
  t4_carga_fin?: string;
  t5_precinto?: string;
  t_guias_entregadas?: string;
  authorized_by?: string;
  comments?: string;
  observaciones?: string;
  created_at?: string;
}

// ─── Guías ───────────────────────────────────────────────────────────────────

export type GuiaEstado = 'en_preparacion' | 'lista' | 'entregada';

export interface Guia {
  id: string;
  unidad_id: string;
  num_guia?: string;
  ruta_destino?: string;
  estado: GuiaEstado;
  preparada_por?: string;
  created_at?: string;
  entregada_at?: string;
}

// ─── Alertas ─────────────────────────────────────────────────────────────────

export type AlertaTipo = 'precinto_aprobado' | 'rampa_asignada' | 'carga_completa' | 'homologacion';

export interface Alerta {
  id: string;
  tipo: AlertaTipo;
  unidad_id: string;
  mensaje: string;
  para_rol: string;
  leida: boolean;
  created_at: string;
}

// ─── Usuarios ────────────────────────────────────────────────────────────────

export type UserRol =
  | 'garita'
  | 'operaciones'
  | 'distribucion'
  | 'prevencionista'
  | 'estibador'
  | 'transporte';

export interface Usuario {
  id: string;
  nombre: string;
  rol: UserRol;
  empresa_id?: string;
  activo: boolean;
}

// ─── Estado compartido (localStorage bridge — hasta integrar Supabase) ────────

export interface YMSSharedState {
  unidades: Unidad[];
  rampas: Rampa[];
  alertas: Alerta[];
  guias: Guia[];
  lastUpdated: string;
}
