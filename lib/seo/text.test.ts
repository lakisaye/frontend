import { describe, expect, it } from "vitest";

import { excerpt, joinParts, plainText } from "./text";

describe("textes de partage", () => {
    it("retire le Markdown et les espaces superflus", () => {
        expect(plainText("**Bonjour**  [le monde](https://x.y)\n\n```js\ncode()\n```  fin")).toBe("Bonjour le monde fin");
    });

    it("garde un texte court tel quel", () => {
        expect(excerpt("Formation Big Data !", 160)).toBe("Formation Big Data !");
    });

    it("coupe un texte long sur un mot, avec une ellipse", () => {
        const result = excerpt("Le programme intensif et interdisciplinaire de science des données ouvre ses portes", 40);
        expect(result.length).toBeLessThanOrEqual(40);
        expect(result.endsWith("…")).toBe(true);
        expect(result).toBe("Le programme intensif et…");
    });

    it("joint les valeurs non vides", () => {
        expect(joinParts("CDI", "", null, "Goma", undefined, "Hybride")).toBe("CDI · Goma · Hybride");
    });
});
