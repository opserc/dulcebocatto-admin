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
  CFormTextarea,
  CSpinner,
  CAlert
} from '@coreui/vue'
import { api } from '@/services/api'
import type { Cliente } from '@/types/inventario'

const clientes = ref<Cliente[]>([])
const cargando = ref(false)
const errorMsg = ref('')
const modalVisible = ref(false)
const buscando = ref('')

const formCliente = ref<Partial<Cliente>>({
  nombre: '',
  telefono: '',
  email: '',
  direccion: '',
  notas: '',
  activo: true
})

const cargarClientes = async () => {
  cargando.value = true
  errorMsg.value = ''
  try {
    clientes.value = await api.getClientes()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al cargar clientes'
  } finally {
    cargando.value = false
  }
}

const abrirNuevoCliente = () => {
  formCliente.value = { nombre: '', telefono: '', email: '', direccion: '', notas: '', activo: true }
  modalVisible.value = true
}

const guardarCliente = async () => {
  if (!formCliente.value.nombre) return
  cargando.value = true
  try {
    await api.crearCliente(formCliente.value)
    modalVisible.value = false
    await cargarClientes()
  } catch (err: any) {
    errorMsg.value = err.message || 'Error al guardar cliente'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarClientes()
})
</script>

<template>
  <div class="clientes-view">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h3 class="fw-bold text-white mb-1">👥 Gestión de Clientes</h3>
        <p class="text-white-50 mb-0">Directorio de clientes, historial de consumo y crédito de DulceStock</p>
      </div>
      <CButton color="primary" class="fw-bold d-flex align-items-center gap-2" @click="abrirNuevoCliente">
        <span>➕</span> Nuevo Cliente
      </CButton>
    </div>

    <CAlert v-if="errorMsg" color="danger" dismissible @dismiss="errorMsg = ''">
      {{ errorMsg }}
    </CAlert>

    <CCard class="bg-dark text-white border-secondary border-opacity-25 shadow-sm">
      <CCardHeader class="bg-dark border-bottom border-secondary border-opacity-25 d-flex justify-content-between align-items-center py-3">
        <span class="fw-bold">Listado de Clientes Registrados</span>
        <CFormInput v-model="buscando" placeholder="Buscar por nombre o teléfono..." size="sm" style="max-width: 280px;" />
      </CCardHeader>
      <CCardBody class="p-0">
        <div v-if="cargando" class="text-center py-5">
          <CSpinner color="primary" />
          <p class="text-white-50 mt-2">Cargando clientes desde Supabase...</p>
        </div>

        <CTable v-else responsive hover align="middle" class="table-dark mb-0 align-middle">
          <CTableHead class="table-dark text-uppercase small text-white-50">
            <CTableRow>
              <CTableHeaderCell>Cliente</CTableHeaderCell>
              <CTableHeaderCell>Contacto</CTableHeaderCell>
              <CTableHeaderCell>Dirección</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Compras Realizadas</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Monto Total Gastado</CTableHeaderCell>
              <CTableHeaderCell class="text-center">Estado</CTableHeaderCell>
            </CTableRow>
          </CTableHead>
          <CTableBody>
            <CTableRow v-for="c in clientes" :key="c.id">
              <CTableDataCell>
                <div class="fw-bold text-white">{{ c.nombre }}</div>
                <small class="text-white-50" v-if="c.notas">{{ c.notas }}</small>
              </CTableDataCell>
              <CTableDataCell>
                <div>📞 {{ c.telefono || 'Sin teléfono' }}</div>
                <small class="text-white-50">✉️ {{ c.email || 'Sin correo' }}</small>
              </CTableDataCell>
              <CTableDataCell>{{ c.direccion || 'N/A' }}</CTableDataCell>
              <CTableDataCell class="text-center fw-bold">
                <CBadge color="info">{{ c.total_compras || 0 }} pedidos</CBadge>
              </CTableDataCell>
              <CTableDataCell class="text-end fw-bold text-success">
                ${{ (c.monto_total_gastado || 0).toFixed(2) }}
              </CTableDataCell>
              <CTableDataCell class="text-center">
                <CBadge :color="c.activo ? 'success' : 'secondary'">
                  {{ c.activo ? 'ACTIVO' : 'INACTIVO' }}
                </CBadge>
              </CTableDataCell>
            </CTableRow>
            <CTableRow v-if="clientes.length === 0">
              <CTableDataCell colspan="6" class="text-center py-4 text-white-50">
                No hay clientes registrados aún. ¡Agrega el primero!
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>
      </CCardBody>
    </CCard>

    <!-- Modal Registrar Cliente -->
    <CModal :visible="modalVisible" @close="modalVisible = false">
      <CModalHeader class="bg-dark text-white border-secondary border-opacity-25">
        <CModalTitle>Registrar Nuevo Cliente</CModalTitle>
      </CModalHeader>
      <CModalBody class="bg-dark text-white">
        <CForm class="d-flex flex-column gap-3">
          <div>
            <label class="form-label text-white-50">Nombre Completo *</label>
            <CFormInput v-model="formCliente.nombre" placeholder="Ej. María Fernández" class="bg-dark text-white border-secondary" required />
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-white-50">Teléfono</label>
              <CFormInput v-model="formCliente.telefono" placeholder="555-0000" class="bg-dark text-white border-secondary" />
            </div>
            <div class="col-6">
              <label class="form-label text-white-50">Correo Electrónico</label>
              <CFormInput v-model="formCliente.email" type="email" placeholder="cliente@email.com" class="bg-dark text-white border-secondary" />
            </div>
          </div>
          <div>
            <label class="form-label text-white-50">Dirección</label>
            <CFormInput v-model="formCliente.direccion" placeholder="Av. Principal #123" class="bg-dark text-white border-secondary" />
          </div>
          <div>
            <label class="form-label text-white-50">Notas / Observaciones</label>
            <CFormTextarea v-model="formCliente.notas" rows="2" placeholder="Cliente preferencial, alérgico a nueces, etc." class="bg-dark text-white border-secondary" />
          </div>
        </CForm>
      </CModalBody>
      <CModalFooter class="bg-dark border-secondary border-opacity-25">
        <CButton color="secondary" @click="modalVisible = false">Cancelar</CButton>
        <CButton color="primary" class="fw-bold" :disabled="!formCliente.nombre || cargando" @click="guardarCliente">
          Guardar Cliente
        </CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>
