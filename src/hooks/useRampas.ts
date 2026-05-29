import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Rampa } from '../types';

export function useRampas() {
  const [rampas, setRampas] = useState<Rampa[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRampas = useCallback(async () => {
    const { data, error } = await supabase
      .from('rampas')
      .select('*')
      .order('codigo');
    if (error) { console.error('useRampas:', error.message); return; }
    if (data) setRampas(data as Rampa[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRampas();
    const ch = supabase
      .channel('rampas-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rampas' }, fetchRampas)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchRampas]);

  const asignarUnidad = useCallback(async (rampaId: string, unidadId: string) => {
    const { error } = await supabase
      .from('rampas')
      .update({ estado: 'ocupada', unidad_id: unidadId })
      .eq('id', rampaId);
    if (error) console.error('asignarUnidad:', error.message);
  }, []);

  const liberarRampa = useCallback(async (rampaId: string) => {
    const { error } = await supabase
      .from('rampas')
      .update({ estado: 'libre', unidad_id: null })
      .eq('id', rampaId);
    if (error) console.error('liberarRampa:', error.message);
  }, []);

  return { rampas, loading, fetchRampas, asignarUnidad, liberarRampa };
}
