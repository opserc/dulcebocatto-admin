import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Postre } from '../types/inventario'
import { api } from '../services/api'

const postres = ref<Postre[]>([])
const cargando = ref(false)
const errorApi = ref<string | null>(null)
let subscription: any = null

export function useInventario() {
  async function cargarPostres(categoria = 'Todas') {
    cargando.value = true
    errorApi.value = null
    try {
      postres.value = await api.getProductos({ categoria })
    } catch (err: any) {
      errorApi.value = err.message || 'Error al conectar con Supabase'
    } finally {
      cargando.value = false
    }
  }

  const productosReabastecer = computed(() =>
    postres.value.filter(p => p.stock_actual <= p.stock_minimo)
  )

  const categorias = computed(() => {
    const set = new Set(postres.value.map(p => p.categoria))
    return ['Todas', ...Array.from(set)]
  })

  onMounted(() => {
    if (!subscription) {
      subscription = api.suscribirCambiosStock(() => {
        cargarPostres()
      })
    }
  })

  return {
    postres,
    cargando,
    errorApi,
    productosReabastecer,
    categorias,
    cargarPostres
  }
}
