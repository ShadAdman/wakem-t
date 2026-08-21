import { jest, describe, it, expect, beforeEach, afterEach } from "@jest/globals";

// Mock all service classes
jest.unstable_mockModule("../core/ConfigService.js", () => ({
    ConfigServiceImpl: jest.fn().mockImplementation(() => ({
        getConfig: jest.fn().mockResolvedValue({
            activeProjectId: "test-project",
            ollamaUrl: "http://localhost:11434",
            daemonIntervalMinutes: 5,
            warmupCooldownMinutes: 30,
            settings: {},
        }),
    })),
}));

jest.unstable_mockModule("../project/ProjectManager.js", () => ({
    ProjectManagerImpl: jest.fn().mockImplementation(() => ({
        getProject: jest.fn().mockResolvedValue({
            id: "test-project",
            name: "test-project",
            description: "",
            sourcePath: "/Users/test/my-app",
            skillPath: null,
            runtimeType: "OLLAMA",
            targetModels: ["llama3", "mistral"],
            enablePrediction: true,
            lastWarmupTimestamp: 1700000000000,
        }),
    })),
}));

jest.unstable_mockModule("../skills/SkillLoader.js", () => ({
    SkillLoaderImpl: jest.fn().mockImplementation(() => ({
        listSkills: jest.fn().mockResolvedValue([
            { id: "refactor", name: "refactor", description: "", content: "" },
            { id: "debug", name: "debug", description: "", content: "" },
        ]),
    })),
}));

jest.unstable_mockModule("../prompts/PromptManager.js", () => ({
    PromptManagerImpl: jest.fn().mockImplementation(() => ({
        listPrompts: jest.fn().mockResolvedValue([
            { id: "1", text: "warm up", timestamp: 1 },
            { id: "2", text: "prime context", timestamp: 2 },
        ]),
    })),
}));

const { statusHandler } = await import("../cli/CommandHandlers.js");

describe("statusHandler", () => {
    let consoleSpy: ReturnType<typeof jest.spyOn>;

    beforeEach(() => {
        consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        consoleSpy.mockRestore();
    });

    it("should display project info when active project exists", async () => {
        await statusHandler.status();

        const output = consoleSpy.mock.calls.map((c: any[]) => c[0]).join("\n");
        expect(output).toContain("test-project");
        expect(output).toContain("llama3");
        expect(output).toContain("mistral");
    });

    it("should display (none) when no active project", async () => {
        const { ConfigServiceImpl } = await import("../core/ConfigService.js");
        (ConfigServiceImpl as any).mockImplementation(() => ({
            getConfig: jest.fn().mockResolvedValue({
                activeProjectId: null,
                ollamaUrl: "http://localhost:11434",
                daemonIntervalMinutes: 5,
                warmupCooldownMinutes: 30,
                settings: {},
            }),
        }));

        const { ProjectManagerImpl } = await import("../project/ProjectManager.js");
        (ProjectManagerImpl as any).mockImplementation(() => ({
            getProject: jest.fn().mockResolvedValue(null),
        }));

        const { SkillLoaderImpl } = await import("../skills/SkillLoader.js");
        (SkillLoaderImpl as any).mockImplementation(() => ({
            listSkills: jest.fn().mockResolvedValue([]),
        }));

        const { PromptManagerImpl } = await import("../prompts/PromptManager.js");
        (PromptManagerImpl as any).mockImplementation(() => ({
            listPrompts: jest.fn().mockResolvedValue([]),
        }));

        await statusHandler.status();

        const output = consoleSpy.mock.calls.map((c: any[]) => c[0]).join("\n");
        expect(output).toContain("(none)");
    });
});
