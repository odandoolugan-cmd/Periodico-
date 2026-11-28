// parche_hn.js — Filtra noticias de Hacker News para que no salgan las de Assange
(function() {
    console.log("🩹 Parche de Hacker News cargado...");
    
    // Guardamos la función fetch original
    const originalFetch = window.fetch;
    
    // Sobrescribimos fetch
    window.fetch = function(url, options) {
        // Si la URL es de Hacker News (Algolia)
        if (typeof url === 'string' && url.includes('hn.algolia.com')) {
            // Le añadimos un filtro para que solo traiga noticias de los últimos 30 días
            const hace30Dias = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000);
            url = url.replace('query=Ecuador', `query=Ecuador&numericFilters=created_at_i>${hace30Dias}`);
            console.log("🩹 Parche aplicado a Hacker News:", url);
        }
        return originalFetch.apply(this, arguments);
    };
})();
