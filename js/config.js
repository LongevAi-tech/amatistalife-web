/* ============================================================
   Amatista Life · configuración del sitio y de las landings
   Este es el ÚNICO archivo que Admisiones necesita editar.
   - Disponibilidad de habitaciones: cambie "estado" cada lunes.
     Valores: "disponible", "pregunte" o "ocupada".
   - Horarios de visita, WhatsApp, píxel y webhook: abajo.
   ============================================================ */
window.AMATISTA = {
  // WhatsApp de Admisiones, con 52 y sin espacios ni signos.
  whatsapp: "524448490679",
  whatsappVisible: "+52 444 849 0679",

  // Opcional: URL de Make o de Google Apps Script que recibe cada visita
  // (JSON por POST). Vacío = solo se abre WhatsApp.
  webhook: "",

  // Opcional: ID del píxel de Meta. Vacío = no se carga.
  pixelId: "",

  // Visita guiada
  visita: {
    minutos: 60,
    conComida: true,            // la visita de horaComida incluye comida; las demás, café y pan de la casa
    horaComida: "13:30",        // el horario que incluye comida
    horarios: ["10:00", "12:00", "13:30", "16:00"],
    dias: [1, 2, 3, 4, 5, 6],   // 0 domingo, 1 lunes … 6 sábado
    diasAMostrar: 10,
    cerrado: ["2026-12-25", "2027-01-01"] // fechas sin visitas, p. ej. "2026-12-25"
  },

  // Precios vigentes (catálogo de noviembre de 2026). Mensualidad de 30 días.
  habitaciones: [
    { id: "h01", nombre: "Módulo compartido", planta: "Planta alta", privacidad: "Módulo compartido", bano: "Baño funcional", mensual: 25500, estado: "pregunte" },
    { id: "h02", nombre: "Habita 1", planta: "Planta baja, sin escaleras", privacidad: "Dormitorio privado en loft compartido", bano: "Baño propio", mensual: 30000, estado: "pregunte" },
    { id: "h03", nombre: "Módulo completo privado", planta: "Planta alta", privacidad: "Módulo completo, de uso exclusivo", bano: "Baño privado", mensual: 30000, estado: "pregunte" },
    { id: "h04", nombre: "Habita 3", planta: "Planta baja, sin escaleras", privacidad: "Dormitorio privado", bano: "Baño amplio, cómodo para dar apoyo", mensual: 33000, estado: "pregunte" },
    { id: "h05", nombre: "Habitación privada con baño amplio", planta: "Planta alta", privacidad: "Habitación 100 % privada", bano: "Baño privado amplio", mensual: 33000, estado: "pregunte" },
    { id: "h06", nombre: "Loft grande privado", planta: "Opción con más espacio", privacidad: "Loft completo con sala y cocineta", bano: "Baño propio y clóset a la medida", mensual: 38200, estado: "pregunte" }
  ],

  // Reseñas de Google: llenar cuando se confirme la calificación actual.
  google: {
    calificacion: null,   // p. ej. 4.9
    resenas: null,        // p. ej. 23
    url: "https://www.google.com/maps/search/?api=1&query=Amatista+Life+Mexquitic+de+Carmona"
  },

  mapa: "https://www.google.com/maps/search/?api=1&query=Amatista+Life+Camino+a+Cerro+Prieto+km+1.8+Mexquitic+de+Carmona"

  /* Los ganchos de las landings de anuncio (/l/<clave>/) viven en src/ganchos.json */
};
