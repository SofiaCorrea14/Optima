import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AssignNewUsers from "../../../ProjectDetail/AssignNewUsers";
import axios from "axios";
import { toast } from "react-hot-toast";


jest.mock("axios");


jest.mock("react-hot-toast", () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
  Toaster: () => <div data-testid="toaster" />,
}));

jest.mock("../../../../ProjectDetail/MultiSearchBar", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => {
    const { useEffect } = require("react");
    useEffect(() => {
      onSelectChange([{ value: "123", label: "Estudiante Test" }]);
    }, []);
    return null;
  },
}));

jest.mock("../../../../ProjectDetail/MultiSearchBarTutor", () => ({
  __esModule: true,
  default: ({ onSelectChange }) => {
    const { useEffect } = require("react");
    useEffect(() => {
      onSelectChange([{ value: "999", label: "Tutor Test" }]);
    }, []);
    return null;
  },
}));

describe("E02 - ERROR: Backend falla al asignar usuarios", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe mostrar toast.error cuando el POST falla", async () => {

   
    const propsProyecto = {
      code_project: "P001",
      name_project: "Proyecto Test",
      type_project: "Investigación",
      semester_project: "2024-1",
    };

    axios.post.mockRejectedValue(new Error("Error servidor"));

    render(<AssignNewUsers {...propsProyecto} />);

    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(await screen.findByText("Asignar Usuarios")); 

    
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);
      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(toast.success).not.toHaveBeenCalled();
    });
  });
});