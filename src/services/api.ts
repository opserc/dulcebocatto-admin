import { supabase } from './supabaseClient'
import type { 
  Postre, 
  ProduccionEntrada, 
  VentaPayload, 
  ReporteDiarioResumen,
  Cliente,
  Proveedor,
  MateriaPrima,
  CompraMateriaPrima,
  RecetaIngrediente,
  AnalisisVariacionPrecio,
  FrecuenciaCompraInsumo,
  SemafaroRentabilidad
} from '../types/inventario'

export const api = {
  // =========================================================================
  // 1. PRODUCTOS
  // =========================================================================
  async getProductos(params: { categoria?: string; reabastecer?: boolean } = {}): Promise<Postre[]> {
    let query = supabase.from('productos').select('*').eq('activo', true).order('nombre', { ascending: true })

    if (params.categoria && params.categoria !== 'Todas') {
      query = query.eq('categoria', params.categoria)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error en Supabase (getProductos): ${error.message}`)

    let lista = data as Postre[]
    if (params.reabastecer) {
      lista = lista.filter(p => p.stock_actual <= p.stock_minimo)
    }
    return lista
  },

  async crearProducto(payload: Partial<Postre>): Promise<Postre> {
    const postreData = {
      ...payload,
      stock_actual: payload.stock_inicial || 0
    }
    const { data, error } = await supabase.from('productos').insert([postreData]).select().single()
    if (error) throw new Error(`Error al crear producto: ${error.message}`)
    return data as Postre
  },

  async actualizarProducto(id: number, payload: Partial<Postre>): Promise<Postre> {
    const { data, error } = await supabase.from('productos').update(payload).eq('id', id).select().single()
    if (error) throw new Error(`Error al actualizar producto: ${error.message}`)
    return data as Postre
  },

  async cambiarEstadoProducto(id: number, activo: boolean): Promise<Postre> {
    const { data, error } = await supabase.from('productos').update({ activo }).eq('id', id).select().single()
    if (error) throw new Error(`Error al cambiar estado producto: ${error.message}`)
    return data as Postre
  },

  // =========================================================================
  // 2. CLIENTES
  // =========================================================================
  async getClientes(): Promise<Cliente[]> {
    const { data, error } = await supabase
      .from('clientes')
      .select('*, ventas(id, total_venta)')
      .order('nombre', { ascending: true })

    if (error) throw new Error(`Error al obtener clientes: ${error.message}`)

    return (data || []).map((c: any) => {
      const ventasList = c.ventas || []
      const totalCompras = ventasList.length
      const montoTotal = ventasList.reduce((sum: number, v: any) => sum + Number(v.total_venta || 0), 0)
      return {
        ...c,
        total_compras: totalCompras,
        monto_total_gastado: Number(montoTotal.toFixed(2))
      }
    })
  },

  async crearCliente(payload: Partial<Cliente>): Promise<Cliente> {
    const { data, error } = await supabase.from('clientes').insert([payload]).select().single()
    if (error) throw new Error(`Error al crear cliente: ${error.message}`)
    return data as Cliente
  },

  async actualizarCliente(id: number, payload: Partial<Cliente>): Promise<Cliente> {
    const { data, error } = await supabase.from('clientes').update(payload).eq('id', id).select().single()
    if (error) throw new Error(`Error al actualizar cliente: ${error.message}`)
    return data as Cliente
  },

  // =========================================================================
  // 3. PROVEEDORES
  // =========================================================================
  async getProveedores(): Promise<Proveedor[]> {
    const { data, error } = await supabase.from('proveedores').select('*').order('empresa', { ascending: true })
    if (error) throw new Error(`Error al obtener proveedores: ${error.message}`)
    return data as Proveedor[]
  },

  async crearProveedor(payload: Partial<Proveedor>): Promise<Proveedor> {
    const { data, error } = await supabase.from('proveedores').insert([payload]).select().single()
    if (error) throw new Error(`Error al crear proveedor: ${error.message}`)
    return data as Proveedor
  },

  async actualizarProveedor(id: number, payload: Partial<Proveedor>): Promise<Proveedor> {
    const { data, error } = await supabase.from('proveedores').update(payload).eq('id', id).select().single()
    if (error) throw new Error(`Error al actualizar proveedor: ${error.message}`)
    return data as Proveedor
  },

  // =========================================================================
  // 4. MATERIAS PRIMAS E HISTORIAL DE COMPRAS
  // =========================================================================
  async getMateriasPrimas(): Promise<MateriaPrima[]> {
    const { data, error } = await supabase.from('materias_primas').select('*').order('nombre', { ascending: true })
    if (error) throw new Error(`Error al obtener materias primas: ${error.message}`)
    return data as MateriaPrima[]
  },

  async crearMateriaPrima(payload: Partial<MateriaPrima>): Promise<MateriaPrima> {
    const { data, error } = await supabase.from('materias_primas').insert([payload]).select().single()
    if (error) throw new Error(`Error al crear materia prima: ${error.message}`)
    return data as MateriaPrima
  },

  async registrarCompraMateriaPrima(payload: CompraMateriaPrima): Promise<CompraMateriaPrima> {
    const { data: compra, error } = await supabase.from('compras_materias_primas').insert([payload]).select().single()
    if (error) throw new Error(`Error al registrar compra de materia prima: ${error.message}`)

    // Incrementar stock actual de la materia prima
    const { data: mpData } = await supabase.from('materias_primas').select('stock_actual').eq('id', payload.materia_prima_id).single()
    if (mpData) {
      const nuevoStock = Number(mpData.stock_actual || 0) + Number(payload.cantidad_comprada)
      await supabase.from('materias_primas').update({ stock_actual: nuevoStock }).eq('id', payload.materia_prima_id)
    }

    return compra as CompraMateriaPrima
  },

  async getHistorialComprasInsumos(): Promise<CompraMateriaPrima[]> {
    const { data, error } = await supabase
      .from('compras_materias_primas')
      .select('*, materias_primas(nombre), proveedores(empresa)')
      .order('fecha_compra', { ascending: false })

    if (error) throw new Error(`Error al consultar historial de compras: ${error.message}`)

    return (data || []).map((row: any) => ({
      ...row,
      materia_prima_nombre: row.materias_primas?.nombre || 'Insumo',
      proveedor_empresa: row.proveedores?.empresa || 'Proveedor Varios'
    }))
  },

  // =========================================================================
  // 5. ESCANDALLO & RECETAS
  // =========================================================================
  async getRecetaProducto(productoId: number): Promise<RecetaIngrediente[]> {
    const { data, error } = await supabase
      .from('recetas_ingredientes')
      .select('*, materias_primas(nombre, unidad_medida)')
      .eq('producto_id', productoId)

    if (error) throw new Error(`Error al obtener receta: ${error.message}`)

    // Obtener precios promedio de compras recientes para calcular costos parciales
    const { data: compras } = await supabase.from('compras_materias_primas').select('materia_prima_id, precio_unitario')

    const preciosMap: Record<number, number[]> = {}
    ;(compras || []).forEach((c: any) => {
      if (!preciosMap[c.materia_prima_id]) preciosMap[c.materia_prima_id] = []
      preciosMap[c.materia_prima_id].push(Number(c.precio_unitario))
    })

    return (data || []).map((item: any) => {
      const listaPrecios = preciosMap[item.materia_prima_id] || [1.0]
      const precioPromedio = listaPrecios.reduce((a, b) => a + b, 0) / listaPrecios.length
      const costoParcial = Number((item.cantidad_requerida * precioPromedio).toFixed(2))

      return {
        ...item,
        materia_prima_nombre: item.materias_primas?.nombre || 'Ingrediente',
        unidad_medida: item.materias_primas?.unidad_medida || 'unidad',
        precio_unitario_promedio: Number(precioPromedio.toFixed(2)),
        costo_parcial: costoParcial
      }
    })
  },

  async agregarIngredienteReceta(payload: Partial<RecetaIngrediente>): Promise<RecetaIngrediente> {
    const { data, error } = await supabase.from('recetas_ingredientes').insert([payload]).select().single()
    if (error) throw new Error(`Error al agregar ingrediente a receta: ${error.message}`)

    // Recalcular costo de producción del producto en Supabase
    if (payload.producto_id) {
      await supabase.rpc('recalcular_costo_producto', { p_producto_id: payload.producto_id })
    }

    return data as RecetaIngrediente
  },

  async eliminarIngredienteReceta(recetaId: number, productoId: number): Promise<void> {
    const { error } = await supabase.from('recetas_ingredientes').delete().eq('id', recetaId)
    if (error) throw new Error(`Error al eliminar ingrediente: ${error.message}`)

    await supabase.rpc('recalcular_costo_producto', { p_producto_id: productoId })
  },

  async getSemafaroRentabilidad(): Promise<SemafaroRentabilidad[]> {
    const { data: productos, error } = await supabase.from('productos').select('*').eq('activo', true)
    if (error) throw new Error(`Error al evaluar rentabilidad: ${error.message}`)

    return (productos || []).map((p: any) => {
      const costo = Number(p.costo_produccion || 0)
      const precio = Number(p.precio_venta || 0)
      const ganancia = precio - costo
      const porcentajeMargen = precio > 0 ? Number(((ganancia / precio) * 100).toFixed(2)) : 0

      let estado = '🟢 EXCELENTE (>50%)'
      if (porcentajeMargen < 30) {
        estado = '⚠️ ALERTA: Margen bajo (<30%)'
      } else if (porcentajeMargen <= 50) {
        estado = '🟡 ACEPTABLE (30-50%)'
      }

      return {
        producto_id: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        costo_produccion: costo,
        precio_venta: precio,
        ganancia_bruta_unidad: Number(ganancia.toFixed(2)),
        porcentaje_margen: porcentajeMargen,
        estado_rentabilidad: estado
      }
    })
  },

  // =========================================================================
  // 6. PRODUCCIÓN & OPERACIONES
  // =========================================================================
  async registrarProduccion(payload: ProduccionEntrada): Promise<ProduccionEntrada> {
    const { data, error } = await supabase.from('produccion_entradas').insert([payload]).select().single()
    if (error) throw new Error(`Error al registrar producción: ${error.message}`)

    const { data: prodData } = await supabase.from('productos').select('stock_actual').eq('id', payload.producto_id).single()
    if (prodData) {
      const nuevoStock = prodData.stock_actual + payload.cantidad_producida
      await supabase.from('productos').update({ stock_actual: nuevoStock }).eq('id', payload.producto_id)
    }

    return data as ProduccionEntrada
  },

  // =========================================================================
  // 7. VENTAS (POS)
  // =========================================================================
  async registrarVenta(payload: VentaPayload): Promise<any> {
    const { data, error } = await supabase.rpc('registrar_venta_atomica', {
      p_fecha: payload.fecha,
      p_cliente: payload.cliente || 'Anónimo',
      p_cliente_id: payload.cliente_id || null,
      p_metodo_pago: payload.metodo_pago || 'Efectivo',
      p_items: payload.items
    })

    if (error) throw new Error(`Error en transacción RPC de Supabase: ${error.message}`)
    return data
  },

  // =========================================================================
  // 8. REPORTES & DASHBOARD
  // =========================================================================
  async getReporteDiario(desde: string, hasta = desde): Promise<ReporteDiarioResumen> {
    const { data: ventas, error } = await supabase
      .from('ventas')
      .select('*, venta_detalles(*)')
      .gte('fecha', desde)
      .lte('fecha', hasta)

    if (error) throw new Error(`Error al consultar reportes: ${error.message}`)

    let totalVentasDinero = 0
    let gananciaNeta = 0
    let unidadesVendidas = 0
    const totalOperaciones = (ventas || []).length

    ;(ventas || []).forEach(v => {
      totalVentasDinero += Number(v.total_venta || 0)
      gananciaNeta += Number(v.ganancia_neta || 0)
      if (Array.isArray(v.venta_detalles)) {
        v.venta_detalles.forEach((d: any) => {
          unidadesVendidas += Number(d.cantidad || 0)
        })
      }
    })

    return {
      fecha: desde === hasta ? desde : `${desde} a ${hasta}`,
      total_ventas_dinero: Number(totalVentasDinero.toFixed(2)),
      ganancia_neta: Number(gananciaNeta.toFixed(2)),
      unidades_vendidas: unidadesVendidas,
      total_operaciones: totalOperaciones
    }
  },

  suscribirCambiosStock(callback: () => void) {
    return supabase
      .channel('realtime-productos')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'productos' }, () => {
        callback()
      })
      .subscribe()
  }
}
