# LimpiaPro Demo · Plataforma Integral de Gestión de Limpieza (Ecuador)

Prototipo navegable **frontend-only** (Vite + React + TypeScript + Tailwind + lucide-react). Todos los datos son ficticios y el estado se comparte entre roles mediante `React Context` y `localStorage`.

```bash
npm install   # las dependencias ya están disponibles en node_modules
npm run dev   # http://localhost:5173
npm run build # verificación TypeScript + build de producción
```

## Cómo probar los flujos (F01–F10) en vivo

Usa el selector **Cambiar rol en vivo** en la barra superior; los cambios persisten al cambiar de rol.

| Flujo | Pasos |
|---|---|
| F01 · Proforma comercial | **Comercial** → Embudo → seleccionar *Inversiones Costa Azul* → ver proforma ilustrativa. |
| F02 · Asistencia conectada | **Auxiliar** → *Marcar Entrada* → cambiar a **Supervisor** o **P2 → RR.HH.** → la marcación aparece de inmediato. Existe una marcación incompleta precargada (María Torres) para justificar. |
| F03 · Checklist con foto | **Auxiliar** → pestaña *Checklist* → marcar tarea como realizada, agregar comentario y adjuntar foto ilustrativa. |
| F04 · Corrección supervisada | **Supervisor** → revisar *Desinfección terminal Quirófano 2* (observada: “Falta evidencia fotográfica de lavabos”) → **Auxiliar** → *Corregir y reenviar* → **Supervisor** → *Aprobar*. |
| F05 · Ticket extremo a extremo | **Cliente** → *Novedades* → crear ticket en Piso 3 → **Supervisor** → *Mesa de Novedades* → asignar → resolver → cerrar (se calcula el tiempo transcurrido). |
| F07 · Automatización y cierre | **Comercial** → lead con proforma → *Simular envío de secuencia* → *Cerrar Venta → Crear Contrato* → verificar en **Operaciones → Clientes y Contratos**. |
| F08 · Conciliación RR.HH. | **Supervisor → Resumen de Asistencia** y **P2 → RR.HH.** (nómina preliminar conceptual). |
| F06 · Planificación | **Operaciones → Planificación Mensual** (mes completo de Manta) → *Reasignar* indicando motivo → historial expandible. |
| F09 · Compras | **P2 → Compras y Bodega** → alerta de stock bajo en Manta → elegir proveedor → *Generar Orden de Compra* (stock se actualiza). |
| F10 · Finanzas | **P2 → Finanzas y Facturación** → emitir factura simulada (sin SRI) → libro de movimientos y rentabilidad estimada. |

**Reiniciar Demo** restaura el dataset precargado y vuelve al rol Gerencia.

## Casos precargados

- **Oficinas (Guayaquil):** Corporación Claro Ecuador · Edificio Claro (pisos 1–5) · contrato 2 años · ticket abierto en Piso 3.
- **Hospital (Quito):** Hospital Metropolitano del Valle · Torre Médica Norte · contrato 3 años · checklist de Quirófano 2 observada + marcación incompleta.
- **Industria (Manta):** Procesadora del Pacífico S.A. · Planta Industrial · contrato 1 año · cronograma mensual, reasignación y comparativo de 3 proveedores.
- **Personal:** 12 auxiliares, 3 supervisores, Jefe de Operaciones, 3 vendedores y 6 leads.

Los módulos P2 llevan el badge `P2 · Conceptual`; no se envían correos/WhatsApp reales, no hay GPS obligatorio, emisión SRI ni cálculos legales de nómina.
