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
// Fotos: usá "imagenes" con una lista (una o varias).
// Si tenés un producto viejo con "imagen", también funciona.
// ============================================================
const PRODUCTOS = [
  { id: "l1", nombre: "Labial mate rojo", categoria: "Labiales", precio: 12500,
    descripcion: "Acabado mate de larga duración, color intenso.",
    imagenes: [
      "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600",
      "https://images.unsplash.com/photo-1631214500115-598fc2cb8d2d?w=600",
    ],
    stock: 99 },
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
    imagen: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600", stock: 99 },
  { id: "p1", nombre: "Pañuelo de seda estampado", categoria: "Pañuelos", precio: 11000,
    descripcion: "90 x 90 cm, estampado floral, 100% seda.",
    imagen: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600", stock: 99 },
  { id: "p2", nombre: "Pañuelo liso para el cabello", categoria: "Pañuelos", precio: 5400,
    descripcion: "Algodón suave, varios colores.",
    imagen: "https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?w=600", stock: 99 },
  { id: "b1", nombre: "Aros dorados de aro grande", categoria: "Bijouterie", precio: 7600,
    descripcion: "Baño de oro 18k, liviano y cómodo.",
    imagen: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600", stock: 99 },
  { id: "b2", nombre: "Collar de perlas", categoria: "Bijouterie", precio: 14200,
    descripcion: "Perlas sintéticas y cierre de metal antialérgico.",
    imagen: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600", stock: 99 },
];

// Normaliza las fotos: siempre devuelve "imagenes" como lista
const PRODUCTOS_PUBLICOS = PRODUCTOS.map((p) => ({
  ...p,
  imagenes: Array.isArray(p.imagenes) && p.imagenes.length
    ? p.imagenes
    : p.imagen ? [p.imagen] : [],
}));

const json = (status, body) => ({
  statusCode: status,
  headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
  body: JSON.stringify(body),
});

const limpiar = (valor, max) => String(valor || "").trim().slice(0, max);

// Teléfono argentino con código de área: solo dígitos, entre 10 y 13 (con 54 / 9 opcionales)
const telefonoValido = (t) => {
  const solo = t.replace(/[\s\-()+]/g, "");
  return /^(54)?9?\d{10}$/.test(solo) || /^\d{10,11}$/.test(solo);
};

exports.handler = async (event) => {
  if (event.httpMethod === "GET") {
    return json(200, { productos: PRODUCTOS_PUBLICOS, envio: COSTO_ENVIO, tienda: TIENDA });
  }

  if (event.httpMethod === "POST") {
    try {
      const body = JSON.parse(event.body || "{}");
      const { items, entrega } = body;

      if (!Array.isArray(items) || items.length === 0) {
        return json(400, { error: "El carrito está vacío." });
      }
      if (entrega !== "retiro" && entrega !== "envio") {
        return json(400, { error: "Elegí retiro en local o envío a domicilio." });
      }

      const d = body.datos || {};
      const datos = {
        nombre: limpiar(d.nombre, 80),
        telefono: limpiar(d.telefono, 30),
        email: limpiar(d.email, 80),
        direccion: limpiar(d.direccion, 150),
        codigoPostal: limpiar(d.codigoPostal, 10),
        provincia: limpiar(d.provincia, 60),
        ciudad: limpiar(d.ciudad, 60),
        referencia: limpiar(d.referencia, 150),
      };

      if (!datos.nombre || !datos.telefono) {
        return json(400, { error: "Completá nombre y teléfono." });
      }
      if (!telefonoValido(datos.telefono)) {
        return json(400, { error: "El teléfono tiene que incluir código de área (ej: 2604 414622)." });
      }

      if (entrega === "envio") {
        if (!datos.direccion || !datos.codigoPostal || !datos.provincia || !datos.ciudad) {
          return json(400, { error: "Completá dirección, código postal, provincia y ciudad para el envío." });
        }
        if (!/^\d{4}$/.test(datos.codigoPostal) && !/^[A-Za-z]\d{4}[A-Za-z]{3}$/.test(datos.codigoPostal)) {
          return json(400, { error: "El código postal no es válido (ej: 5600)." });
        }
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

      if (entrega === "envio" && COSTO_ENVIO > 0) {
        itemsMP.push({
          id: "envio",
          title: "Envío a domicilio",
          quantity: 1,
          unit_price: COSTO_ENVIO,
          currency_id: "ARS",
        });
      }

      const pedido = `MB-${Date.now().toString().slice(-7)}`;
      const site = process.env.URL || "http://localhost:8888";

      const payer = { name: datos.nombre };
      if (datos.email) payer.email = datos.email;

      const direccionCompleta = entrega === "envio"
        ? [datos.direccion, datos.ciudad, datos.provincia, `CP ${datos.codigoPostal}`, "Argentina",
           datos.referencia ? `Ref: ${datos.referencia}` : ""].filter(Boolean).join(", ")
        : "Retiro en local";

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
            payer,
            back_urls: {
              success: `${site}/gracias.html?pedido=${pedido}`,
              failure: `${site}/index.html`,
              pending: `${site}/gracias.html?pedido=${pedido}`,
            },
            auto_return: "approved",
            notification_url: `${site}/.netlify/functions/mp-webhook`,
            external_reference: pedido,
            metadata: {
              entrega,
              telefono: datos.telefono,
              direccion: direccionCompleta,
            },
          }),
        }
      );

      const data = await respuesta.json();
      if (!respuesta.ok) {
        console.error("Error Mercado Pago:", data);
        return json(502, { error: "No se pudo crear el pago. Intentá de nuevo." });
      }

      return json(200, { url: data.init_point, pedido });
    } catch (err) {
      return json(400, { error: err.message });
    }
  }

  return json(405, { error: "Método no permitido" });
};
