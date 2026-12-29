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
  CFormSelect,
  CSpinner,
  CAlert
} from '@coreui/vue'
import { api } from '@/services/api'
import type { Proveedor, MateriaPrima, CompraMateriaPrima } from '@/types/inventario'

const proveedores = ref<Proveedor[]>([])
const materiasPrimas = ref<MateriaPrima[]>([])
const historialCompras = ref<CompraMateriaPrima[]>([])

const cargando = ref(false)
const errorMsg = ref('')
const modalProveedor = ref(false)
const modalCompra = ref(false)

const formProv = ref<Partial<Proveedor>>({
  empresa: '',
  contacto_nombre: '',
  telefono: '',
  email: '',
  categoria_insumos: 'General',
  activo: true
})

const formCompra = ref<CompraMateriaPrima>({
  proveedor_id: null,
  materia_prima_id: 0,
  fecha_compra: new Date().toISOString().split('T')[0],
  cantidad_comprada: 1,
  precio_unitario: 0,
  numero_factura: '',
  notas: ''
})

const cargarDatos = async () => {
  cargando.value = true
  errorMsg.value = ''
  try {
    const [pList, mpList, cList] = await Promise.all([
      api.getProveedores(),
      api.getMateriasPrimas(),
      api.getHistorialComprasInsumos()
    ])
    proveedores.value = pList
    materiasPrimas.value = mpList
    historialCompras.value = cList
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al cargar módulo de proveedores'
  } finally {
    cargando.value = false
  }
}

const abrirNuevoProveedor = () => {
  formProv.value = { empresa: '', contacto_nombre: '', telefono: '', email: '', categoria_insumos: 'General', activo: true }
  modalProveedor.value = true
}

const guardarProveedor = async () => {
  if (!formProv.value.empresa) return
  cargando.value = true
  try {
    await api.crearProveedor(formProv.value)
    modalProveedor.value = false
    await cargarDatos()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al guardar proveedor'
  } finally {
    cargando.value = false
  }
}

const abrirNuevaCompra = () => {
  formCompra.value = {
    proveedor_id: proveedores.value[0]?.id || null,
    materia_prima_id: materiasPrimas.value[0]?.id || 0,
    fecha_compra: new Date().toISOString().split('T')[0],
    cantidad_comprada: 1,
    precio_unitario: 0,
    numero_factura: '',
    notas: ''
  }
  modalCompra.value = true
}

const guardarCompra = async () => {
  if (!formCompra.value.materia_prima_id || formCompra.value.cantidad_comprada <= 0) return
  cargando.value = true
  try {
    await api.registrarCompraMateriaPrima(formCompra.value)
    modalCompra.value = false
    await cargarDatos()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al registrar compra'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div class="proveedores-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-white mb-1">🏢 Proveedores y Abastecimiento</h3>
        <p class="text-white-50 mb-0">Gestión de alianzas con proveedores y registro de compras de insumos</p>
      </div>
      <div class="d-flex gap-2">
        <CButton color="outline-info" class="fw-bold" @click="abrirNuevoProveedor">
          <span>➕</span> Nuevo Proveedor
        </CButton>
        <CButton color="success" class="fw-bold" @click="abrirNuevaCompra">
          <span>📦</span> Registrar Compra Insumo
        </CButton>
      </div>
    </div>

    <CAlert v-if="errorMsg" color="danger" dismissible @dismiss="errorMsg = ''">
      {{ errorMsg }}
    </CAlert>

    <!-- TABLA PROVEEDORES -->
    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm mb-4">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 py-3 fw-bold">
        Directorio de Proveedores de Insumos
      </CCardHeader>
      <CCardBody class="p-0">
        <CTable responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Empresa</CTableHeaderCell>
              <CTableHeaderCell>Contacto</CTableHeaderCell>
              <CTableHeaderCell>Teléfono / Email</CTableHeaderCell>
              <CTableHeaderCell>Categoría</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Estado</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="p in proveedores" :key="p.id">
              <CTableDataCell class="fw-bold text-white">{{ p.empresa }}</CTableDataCell>
              <CTableDataCell>{{ p.contacto_nombre || 'N/A' }}</CTableDataCell>
              <CTableDataCell>
                <div>📞 {{ p.telefono || 'Sin teléfono' }}</div>
                <small class="text-white-50">✉️ {{ p.email || 'Sin correo' }}</small>
              </CTableDataCell>
              <CTableDataCell>
                <CBadge color="primary">{{ p.categoria_insumos }}</CBadge>
              </CTableDataCell>
              <CTableDataCell class="text-center">
                <CBadge :color="p.activo ? 'success' : 'secondary'">
                  {{ p.activo ? 'ACTIVO' : 'INACTIVO' }}
                </CBadge>
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- HISTORIAL RECIENTE DE COMPRAS -->
    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 py-3 fw-bold">
        Historial Reciente de Compras de Materias Primas
      </CCardHeader>
      <CCardBody class="p-0">
        <CTable responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Fecha</CTableHeaderCell>
              <CTableHeaderCell>Materia Prima</CTableHeaderCell>
              <CTableHeaderCell>Proveedor</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Cantidad</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Precio U.</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Costo Total</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="c in historialCompras" :key="c.id">
              <CTableDataCell class="fw-bold text-white-50">{{ c.fecha_compra }}</CTableDataCell>
              <CTableDataCell class="fw-bold text-white">{{ c.materia_prima_nombre }}</CTableDataCell>
              <CTableDataCell>{{ c.proveedor_empresa }}</CTableDataCell>
              <CTableDataCell class="text-center fw-bold">{{ c.cantidad_comprada }}</CTableDataCell>
              <CTableDataCell class="text-end">${{ Number(c.precio_unitario).toFixed(2) }}</CTableDataCell>
              <CTableDataCell class="text-end fw-bold text-warning">
                ${{ (Number(c.cantidad_comprada) * Number(c.precio_unitario)).toFixed(2) }}
              </CTableDataCell>
            </CTableRow>
            <CTableRow v-if="historialCompras.length === 0">
              <CTableDataCell colspan="6" class="text-center py-4 text-white-50">
                No hay compras de insumos registradas todavía.
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- MODAL NUEVO PROVEEDOR -->
    <CModal :visible="modalProveedor" @close="modalProveedor = false">
      <CModalHeader class="bg-dark text-white border-secondary border-opacity-25">
        <CModalTitle>Registrar Proveedor</CModalTitle>
      </CModalHeader>
      <CModalBody class="bg-dark text-white">
        <CForm class="d-flex flex-column gap-3">
          <div>
            <label class="form-label text-white-50">Nombre de la Empresa *</label>
            <CFormInput v-model="formProv.empresa" placeholder="Ej. Lácteos del Valle" class="bg-dark text-white border-secondary" required />
          </div>
          <div>
            <label class="form-label text-white-50">Persona de Contacto</label>
            <CFormInput v-model="formProv.contacto_nombre" placeholder="Juan Pérez" class="bg-dark text-white border-secondary" />
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-white-50">Teléfono</label>
              <CFormInput v-model="formProv.telefono" placeholder="555-0101" class="bg-dark text-white border-secondary" />
            </div>
            <div class="col-6">
              <label class="form-label text-white-50">Categoría Insumos</label>
              <CFormInput v-model="formProv.categoria_insumos" placeholder="Lácteos / Harinas" class="bg-dark text-white border-secondary" />
            </div>
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter class="bg-dark border-secondary border-opacity-25">
        <CButton color="secondary" @click="modalProveedor = false">Cancelar</CButton>
        <CButton color="primary" class="fw-bold" :disabled="!formProv.empresa" @click="guardarProveedor">Guardar Proveedor</CButton>
      </CModalFooter>
    </CModal>

    <!-- MODAL REGISTRAR COMPRA -->
    <CModal :visible="modalCompra" @close="modalCompra = false">
      <CModalHeader class="bg-dark text-white border-secondary border-opacity-25">
        <CModalTitle>Registrar Compra de Insumo</CModalTitle>
      </CModalHeader>
      <CModalBody class="bg-dark text-white">
        <CForm class="d-flex flex-column gap-3">
          <div>
            <label class="form-label text-white-50">Materia Prima / Insumo *</label>
            <select v-model="formCompra.materia_prima_id" class="form-select bg-dark text-white border-secondary">
              <option v-for="mp in materiasPrimas" :key="mp.id" :value="mp.id">
                {{ mp.nombre }} ({{ mp.unidad_medida }})
              </option>
            </select>
          </div>
          <div>
            <label class="form-label text-white-50">Proveedor</label>
            <select v-model="formCompra.proveedor_id" class="form-select bg-dark text-white border-secondary">
              <option :value="null">Proveedor Varios</option>
              <option v-for="p in proveedores" :key="p.id" :value="p.id">
                {{ p.empresa }}
              </option>
            </select>
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-white-50">Cantidad Comprada *</label>
              <CFormInput v-model.number="formCompra.cantidad_comprada" type="number" step="0.01" class="bg-dark text-white border-secondary" required />
            </div>
            <div class="col-6">
              <label class="form-label text-white-50">Precio Unitario ($) *</label>
              <CFormInput v-model.number="formCompra.precio_unitario" type="number" step="0.01" class="bg-dark text-white border-secondary" required />
            </div>
          </div>
          <div>
            <label class="form-label text-white-50">Fecha de Compra</label>
            <CFormInput v-model="formCompra.fecha_compra" type="date" class="bg-dark text-white border-secondary" />
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter class="bg-dark border-secondary border-opacity-25">
        <CButton color="secondary" @click="modalCompra = false">Cancelar</CButton>
        <CButton color="success" class="fw-bold" @click="guardarCompra">Registrar Compra</CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>
