// ═══════════════════════════════════════════════════════════
// 📝 GITHUB WRITER — Lee y escribe archivos vía Contents API
// ═══════════════════════════════════════════════════════════
class GitHubWriter {
    constructor() {
        this.owner  = 'odandoolugan-cmd';
        this.repo   = 'Periodico-';
        this.branch = 'main';
        this.token  = null;
        this.pathEstado = 'evolution_state.json';
        this.RUTAS_PERMITIDAS = ['evolution_state.json', 'config_evolucion.json'];
        try { this.token = localStorage.getItem('gh_token') || null; } catch(e) {}
    }
    tieneToken() { return !!this.token; }
    setToken(t) { this.token = t; try { localStorage.setItem('gh_token', t); } catch(e) {} }
    clearToken() { this.token = null; try { localStorage.removeItem('gh_token'); } catch(e) {} }
    headers() {
        return {
            'Authorization': `Bearer ${this.token}`,
            'Accept': 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28'
        };
    }
    baseUrl() { return `https://api.github.com/repos/${this.owner}/${this.repo}/contents`; }
    async leer(path) {
        try {
            const r = await fetch(`${this.baseUrl()}/${path}?ref=${this.branch}`, { headers: this.headers() });
            if (r.status === 404) return null;
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const d = await r.json();
            const b64 = d.content.replace(/\n/g, '');
            const texto = decodeURIComponent(escape(atob(b64)));
            return { content: texto, sha: d.sha };
        } catch (e) {
            if (window.Diagnostico) Diagnostico.log(`GitHub leer ${path}: ${e.message}`, 'warn');
            return null;
        }
    }
    async escribir(path, contenido, mensaje, reintentos = 3) {
        if (!this.token) throw new Error('Sin token de GitHub');
        if (!this.RUTAS_PERMITIDAS.includes(path)) throw new Error(`Ruta no permitida: ${path}`);
        if (contenido.length > 100000) throw new Error('Contenido demasiado grande (>100KB)');
        try { JSON.parse(contenido); } catch(e) { throw new Error('Contenido no es JSON válido'); }
        for (let i = 0; i < reintentos; i++) {
            const existente = await this.leer(path);
            const b64 = btoa(unescape(encodeURIComponent(contenido)));
            const body = { message: mensaje, content: b64, branch: this.branch };
            if (existente) body.sha = existente.sha;
            const r = await fetch(`${this.baseUrl()}/${path}`, {
                method: 'PUT',
                headers: { ...this.headers(), 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });
            if (r.ok) {
                const data = await r.json();
                if (window.Diagnostico) Diagnostico.log(`✅ Escrito ${path} en GitHub (sha ${data.content.sha.substring(0,7)})`, 'ok');
                return data;
            }
            if (r.status === 409 && i < reintentos - 1) {
                if (window.Diagnostico) Diagnostico.log(`Conflicto sha, reintento ${i+1}/${reintentos}`, 'warn');
                await new Promise(res => setTimeout(res, 1000 * (i + 1)));
                continue;
            }
            const err = await r.text();
            throw new Error(`HTTP ${r.status}: ${err.substring(0, 200)}`);
        }
    }
}
const ghWriter = new GitHubWriter();
window.ghWriter = ghWriter;
