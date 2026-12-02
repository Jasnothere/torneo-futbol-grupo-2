// Estados de carga y error reutilizables (requisito 9).
export function Cargando({ texto = "Cargando…" }) {
  return (
    <p className="aviso">
      {texto} La primera visita del día puede tardar cerca de un minuto mientras el servidor despierta.
    </p>
  );
}

export function MensajeError({ error, alReintentar }) {
  return (
    <div className="error" role="alert">
      <p>{error.message}</p>
      {alReintentar && <button onClick={alReintentar}>Reintentar</button>}
    </div>
  );
}
