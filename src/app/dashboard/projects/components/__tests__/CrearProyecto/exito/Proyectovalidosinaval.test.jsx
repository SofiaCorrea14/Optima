import axios from "axios";
import { submitProject } from "../CreateProjectDialog";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CreateProjectDialog from "../CreateProjectDialog";
import { toast } from "react-hot-toast";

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

describe("CAMINO 2 - ÉXITO: Registrar proyecto sin aval", () => {

  it("debe ejecutar correctamente submitProject con aval desactivado", async () => {
    axios.post.mockResolvedValue({ data: { code: "PRJ002" } });

    const data = {
      name: "Proyecto Sin Aval",
      type: "Tipo",
      category: "Categoria",
      year: "2024",
      part: "1",
      avalChecked: false,
      studentList: [{ value: "123", label: "Juan" }],
      tutorList: [{ value: "999", label: "Tutor" }],
    };

    const result = await submitProject(data);

    expect(result.code).toBe("PRJ002");
    expect(axios.post).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        aval: 0,
        studentsQuantity: 1,
        tutorsQuantity: 1,
      })
    );
  });

  it("debe ejecutar correctamente el flujo desde la UI sin aval", async () => {
    axios.post.mockResolvedValue({ data: { code: "PRJ888" } });

    render(<CreateProjectDialog />);
    fireEvent.click(screen.getByText("Registrar Proyecto"));

    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Proyecto UI Sin Aval" },
    });

    fireEvent.click(screen.getAllByText("Registrar Proyecto")[1]);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining("PRJ888")
      );
      expect(globalThis.location.reload).toHaveBeenCalled();
    });
  });

});