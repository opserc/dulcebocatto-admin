<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CModalFooter,
  CFormInput,
  CFormSelect,
  CButton,
  CAlert
} from '@coreui/vue'
import type { Postre } from '@/types/inventario'
import { api } from '@/services/api'

const props = defineProps<{
  visible: boolean
  postreEditar?: Postre | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'guardado'): void
}>()

const formData = ref<Partial<Postre>>({
  codigo: '',
  nombre: '',
  categoria: 'Tortas',
  costo_produccion: 0,
  precio_venta: 0,
  stock_inicial: 0,
  stock_minimo: 5
})

const cargando = ref(false)
const errorForm = ref<string | null>(null)

watch(
  () => props.postreEditar,
  (nuevo) => {
    if (nuevo) {
      formData.value = { ...nuevo }
    } else {
      formData.value = {
        codigo: `P-${Math.floor(100 + Math.random() * 900)}`,
        nombre: '',
        categoria: 'Tortas',
        costo_produccion: 0,
        precio_venta: 0,
        stock_inicial: 10,
        stock_minimo: 5
      }
    }
  },
  { immediate: true }
)

async function enviarFormulario() {
  cargando.value = true
  errorForm.value = null
  try {
    if (props.postreEditar?.id) {
      await api.actualizarProducto(props.postreEditar.id, formData.value)
    } else {
      await api.crearProducto(formData.value)
    }
    emit('guardado')
    emit('close')
  } catch (err: any) {
    errorForm.value = err.message || 'Error al guardar en Supabase'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <CModal :visible="visible" @close="emit('close')">
    <CModalHeader>
      <CModalTitle>{{ postreEditar ? 'Editar Postre' : 'Nuevo Postre' }}</CModalTitle>
    </CModalHeader>

    <form @submit.prevent="enviarFormulario">
      <CModalBody class="d-flex flex-column gap-3">
        <CAlert v-if="errorForm" color="danger" class="py-2 mb-0">
          {{ errorForm }}
        </CAlert>

        <div class="row g-2">
          <div class="col-6">
            <label class="form-label small fw-bold">Código SKU</label>
            <CFormInput v-model="formData.codigo" required placeholder="Ej: P-001" />
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold">Categoría</label>
            <CFormSelect v-model="formData.categoria" required>
              <option value="Tortas">Tortas</option>
              <option value="Pie & Cheesecakes">Pie & Cheesecakes</option>
              <option value="Cupcakes">Cupcakes</option>
              <option value="Pasteles">Pasteles</option>
              <option value="Bebidas">Bebidas</option>
            </CFormSelect>
          </div>
        </div>

        <div>
          <label class="form-label small fw-bold">Nombre del Postre</label>
          <CFormInput v-model="formData.nombre" required placeholder="Ej: Cheesecake de Frutilla" />
        </div>

        <div class="row g-2">
          <div class="col-6">
            <label class="form-label small fw-bold">Costo Producción (S/)</label>
            <CFormInput type="number" step="0.5" v-model.number="formData.costo_produccion" required />
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold">Precio Venta (S/)</label>
            <CFormInput type="number" step="0.5" v-model.number="formData.precio_venta" required />
          </div>
        </div>

        <div class="row g-2">
          <div class="col-6" v-if="!postreEditar">
            <label class="form-label small fw-bold">Stock Inicial</label>
            <CFormInput type="number" v-model.number="formData.stock_inicial" required />
          </div>
          <div class="col-6">
            <label class="form-label small fw-bold">Stock Mínimo Alerta</label>
            <CFormInput type="number" v-model.number="formData.stock_minimo" required />
          </div>
        </div>
      </CModalBody>

      <CModalFooter>
        <CButton color="secondary" variant="ghost" @click="emit('close')">Cancelar</CButton>
        <CButton color="primary" type="submit" :disabled="cargando">
          {{ cargando ? 'Guardando en Supabase...' : 'Guardar' }}
        </CButton>
      </CModalFooter>
    </form>
  </CModal>
</template>
