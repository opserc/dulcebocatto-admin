<script setup lang="ts">
import { computed } from 'vue'
import { CRow, CCol, CCard, CCardBody, CButton, CBadge } from '@coreui/vue'
import { useInventario } from '@/composables/useInventario'
import { formatMoneda } from '@/utils/formatters'

const { postres, productosReabastecer } = useInventario()

const totalProductos = computed(() => postres.value.length)
const valorizadoStock = computed(() =>
  postres.value.reduce((acc, p) => acc + p.stock_actual * p.precio_venta, 0)
)
</script>

<template>
  <div>
    <!-- Fila de Tarjetas de Estadísticas tipo CoreUI -->
    <CRow class="g-3 mb-4">
      <CCol sm="6" lg="3">
        <CCard class="text-white border-0 shadow-sm" style="background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%);">
          <CCardBody class="p-3">
            <div class="text-white-50 small font-weight-bold text-uppercase">Total Productos</div>
            <div class="fs-2 fw-bold my-1">{{ totalProductos }} items</div>
            <div class="small">Catalogados en Supabase</div>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol sm="6" lg="3">
        <CCard class="text-white border-0 shadow-sm" style="background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);">
          <CCardBody class="p-3">
            <div class="text-white-50 small font-weight-bold text-uppercase">Valorizado Estimado</div>
            <div class="fs-2 fw-bold my-1">{{ formatMoneda(valorizadoStock) }}</div>
            <div class="small">En vitrina actualmente</div>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol sm="6" lg="3">
        <CCard class="text-white border-0 shadow-sm" style="background: linear-gradient(135deg, #d97706 0%, #b45309 100%);">
          <CCardBody class="p-3">
            <div class="text-white-50 small font-weight-bold text-uppercase">Alertas de Stock</div>
            <div class="fs-2 fw-bold my-1">{{ productosReabastecer.length }} postres</div>
            <div class="small">Por debajo del mínimo</div>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol sm="6" lg="3">
        <CCard class="text-white border-0 shadow-sm" style="background: linear-gradient(135deg, #059669 0%, #047857 100%);">
          <CCardBody class="p-3">
            <div class="text-white-50 small font-weight-bold text-uppercase">Estado Servidor</div>
            <div class="fs-2 fw-bold my-1">Serverless</div>
            <div class="small">Supabase Realtime Activo</div>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>

    <CCard class="shadow-sm border-0">
      <CCardBody>
        <h5 class="card-title fw-bold">⚠️ Postres Críticos que Requieren Reposición</h5>
        <div v-if="productosReabastecer.length === 0" class="text-success py-3">
          ✓ Todos los postres cuentan con existencias superiores a su stock mínimo.
        </div>
        <div v-else class="table-responsive mt-3">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Postre</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in productosReabastecer" :key="p.id">
                <td class="fw-bold">{{ p.nombre }}</td>
                <td><CBadge color="danger">{{ p.stock_actual }} un.</CBadge></td>
                <td>{{ p.stock_minimo }} un.</td>
                <td>
                  <CButton color="warning" size="sm" class="text-dark fw-bold">
                    ➕ Reponer
                  </CButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CCardBody>
    </CCard>
  </div>
</template>
