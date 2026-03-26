import { render, waitFor, fireEvent } from "@testing-library/react";
import ProjectDetail from "../../../ProjectDetail/ProjectDetail";
import * as api from "../../../../API_PROJECTS";
import axios from "axios";
import { toast } from "react-hot-toast";

jest.mock("axios");
jest.mock("../../../../API_PROJECTS");
jest.mock("react-hot-toast", () => ({
    toast: {
        success: jest.fn(),
        error:   jest.fn(),
    },
    Toaster: () => null,
}));


describe("CAMINO 3 - ERROR: Fallo al actualizar el proyecto", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe mostrar toast.error cuando updateProject falla", async () => {

        const proyectoMock = {
            name:      "Proyecto Test",
            tutors:    [],
            students:  [],
            type:      "Investigación",
            category:  "A",
            hquarter:  "Principal",
            semester:  "2024-1",
            aval:      0,
            active:    true,
            status:    "Anteproyecto",
            documents: [],
            products:  [],
        };

        axios.get.mockResolvedValue({ data: proyectoMock });
        api.updateProject.mockRejectedValue(new Error("Error al actualizar"));

       
        const { getByText } = render(<ProjectDetail code="P003" />);

        await waitFor(() => {
            expect(getByText("Editar información")).toBeInTheDocument();
        });

        fireEvent.click(getByText("Editar información"));

      
        await waitFor(() => {
            expect(api.updateProject).toHaveBeenCalledTimes(1);
            expect(toast.error).toHaveBeenCalledWith(
                "Error al editar la información del proyecto"
            );
        });
    });
});