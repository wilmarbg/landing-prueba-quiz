// Espejo de la fila de la tabla `careers` (catálogo read-only), snake_case.
// Sufijo "Row" = tipo que refleja una tabla de la BD. NO confundir con el
// `Career` de `@/types/quiz`, que es el catálogo rico de contenido de la app.
export type CareerRow = {
  code: string;
  name: string;
  faculty: string | null;
  description: string | null;
  info_url: string | null;
  active: boolean;
  created_at: Date;
};
