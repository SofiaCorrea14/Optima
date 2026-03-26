import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");


describe("E01 - ÉXITO: Visualizar todos los proyectos", () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it("debe obtener y mostrar los proyectos correctamente", async () => {

        const proyectosMock = [
            {
                code:      "P001",
                name:      "Proyecto Test",
                type:      "Investigación",
                category:  "A",
                status:    "Activo",
                semester:  "2024-1",
                students:  [],
                tutors:    [],
                documents: [],
            },
        ];

        api.fetchAllProjects.mockResolvedValue(proyectosMock);

      
        render(<ProjectTable />);

        await waitFor(() => {
            expect(api.fetchAllProjects).toHaveBeenCalledTimes(1);
        });
    });

});