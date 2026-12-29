<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CForm,
  CFormInput,
  CSpinner,
  CAlert
} from '@coreui/vue'
import { api } from '@/services/api'
import type { Postre, MateriaPrima, RecetaIngrediente, SemafaroRentabilidad } from '@/types/inventario'

const productos = ref<Postre[]>([])
const materiasPrimas = ref<MateriaPrima[]>([])
const rentabilidad = ref<SemafaroRentabilidad[]>([])

const productoSeleccionadoId = ref<number | null>(null)
const recetaActual = ref<RecetaIngrediente[]>([])

const cargando = ref(false)
const errorMsg = ref('')
const modalIngrediente = ref(false)

const nuevoIngrediente = ref<Partial<RecetaIngrediente>>({
  materia_prima_id: 0,
  cantidad_requerida: 1,
  notas: ''
})

const cargarDatosIniciales = async () => {
  cargando.value = true
  errorMsg.value = ''
  try {
    const [pList, mpList, rentList] = await Promise.all([
      api.getProductos(),
      api.getMateriasPrimas(),
      api.getSemafaroRentabilidad()
    ])
    productos.value = pList
    materiasPrimas.value = mpList
    rentabilidad.value = rentList

    if (productos.value.length > 0 && !productoSeleccionadoId.value) {
      productoSeleccionadoId.value = productos.value[0].id
      await cargarRecetaProducto(productos.value[0].id)
    }
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al cargar módulo de escandallos'
  } finally {
    cargando.value = false
  }
}

const cargarRecetaProducto = async (id: number) => {
  productoSeleccionadoId.value = id
  try {
    recetaActual.value = await api.getRecetaProducto(id)
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al cargar receta del producto'
  }
}

const abrirModalIngrediente = () => {
  nuevoIngrediente.value = {
    producto_id: productoSeleccionadoId.value || 0,
    materia_prima_id: materiasPrimas.value[0]?.id || 0,
    cantidad_requerida: 0.1,
    notas: ''
  }
  modalIngrediente.value = true
}

const agregarIngrediente = async () => {
  if (!productoSeleccionadoId.value || !nuevoIngrediente.value.materia_prima_id) return
  cargando.value = true
  try {
    await api.agregarIngredienteReceta({
      producto_id: productoSeleccionadoId.value,
      materia_prima_id: nuevoIngrediente.value.materia_prima_id,
      cantidad_requerida: nuevoIngrediente.value.cantidad_requerida
    })
    modalIngrediente.value = false
    await cargarDatosIniciales()
    if (productoSeleccionadoId.value) {
      await cargarRecetaProducto(productoSeleccionadoId.value)
    }
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al agregar ingrediente'
  } finally {
    cargando.value = false
  }
}

const eliminarIngrediente = async (recetaId: number) => {
  if (!productoSeleccionadoId.value) return
  cargando.value = true
  try {
    await api.eliminarIngredienteReceta(recetaId, productoSeleccionadoId.value)
    await cargarDatosIniciales()
    await cargarRecetaProducto(productoSeleccionadoId.value)
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al eliminar ingrediente'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarDatosIniciales()
})
</script>

<template>
  <div class="escandallos-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-white mb-1">🍰 Escandallo y Recetas de Producción</h3>
        <p class="text-white-50 mb-0">Composición de ingredientes, cálculo automático de costo real y semáforo de rentabilidad</p>
      </div>
    </div>

    <CAlert v-if="errorMsg" color="danger" dismissible @dismiss="errorMsg = ''">
      {{ errorMsg }}
    </CAlert>

    <!-- SEMÁFORO DE RENTABILIDAD GLOBAL -->
    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm mb-4">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 py-3 fw-bold">
        🚦 Semáforo de Rentabilidad y Margen Real por Producto
      </CCardHeader>
      <CCardBody class="p-0">
        <CTable responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Postre</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Costo Producción</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Precio Venta</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Ganancia por Unidad</CTableHeaderCell>
              <CTableHeaderCell class="text-center">% Margen Bruto</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Estado Rentabilidad</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="r in rentabilidad" :key="r.producto_id">
              <CTableDataCell class="fw-bold text-white">{{ r.nombre }}</CTableDataCell>
              <CTableDataCell class="text-end text-white-50">${{ r.costo_produccion.toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-end text-info fw-bold">${{ r.precio_venta.toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-end text-success fw-bold">${{ r.ganancia_bruta_unidad.toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-center fw-bold">{{ r.porcentaje_margen }}%</CTableDataCell>
              <CTableDataCell class="text-center fw-bold">
                <CBadge :color="r.porcentaje_margen < 30 ? 'danger' : (r.porcentaje_margen <= 50 ? 'warning' : 'success')">
                  {{ r.estado_rentabilidad }}
                </CBadge>
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- DETALLE DE RECETA SELECCIONADA -->
    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 py-3 d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-3">
          <span class="fw-bold">Seleccionar Postre para Escandallo:</span>
          <select v-model="productoSeleccionadoId" class="form-select bg-dark text-white border-secondary" style="width: 250px;" @change="cargarRecetaProducto(productoSeleccionadoId!)">
            <option v-for="p in productos" :key="p.id" :value="p.id">{{ p.nombre }}</option>
          </select>
        </div>
        <CButton color="primary" size="sm" class="fw-bold" @click="abrirModalIngrediente">
          <span>➕</span> Agregar Ingrediente a la Receta
        </CButton>
      </CCardHeader>
      <CCardBody class="p-0">
        <CTable responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Ingrediente / Materia Prima</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Cantidad Requerida</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Precio Prom. Insumo</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Costo Parcial Ingrediente</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Acciones</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="ing in recetaActual" :key="ing.id">
              <CTableDataCell class="fw-bold text-white">{{ ing.materia_prima_nombre }}</CTableDataCell>
              <CTableDataCell class="text-center fw-bold">{{ ing.cantidad_requerida }} {{ ing.unidad_medida }}</CTableDataCell>
              <CTableDataCell class="text-end text-white-50">${{ (ing.precio_unitario_promedio || 0).toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-end text-warning fw-bold">${{ (ing.costo_parcial || 0).toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-center">
                <CButton color="danger" variant="outline" size="sm" @click="eliminarIngrediente(ing.id!)">❌ Borrar</CButton>
              </CTableDataCell>
            </CTableRow>
            <CTableRow v-if="recetaActual.length === 0">
              <CTableDataCell colspan="5" class="text-center py-4 text-white-50">
                Este postre no tiene ingredientes asignados aún en su receta.
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- MODAL AGREGAR INGREDIENTE -->
    <CModal :visible="modalIngrediente" @close="modalIngrediente = false">
      <CModalHeader class="bg-dark text-white border-secondary border-opacity-25">
        <CModalTitle>Agregar Ingrediente a Receta</CModalTitle>
      </CModalHeader>
      <CModalBody class="bg-dark text-white">
        <CForm class="d-flex flex-column gap-3">
          <div>
            <label class="form-label text-white-50">Insumo / Materia Prima *</label>
            <select v-model="nuevoIngrediente.materia_prima_id" class="form-select bg-dark text-white border-secondary">
              <option v-for="mp in materiasPrimas" :key="mp.id" :value="mp.id">
                {{ mp.nombre }} ({{ mp.unidad_medida }})
              </option>
            </select>
          </div>
          <div>
            <label class="form-label text-white-50">Cantidad Requerida por Unidad *</label>
            <CFormInput v-model.number="nuevoIngrediente.cantidad_requerida" type="number" step="0.001" placeholder="Ej. 0.250 para 250g o 2 para 2 unidades" class="bg-dark text-white border-secondary" required />
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter class="bg-dark border-secondary border-opacity-25">
        <CButton color="secondary" @click="modalIngrediente = false">Cancelar</CButton>
        <CButton color="primary" class="fw-bold" @click="agregarIngrediente">Añadir a Receta</CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>
