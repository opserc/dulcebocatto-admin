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
import type { MateriaPrima } from '@/types/inventario'

const materiasPrimas = ref<MateriaPrima[]>([])
const cargando = ref(false)
const errorMsg = ref('')
const modalVisible = ref(false)

const formMp = ref<Partial<MateriaPrima>>({
  codigo: '',
  nombre: '',
  categoria: 'Harinas',
  unidad_medida: 'kg',
  stock_actual: 0,
  stock_minimo: 5,
  activo: true
})

const cargarMateriasPrimas = async () => {
  cargando.value = true
  errorMsg.value = ''
  try {
    materiasPrimas.value = await api.getMateriasPrimas()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al cargar materias primas'
  } finally {
    cargando.value = false
  }
}

const abrirNuevaMP = () => {
  formMp.value = {
    codigo: `MP00${materiasPrimas.value.length + 1}`,
    nombre: '',
    categoria: 'General',
    unidad_medida: 'kg',
    stock_actual: 0,
    stock_minimo: 5,
    activo: true
  }
  modalVisible.value = true
}

const guardarMateriaPrima = async () => {
  if (!formMp.value.nombre || !formMp.value.codigo) return
  cargando.value = true
  try {
    await api.crearMateriaPrima(formMp.value)
    modalVisible.value = false
    await cargarMateriasPrimas()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al guardar materia prima'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarMateriasPrimas()
})
</script>

<template>
  <div class="materias-primas-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-white mb-1">🌾 Materias Primas e Insumos</h3>
        <p class="text-white-50 mb-0">Control de existencias de ingredientes, unidades de medida y reabastecimiento</p>
      </div>
      <CButton color="primary" class="fw-bold d-flex align-items-center gap-2" @click="abrirNuevaMP">
        <span>➕</span> Nueva Materia Prima
      </CButton>
    </div>

    <CAlert v-if="errorMsg" color="danger" dismissible @dismiss="errorMsg = ''">
      {{ errorMsg }}
    </CAlert>

    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 py-3 fw-bold">
        Inventario Actual de Insumos para Repostería
      </CCardHeader>
      <CCardBody class="p-0">
        <div v-if="cargando" class="text-center py-5">
          <CSpinner color="primary" />
          <p class="text-white-50 mt-2">Cargando catálogo de materias primas...</p>
        </div>

        <CTable v-else responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Código</CTableHeaderCell>
              <CTableHeaderCell>Insumo / Ingrediente</CTableHeaderCell>
              <CTableHeaderCell>Categoría</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Unidad de Medida</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Stock Actual</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Stock Mínimo</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Estado Stock</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="mp in materiasPrimas" :key="mp.id">
              <CTableDataCell class="fw-bold text-white-50">{{ mp.codigo }}</CTableDataCell>
              <CTableDataCell class="fw-bold text-white">{{ mp.nombre }}</CTableDataCell>
              <CTableDataCell>
                <CBadge color="info">{{ mp.categoria }}</CBadge>
              </CTableDataCell>
              <CTableDataCell class="text-center fw-bold">{{ mp.unidad_medida }}</CTableDataCell>
              <CTableDataCell class="text-end fs-6 fw-bold">
                {{ mp.stock_actual }} {{ mp.unidad_medida }}
              </CTableDataCell>
              <CTableDataCell class="text-end text-white-50">
                {{ mp.stock_minimo }} {{ mp.unidad_medida }}
              </CTableDataCell>
              <CTableDataCell class="text-center">
                <CBadge :color="mp.stock_actual <= mp.stock_minimo ? 'danger' : 'success'">
                  {{ mp.stock_actual <= mp.stock_minimo ? '⚠️ REABASTECER' : '🟢 OK' }}
                </CBadge>
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- MODAL NUEVA MATERIA PRIMA -->
    <CModal :visible="modalVisible" @close="modalVisible = false">
      <CModalHeader class="bg-dark text-white border-secondary border-opacity-25">
        <CModalTitle>Crear Materia Prima</CModalTitle>
      </CModalHeader>
      <CModalBody class="bg-dark text-white">
        <CForm class="d-flex flex-column gap-3">
          <div class="row g-2">
            <div class="col-4">
              <label class="form-label text-white-50">Código *</label>
              <CFormInput v-model="formMp.codigo" class="bg-dark text-white border-secondary" required />
            </div>
            <div class="col-8">
              <label class="form-label text-white-50">Nombre del Insumo *</label>
              <CFormInput v-model="formMp.nombre" placeholder="Ej. Harina de Trigo" class="bg-dark text-white border-secondary" required />
            </div>
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-white-50">Categoría</label>
              <CFormInput v-model="formMp.categoria" placeholder="Lácteos, Harinas, Frutas" class="bg-dark text-white border-secondary" />
            </div>
            <div class="col-6">
              <label class="form-label text-white-50">Unidad de Medida *</label>
              <select v-model="formMp.unidad_medida" class="form-select bg-dark text-white border-secondary">
                <option value="kg">Kilogramos (kg)</option>
                <option value="litro">Litros (l)</option>
                <option value="gramos">Gramos (g)</option>
                <option value="unidad">Unidades (ud)</option>
              </select>
            </div>
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-white-50">Stock Inicial</label>
              <CFormInput v-model.number="formMp.stock_actual" type="number" class="bg-dark text-white border-secondary" />
            </div>
            <div class="col-6">
              <label class="form-label text-white-50">Stock Mínimo Alerta</label>
              <CFormInput v-model.number="formMp.stock_minimo" type="number" class="bg-dark text-white border-secondary" />
            </div>
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter class="bg-dark border-secondary border-opacity-25">
        <CButton color="secondary" @click="modalVisible = false">Cancelar</CButton>
        <CButton color="primary" class="fw-bold" :disabled="!formMp.nombre" @click="guardarMateriaPrima">Guardar Insumo</CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>
