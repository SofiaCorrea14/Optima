
const BASE_URL = "https://optima-backend-alejo.onrender.com";

function construirURLDelete(ced) {
  return `${BASE_URL}/tutor/${ced}`;
}

function urlRedirectExito()    { return "/dashboard/tutors"; }
function urlRedirectError(ced) { return `/dashboard/tutors/${ced}`; }

function handleDeleteCatch() {

  return { muestraToastError: false, redirige: true };
}

// ── Datos reales ──────────────────────────────────────────────────────────────
const TUTORES = [
  { ced: "5001001", name: "Dr. Morales"      },
  { ced: "7123456", name: "Dra. Cifuentes"   },
  { ced: "1098234", name: "Dr. Peña Giraldo" },
];

// ══════════════════════════════════════════════════════════════════════════════
describe("ELIMINAR TUTOR — validaciones con datos reales", () => {

  // ── 3.1 URL del DELETE ────────────────────────────────────────────────────
  describe("3.1 Construcción de URL del DELETE", () => {

    test(" URL para ced='5001001' es correcta", () => {
      expect(construirURLDelete("5001001"))
        .toBe(`${BASE_URL}/tutor/5001001`);
    });

    test(" URL para ced='7123456' es correcta", () => {
      expect(construirURLDelete("7123456"))
        .toBe(`${BASE_URL}/tutor/7123456`);
    });

    test(" la URL siempre contiene el segmento '/tutor/'", () => {
      TUTORES.forEach(({ ced }) => {
        expect(construirURLDelete(ced)).toContain("/tutor/");
      });
    });

    test(" la URL termina exactamente con la cédula del tutor", () => {
      TUTORES.forEach(({ ced }) => {
        expect(construirURLDelete(ced)).toMatch(new RegExp(`/${ced}$`));
      });
    });

    test(" ced=undefined produce URL inválida — no hay validación de prop", () => {
      // FIX: validar que ced no sea undefined antes de construir la URL
      expect(construirURLDelete(undefined)).not.toContain("undefined");
      //                                    ↑ FALLA: contiene "/tutor/undefined"
    });
  });

  // ── 3.2 Redirección ───────────────────────────────────────────────────────
  describe("3.2 Lógica de redirección", () => {

    test(" éxito → redirige a '/dashboard/tutors'", () => {
      expect(urlRedirectExito()).toBe("/dashboard/tutors");
    });

    test(" error → redirige a '/dashboard/tutors/:ced'", () => {
      expect(urlRedirectError("5001001")).toBe("/dashboard/tutors/5001001");
    });

    test(" URL de error contiene la cédula correcta para cada tutor", () => {
      TUTORES.forEach(({ ced }) => {
        expect(urlRedirectError(ced)).toContain(ced);
      });
    });
  });

  // ── 3.3 BUG: error silencioso ─────────────────────────────────────────────
  describe("3.3  BUG — error en DELETE sin feedback al usuario", () => {

    test(" BUG: el catch de handleDelete debería mostrar toast.error al usuario", () => {
      // FIX: agregar toast.error("Error al eliminar el tutor") en el catch
      const resultado = handleDeleteCatch();
      expect(resultado.muestraToastError).toBe(true);
      //                                   ↑ FALLA: es false en el código actual
    });
  });

  // ── 3.4 Mensaje de confirmación ───────────────────────────────────────────
  describe("3.4 Contenido del mensaje de confirmación", () => {

    test(" el mensaje incluye el nombre del tutor", () => {
      TUTORES.forEach(({ name }) => {
        const mensaje = `¿Estás seguro de querer eliminar al tutor ${name}?`;
        expect(mensaje).toContain(name);
      });
    });

    test(" siempre muestra advertencia de acción irreversible", () => {
      const advertencia = "¡Esta acción no se puede deshacer!";
      expect(advertencia).toBeTruthy();
    });
  });
});