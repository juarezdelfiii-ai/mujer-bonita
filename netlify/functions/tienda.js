// ============================================================
// CONFIGURACIÓN DE LA TIENDA: editá estos datos
// ============================================================
const TIENDA = {
  nombre: "Mujer Bonita",
  direccion: "Av. Hipólito Yrigoyen 104, M5600 San Rafael, Mendoza",
  whatsapp: "5492604414622", // sin +, sin espacios
  instagram: "mujerbonita_82",
  horarios: "Lunes a sábados de 9:00 a 13:00 y de 17:00 a 21:00", // editar
};

const COSTO_ENVIO = 3500; // envío a domicilio, en pesos. Poné 0 para envío gratis

// ============================================================
// CATÁLOGO: agregá, editá o sacá productos desde acá
// Cada producto necesita un id único.
// ============================================================
const PRODUCTOS = [
  { id: "l1", nombre: "Labial mate rojo", categoria: "Labiales", precio: 12500,
    descripcion: "Acabado mate de larga duración, color intenso.",
    imagen: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600", stock: 99 },
  { id: "l2", nombre: "Labial cremoso nude", categoria: "Labiales", precio: 9800,
    descripcion: "Textura cremosa, hidratante, tono nude natural.",
    imagen: "https://images.unsplash.com/photo-1631214500115-598fc2cb8d2d?w=600", stock: 99 },
  { id: "m1", nombre: "Base líquida cobertura media", categoria: "Maquillaje", precio: 18900,
    descripcion: "Cobertura media, acabado natural, fórmula liviana.",
    imagen: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600", stock: 99 },
  { id: "m2", nombre: "Paleta de sombras", categoria: "Maquillaje", precio: 22000,
    descripcion: "12 tonos mate y satinados para looks diarios y de noche.",
    imagen: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600", stock: 99 },
  { id: "c1", nombre: "Cartera de cuero sintético", categoria: "Carteras", precio: 45000,
    descripcion: "Bandolera con cierre magnético y bolsillo interno.",
    imagen: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600", stock: 99 },
  { id: "c2", nombre: "Cartera tote de tela", categoria: "Carteras", precio: 28500,
    descripcion: "Amplia, reforzada, ideal para el día a día.",
    imagen: "https://images.unsplash.
