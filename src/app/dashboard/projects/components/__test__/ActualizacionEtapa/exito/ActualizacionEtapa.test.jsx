import { render, waitFor, fireEvent } from "@testing-library/react";
import ProjectDetail from "../../../ProjectDetail/ProjectDetail";
import * as api from "../../../../API_PROJECTS";
import axios from "axios";

jest.mock("axios");
jest.mock("../../../../API_PROJECTS");
jest.mock("react-hot-toast", () => ({
    toast: {
        success: jest.fn(),
        error:   jest.fn(),
    },
    Toaster: () => null,
}));

describe("CAMINO 1 - ÉXITO: Actualizar etapa con active = true", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe actualizar el proyecto correctamente cuando la etapa es Anteproyecto", async () => {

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
        api.updateProject.mockResolvedValue({});

       
        const { getByText } = render(<ProjectDetail code="P001" />);

        await waitFor(() => {
            expect(getByText("Editar información")).toBeInTheDocument();
        });

        fireEvent.click(getByText("Editar información"));

        
        await waitFor(() => {
            expect(api.updateProject).toHaveBeenCalledTimes(1);
            expect(api.updateProject).toHaveBeenCalledWith(
                expect.objectContaining({
                    status: "Anteproyecto",
                    active: true,
                }),
                "P001"
            );
        });
    });
});