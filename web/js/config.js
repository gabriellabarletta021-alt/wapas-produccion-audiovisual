/* =====================================================================
   Configuración de la web de Macondo Snacks
   Cambia aquí precios, número de WhatsApp o Instagram: el resto de la página se actualiza solo.
   ===================================================================== */
window.MACONDO = {
  // WhatsApp de pedidos, solo dígitos con indicativo de país (+57 311 889 7559)
  whatsapp: '573118897559',
  whatsappVisible: '+57 311 889 7559',

  // Instagram (sin @)
  instagram: 'macondosnacks.co',

  // Muestra "Ahorras $X" en cada pack, frente al precio de la crispeta suelta.
  // APAGADO por defecto: solo se enciende si de verdad se venden crispetas sueltas a ese precio.
  mostrarAhorro: false,
  precioSuelta: 3500,

  // Los 3 packs. Precios en pesos colombianos, sin envío (se confirma por WhatsApp).
  // destacado: texto de etiqueta (por ejemplo "El más pedido"). Déjalo en null si no es verdad.
  packs: [
    { id: 'lunch',  nombre: 'Combo Lunch',  crispetas: 7,  para: 'La semana, la lonchera, la oficina', precio: 21900, destacado: null },
    { id: 'parche', nombre: 'Combo Parche', crispetas: 12, para: 'El plan con amigos, la película',    precio: 35900, destacado: null },
    { id: 'fiesta', nombre: 'Combo Fiesta', crispetas: 19, para: 'La reunión, la novena, la fiesta',   precio: 53900, destacado: null },
  ],

  // Los 5 sabores, con el color de su empaque. Los textos salen del catálogo; si falta un dato, se deja en null.
  // empaque: imagen real del producto (con sus sellos, sin editar); null si todavía no tenemos la imagen.
  sabores: [
    { id: 'dulces-y-saladas', nombre: 'Dulces & Saladas', color: '#8C449C', tinta: '#FFF4E2',
      linea: 'Dulce y sal en cada puñado.', dato: 'Las primeras dulces y saladas del país, hace 10 años.',
      empaque: 'assets/img/empaque-dulces-y-saladas.webp' },
    { id: 'queso-cheddar', nombre: 'Queso cheddar', color: '#EE7A24', tinta: '#2B1206',
      linea: 'La del parche.', dato: 'Con queso cheddar rojo, sin colorantes ni sabores artificiales.',
      empaque: 'assets/img/empaque-queso-cheddar.webp' },
    { id: 'sal-marina', nombre: 'Sal marina', color: '#1F4FA8', tinta: '#FFF4E2',
      linea: 'La clásica, tranquila y sencilla.', dato: null, empaque: null },
    { id: 'de-pelicula', nombre: 'De película', color: '#1C1A1F', acento: '#F4C84A', tinta: '#F4C84A',
      linea: 'La de la noche de cine.', dato: 'Con mantequilla de verdad.', empaque: null },
    { id: 'dulce-de-caramelo', nombre: 'Dulce de caramelo', color: '#D9A21B', tinta: '#2B1A04',
      linea: 'La del domingo en casa.', dato: null, empaque: null },
  ],

  // Mensaje del botón flotante (sin pack elegido)
  mensajeGeneral: 'Hola Macondo 👋 Quiero hacer un pedido de crispetas. ¿Me ayudan?',
};
