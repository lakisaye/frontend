// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { Slider } from "./slider";

afterEach(cleanup);

describe("Slider (shadcn)", () => {
    // jsdom ne mesure rien : Base UI garde les curseurs invisibles, d'où `hidden: true`.
    it("une valeur simple donne un seul curseur, nommé et annoncé en clair", () => {
        render(<Slider min={1} max={5} value={4} thumbLabel="Estimez votre niveau" valueText={() => "Avancé"} />);
        const sliders = screen.getAllByRole("slider", { hidden: true });
        expect(sliders).toHaveLength(1);
        expect(sliders[0].getAttribute("aria-label")).toBe("Estimez votre niveau");
        expect(sliders[0].getAttribute("aria-valuetext")).toBe("Avancé");
    });

    it("une plage garde ses deux curseurs", () => {
        render(<Slider min={0} max={100} value={[20, 80]} />);
        expect(screen.getAllByRole("slider", { hidden: true })).toHaveLength(2);
    });
});
