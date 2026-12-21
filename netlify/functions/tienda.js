// ============================================================
// CONFIGURACIÓN: cambiá estos valores cuando quieras
// ============================================================
const COSTO_ENVIO = 3500; // en pesos. Poné 0 si el envío es gratis

// ============================================================
// CATÁLOGO: agregá, editá o sacá productos desde acá
// Cada producto necesita un id único.
// ============================================================
const PRODUCTOS = [
  {
    id: "l1",
    nombre: "Labial MATE rojo",
    categoria: "Labiales",
    precio: 12500,
    descripcion: "Acabado mate de larga duración, color intenso.",
    imagen: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600",
    stock: 99,
  },
  {
    id: "l2",
    nombre: "Labial cremoso nude",
    categoria: "Labiales",
    precio: 9800,
    descripcion: "Textura cremosa, hidratante, tono nude natural.",
    imagen: "https://images.unsplash.com/photo-1631214500115-598fc2cb8d2d?w=600",
    stock: 99,
  },
  {
    id: "m1",
    nombre: "Base líquida cobertura media",
    categoria: "Maquillaje",
    precio: 18900,
    descripcion: "Cobertura media, acabado natural, fórmula liviana.",
    imagen: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600",
    stock: 99,
  },
  {
    id: "m2",
    nombre: "Paleta de sombras",
    categoria: "Maquillaje",
    precio: 22000,
    descripcion: "12 tonos mate y satinados para looks diarios y de noche.",
    imagen: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600",
    stock: 99,
  },
  {
    id: "c1",
    nombre: "Cartera de cuero sintético",
    categoria: "Carteras",
    precio: 45000,
    descripcion: "Bandolera con cierre magnético y bolsillo interno.",
    imagen: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
    stock: 99,
  },
  {
    id: "c2",
    nombre: "Cartera tote de tela",
    categoria: "Carteras",
    precio: 28500,
    descripcion: "Amplia, reforzada, ideal para el día a día.",
    imagen: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600",
    stock: 99,
  },
  {
    id: "p1",
    nombre: "Pañuelo de seda estampado",
    categoria: "Pañuelos",
    precio: 11000,
    descripcion: "90 x 90 cm, estampado floral, 100% seda.",
    imagen: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600",
    stock: 99,
  },
  {
    id: "p2",
    nombre: "Pañuelo liso para el cabello",
    categoria: "Pañuelos",
    precio: 5400,
    descripcion: "Algodón suave, varios colores.",
    imagen: "https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?w=600",
    stock: 99,
  },
  {
    id: "b1",
    nombre: "Aros dorados de aro grande",
    categoria: "Bijouterie",
    precio: 7600,
    descripcion: "Baño de oro 18k, liviano y cómodo.",
    imagen: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600",
    stock: 99,
  },
  {
    id: "b2",
    nombre: "Collar de perlas",
    categoria: "Bijouterie",
    precio: 14200,
    descripcion: "Perlas sintéticas y cierre de metal antialérgico.",
    imagen: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600",
    stock: 99,
  },
];

const json = (status, body) => ({
  statusCode: status,
  headers: {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
  },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  // GET: devuelve catálogo y costo de envío a la página
  if (event.httpMethod === "GET") {
    return json(200, { productos: PRODUCTOS, envio: COSTO_ENVIO });
  }

  // POST: crea la preferencia de pago en Mercado Pago
  if (event.httpMethod === "POST") {
    try {
      const { items } = JSON.parse(event.body || "{}");
      if (!Array.isArray(items) || items.length === 0) {
        return json(400, { error: "El carrito está vacío." });
      }

      // Precios y stock se leen del servidor, nunca del cliente
      const itemsMP = items.map(({ id, cantidad }) => {
        const producto = PRODUCTOS.find((p) => p.id === id);
        const qty = Math.floor(Number(cantidad));
        if (!producto) throw new Error(`Producto inexistente: ${id}`);
        if (!(qty >= 1 && qty <= producto.stock)) {
          throw new Error(`Cantidad inválida para ${producto.nombre}`);
        }
        return {
          id: producto.id,
          title: producto.nombre,
          quantity: qty,
          unit_price: producto.precio,
          currency_id: "ARS",
        };
      });

      // El envío se cobra como un ítem más
      if (COSTO_ENVIO > 0) {
        itemsMP.push({
          id: "envio",
          title: "Envío",
          quantity: 1,
          unit_price: COSTO_ENVIO,
          currency_id: "ARS",
        });
      }

      const site = process.env.URL || "http://localhost:8888";

      const respuesta = await fetch(
        "https://api.mercadopago.com/checkout/preferences",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`,
          },
          body: JSON.stringify({
            items: itemsMP,
            back_urls: {
              success: `${site}/gracias.html`,
              failure: `${site}/index.html`,
              pending: `${site}/gracias.html`,
            },
            auto_return: "approved",
            external_reference: `pedido-${Date.now()}`,
          }),
        }
      );

      const data = await respuesta.json();
      if (!respuesta.ok) {
        console.error("Error Mercado Pago:", data);
        return json(502, { error: "No se pudo crear el pago." });
      }

      return json(200, { url: data.init_point });
    } catch (err) {
      return json(400, { error: err.message });
    }
  }

  return json(405, { error: "Método no permitido" });
};
