// integracion_setun.js — Puente, cálculo y UI de Setun (Todo en Uno)
(function() {
    console.log("🔌 integracion_setun.js cargado...");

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
        
        /* Botón de acceso */
        .setun-btn { display: block; width: 100%; padding: 12px; margin: 20px auto; max-width: 800px; background: #8b5cf6; color: white; font-size: 16px; font-weight: bold; border: none; border-radius: 8px; cursor: pointer; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.2); }
    `;
    document.head.appendChild(style);

    // 2. LÓGICA DE CÁLCULO
    window.SetunPeriodismo = {
        extraerMetricas: function() {
            const texto = document.body.innerText || '';
            const palabras = texto.toLowerCase().match(/\b[a-záéíóúñ]+\b/g) || [];
            const unicas = new Set(palabras);
            const citas = (texto.match(/["“«][^"”»]+["”»]/g) || []).length;
            const log = document.getElementById('diagnosticoLog')?.innerText || '';
            const apis = (log.match(/✅ (Wikipedia|Hacker News|Reddit|GDELT)/g) || []).length || 2;
            const correcciones = (log.match(/✏️.*correcciones/g) || []).length;
            let frescura = 0; 
            const fechaMatch = texto.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
            if (fechaMatch) {
                try {
                    const fechaNoticia = new Date(fechaMatch[3], fechaMatch[2]-1, fechaMatch[1]);
                    frescura = Math.min(30, Math.max(0, Math.floor((new Date() - fechaNoticia) / (1000*60*60*24))));
                } catch(e) { frescura = 0; }
            }
            let silabas = 0;
            palabras.forEach(p => { const v = p.match(/[aeiouáéíóúñ]/g); silabas += v ? v.length : 1; });
            const palabrasPorOracion = palabras.length / ((texto.match(/[.!?]+/g) || []).length || 1);
            const silabasPorPalabra = silabas / (palabras.length || 1);
            let legibilidad = Math.max(0, Math.min(100, 206.84 - (60.1 * silabasPorPalabra) - (1.02 * palabrasPorOracion)));
            if (isNaN(legibilidad)) legibilidad = 0;
            
            let coberturaCategorias = 0;
            if (texto.includes('Economía') || texto.includes('Finanzas')) coberturaCategorias++;
            if (texto.includes('Política') || texto.includes('Asamblea')) coberturaCategorias++;
            if (texto.includes('Seguridad') || texto.includes('Violencia')) coberturaCategorias++;
            if (texto.includes('Tecnología') || texto.includes('Innovación')) coberturaCategorias++;
            if (texto.includes('Sociedad') || texto.includes('Cultura')) coberturaCategorias++;
            return {
                fuentesActivas: document.querySelectorAll('.noticia-card, .news-item, .fuente-item').length || 15,
                diversidadFuentes: apis,
                frescura: frescura,
                densidadCitica: citas || 8,
                correcciones: correcciones,
                riquezaLexica: palabras.length > 0 ? (unicas.size / palabras.length) : 0.34,
                legibilidad: Math.round(legibilidad),
                coberturaCategorias: coberturaCategorias || 1,
                longitud: texto.length
            };
        },
        calcularSenales: function(m) {
            return [
                window.SetunCore.ternario(m.fuentesActivas, 2, 8),
                window.SetunCore.ternario(m.diversidadFuentes, 1, 4),
                window.SetunCore.ternario(m.frescura, 15, 3) * -1,
                window.SetunCore.ternario(m.densidadCitica, 2, 10),
                window.SetunCore.ternario(m.riquezaLexica, 0.3, 0.6),
                window.SetunCore.ternario(m.correcciones, 10, 2) * -1,
                window.SetunCore.ternario(m.legibilidad, 30, 60),
                window.SetunCore.ternario(m.coberturaCategorias, 1, 3)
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
            return { metricas: m, senales: senales, filtro: filtro, decision: decision, bitnet: bitnet, consenso: consenso };
        }
    };

    // 3. LÓGICA DE DIBUJO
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
                <div class="setun-title">📰 CONSENSO EDITORIAL <span style="background:#1e293b;padding:2px 6px;border-radius:4px;font-size:9px;">ANÁLISIS</span></div>
                <div class="setun-value ${color}">${consensoTexto}</div>
                <div class="setun-desc">${descTexto}</div>
                <div style="border-top:1px solid #334155; margin: 10px 0;"></div>
                <div style="font-size:11px;color:#94a3b8;">Setun: ${resultado.decision.split(' ')[0]} | BitNet: ${bitnetTexto}</div>
                <div class="setun-sub" style="margin-top:8px;">💡 ${resultado.consenso.veredicto || 'Verificación estándar'}</div>
            </div>
            <div class="setun-card ${color}">
                <div class="setun-title">🧬 NÚCLEO SETUN 1958 <span style="color:#10b981">■ ONLINE</span></div>
                <div class="setun-value ${color}">${resultado.decision}</div>
                <div style="font-size:11px;color:#94a3b8;font-family:monospace;">[ CAPA 1: ${resultado.senales.join(' | ')} ] -> FILTRO ANALÓGICO</div>
            </div>
            <div class="setun-card">
                <div class="setun-title">📊 VARIABLES DE CONTEXTO</div>
                <div class="setun-grid">
                    <div class="setun-stat"><div class="setun-stat-label">ACTUALIDAD</div><div class="setun-stat-val">${m.frescura === 0 ? 'Hoy' : 'Hace ' + m.frescura + 'd'}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">CITAS</div><div class="setun-stat-val">${m.densidadCitica}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">FUENTES</div><div class="setun-stat-val">${m.fuentesActivas}</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">RIQUEZA</div><div class="setun-stat-val">${(m.riquezaLexica * 100).toFixed(1)}%</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">LEGIBILIDAD</div><div class="setun-stat-val">${m.legibilidad}/100</div></div>
                    <div class="setun-stat"><div class="setun-stat-label">TEMAS</div><div class="setun-stat-val">${m.coberturaCategorias} cat.</div></div>
                </div>
            </div>
        `;
    }

    // 4. AUTO-EJECUCIÓN (Inyecta el botón cuando SetunCore esté listo)
    let ejecutado = false;
    const interval = setInterval(() => {
        if (!ejecutado && window.SetunCore && window.SetunConsenso) {
            ejecutado = true;
            clearInterval(interval);
            console.log("✅ SetunCore listo. Insertando botón...");

            // Insertar el botón justo antes del análisis de la IA
            const target = document.querySelector('.analisis-container, .card-body, .news-content, #resultado') || document.body;
            if (target) {
                const btn = document.createElement('button');
                btn.className = 'setun-btn';
                btn.innerHTML = '🧬 Analizar Noticia';
                target.insertAdjacentHTML('afterbegin', `<div id="setun-panel-container" class="setun-container"></div>`);
                target.insertAdjacentHTML('afterbegin', btn.outerHTML);

                // Event Delegation para el botón
                document.body.addEventListener('click', function(e) {
                    if (e.target && e.target.className === 'setun-btn') {
                        const panel = document.getElementById('setun-panel-container');
                        if (!panel) return;
                        
                        if (panel.style.display === 'none' || panel.style.display === '') {
                            console.log("🔬 Calculando y abriendo panel...");
                            try {
                                const res = window.SetunPeriodismo.calcular();
                                if (res) {
                                    panel.innerHTML = generarHTML(res);
                                    panel.style.display = 'block';
                                    e.target.innerHTML = '❌ Cerrar Análisis';
                                }
                            } catch(err) { console.error("❌ Error:", err); }
                        } else {
                            panel.style.display = 'none';
                            e.target.innerHTML = '🧬 Analizar Noticia';
                        }
                    }
                });
            }
        }
    }, 1000);
})();
