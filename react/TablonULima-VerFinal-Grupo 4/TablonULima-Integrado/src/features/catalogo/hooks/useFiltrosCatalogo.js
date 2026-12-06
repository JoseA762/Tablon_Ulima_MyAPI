// Estado del catálogo en la URL: /catalogo?q=calculo&categoria=Libros%20de%20texto&curso=Cálculo%20I&min=40&max=120&condicion=…&orden=asc&p=2
// Así la búsqueda del encabezado, los enlaces de categorías y la recarga de página conservan los filtros.
import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useFiltrosCatalogo(tope) {
  const [params, setParams] = useSearchParams();

  const filtros = useMemo(() => {
    const min = Number(params.get('min')) || 0;
    const maxParam = params.get('max');
    return {
      q: params.get('q') || '',
      categorias: params.getAll('categoria'),
      curso: params.get('curso') || '',
      min,
      max: maxParam === null ? tope : Math.max(min, Number(maxParam) || 0),
      condiciones: params.getAll('condicion')
    };
  }, [params, tope]);

  const orden = params.get('orden') || 'recientes';
  const pagina = Number(params.get('p')) || 1;

  // Aplica cambios y vuelve a la página 1 (salvo que se cambie la página).
  const cambiar = useCallback(fn => {
    const next = new URLSearchParams(params);
    fn(next);
    if (!fn.mantienePagina) next.delete('p');
    setParams(next, { replace: true });
  }, [params, setParams]);

  const alternar = (clave, valor) => cambiar(next => {
    const actuales = next.getAll(clave);
    next.delete(clave);
    (actuales.includes(valor) ? actuales.filter(v => v !== valor) : [...actuales, valor]).forEach(v => next.append(clave, v));
  });

  const acciones = {
    alternarCategoria: c => alternar('categoria', c),
    alternarCondicion: c => alternar('condicion', c),
    setCurso: curso => cambiar(next => (curso ? next.set('curso', curso) : next.delete('curso'))),
    setPrecio: (min, max) => cambiar(next => {
      if (min > 0) next.set('min', String(min)); else next.delete('min');
      if (max < tope) next.set('max', String(max)); else next.delete('max');
    }),
    setOrden: o => cambiar(next => (o === 'recientes' ? next.delete('orden') : next.set('orden', o))),
    setPagina: p => {
      const fn = next => next.set('p', String(p));
      fn.mantienePagina = true;
      cambiar(fn);
      window.scrollTo(0, 0);
    },
    quitarChip: ({ categoria, condicion, curso, precio }) => {
      if (categoria) alternar('categoria', categoria);
      else if (condicion) alternar('condicion', condicion);
      else if (curso) cambiar(next => next.delete('curso'));
      else if (precio) cambiar(next => { next.delete('min'); next.delete('max'); });
    },
    // Quita los filtros, pero conserva el texto buscado.
    limpiarFiltros: () => cambiar(next => ['categoria', 'curso', 'min', 'max', 'condicion'].forEach(k => next.delete(k))),
    limpiarBusqueda: () => cambiar(next => next.delete('q'))
  };

  return { filtros, orden, pagina, ...acciones };
}
