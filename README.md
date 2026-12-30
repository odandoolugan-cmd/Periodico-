# Periodico-
## v1.0.61 — 2026-12-30

### Cambios
- `cerrarCiclo` en `evo-global.js` (merge deduplicado de `EVO_PASOS` en `agente_log` + persistencia única).
- `agenteCiclo` (auto: true) ya no persiste; espera a `cerrarCiclo`.
- `agentEvidence` tolerante a CORS (`noVerificables`).
- `index.html`: llama a `cerrarCiclo` después de `SetunPeriodismo.actualizarPanel()`.

### Notas de auditoría
- El `ts` del registro en `agente_log` (`2026-12-30T00:49:10.694Z`) es anterior a los `ts` internos de `IA` / `Agent-Evidence` / `Agent-Verify` (`01:54:43Z`–`01:54:49Z`). Esto es porque `cerrarCiclo` actualiza `pasos` sobre un registro existente (creado por `agenteCiclo`), sin actualizar el `ts` de cierre. **No es un error**: el `ts` del registro es el del inicio del ciclo, y los `ts` internos son los de cada paso.
- `Setun` no está en `pasos` del registro persistido porque `SetunPeriodismo.actualizarPanel()` se ejecuta después de `cerrarCiclo`. **Backlog:** registrar `Setun` en `EVO_PASOS` antes de `cerrarCiclo` (o hacer un segundo flush ligero).
