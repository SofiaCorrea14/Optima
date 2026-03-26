import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");


describe("E02 - ERROR: Fallo en la petición al obtener proyectos", () => {

    let consoleSpy;

    beforeEach(() => {
        jest.clearAllMocks();
        consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        consoleSpy.mockRestore();
    });

    it("debe manejar el error cuando falla la petición a la API", async () => {

        api.fetchAllProjects.mockRejectedValue(new Error("Error API"));

     
        render(<ProjectTable />);

     
        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith(
                "Error fetching projects:",
                expect.any(Error)
            );
        });

        expect(api.fetchAllProjects).toHaveBeenCalledTimes(1);
    });

});