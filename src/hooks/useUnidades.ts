import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface UnidadRow {
  id: string;
  placa: string;
  empresa_nombre: string | null;
  ruta: string | null;
  rampa_id: string | null;
  rampa_codigo: string | null;
  estado: string;
  bultos_declarados: number;
  bultos_contados: number | null;
  num_precinto: string | null;
  t2_rampa: string | null;
  t4_carga_fin: string | null;
  t5_precinto: string | null;
  created_at: string;
}

export interface UnidadInsert {
  placa: string;
  empresa_nombre?: string;
  ruta?: string;
  estado?: string;
  rampa_id?: string;
  bultos_declarados: number;
  t2_rampa?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): UnidadRow {
  return {
    id: row.id,
    placa: row.placa,
    empresa_nombre: row.empresa_nombre ?? null,
    ruta: row.ruta ?? null,
    rampa_id: row.rampa_id ?? null,
    rampa_codigo: row.rampa?.codigo ?? null,
    estado: row.estado,
    bultos_declarados: row.bultos_declarados ?? 0,
    bultos_contados: row.bultos_contados ?? null,
    num_precinto: row.num_precinto ?? null,
    t2_rampa: row.t2_rampa ?? null,
    t4_carga_fin: row.t4_carga_fin ?? null,
    t5_precinto: row.t5_precinto ?? null,
    created_at: row.created_at,
  };
}

export function useUnidades() {
  const [unidades, setUnidades] = useState<UnidadRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUnidades = useCallback(async () => {
    const { data, error } = await supabase
      .from('unidades')
      .select('*, rampa:rampas(codigo)')
      .order('created_at', { ascending: false });
    if (error) { console.error('useUnidades:', error.message); return; }
    if (data) setUnidades(data.map(mapRow));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchUnidades();
    const ch = supabase
      .channel('unidades-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'unidades' }, fetchUnidades)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchUnidades]);

  const insertarUnidad = useCallback(async (payload: UnidadInsert): Promise<string | null> => {
    const { data, error } = await supabase
      .from('unidades')
      .insert(payload)
      .select('id')
      .single();
    if (error) { console.error('insertarUnidad:', error.message); return null; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data as any).id as string;
  }, []);

  const actualizarEstado = useCallback(async (
    id: string,
    estado: string,
    extra?: Record<string, unknown>
  ) => {
    const { error } = await supabase
      .from('unidades')
      .update({ estado, ...extra })
      .eq('id', id);
    if (error) console.error('actualizarEstado:', error.message);
  }, []);

  const eliminarUnidad = useCallback(async (id: string) => {
    await supabase.from('unidades').delete().eq('id', id);
  }, []);

  return { unidades, loading, fetchUnidades, insertarUnidad, actualizarEstado, eliminarUnidad };
}
