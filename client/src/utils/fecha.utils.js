const formateadorFecha = new Intl.DateTimeFormat("es-AR", { dateStyle: "long" });
const formateadorFechaHora = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "long",
  timeStyle: "short",
});

export const formatearFecha = (valor) => formateadorFecha.format(new Date(valor));
export const formatearFechaHora = (valor) => formateadorFechaHora.format(new Date(valor));
