import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Alerta } from '../types';

export function useAlertas(paraRol?: string) {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlertas = useCallback(async () => {
    const query = paraRol
      ? supabase.from('alertas').select('*').eq('para_rol', paraRol).order('created_at', { ascending: false })
      : supabase.from('alertas').select('*').order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) { console.error('useAlertas:', error.message); return; }
    if (data) setAlertas(data as Alerta[]);
    setLoading(false);
  }, [paraRol]);

  useEffect(() => {
    fetchAlertas();
    const ch = supabase
      .channel(`alertas-rt-${paraRol ?? 'all'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alertas' }, fetchAlertas)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAlertas, paraRol]);

  const marcarLeida = useCallback(async (id: string) => {
    const { error } = await supabase.from('alertas').update({ leida: true }).eq('id', id);
    if (error) console.error('marcarLeida:', error.message);
  }, []);

  const crearAlerta = useCallback(async (alerta: Omit<Alerta, 'id' | 'created_at'>) => {
    const { error } = await supabase.from('alertas').insert(alerta);
    if (error) console.error('crearAlerta:', error.message);
  }, []);

  return { alertas, loading, fetchAlertas, marcarLeida, crearAlerta };
}
