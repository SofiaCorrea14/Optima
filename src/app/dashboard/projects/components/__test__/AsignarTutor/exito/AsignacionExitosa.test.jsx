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


jest.mock("../../../MultiSearchBar", () => {
  return {
    __esModule: true,
    default: ({ onSelectChange }) => {
      const React = require("react");

      React.useEffect(() => {
        onSelectChange([{ value: "123", label: "Estudiante Test" }]);
      }, []);

      return <div data-testid="mock-students" />;
    },
  };
});


jest.mock("../../../MultiSearchBarTutor", () => {
  return {
    __esModule: true,
    default: ({ onSelectChange }) => {
      const React = require("react");

      React.useEffect(() => {
        onSelectChange([{ value: "999", label: "Tutor Test" }]);
      }, []);

      return <div data-testid="mock-tutors" />;
    },
  };
});

describe("E01 - ÉXITO: Asignación de usuarios correcta", () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("debe registrar los usuarios correctamente y mostrar toast de éxito", async () => {

  
    const propsProyecto = {
      code_project: "P001",
      name_project: "Proyecto Test",
      type_project: "Investigación",
      semester_project: "2024-1",
    };

    axios.post.mockResolvedValue({
      data: { message: "ok" },
    });

    
    render(<AssignNewUsers {...propsProyecto} />);

    const openButton = screen.getByRole("button");
    fireEvent.click(openButton);

    const assignButton = await screen.findByText("Asignar Usuarios");
    fireEvent.click(assignButton);

   
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);

      expect(toast.success).toHaveBeenCalledWith(
        "Usuarios registrados correctamente!!! ",
        { duration: 1000 }
      );
    });
  });
});