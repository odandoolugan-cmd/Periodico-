// ═══════════════════════════════════════════════════════════
// 🧬 EVOLUCIÓN REAL — lee state al cargar, escribe tras evolucionar
// ═══════════════════════════════════════════════════════════
class EvolucionReal {
    constructor(core) { this.core = core; this.state = null; this.cargando = false; }
    async cargarEstado() {
        this.cargando = true;
        let estado = null;
        if (ghWriter.tieneToken()) {
            const remoto = await ghWriter.leer(ghWriter.pathEstado);
            if (remoto) {
                try { estado = JSON.parse(remoto.content);
                      Diagnostico.log(`🧬 Estado remoto cargado (gen ${estado.generacion})`, 'ok'); }
                catch(e) { Diagnostico.log('Estado remoto corrupto, ignorando', 'warn'); }
            }
        }
        if (!estado) {
            try { estado = JSON.parse(localStorage.getItem('evolution_state') || 'null'); } catch(e) {}
            if (estado) Diagnostico.log('🧬 Estado local cargado', 'info');
        }
        if (!estado) estado = { version: 1, generacion: 0, ultima_evolucion: null, proveedor_stats: {}, pesos: {}, historial: [] };
        this.state = estado;
        this.aplicarEstado();
        this.cargando = false;
        return estado;
    }
    aplicarEstado() {
        const s = this.state; if (!s) return;
        this.core.proveedorStats = s.proveedor_stats || {};
        this.core.pesos = s.pesos || {};
        this.core.evoluciones = s.generacion || 0;
        const elEvo = document.getElementById('coreEvoluciones'); if (elEvo) elEvo.textContent = s.generacion || 0;
        const elCache = document.getElementById('coreCache'); if (elCache) elCache.textContent = Object.keys(s.pesos || {}).length;
        if (typeof IA_PROVEEDORES !== 'undefined' && Object.keys(s.pesos).length) {
            IA_PROVEEDORES.sort((a, b) => (s.pesos[b.nombre] || 0.5) - (s.pesos[a.nombre] || 0.5));
            Diagnostico.log('🧬 Proveedores IA reordenados según pesos evolucionados', 'ok');
        }
    }
    async evolucionar() {
        const s = this.state; if (!s) return;
        for (const [prov, st] of Object.entries(this.core.proveedorStats)) {
            if (!st.llamadas) continue;
            const tasa = st.ok / st.llamadas;
            const latMedia = st.latenciaTotal / st.llamadas;
            const pesoLat = Math.max(0, 1 - latMedia / 30000);
            s.pesos[prov] = +(tasa * 0.7 + pesoLat * 0.3).toFixed(3);
        }
        s.proveedor_stats = this.core.proveedorStats;
        s.generacion = (s.generacion || 0) + 1;
        s.ultima_evolucion = new Date().toISOString();
        s.historial = (s.historial || []).slice(-20);
        s.historial.push({ gen: s.generacion, ts: s.ultima_evolucion, pesos: JSON.parse(JSON.stringify(s.pesos)) });
        try { localStorage.setItem('evolution_state', JSON.stringify(s)); } catch(e) {}
        if (ghWriter.tieneToken()) {
            try {
                await ghWriter.escribir(ghWriter.pathEstado, JSON.stringify(s, null, 2),
                    `🧬 Autoevolución gen ${s.generacion}: pesos actualizados`);
                Diagnostico.log(`🧬 Gen ${s.generacion} escrita en GitHub`, 'ok');
            } catch (e) { Diagnostico.log(`❌ No se pudo escribir en GitHub: ${e.message}`, 'error'); }
        } else {
            Diagnostico.log('⚠️ Sin token: evolución solo local', 'warn');
        }
        this.aplicarEstado();
        return s;
    }
}
window.EvolucionReal = EvolucionReal;
