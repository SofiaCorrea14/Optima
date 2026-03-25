import axios from "axios";
import { submitProject } from "../CreateProjectDialog";
import CreateProjectDialog from "../CreateProjectDialog";
import { toast } from "react-hot-toast";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

jest.mock("axios");

jest.mock("react-hot-toast", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock("../TypeProjectSelect", () => () => <div>TypeSelect</div>);
jest.mock("../CategoryProjectSelect", () => () => <div>CategorySelect</div>);
jest.mock("../YearSelect", () => () => <div>YearSelect</div>);
jest.mock("../SelectSemester", () => () => <div>SemesterSelect</div>);
jest.mock("../AvalProjectSwitch", () => () => <div>AvalSwitch</div>);
jest.mock("../MultiSearchBar", () => () => <div>MultiSearch</div>);


beforeAll(() => {
  Object.defineProperty(globalThis, "location", {
    value: { reload: jest.fn() },
    writable: true,
  });
});


beforeEach(() => {
  jest.clearAllMocks();
  const localStorageMock = (() => {
    let store = {};
    return {
      getItem: (key) => store[key] || "2024-1",
      setItem: (key, value) => { store[key] = value.toString(); },
      clear: () => (store = {}),
    };
  })();
  Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });
});

describe("CAMINO 1 - ÉXITO: Registrar proyecto con aval activado", () => {

  it("debe ejecutar correctamente el flujo con aval activado", async () => {
    axios.post.mockResolvedValue({ data: { code: "PRJ001" } });

    const data = {
      name: "Proyecto Aval",
      type: "Tipo",
      category: "Categoria",
      year: "2024",
      part: "1",
      avalChecked: true,
      studentList: [{ value: "123", label: "Juan" }],
      tutorList: [{ value: "999", label: "Tutor" }],
    };

    const event = { preventDefault: jest.fn() };

    await submitProject(data, event);

    expect(axios.post).toHaveBeenCalledTimes(1);
    expect(axios.post).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        name: "Proyecto Aval",
        aval: 1,
        studentsQuantity: 1,
        tutorsQuantity: 1,
      })
    );
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it("debe abrir el diálogo y ejecutar el flujo desde la UI", async () => {
    axios.post.mockResolvedValue({ data: { code: "PRJ999" } });

    render(<CreateProjectDialog />);
    fireEvent.click(screen.getByText("Registrar Proyecto"));

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Proyecto UI" },
    });

    fireEvent.click(screen.getAllByText("Registrar Proyecto")[1]);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalled();
      expect(globalThis.location.reload).toHaveBeenCalled();
    });
  });

});