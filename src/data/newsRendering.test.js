import { test } from "node:test";
import { strict as assert } from "node:assert";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("tarjetas compartidas y detalles muestran imagen opcional sin marcadores vacíos", async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { NewsCard, NewsDetail } = await server.ssrLoadModule("/src/components/PublicPages.jsx");
    const noticia = { id: "n1", titulo: "Aviso de prueba", resumen: "Resumen", contenido: "Detalle", categoria: "Académico", fechaNoticia: "2027-01-01" };
    for (const imagen of ["", "/images/news/biblioteca.jpg"]) {
      const datos = { ...noticia, imagen };
      const tarjeta = renderToStaticMarkup(React.createElement(NewsCard, { noticia: datos, onSelect() {} }));
      const detalle = renderToStaticMarkup(React.createElement(NewsDetail, { noticia: datos, onClose() {} }));
      assert.match(tarjeta, /Aviso de prueba/);
      assert.match(detalle, /Detalle/);
      assert.doesNotMatch(tarjeta + detalle, /Imagen por incorporar|news-placeholder/);
      if (imagen) {
        assert.match(tarjeta, /news-card--image/);
        assert.match(tarjeta, /<img[^>]+biblioteca\.jpg/);
        assert.match(detalle, /<img[^>]+biblioteca\.jpg/);
      } else {
        assert.match(tarjeta, /news-card--text/);
        assert.doesNotMatch(tarjeta + detalle, /<img/);
      }
    }
  } finally { await server.close(); }
});
