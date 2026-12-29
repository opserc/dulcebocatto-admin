<script setup lang="ts">
import { ref } from 'vue'
import {
  CCard,
  CCardHeader,
  CCardBody,
  CFormSelect,
  CFormInput,
  CButton,
  CAlert
} from '@coreui/vue'
import { useInventario } from '@/composables/useInventario'
import { api } from '@/services/api'

const { postres, cargarPostres } = useInventario()

const productoSeleccionado = ref<number | ''>('')
const cantidad = ref<number>(10)
const fecha = ref<string>(new Date().toISOString().split('T')[0])
const notas = ref<string>('')

const cargando = ref(false)
const mensajeExito = ref<string | null>(null)
const mensajeError = ref<string | null>(null)

async function registrarEntrada() {
  if (!productoSeleccionado.value) return
  cargando.value = true
  mensajeExito.value = null
  mensajeError.value = null

  try {
    await api.registrarProduccion({
      producto_id: Number(productoSeleccionado.value),
      fecha: fecha.value,
      cantidad_producida: cantidad.value,
      notas: notas.value
    })

    mensajeExito.value = '✓ Stock incrementado correctamente en Supabase'
    cantidad.value = 10
    notas.value = ''
    await cargarPostres()
  } catch (err: any) {
    mensajeError.value = err.message || 'Error al actualizar producción'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <CCard class="shadow-sm border-0">
    <CCardHeader class="bg-dark text-white fw-bold">
      ➕ Registro de Hornada / Reposición de Cocina
    </CCardHeader>
    <CCardBody>
      <CAlert v-if="mensajeExito" color="success" dismissible>{{ mensajeExito }}</CAlert>
      <CAlert v-if="mensajeError" color="danger" dismissible>{{ mensajeError }}</CAlert>

      <form @submit.prevent="registrarEntrada" class="d-flex flex-column gap-3">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label fw-bold">Seleccionar Postre</label>
            <CFormSelect v-model="productoSeleccionado" required>
              <option value="">-- Elige un postre --</option>
              <option v-for="p in postres" :key="p.id" :value="p.id">
                {{ p.nombre }} (Stock actual: {{ p.stock_actual }})
              </option>
            </CFormSelect>
          </div>

          <div class="col-md-3">
            <label class="form-label fw-bold">Fecha Hornada</label>
            <CFormInput type="date" v-model="fecha" required />
          </div>

          <div class="col-md-3">
            <label class="form-label fw-bold">Cantidad Producida</label>
            <CFormInput type="number" min="1" v-model.number="cantidad" required />
          </div>
        </div>

        <div>
          <label class="form-label fw-bold">Notas u Observaciones</label>
          <CFormInput v-model="notas" placeholder="Ej: Lote matutino especial de cumpleaños" />
        </div>

        <div class="d-flex justify-content-end mt-2">
          <CButton color="success" type="submit" class="text-white fw-bold" :disabled="cargando">
            {{ cargando ? 'Procesando en Supabase...' : '➕ Incrementar Stock' }}
          </CButton>
        </div>
      </form>
    </CCardBody>
  </CCard>
</template>
