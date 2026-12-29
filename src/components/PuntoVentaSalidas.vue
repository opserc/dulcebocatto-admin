<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CRow,
  CCol,
  CCard,
  CCardHeader,
  CCardBody,
  CButton,
  CBadge,
  CFormInput,
  CFormSelect,
  CAlert
} from '@coreui/vue'
import { useInventario } from '@/composables/useInventario'
import { api } from '@/services/api'
import { formatMoneda } from '@/utils/formatters'
import type { ItemVenta, Postre } from '@/types/inventario'

const { postres, cargando, cargarPostres } = useInventario()

const carrito = ref<ItemVenta[]>([])
const cliente = ref('Anónimo')
const metodoPago = ref<'Efectivo' | 'Tarjeta' | 'Transferencia'>('Efectivo')
const busqueda = ref('')
const cargandoVenta = ref(false)
const mensajeExito = ref<string | null>(null)
const mensajeError = ref<string | null>(null)

const productosFiltrados = computed(() => {
  if (!busqueda.value) return postres.value
  const q = busqueda.value.toLowerCase()
  return postres.value.filter(p => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q))
})

const totalPagar = computed(() =>
  carrito.value.reduce((acc, item) => acc + (item.precio_venta || 0) * item.cantidad, 0)
)

function agregarAlCarrito(postre: Postre) {
  if (postre.stock_actual <= 0) return
  const itemExistente = carrito.value.find(i => i.producto_id === postre.id)
  if (itemExistente) {
    if (itemExistente.cantidad < postre.stock_actual) {
      itemExistente.cantidad++
    }
  } else {
    carrito.value.push({
      producto_id: postre.id,
      nombre: postre.nombre,
      cantidad: 1,
      precio_venta: postre.precio_venta
    })
  }
}

function cambiarCantidad(id: number, delta: number) {
  const item = carrito.value.find(i => i.producto_id === id)
  if (!item) return
  const postre = postres.value.find(p => p.id === id)
  const maxStock = postre ? postre.stock_actual : 99

  item.cantidad += delta
  if (item.cantidad > maxStock) item.cantidad = maxStock
  if (item.cantidad <= 0) {
    carrito.value = carrito.value.filter(i => i.producto_id !== id)
  }
}

async function procesarCobro() {
  if (carrito.value.length === 0) return
  cargandoVenta.value = true
  mensajeExito.value = null
  mensajeError.value = null

  try {
    const res: any = await api.registrarVenta({
      fecha: new Date().toISOString().split('T')[0],
      cliente: cliente.value,
      metodo_pago: metodoPago.value,
      items: carrito.value.map(i => ({
        producto_id: i.producto_id,
        cantidad: i.cantidad
      }))
    })

    mensajeExito.value = `✓ Ticket ${res.codigo_venta} cobrado con éxito (Total: ${formatMoneda(res.total_venta)})`
    carrito.value = []
    await cargarPostres()
  } catch (err: any) {
    mensajeError.value = err.message || 'Error al procesar la venta en Supabase'
  } finally {
    cargandoVenta.value = false
  }
}
</script>

<template>
  <div>
    <CAlert v-if="mensajeExito" color="success" dismissible class="fw-bold">{{ mensajeExito }}</CAlert>
    <CAlert v-if="mensajeError" color="danger" dismissible class="fw-bold">{{ mensajeError }}</CAlert>

    <CRow class="g-4">
      <!-- Columna Izquierda: Catálogo Táctil -->
      <CCol md="7" lg="8">
        <CCard class="shadow-sm border-0 mb-4">
          <CCardHeader class="bg-dark text-white d-flex justify-content-between align-items-center">
            <span class="fw-bold">🛒 Catálogo de Venta Táctil</span>
            <CFormInput
              size="sm"
              v-model="busqueda"
              placeholder="Buscar postre..."
              style="max-width: 200px;"
              class="bg-dark text-white border-secondary"
            />
          </CCardHeader>
          <CCardBody>
            <CRow class="g-3">
              <CCol v-for="p in productosFiltrados" :key="p.id" xs="6" sm="4" md="4" lg="3">
                <div
                  class="card h-100 border text-center p-2 user-select-none shadow-sm"
                  :class="p.stock_actual <= 0 ? 'bg-light text-muted' : 'border-primary cursor-pointer'"
                  @click="agregarAlCarrito(p)"
                  style="cursor: pointer;"
                >
                  <div class="fs-1 mb-1">🍰</div>
                  <div class="fw-bold small text-truncate" :title="p.nombre">{{ p.nombre }}</div>
                  <div class="text-primary fw-bold my-1">{{ formatMoneda(p.precio_venta) }}</div>
                  <CBadge :color="p.stock_actual <= 0 ? 'danger' : (p.stock_actual <= p.stock_minimo ? 'warning' : 'success')">
                    Stock: {{ p.stock_actual }}
                  </CBadge>
                </div>
              </CCol>
            </CRow>
          </CCardBody>
        </CCard>
      </CCol>

      <!-- Columna Derecha: Ticket de Caja -->
      <CCol md="5" lg="4">
        <CCard class="shadow-sm border-0 sticky-top" style="top: 20px;">
          <CCardHeader class="bg-primary text-white fw-bold d-flex justify-content-between">
            <span>📄 Ticket de Venta</span>
            <span>{{ carrito.length }} ítems</span>
          </CCardHeader>
          <CCardBody class="d-flex flex-column gap-3">
            <div class="d-flex gap-2">
              <CFormInput size="sm" v-model="cliente" placeholder="Cliente" label="Cliente" />
              <CFormSelect size="sm" v-model="metodoPago" label="Pago">
                <option value="Efectivo">Efectivo</option>
                <option value="Tarjeta">Tarjeta</option>
                <option value="Transferencia">Transferencia</option>
              </CFormSelect>
            </div>

            <div class="border rounded p-2 bg-light flex-grow-1" style="max-height: 280px; overflow-y: auto;">
              <div v-if="carrito.length === 0" class="text-center text-muted py-4 small">
                Toca los productos para agregarlos al ticket
              </div>
              <div v-else v-for="item in carrito" :key="item.producto_id" class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                <div style="max-width: 140px;">
                  <div class="fw-bold small text-truncate">{{ item.nombre }}</div>
                  <div class="text-muted extra-small">{{ formatMoneda(item.precio_venta || 0) }}</div>
                </div>
                <div class="d-flex align-items-center gap-1">
                  <CButton size="sm" color="secondary" variant="outline" @click.stop="cambiarCantidad(item.producto_id, -1)">-</CButton>
                  <span class="fw-bold px-1 small">{{ item.cantidad }}</span>
                  <CButton size="sm" color="secondary" variant="outline" @click.stop="cambiarCantidad(item.producto_id, 1)">+</CButton>
                </div>
              </div>
            </div>

            <div class="border-top pt-2">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <span class="fs-5 fw-bold">TOTAL:</span>
                <span class="fs-3 fw-bold text-success">{{ formatMoneda(totalPagar) }}</span>
              </div>
              <CButton
                color="success"
                size="lg"
                class="w-100 text-white fw-bold shadow-sm"
                :disabled="carrito.length === 0 || cargandoVenta"
                @click="procesarCobro"
              >
                {{ cargandoVenta ? 'Transaccionando RPC...' : '💳 COBRAR TICKET' }}
              </CButton>
            </div>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </div>
</template>
