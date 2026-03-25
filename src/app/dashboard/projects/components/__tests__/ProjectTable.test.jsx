import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as API from "../../API_PROJECTS";
import ProjectTable from "../ProjectTable";

// Mockear el módulo de API
jest.mock("../../API_PROJECTS");

// Mock completo de ProjectTableCardHeader
jest.mock("../ProjectTableCardHeader", () => ({
  ProjectTableCardHeader: ({
    setStatusFilter,
    setAvalFilter,
    setTipologyFilter,
    setFilterCode,
    setFilterSemester,
  }) => (
    <div>
      <button
        data-testid="filter-anteproyecto"
        onClick={() => {
          setFilterCode(null);
          setFilterSemester(null);
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setStatusFilter("Anteproyecto");
        }}
      >
        Anteproyecto
      </button>
      <button
        data-testid="filter-en-ejecucion"
        onClick={() => {
          setFilterCode(null);
          setFilterSemester(null);
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setStatusFilter("En Ejecución");
        }}
      >
        En Ejecución
      </button>
      <button
        data-testid="filter-finalizado"
        onClick={() => {
          setFilterCode(null);
          setFilterSemester(null);
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setStatusFilter("Finalizado");
        }}
      >
        Finalizado
      </button>
      <button
        data-testid="filter-cancelado"
        onClick={() => {
          setFilterCode(null);
          setFilterSemester(null);
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setStatusFilter("Cancelado");
        }}
      >
        Cancelado
      </button>
      <button
        data-testid="filter-en-pausa"
        onClick={() => {
          setFilterCode(null);
          setFilterSemester(null);
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setStatusFilter("En Pausa");
        }}
      >
        En Pausa
      </button>
      <button
        data-testid="filter-todos"
        onClick={() => {
          setStatusFilter("Todos");
          setAvalFilter("Todos");
          setTipologyFilter("Todos");
          setFilterCode(null);
          setFilterSemester(null);
        }}
      >
        Todos
      </button>
    </div>
  ),
  ProjectTableHeader: () => (
    <thead>
      <tr>
        <th>Código</th>
        <th>Nombre</th>
        <th>Tipo</th>
        <th>Estado</th>
        <th>Semestre</th>
        <th>Acciones</th>
      </tr>
    </thead>
  ),
}));

// Mock de ProjectTableContent (simplificado)
jest.mock("../ProjectTableContent", () => ({
  __esModule: true,
  default: ({ code, name, status }) => (
    <tr>
      <td>{code}</td>
      <td>{name}</td>
      <td data-testid={`status-${code}`}>{status}</td>
    </tr>
  ),
}));

// Datos de prueba
const mockProjects = [
  {
    code: "PRJ001",
    name: "Proyecto Anteproyecto",
    type: "Docencia Servicio",
    category: "Cuantitativo",
    status: "Anteproyecto",
    semester: "2024-1",
    students: [],
    tutors: [],
    documents: [],
  },
  {
    code: "PRJ002",
    name: "Proyecto En Ejecución",
    type: "Institucional",
    category: "Cualitativo",
    status: "En Ejecución",
    semester: "2024-1",
    students: [],
    tutors: [],
    documents: [],
  },
  {
    code: "PRJ003",
    name: "Proyecto Finalizado",
    type: "Externo",
    category: "Cuantitativo",
    status: "Finalizado",
    semester: "2023-2",
    students: [],
    tutors: [],
    documents: [],
  },
  {
    code: "PRJ004",
    name: "Proyecto Cancelado",
    type: "Medios Digitales",
    category: "Cualitativo",
    status: "Cancelado",
    semester: "2023-1",
    students: [],
    tutors: [],
    documents: [],
  },
  {
    code: "PRJ005",
    name: "Proyecto En Pausa",
    type: "Docencia Servicio",
    category: "Cuantitativo",
    status: "En Pausa",
    semester: "2024-2",
    students: [],
    tutors: [],
    documents: [],
  },
];

// Mock de localStorage
const localStorageMock = (() => {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => {
      store[key] = value.toString();
    },
    clear: () => {
      store = {};
    },
  };
})();
Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

describe("ProjectTable - Filtrado de Proyectos por Etapa", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("hquarter", "Medellín");
  });

  test("CAMINO 1 - carga todos los proyectos por defecto", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    render(<ProjectTable />);
    await waitFor(() => expect(API.fetchAllProjects).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto Anteproyecto")).toBeInTheDocument();
    expect(await screen.findByText("Proyecto En Ejecución")).toBeInTheDocument();
    expect(await screen.findByText("Proyecto Finalizado")).toBeInTheDocument();
    expect(await screen.findByText("Proyecto Cancelado")).toBeInTheDocument();
    expect(await screen.findByText("Proyecto En Pausa")).toBeInTheDocument();
  });

  test("CAMINO 2 - filtra proyectos en etapa Anteproyecto", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([mockProjects[0]]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-anteproyecto"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto Anteproyecto")).toBeInTheDocument();
    expect(screen.queryByText("Proyecto En Ejecución")).not.toBeInTheDocument();
  });

  test("CAMINO 3 - filtra proyectos en etapa En Ejecución", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([mockProjects[1]]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-en-ejecucion"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto En Ejecución")).toBeInTheDocument();
    expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
  });

  test("CAMINO 4 - filtra proyectos en etapa Finalizado", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([mockProjects[2]]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-finalizado"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto Finalizado")).toBeInTheDocument();
    expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
  });

  test("CAMINO 5 - filtra proyectos en etapa Cancelado", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([mockProjects[3]]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-cancelado"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto Cancelado")).toBeInTheDocument();
    expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
  });

  test("CAMINO 6 - filtra proyectos en etapa En Pausa", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([mockProjects[4]]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-en-pausa"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Proyecto En Pausa")).toBeInTheDocument();
    expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
  });

  test("CAMINO 7 - muestra tabla vacía si no hay proyectos en la etapa", async () => {
    API.fetchAllProjects.mockResolvedValueOnce(mockProjects);
    API.fetchProjectsByStatus.mockResolvedValueOnce([]);
    const user = userEvent.setup();
    render(<ProjectTable />);
    await screen.findByText("Proyecto Anteproyecto");
    await user.click(screen.getByTestId("filter-finalizado"));
    await waitFor(() => expect(API.fetchProjectsByStatus).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
    expect(screen.queryByText("Proyecto Finalizado")).not.toBeInTheDocument();
  });

  test("CAMINO 8 - maneja error al obtener proyectos sin romper la UI", async () => {
    // Simular error en la API
    API.fetchAllProjects.mockRejectedValueOnce(new Error("Network error"));
    render(<ProjectTable />);
    // Esperar a que se intente la llamada
    await waitFor(() => expect(API.fetchAllProjects).toHaveBeenCalledTimes(1));
    // Verificar que la tabla está vacía (el catch ejecuta setProjects([]))
    await waitFor(() => {
      expect(screen.queryByText("Proyecto Anteproyecto")).not.toBeInTheDocument();
    });
  });
});