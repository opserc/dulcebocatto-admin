# DulceStock Admin v2.0 - Full Stack (Vue 3 + Supabase + CoreUI)

Sistema de Gestión de Pastelería, Inventario, Punto de Venta (POS), Clientes, Proveedores, Materias Primas y Escandallos.

## 🚀 Nuevos Módulos Incluidos en v2.0

1. **👥 Gestión de Clientes**: Directores de clientes, historial de compras y monto total consumido por cliente.
2. **🏢 Proveedores y Abastecimiento**: Catálogo de proveedores por categoría de insumos y registro de facturas/compras de materias primas.
3. **🌾 Materias Primas e Insumos**: Control de existencias por unidad de medida (kg, litros, unidades, gramos) y semáforo de reabastecimiento.
4. **🍰 Escandallo y Recetas Automáticas**: Vinculación de materias primas a cada postre con recálculo automático de `costo_produccion` y semáforo de rentabilidad (% de margen bruto).
5. **📊 Dashboard y Reportes Financieros**: Análisis de ventas en tiempo real, margen bruto neta y stock crítico.
6. **🛒 Punto de Venta (POS)**: Transacciones atómicas seguras vía función RPC `registrar_venta_atomica` en PostgreSQL.

---

## 🛠️ Requisitos e Instalación

### 1. Clonar / Extraer el proyecto
```bash
npm install
```

### 2. Configurar Variables de Entorno (`.env`)
Renombra `.env.example` a `.env` e ingresa la URL y la Anon Key de tu proyecto Supabase:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

### 3. Cargar la Base de Datos en Supabase
Copia todo el contenido del archivo `database/schema_supabase.sql` y ejecútalo en el **SQL Editor** de tu panel de Supabase.

### 4. Modo Desarrollo
```bash
npm run dev
```

### 5. Compilación y Despliegue en GitHub Pages
```bash
npm run build
npm run deploy
```
