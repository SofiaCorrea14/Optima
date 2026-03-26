import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AssignNewUsers from "../../../ProjectDetail/AssignNewUsers";
import axios from "axios";
import { toast } from "react-hot-toast";

jest.mock("axios");
jest.mock("react-hot-toast", () => ({
    toast: {
        error:   jest.fn(),
        success: jest.fn(),
    },
}));


describe("E03 - ERROR: No hay usuarios seleccionados", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe mostrar toast.error si se intenta asignar sin seleccionar usuarios", async () => {

       
        const propsProyecto = {
            code_project:     "P001",
            name_project:     "Proyecto Test",
            type_project:     "Investigación",
            semester_project: "2024-1",
        };

      
        render(<AssignNewUsers {...propsProyecto} />);

        fireEvent.click(screen.getByRole("button"));
        fireEvent.click(screen.getByText("Asignar Usuarios"));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith(
                "Selecciona Usuarios para el Proyecto!!! ",
                { duration: 1000 }
            );
        });

        expect(axios.post).not.toHaveBeenCalled();
        expect(toast.success).not.toHaveBeenCalled();
    });
});