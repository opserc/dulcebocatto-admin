<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { CCard, CCardHeader, CCardBody, CFormInput, CButton, CRow, CCol, CSpinner } from '@coreui/vue'
import { api } from '@/services/api'
import { formatMoneda } from '@/utils/formatters'
import type { ReporteDiarioResumen } from '@/types/inventario'

const fechaSeleccionada = ref(new Date().toISOString().split('T')[0])
const reporte = ref<ReporteDiarioResumen | null>(null)
const cargando = ref(false)
const errorReporte = ref<string | null>(null)

async function consultarReporte() {
  cargando.value = true
  errorReporte.value = null
  try {
    reporte.value = await api.getReporteDiario(fechaSeleccionada.value)
  } catch (err: any) {
    errorReporte.value = err.message || 'Error al consultar reporte'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  consultarReporte()
})
</script>

<template>
  <CCard class="shadow-sm border-0">
    <CCardHeader class="bg-dark text-white d-flex justify-content-between align-items-center">
      <span class="fw-bold">📊 Balance Financiero Diario (Supabase)</span>
      <div class="d-flex align-items-center gap-2">
        <CFormInput type="date" v-model="fechaSeleccionada" size="sm" class="bg-dark text-white border-secondary" />
        <CButton color="primary" size="sm" @click="consultarReporte">Consultar</CButton>
      </div>
    </CCardHeader>
    <CCardBody>
      <div v-if="cargando" class="text-center py-5">
        <CSpinner color="primary" />
      </div>
      <div v-else-if="errorReporte" class="text-danger text-center py-4">
        {{ errorReporte }}
      </div>
      <div v-else-if="reporte">
        <CRow class="g-3 text-center">
          <CCol md="3">
            <div class="p-3 border rounded bg-light">
              <div class="text-muted small">Total Facturado</div>
              <div class="fs-3 fw-bold text-success">{{ formatMoneda(reporte.total_ventas_dinero) }}</div>
            </div>
          </CCol>
          <CCol md="3">
            <div class="p-3 border rounded bg-light">
              <div class="text-muted small">Ganancia Neta</div>
              <div class="fs-3 fw-bold text-primary">{{ formatMoneda(reporte.ganancia_neta) }}</div>
            </div>
          </CCol>
          <CCol md="3">
            <div class="p-3 border rounded bg-light">
              <div class="text-muted small">Postres Vendidos</div>
              <div class="fs-3 fw-bold">{{ reporte.unidades_vendidas }} un.</div>
            </div>
          </CCol>
          <CCol md="3">
            <div class="p-3 border rounded bg-light">
              <div class="text-muted small">Tickets Cobrados</div>
              <div class="fs-3 fw-bold">{{ reporte.total_operaciones }} ops.</div>
            </div>
          </CCol>
        </CRow>
      </div>
    </CCardBody>
  </CCard>
</template>
