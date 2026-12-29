export interface Postre {
  id: number
  codigo: string
  nombre: string
  categoria: string
  costo_produccion: number
  precio_venta: number
  stock_inicial: number
  stock_actual: number
  stock_minimo: number
  activo: boolean
  creado_en?: string
}

export interface ProduccionEntrada {
  id?: number
  producto_id: number
  proveedor_id?: number | null
  fecha: string
  cantidad_producida: number
  costo_total?: number
  notas?: string
}

export interface ItemVenta {
  producto_id: number
  nombre?: string
  cantidad: number
  precio_venta?: number
}

export interface VentaPayload {
  fecha: string
  cliente: string
  cliente_id?: number | null
  metodo_pago: 'Efectivo' | 'Tarjeta' | 'Transferencia'
  items: ItemVenta[]
}

export interface ReporteDiarioResumen {
  fecha: string
  total_ventas_dinero: number
  ganancia_neta: number
  unidades_vendidas: number
  total_operaciones: number
}

// -------------------------------------------------------------
// NUEVOS MÓDULOS: CLIENTES, PROVEEDORES, MATERIAS PRIMAS, RECETAS
// -------------------------------------------------------------

export interface Cliente {
  id: number
  nombre: string
  telefono: string
  email: string
  direccion: string
  notas: string
  activo: boolean
  creado_en?: string
  total_compras?: number
  monto_total_gastado?: number
}

export interface Proveedor {
  id: number
  empresa: string
  contacto_nombre: string
  telefono: string
  email: string
  categoria_insumos: string
  activo: boolean
  creado_en?: string
}

export interface MateriaPrima {
  id: number
  codigo: string
  nombre: string
  categoria: string
  unidad_medida: string
  stock_actual: number
  stock_minimo: number
  activo: boolean
  creado_en?: string
}

export interface CompraMateriaPrima {
  id?: number
  proveedor_id: number | null
  materia_prima_id: number
  fecha_compra: string
  cantidad_comprada: number
  precio_unitario: number
  costo_total?: number
  numero_factura?: string
  notas?: string
  materia_prima_nombre?: string
  proveedor_empresa?: string
}

export interface RecetaIngrediente {
  id?: number
  producto_id: number
  materia_prima_id: number
  cantidad_requerida: number
  notas?: string
  materia_prima_nombre?: string
  unidad_medida?: string
  precio_unitario_promedio?: number
  costo_parcial?: number
}

export interface AnalisisVariacionPrecio {
  materia_prima: string
  unidad_medida: string
  proveedor: string
  fecha_compra: string
  precio_actual: number
  precio_anterior: number | null
  porcentaje_variacion: number | null
}

export interface FrecuenciaCompraInsumo {
  materia_prima: string
  total_compras: number
  dias_promedio_entre_compras: number
  fecha_ultima_compra: string
}

export interface SemafaroRentabilidad {
  producto_id: number
  codigo: string
  nombre: string
  costo_produccion: number
  precio_venta: number
  ganancia_bruta_unidad: number
  porcentaje_margen: number
  estado_rentabilidad: string
}
