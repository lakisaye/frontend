import { expect, it } from "vitest";

import { selectFiles } from "./files";

const file = (name: string, size = 1) => new File([new Uint8Array(size)], name);

it("garde les fichiers acceptés et explique les refus", () => {
    expect(selectFiles([], [file("a.PNG"), file("notes.md")])).toMatchObject({ files: { length: 2 }, problem: null });
    expect(selectFiles([], [file("virus.exe")]).problem).toContain("pas accepté");
    expect(selectFiles([], [file("sansextension")]).files).toHaveLength(0);
    expect(selectFiles([], [file("vide.txt", 0)]).problem).toContain("vide");
    expect(selectFiles([], [file("gros.zip", 10 * 1024 * 1024 + 1)]).problem).toContain("10 Mo");
});

it("s'arrête à cinq fichiers", () => {
    const { files, problem } = selectFiles([file("1.md"), file("2.md")], ["3.md", "4.md", "5.md", "6.md"].map((name) => file(name)));
    expect(files).toHaveLength(5);
    expect(problem).toContain("5 fichiers");
    const heavy = ["1.zip", "2.zip", "3.zip"].map((name) => file(name, 9 * 1024 * 1024));
    expect(selectFiles([], heavy)).toMatchObject({ files: { length: 2 }, problem: expect.stringContaining("25 Mo") });
});
