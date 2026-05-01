// lib/decoration/kinds/flower.tsx
import { registerDeco } from "../registry";

registerDeco("flower", {
  render() {
    return (
      <text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontSize={18}>
        {"✿"}
      </text>
    );
  },
});