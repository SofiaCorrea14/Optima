import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TutorsTable } from "../TutorsTable";
import * as API from "../../API";

// MOCK ESTRICTO - Reemplaza el módulo API completo para no hacer llamadas reales
jest.mock("../../API");

// FAKE - Versión simplificada de CreateTutorDialog para pruebas
jest.mock("../CreateTutorDialog", () => ({
  ButtonCreateTutor: ({ onCreateTutor }) => (
    <button onClick={onCreateTutor} data-testid="btn-create-tutor">
      Añadir un tutor
    </button>
  ),
}));

// FAKE - Versión simplificada de TutorProjectsTable para pruebas
jest.mock("../TutorProjectsTable", () => ({
  __esModule: true,
  default: () => <div data-testid="tutor-projects-table" />,
}));

// FAKE - Versión simplificada de UploadUsersExcel para pruebas
jest.mock("../../../components/UploadUsersExcel", () => ({
  __esModule: true,
  default: () => <div data-testid="upload-excel" />,
}));

// FAKE - Versión simplificada de next/link para pruebas
jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href }) => <a href={href}>{children}</a>,
}));

// STUB - Lista fija de tutores con diferentes estados
const mockTutors = [
  {
    _id: "1",
    name: "Dr. García",
    email: "garcia@example.com",
    grade: "Ortodoncista",
    ced: "11111111",
    active: 1,
    projects: [],
    actualProject: [],
  },
  {
    _id: "2",
    name: "Dra. López",
    email: "lopez@example.com",
    grade: "Odontólogo",
    ced: "22222222",
    active: 0,
    projects: [],
    actualProject: ["PRJ001"],
  },
];

// FAKE - localStorage simplificado para pruebas
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = value.toString(); },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

describe("TutorsTable - Visualización Listado General de Tutores", () => {

  beforeEach(() => {
    jest.clearAllMocks();
    // STUB - hquarter fijo para todas las pruebas
    localStorage.setItem("hquarter", "Medellín");
  });

  test("CAMINO 1 - carga tutores activos de la cohorte por defecto", async () => {

    // ==================== ARRANGE ====================
    // MOCK ESTRICTO - fetchActiveTutors retorna solo tutor activo
    API.fetchActiveTutors.mockResolvedValueOnce([mockTutors[0]]);

    // SPY - Observa que fetchActiveTutors fue llamado al montar
    const spyFetch = jest.spyOn(API, "fetchActiveTutors");

    // ==================== ACT ====================
    render(<TutorsTable />);

    // ==================== ASSERT ====================
    await waitFor(() => {
      // Verificar con MOCK ESTRICTO que fetchActiveTutors fue llamado 1 vez
      expect(API.fetchActiveTutors).toHaveBeenCalledTimes(1);
    });

    // Verificar que el tutor activo está visible
    expect(await screen.findByText("Dr. García")).toBeInTheDocument();

    // Verificar con SPY que el tutor inactivo NO está visible por defecto
    expect(screen.queryByText("Dra. López")).not.toBeInTheDocument();
    expect(spyFetch).toHaveBeenCalledTimes(1);
  });

  test("CAMINO 2 - muestra todos los tutores al seleccionar tab Todos", async () => {

    // ==================== ARRANGE ====================
    // MOCK ESTRICTO - primera carga activos, luego todos
    API.fetchActiveTutors.mockResolvedValueOnce([mockTutors[0]]);
    API.fetchAllTutors.mockResolvedValueOnce(mockTutors);

    const user = userEvent.setup();
    render(<TutorsTable />);
    await screen.findByText("Dr. García");

    // ==================== ACT ====================
    // SPY - Observa que el tab Todos fue clickeado
    await user.click(screen.getByRole("tab", { name: /todos/i }));

    // ==================== ASSERT ====================
    await waitFor(() => {
      // Verificar con MOCK ESTRICTO que fetchAllTutors fue llamado
      expect(API.fetchAllTutors).toHaveBeenCalledTimes(1);
    });

    // Verificar que AMBOS tutores están visibles
    expect(await screen.findByText("Dr. García")).toBeInTheDocument();
    expect(await screen.findByText("Dra. López")).toBeInTheDocument();
  });

  test("CAMINO 3 - muestra tutores inactivos al seleccionar tab Inactivos", async () => {

    // ==================== ARRANGE ====================
    // MOCK ESTRICTO - primera carga activos, luego inactivos
    API.fetchActiveTutors.mockResolvedValueOnce([mockTutors[0]]);
    API.fetchInactiveTutors.mockResolvedValueOnce([mockTutors[1]]);

    const user = userEvent.setup();
    render(<TutorsTable />);
    await screen.findByText("Dr. García");

    // ==================== ACT ====================
    await user.click(screen.getByRole("tab", { name: /inactivos/i }));

    // ==================== ASSERT ====================
    await waitFor(() => {
      // Verificar con MOCK ESTRICTO que fetchInactiveTutors fue llamado
      expect(API.fetchInactiveTutors).toHaveBeenCalledTimes(1);
    });

    // Verificar que solo el tutor inactivo está visible
    expect(await screen.findByText("Dra. López")).toBeInTheDocument();
    expect(screen.queryByText("Dr. García")).not.toBeInTheDocument();
  });

  test("CAMINO 4 - muestra tabla vacía si no hay tutores en la cohorte", async () => {

    // ==================== ARRANGE ====================
    // FAKE - Retorna lista vacía para simular cohorte sin tutores
    API.fetchActiveTutors.mockResolvedValueOnce([]);

    // ==================== ACT ====================
    render(<TutorsTable />);

    // ==================== ASSERT ====================
    await waitFor(() => {
      expect(API.fetchActiveTutors).toHaveBeenCalledTimes(1);
    });

    // Verificar que no hay tutores en la tabla
    expect(screen.queryByText("Dr. García")).not.toBeInTheDocument();
    expect(screen.queryByText("Dra. López")).not.toBeInTheDocument();
  });

  test("CAMINO 5 - maneja error al obtener tutores sin romper la UI", async () => {

    // ==================== ARRANGE ====================
    // FAKE - Simula error de red
    API.fetchActiveTutors.mockRejectedValueOnce(new Error("Network error"));

    // ==================== ACT ====================
    render(<TutorsTable />);

    // ==================== ASSERT ====================
    await waitFor(() => {
      expect(API.fetchActiveTutors).toHaveBeenCalledTimes(1);
    });

    // Verificar que la UI no se rompe — el título sigue visible
    expect(screen.getByText(/lista de tutores/i)).toBeInTheDocument();

    // Verificar que no hay tutores en la tabla
    expect(screen.queryByText("Dr. García")).not.toBeInTheDocument();
  });

  test("CAMINO 6 - refresca la lista de tutores al crear uno nuevo", async () => {

    // ==================== ARRANGE ====================
    // MOCK ESTRICTO - primera carga, luego recarga con nuevo tutor
    API.fetchActiveTutors
      .mockResolvedValueOnce([mockTutors[0]])
      .mockResolvedValueOnce([mockTutors[0], {
        _id: "3",
        name: "Dr. Nuevo",
        email: "nuevo@example.com",
        grade: "Cirujano",
        ced: "33333333",
        active: 1,
        projects: [],
        actualProject: [],
      }]);

    const user = userEvent.setup();
    render(<TutorsTable />);
    await screen.findByText("Dr. García");

    // ==================== ACT ====================
    // SPY - Observa que el botón crear tutor fue clickeado y dispara fetchData
    await user.click(screen.getByTestId("btn-create-tutor"));

    // ==================== ASSERT ====================
    await waitFor(() => {
      // Verificar con MOCK ESTRICTO que fetchActiveTutors fue llamado 2 veces
      // (1 al montar + 1 al crear tutor)
      expect(API.fetchActiveTutors).toHaveBeenCalledTimes(2);
    });

    // Verificar que el nuevo tutor aparece en la lista
    expect(await screen.findByText("Dr. Nuevo")).toBeInTheDocument();
  });

});