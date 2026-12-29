<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  CSidebar,
  CSidebarBrand,
  CSidebarNav,
  CSidebarToggler,
  CNavTitle,
  CNavItem,
  CNavLink,
  CHeader,
  CHeaderToggler,
  CHeaderNav,
  CContainer,
  CFormInput,
  CBadge,
  CAlert,
  CButton,
  CAvatar
} from '@coreui/vue'
import { useInventario } from '@/composables/useInventario'
import DashboardView from '@/views/DashboardView.vue'
import InventarioView from '@/views/InventarioView.vue'
import PosView from '@/views/PosView.vue'
import ReposicionView from '@/views/ReposicionView.vue'
import ReporteDiarioView from '@/views/ReporteDiarioView.vue'
import ClientesView from '@/views/ClientesView.vue'
import ProveedoresView from '@/views/ProveedoresView.vue'
import MateriasPrimasView from '@/views/MateriasPrimasView.vue'
import EscandallosView from '@/views/EscandallosView.vue'

const sidebarUnfoldable = ref(false)
const sidebarVisible = ref(true)
const vistaActual = ref<
  'dashboard' | 'inventario' | 'pos' | 'reposicion' | 'reporte' | 'clientes' | 'proveedores' | 'materias_primas' | 'escandallos'
>('dashboard')

const { cargando, errorApi, cargarPostres } = useInventario()

onMounted(async () => {
  await cargarPostres()
})
</script>

<template>
  <div class="app-container d-flex">
    <CSidebar
      position="fixed"
      color-scheme="dark"
      :unfoldable="sidebarUnfoldable"
      :visible="sidebarVisible"
      class="bg-dark border-end border-secondary border-opacity-25"
      style="width: 260px; min-height: 100vh; background-color: #1d222e !important;"
    >
      <CSidebarBrand class="d-flex align-items-center justify-content-center px-2 py-3 border-bottom border-secondary border-opacity-25 text-decoration-none">
        <div v-if="!sidebarUnfoldable" class="fw-bold fs-4 text-white d-flex align-items-center gap-2 text-nowrap">
          <span class="fs-3">🍰</span> COREUI<span class="text-primary">.SUPABASE</span>
        </div>
        <div v-else class="fw-bold fs-3 text-white text-center" title="DulceStock Supabase">
          🍰
        </div>
      </CSidebarBrand>

      <CSidebarNav class="px-2 py-3">
        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'dashboard'"
            class="text-white rounded px-3 py-2 d-flex align-items-center justify-content-between"
            style="cursor: pointer;"
            @click="vistaActual = 'dashboard'"
          >
            <span><i class="me-2">📊</i> Dashboard Global</span>
            <CBadge color="primary" class="ms-auto">V2.0</CBadge>
          </CNavLink>
        </CNavItem>

        <CNavTitle class="text-uppercase text-white-50 small font-weight-bold mt-3 mb-2 px-3">
          CATÁLOGO & VENTAS
        </CNavTitle>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'inventario'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center"
            style="cursor: pointer;"
            @click="vistaActual = 'inventario'"
          >
            <i class="me-2">📋</i> Catálogo de Postres
          </CNavLink>
        </CNavItem>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'pos'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center justify-content-between"
            style="cursor: pointer;"
            @click="vistaActual = 'pos'"
          >
            <span><i class="me-2">🛒</i> Punto de Venta (POS)</span>
            <CBadge color="warning" class="text-dark">REALTIME</CBadge>
          </CNavLink>
        </CNavItem>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'reposicion'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center"
            style="cursor: pointer;"
            @click="vistaActual = 'reposicion'"
          >
            <i class="me-2">➕</i> Hornada / Producción
          </CNavLink>
        </CNavItem>

        <CNavTitle class="text-uppercase text-white-50 small font-weight-bold mt-3 mb-2 px-3">
          ABASTECIMIENTO & ESCANDALLO
        </CNavTitle>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'materias_primas'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center justify-content-between"
            style="cursor: pointer;"
            @click="vistaActual = 'materias_primas'"
          >
            <span><i class="me-2">🌾</i> Materias Primas</span>
            <CBadge color="info">NUEVO</CBadge>
          </CNavLink>
        </CNavItem>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'proveedores'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center"
            style="cursor: pointer;"
            @click="vistaActual = 'proveedores'"
          >
            <i class="me-2">🏢</i> Proveedores & Compras
          </CNavLink>
        </CNavItem>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'escandallos'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center justify-content-between"
            style="cursor: pointer;"
            @click="vistaActual = 'escandallos'"
          >
            <span><i class="me-2">🍰</i> Escandallo / Recetas</span>
            <CBadge color="success">AUTO</CBadge>
          </CNavLink>
        </CNavItem>

        <CNavTitle class="text-uppercase text-white-50 small font-weight-bold mt-3 mb-2 px-3">
          CLIENTES & REPORTES
        </CNavTitle>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'clientes'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center"
            style="cursor: pointer;"
            @click="vistaActual = 'clientes'"
          >
            <i class="me-2">👥</i> Directorio Clientes
          </CNavLink>
        </CNavItem>

        <CNavItem class="mb-1">
          <CNavLink
            :active="vistaActual === 'reporte'"
            class="text-white-50 rounded px-3 py-2 d-flex align-items-center justify-content-between"
            style="cursor: pointer;"
            @click="vistaActual = 'reporte'"
          >
            <span><i class="me-2">📈</i> Reportes Financieros</span>
            <CBadge color="danger">PRO</CBadge>
          </CNavLink>
        </CNavItem>
      </CSidebarNav>

      <CSidebarToggler
        class="d-none d-lg-flex border-top border-secondary border-opacity-25"
        @click="sidebarUnfoldable = !sidebarUnfoldable"
      />
    </CSidebar>

    <div
      class="wrapper d-flex flex-column min-vh-100 flex-grow-1"
      :style="{
        marginLeft: sidebarVisible ? (sidebarUnfoldable ? '56px' : '260px') : '0px',
        transition: 'margin-left 0.3s ease-in-out'
      }"
    >
      <CHeader class="mb-4 bg-dark text-white border-bottom border-secondary border-opacity-25 px-4 py-2 d-flex align-items-center justify-content-between" style="background-color: #1b1e2e !important;">
        <div class="d-flex align-items-center gap-3">
          <CHeaderToggler class="text-white border-0 bg-transparent fs-4" @click="sidebarVisible = !sidebarVisible">
            ☰
          </CHeaderToggler>
          <div class="position-relative" style="width: 240px;">
            <CFormInput type="search" placeholder="Search  Ctrl /" size="sm" class="bg-dark text-white border-secondary border-opacity-50 ps-3" />
          </div>
        </div>

        <CHeaderNav class="d-flex align-items-center gap-3">
          <button type="button" class="btn btn-link text-white-50 p-0 text-decoration-none">🔔</button>
          <button type="button" class="btn btn-link text-white-50 p-0 text-decoration-none">📋</button>
          <button type="button" class="btn btn-link text-white-50 p-0 text-decoration-none">✉️</button>
          <button type="button" class="btn btn-link text-white-50 p-0 text-decoration-none">🌙</button>
          <div class="vr bg-secondary opacity-50 my-2"></div>
          <CAvatar color="primary" text-color="white" size="md">DS</CAvatar>
        </CHeaderNav>
      </CHeader>

      <CContainer fluid class="px-4 pb-4 flex-grow-1">
        <CAlert v-if="errorApi" color="danger" class="d-flex justify-content-between align-items-center mb-4">
          <span><strong>Error Supabase:</strong> {{ errorApi }}</span>
          <CButton color="danger" variant="outline" size="sm" :disabled="cargando" @click="cargarPostres">
            Reintentar
          </CButton>
        </CAlert>

        <DashboardView v-if="vistaActual === 'dashboard'" />
        <InventarioView v-else-if="vistaActual === 'inventario'" />
        <PosView v-else-if="vistaActual === 'pos'" />
        <ReposicionView v-else-if="vistaActual === 'reposicion'" />
        <MateriasPrimasView v-else-if="vistaActual === 'materias_primas'" />
        <ProveedoresView v-else-if="vistaActual === 'proveedores'" />
        <EscandallosView v-else-if="vistaActual === 'escandallos'" />
        <ClientesView v-else-if="vistaActual === 'clientes'" />
        <ReporteDiarioView v-else-if="vistaActual === 'reporte'" />
      </CContainer>
    </div>
  </div>
</template>
