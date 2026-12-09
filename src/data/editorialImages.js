// Catálogo de archivos locales existentes en public/images; actualizar al añadir recursos.
export const imagenesEditoriales = [
  { grupo: "Campus", archivos: ["campus-principal.jpg"] },
  { grupo: "Eventos", archivos: ["academico.jpg", "cultural.jpg", "deportivo.jpg", "voluntariado.jpg"] },
  { grupo: "Noticias", archivos: ["amor.jpg", "atletismo.jpg", "ayudas.jpg", "bailenoticia.jpg", "biblioteca.jpg", "bienvenida.jpg", "canchanoticia.jpg", "equipossss.jpg", "gymnoticia.jpg", "noticia.jpgs.jpg", "uninoticia.jpg"] },
  { grupo: "Deportes", archivos: [] },
].map(({ grupo, archivos }) => ({
  grupo,
  opciones: archivos.map((nombre) => ({ nombre, ruta: `/images/${{ Campus: "campus", Eventos: "events", Noticias: "news", Deportes: "sports" }[grupo]}/${nombre}` })),
}));
