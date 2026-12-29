<script setup lang="ts">
import { ref } from 'vue'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CBadge,
  CButton,
  CFormSelect,
  CSpinner
} from '@coreui/vue'
import { useInventario } from '@/composables/useInventario'
import { formatMoneda } from '@/utils/formatters'
import ModalPostreForm from './ModalPostreForm.vue'
import type { Postre } from '@/types/inventario'
import { api } from '@/services/api'

const { postres, cargando, categorias, cargarPostres } = useInventario()

const categoriaFiltro = ref('Todas')
const modalVisible = ref(false)
const postreEditar = ref<Postre | null>(null)

function abrirCrear() {
  postreEditar.value = null
  modalVisible.value = true
}

function abrirEditar(p: Postre) {
  postreEditar.value = p
  modalVisible.value = true
}

async function alternarEstado(p: Postre) {
  try {
    await api.cambiarEstadoProducto(p.id, !p.activo)
    await cargarPostres()
  } catch (err: any) {
    alert(err.message)
  }
}
</script>

<template>
  <CCard class="shadow-sm border-0">
    <CCardHeader class="bg-dark text-white d-flex justify-content-between align-items-center py-3">
      <span class="fw-bold fs-5">📋 Catálogo de Inventario (Supabase)</span>
      <div class="d-flex align-items-center gap-3">
        <CFormSelect size="sm" v-model="categoriaFiltro" @change="cargarPostres(categoriaFiltro)" style="width: 180px;">
          <option v-for="c in categorias" :key="c" :value="c">{{ c }}</option>
        </CFormSelect>
        <CButton color="primary" size="sm" class="fw-bold" @click="abrirCrear">
          ➕ Nuevo Postre
        </CButton>
      </div>
    </CCardHeader>

    <CCardBody class="p-0">
      <div v-if="cargando" class="text-center py-5">
        <CSpinner color="primary" />
        <div class="mt-2 text-muted">Cargando existencias desde Supabase...</div>
      </div>

      <CTable v-else hover responsive align="middle" class="mb-0">
        <CTableHead color="light">
          <CTableRow>
            <CTableHeaderCell>Código</CTableHeaderCell>
            <CTableHeaderCell>Postre</CTableHeaderCell>
            <CTableHeaderCell>Categoría</CTableHeaderCell>
            <CTableHeaderCell>Costo</CTableHeaderCell>
            <CTableHeaderCell>Precio Venta</CTableHeaderCell>
            <CTableHeaderCell>Stock Actual</CTableHeaderCell>
            <CTableHeaderCell>Estado</CTableHeaderCell>
            <CTableHeaderCell class="text-end">Acciones</CTableHeaderCell>
          </CTableRow>
        </CTableHead>
        <CTableBody>
          <CTableRow v-for="p in postres" :key="p.id">
            <CTableDataCell class="fw-bold text-secondary">{{ p.codigo }}</CTableDataCell>
            <CTableDataCell class="fw-bold">{{ p.nombre }}</CTableDataCell>
            <CTableDataCell><CBadge color="info" text-color="dark">{{ p.categoria }}</CBadge></CTableDataCell>
            <CTableDataCell>{{ formatMoneda(p.costo_produccion) }}</CTableDataCell>
            <CTableDataCell class="fw-bold text-success">{{ formatMoneda(p.precio_venta) }}</CTableDataCell>
            <CTableDataCell>
              <CBadge :color="p.stock_actual <= p.stock_minimo ? 'danger' : 'success'" class="fs-6 px-2 py-1">
                {{ p.stock_actual }} un.
              </CBadge>
            </CTableDataCell>
            <CTableDataCell>
              <CBadge :color="p.activo ? 'success' : 'secondary'">
                {{ p.activo ? 'Activo' : 'Inactivo' }}
              </CBadge>
            </CTableDataCell>
            <CTableDataCell class="text-end">
              <CButton size="sm" color="info" variant="ghost" class="me-1" @click="abrirEditar(p)">✏️ Editar</CButton>
              <CButton size="sm" :color="p.activo ? 'danger' : 'success'" variant="ghost" @click="alternarEstado(p)">
                {{ p.activo ? '🚫 Desactivar' : '✅ Activar' }}
              </CButton>
            </CTableDataCell>
          </CTableRow>
        </CTableBody>
      </CTable>

      <ModalPostreForm
        :visible="modalVisible"
        :postre-editar="postreEditar"
        @close="modalVisible = false"
        @guardado="cargarPostres"
      />
    </CCardBody>
  </CCard>
</template>
