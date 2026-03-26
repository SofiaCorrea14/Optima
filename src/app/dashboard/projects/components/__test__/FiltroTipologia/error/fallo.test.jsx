import { render, waitFor } from "@testing-library/react";
import ProjectTable from "@/app/dashboard/projects/components/ProjectTable";
import * as api from "@/app/dashboard/projects/API_PROJECTS";

jest.mock("@/app/dashboard/projects/API_PROJECTS");

describe("CAMINO ERROR - Catch: Fallo al obtener proyectos", () => {

    let consoleSpy;

    beforeEach(() => {
        jest.clearAllMocks();
        consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        consoleSpy.mockRestore();
    });

    it("debe ejecutar el catch y registrar el error cuando falla el fetch", async () => {

        api.fetchAllProjects.mockRejectedValue(new Error("Error en API"));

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