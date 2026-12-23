exports.handler = async (event) => {
  try {
    // Mercado Pago avisa con un id de pago, por la URL o en el cuerpo
    const params = event.queryStringParameters || {};
    let id = params["data.id"] || params.id;

    if (!id && event.body) {
      const b = JSON.parse(event.body);
      if (b.type && b.type !== "payment") {
        return { statusCode: 200, body: "ignorado" };
      }
      id = b?.data?.id;
    }
    if (!id) return { statusCode: 200, body: "sin id" };

    // Consultamos el pago a Mercado Pago para confirmar datos y estado
    const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
    });
    const pago = await r.json();

    if (!r.ok || pago.status !== "approved") {
      return { statusCode: 200, body: "no aprobado" };
    }

    const meta = pago.metadata || {};
    const productos = (pago.additional_info?.items || [])
      .map((i) => `${i.quantity} x ${i.title}`)
      .join(", ");

    await fetch(process.env.SHEETS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pedido: pago.external_reference,
        estado: pago.status,
        nombre: pago.payer?.first_name || pago.payer?.name || "",
        telefono: meta.telefono || "",
        email: pago.payer?.email || "",
        entrega: meta.entrega === "envio" ? "Envío" : "Retiro en local",
        direccion: meta.direccion || "",
        productos,
        total: pago.transaction_amount,
      }),
    });

    return { statusCode: 200, body: "ok" };
  } catch (err) {
    console.error("Error webhook:", err);
    return { statusCode: 500, body: "error" };
  }
};
