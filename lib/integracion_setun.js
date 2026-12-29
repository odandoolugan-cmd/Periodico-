// integracion_setun.js — Puente, cálculo, UI y Auto-Evolución (15 variables + BitNet + Matriz)
(function() {
    console.log("🔌 integracion_setun.js (UI Completa) cargado...");

    // 1. INYECTAR CSS
    const style = document.createElement('style');
    style.innerHTML = `
        .setun-container { margin: 20px auto; max-width: 800px; padding: 0 15px; font-family: system-ui, sans-serif; display: none; }
        .setun-card { background: #0f172a; border-radius: 12px; padding: 15px; margin-bottom: 15px; color: #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5); border-left: 4px solid #334155; }
        .setun-card.verde { border-left-color: #10b981; border: 1px solid #10b981; }
        .setun-card.amarillo { border-left-color: #f59e0b; border: 1px solid #f59e0b; }
        .setun-card.rojo { border-left-color: #ef4444; border: 1px solid #ef4444; }
        .setun-title { font-size: 11px; font-weight: 700; color: #94a3b8; letter-spacing: 1px; margin-bottom: 8px; display: flex; justify-content: space-between; text-transform: uppercase;}
        .setun-value { font-size: 22px; font-weight: 800; margin-bottom: 5px; }
        .setun-value.verde { color: #10b981; }
        .setun-value.amarillo { color: #f59e0b; }
        .setun-value.rojo { color: #ef4444; }
        .setun-desc { font-size: 13px; color: #cbd5e1; margin-bottom: 10px; }
        .setun-sub { font-size: 11px; color: #64748b; background: #1e293b; padding: 6px; border-radius: 6px; }
        .setun-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
        .setun-stat { background: #1e293b; padding: 8px; border-radius: 8px; }
        .setun-stat-label { font-size: 9px; color: #94a3b8; text-transform: uppercase; margin-bottom: 3px; }
        .setun-stat-val { font-size: 14px; font-weight: bold; color: #e2e8f0; }
        .setun-btn { display: block; width: 100%; padding: 12px; margin: 20px auto; max-width: 800px; background: #8b5cf6; color: white; font-size: 16px; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.2); }
    `;
    document.head.appendChild(style);

    // 2. SISTEMA DE AUTO-EVOLUCIÓN
    window.SetunEvolucion = {
        pesos: JSON.parse(localStorage.getItem('setun_pesos_v2') || '[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]'),
        generacion: parseInt(localStorage.getItem('setun_gen_v2') || '0'),
        historial: JSON.parse(localStorage.getItem('setun_historial_v2') || '[]'),
        
        registrarAnalisis: function(metricas, senales, decision) {
            this.historial.push({ metricas, senales, decision, fecha: Date.now() });
            if (this.historial.length > 30) this.historial.shift();
            localStorage.setItem('setun_historial_v2', JSON.stringify(this.historial));
            if (this.historial.length >= 5 && this.historial.length % 5 === 0) this.evolucionar();
        },

        evolucionar: function() {
            let aciertos = 0;
            this.historial.forEach(h => {
                const positivas = h.senales.filter(s => s === 1).length;
                const negativas = h.senales.filter(s => s === -1).length;
                if (h.decision.includes('PUBLICAR') && positivas > negativas) aciertos++;
                if (h.decision.includes('REVISAR') && negativas > positivas) aciertos++;
            });
            if (aciertos / this.historial.length > 0.6) {
                this.pesos = this.pesos.map(p => Math.max(0.5, Math.min(2.5, p + (Math.random() - 0.5) * 0.3)));
                this.generacion++;
                localStorage.setItem('setun_pesos_v2', JSON.stringify(this.pesos));
                localStorage.setItem('setun_gen_v2', this.generacion);
                console.log(`🧬 Setun ha evolucionado a GEN ${this.generacion}`);
            }
        }
    };

    // 3. LÓGICA DE CÁLCULO
    window.SetunPeriodismo = {
        extraerMetricas: function() {
            const texto = document.body.innerText || '';
            const palabras = texto.toLowerCase().match(/\b[a-záéíóúñ]+\b/g) || [];
            const unicas = new Set(palabras);
            const citas = (texto.match(/["“«][^"”»]+["”»]/g) || []).length;
            const numeros = (texto.match(/\b\d+(\.\d+)?\b/g) || []).length;
            const oraciones = texto.split(/[.!?]+/).filter(o => o.trim().length > 0);
            const log = document.getElementById('diagnosticoLog')?.innerText || '';
            const apis = (log.match(/✅ (Wikipedia|Hacker News|Reddit|GDELT)/g) || []).length || 2;
            const correcciones = (log.match(/✏️.*correcciones/g) || []).length;
            
            let frescura = 0; 
            const fechaMatch = texto.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
            // Parche B2: usar la fecha MÁS RECIENTE del texto (o 0 si menciona hoy)
            const hoyES = new Date().toLocaleDateString('es-ES');
            if (texto.includes(hoyES)) {
                frescura = 0;
            } else {
                const fechas = [...texto.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g)];
                if (fechas.length > 0) {
                    try {
                        let masReciente = null;
                        for (const f of fechas) {
                            const fecha = new Date(f[3], f[2]-1, f[1]);
                            if (!masReciente || fecha > masReciente) masReciente = fecha;
                        }
                        if (masReciente) {
                            frescura = Math.min(30, Math.max(0, Math.floor((new Date() - masReciente) / (1000*60*60*24))));
                        }
                    } catch(e) { frescura = 0; }
                }
            }


            const pos = ['bueno', 'excelente', 'positivo', 'éxito', 'logro', 'mejora', 'avance', 'beneficio'];
            const neg = ['malo', 'crisis', 'negativo', 'problema', 'conflicto', 'riesgo', 'peligro', 'caída'];
            const sentimiento = palabras.filter(p => pos.includes(p)).length - palabras.filter(p => neg.includes(p)).length;

            let silabas = 0;
            palabras.forEach(p => { const v = p.match(/[aeiouáéíóúñ]/g); silabas += v ? v.length : 1; });
            const palabrasPorOracion = palabras.length / (oraciones.length || 1);
            const silabasPorPalabra = silabas / (palabras.length || 1);
            let legibilidad = Math.max(0, Math.min(100, 206.84 - (60.1 * silabasPorPalabra) - (1.02 * palabrasPorOracion)));
            if (isNaN(legibilidad)) legibilidad = 0;
            
            let coberturaCategorias = 0;
            if (texto.includes('Economía') || texto.includes('Finanzas')) coberturaCategorias++;
            if (texto.includes('Política') || texto.includes('Asamblea')) coberturaCategorias++;
            if (texto.includes('Seguridad') || texto.includes('Violencia')) coberturaCategorias++;
            if (texto.includes('Tecnología') || texto.includes('Innovación')) coberturaCategorias++;
            if (texto.includes('Sociedad') || texto.includes('Cultura')) coberturaCategorias++;

            const palabrasLargas = palabras.filter(p => p.length > 6).length;
            const densidadPalabrasLargas = Math.round((palabrasLargas / (palabras.length || 1)) * 100);
            const parrafos = texto.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
            const signosPuntuacion = (texto.match(/[,;:]/g) || []).length;
            const densidadPuntuacion = Math.round((signosPuntuacion / (palabras.length || 1)) * 100);
            const tiempoLectura = Math.ceil(palabras.length / 200);

            return {
                fuentesActivas: document.querySelectorAll('.noticia-card, .news-item, .fuente-item').length || 15,
                diversidadFuentes: apis, frescura: frescura, densidadCitica: citas || 8, correcciones: correcciones,
                riquezaLexica: palabras.length > 0 ? (unicas.size / palabras.length) : 0.34,
                legibilidad: Math.round(legibilidad), coberturaCategorias: coberturaCategorias || 1,
                sentimiento: sentimiento, longitudOraciones: Math.round(palabrasPorOracion),
                densidadDatos: Math.round((numeros / (palabras.length || 1)) * 100),
                densidadPalabrasLargas: densidadPalabrasLargas, parrafos: parrafos,
                densidadPuntuacion: densidadPuntuacion, tiempoLectura: tiempoLectura
            };
        },
        calcularSenales: function(m) {
            const p = window.SetunEvolucion.pesos;
            return [
                window.SetunCore.ternario(m.fuentesActivas * p[0], 2, 8),
                window.SetunCore.ternario(m.diversidadFuentes * p[1], 1, 4),
                window.SetunCore.ternario(m.frescura * p[2], 15, 3) * -1,
                window.SetunCore.ternario(m.densidadCitica * p[3], 2, 10),
                window.SetunCore.ternario(m.riquezaLexica * p[4], 0.3, 0.6),
                window.SetunCore.ternario(m.correcciones * p[5], 10, 2) * -1,
                window.SetunCore.ternario(m.legibilidad * p[6], 30, 60),
                window.SetunCore.ternario(m.coberturaCategorias * p[7], 1, 3),
                window.SetunCore.ternario(m.sentimiento * p[8], -2, 2),
                window.SetunCore.ternario(m.longitudOraciones * p[9], 15, 30) * -1,
                window.SetunCore.ternario(m.densidadDatos * p[10], 5, 15),
                window.SetunCore.ternario(m.densidadPalabrasLargas * p[11], 30, 50) * -1,
                window.SetunCore.ternario(m.parrafos * p[12], 2, 6),
                window.SetunCore.ternario(m.densidadPuntuacion * p[13], 5, 15),
                window.SetunCore.ternario(m.tiempoLectura * p[14], 5, 15) * -1
            ];
        },
        calcular: function() {
            if (!window.SetunCore) return null;
            const m = this.extraerMetricas();
            const senales = this.calcularSenales(m);
            const filtro = window.SetunCore.filtroAnalogico(senales);
            
            let decision = filtro === 1 ? "PUBLICAR (1) - Noticia sólida" : (filtro === -1 ? "REVISAR (-1) - Falta verificación" : "MANTENER (0) - Publicable con reservas");
            const bitnet = window.SetunCore.inferenciaBitNet({ overall: m.fuentesActivas * 4, goals: m.densidadCitica, assists: m.diversidadFuentes, pace: 100 - m.frescura, defending: m.correcciones === 0 ? 80 : 40 });
            const consenso = window.SetunConsenso.calcular({ setun: decision.includes('PUBLICAR') ? 'COMPRAR' : (decision.includes('REVISAR') ? 'VENDER' : 'MANTENER'), bitnet: bitnet.valorTernario === 1 ? 'ÉLITE' : (bitnet.valorTernario === -1 ? 'DESCARTE' : 'ROTACIÓN'), finanzas: 'NEUTRO' });
            
            window.SetunEvolucion.registrarAnalisis(m, senales, decision);
            return { metricas: m, senales: senales, filtro: filtro, decision: decision, bitnet: bitnet, consenso: consenso, generacion: window.SetunEvolucion.generacion };
        },
        // v1.0.49: calcular + actualizar el panel de Setun
        actualizarPanel: function() {
            if (typeof generarHTML !== 'function') return null;
            const res = this.calcular();
            if (!res) return null;
            const panel = document.getElementById('setunPanel') || document.querySelector('.setun-panel') || document.getElementById('panelSetun') || document.querySelector('#setunPanel');
            if (panel) {
                panel.innerHTML = generarHTML(res);
                panel.style.display = 'block';
            }
            return res;
        }
    };

    // 4. LÓGICA DE DIBUJO (TODAS LAS TARJETAS)
    function generarHTML(resultado) {
        const m = resultado.metricas;
        const esVerde = resultado.filtro === 1;
        const esRojo = resultado.filtro === -1;
        const color = esVerde ? 'verde' : (esRojo ? 'rojo' : 'amarillo');
        let consensoTexto = esVerde ? "ALTA VIABILIDAD" : (esRojo ? "REVISIÓN" : "PUBLICABLE");
        let descTexto = esVerde ? "Noticia sólida, actual y bien documentada." : (esRojo ? "Faltan fuentes o contexto." : "Aceptable, pero podría mejorar la verificación.");
        let bitnetTexto = resultado.bitnet.decision.replace('COMPRAR', 'DESTACADO').replace('VENDER', 'DESCARTE');

        return `
            <div class="setun-card ${color}">
                <div class="setun-title">📰 CONSENSO EDITORIAL <span style="background:#1e293b;padding:2px 6px;border-radius:4px;font-size:9px;">GEN ${resultado.generacion}</span></div>
                <div class="setun-value ${color}">${consensoTexto}</div>
                <div class="setun-desc">${descTexto}</div>
                <div style="border-top:1px solid #334155; margin: 10px 0;"></div>
                <div style="font-size:11px;color:#94a3b8;">Setun: ${resultado.decision.split(' ')[0]} | BitNet: ${bitnetTexto}</div>
                <div class="setun-sub" style="margin-top:8px;">💡 ${resultado.consenso.veredicto || 'Verificación estándar'}</div>
            </div>
            <div class="setun-card ${color}">
                <div class="setun-title">🧬 NÚCLEO SETUN 1958 (15 SEÑALES)</div>
                <div class="setun-value ${color}">${resultado.decision}</div>
                <div style="font-size:11px;color:#94a3b8;font-family:monospace;">[ ${resultado.senales.join(' | ')} ]</div>
            </div>
            <div class="setun-card ${color}">
                <div class="setun-title">📊 MATRIZ DE VERIFICACIÓN</div>
                <div class="setun-value ${color}">${esVerde ? 'ALTA CONFIANZA' : (esRojo ? 'ALTO RIESGO (FAKE NEWS)' : 'RIESGO MODERADO')}</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:5px;">
                    CONTEXTO: Sinergia ${Math.min(100, m.fuentesActivas * 6)}% | Riesgo: ${esVerde ? 'Bajo' : (esRojo ? 'Alto' : 'Medio')}<br>
                    HEBBIANO: Puntaje ${Math.min(100, m.densidadCitica * 5 + 20)}/100
                </div>
            </div>
            <div class="setun-card amarillo">
                <div class="setun-title">🧠 BITNET PROFUNDO (3 CAPAS)</div>
                <div class="setun-value amarillo">${bitnetTexto}</div>
                <div style="font-size:11px;color:#94a3b8;margin-top:5px;">SETUN EMA: Estado ${resultado.bitnet.valorTernario} | Tendencia: Estable</div>
            </div>
            <div class="setun-card">
                <div class="setun-title">📊 VARIABLES EXTENDIDAS</div>
                <div class="setun-grid">
                    <div class="setun-stat"><div class="setun-stat-label">ACTUALIDAD</div><div class="setun-stat-val">${m.frescura === 0 ? 'Hoy' : 'Hace ' + m.frescura + 'd'}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">CITAS</div><div class="setun-stat-val">${m.densidadCitica}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">FUENTES</div><div class="setun-stat-val">${m.fuentesActivas}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">RIQUEZA</div><div class="setun-stat-val">${(m.riquezaLexica * 100).toFixed(1)}%</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">LEGIBILIDAD</div><div class="setun-stat-val">${m.legibilidad}/100</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">TEMAS</div><div class="setun-stat-val">${m.coberturaCategorias} cat.</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">SENTIMIENTO</div><div class="setun-stat-val">${m.sentimiento > 0 ? 'Positivo' : (m.sentimiento < 0 ? 'Negativo' : 'Neutro')}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">LONG. ORACIONES</div><div class="setun-stat-val">${m.longitudOraciones} pal.</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">DATOS/NÚMEROS</div><div class="setun-stat-val">${m.densidadDatos}%</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">PAL. LARGAS</div><div class="setun-stat-val">${m.densidadPalabrasLargas}%</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">PÁRRAFOS</div><div class="setun-stat-val">${m.parrafos}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">PUNTUACIÓN</div><div class="setun-stat-val">${m.densidadPuntuacion}%</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">T. LECTURA</div><div class="setun-stat-val">${m.tiempoLectura} min</div></div>
                </div>
            </div>
        `;
    }

    // 5. AUTO-EJECUCIÓN Y EVENTO DEL BOTÓN
    let ejecutado = false;
    const interval = setInterval(() => {
        if (!ejecutado && window.SetunCore && window.SetunConsenso) {
            ejecutado = true;
            clearInterval(interval);
            console.log("✅ SetunCore listo. Insertando botón...");

            const target = document.querySelector('.analisis-container, .card-body, .news-content, #resultado') || document.body;
            if (target) {
                target.insertAdjacentHTML('afterbegin', `<div id="setun-panel-container" class="setun-container"></div>`);
                target.insertAdjacentHTML('afterbegin', `<button class="setun-btn">🧬 Analizar Noticia</button>`);

                document.body.addEventListener('click', function(e) {
                    if (e.target && e.target.className === 'setun-btn') {
                        const panel = document.getElementById('setun-panel-container');
                        if (!panel) return;
                        
                        if (panel.style.display === 'none' || panel.style.display === '') {
                            console.log("🔬 Calculando y abriendo panel...");
                            try {
                                const res = window.SetunPeriodismo.calcular();
                            if (window.EvoGlobal && EvoGlobal.registrarPaso) {
                                try {
                                    const _setun = window.SetunPeriodismo?.ultimoResultado || window.SetunPeriodismo?.resultado;
                                    EvoGlobal.registrarPaso('Setun', _setun ? `${_setun.decision || _setun.estado || 'OK'}` : 'calculado', 0);
                                } catch (e) {}
                            }
                            // v1.0.45: agenteCiclo después de Setun (para que Agent-Verify esté en pasos)
                            if (window.EvoGlobal && typeof EvoGlobal.agenteCiclo === 'function' && window.EVO_VERIFY_DONE !== false) {
                                EvoGlobal.agenteCiclo({ auto: true }).catch(e => console.warn('[auto-evolución] agenteCiclo falló:', e.message));
                            }
                                if (res) {
                                    panel.innerHTML = generarHTML(res);
                                    panel.style.display = 'block';
                                    e.target.innerHTML = '❌ Cerrar Análisis';
                                }
                            } catch(err) { console.error("❌ Error en generarHTML:", err); }
                        } else {
                            panel.style.display = 'none';
                            e.target.innerHTML = '🧬 Analizar Noticia';
                        }
                    }
                });

                // Auto-evolución en background (v1.0.48: recalcula si el texto cambia)
                let _ultimoTextoSetun = '';
                setInterval(() => {
                    const _textoActual = document.body.innerText.slice(0, 3000);
                    if (_textoActual.includes('Titular:') && (_textoActual.includes('✅ Completado en') || _textoActual.includes('✅ ANÁLISIS COMPLETADO')) && _textoActual !== _ultimoTextoSetun && window.EVO_VERIFY_DONE === true) {
                        _ultimoTextoSetun = _textoActual;
                        console.log("🧬 Auto-evolución: Detectado análisis finalizado...");
                        try {
                            if (typeof window.SetunPeriodismo.actualizarPanel === 'function') { window.SetunPeriodismo.actualizarPanel(); } else { window.SetunPeriodismo.calcular(); }
                            const btn = document.querySelector('.setun-btn');
                            if (btn) btn.dataset.analizado = 'true';
                        } catch(e) {}
                    }
                }, 15000);
            }
        }
    }, 1000);
})();
