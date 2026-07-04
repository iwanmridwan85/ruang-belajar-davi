import type { Visual } from "@/lib/types";
import Plot from "./Plot";
import Icon from "./Icon";
import MathText from "./MathText";

export default function Visuals({ visuals }: { visuals?: Visual[] }) {
  if (!visuals || visuals.length === 0) return null;
  return (
    <div className="block">
      <h4>
        <Icon name="chart" size={16} /> Visualisasi
      </h4>
      <div className="visuals">
        {visuals.map((v, i) => {
          if (v.kind === "plot") return <Plot key={i} v={v} />;
          // kind === "svg"
          return (
            <figure key={i} className="svgwrap">
              <div
                className="svgbox"
                dangerouslySetInnerHTML={{ __html: v.svg }}
              />
              {v.caption && (
                <figcaption className="plot-cap">
                  <MathText>{v.caption}</MathText>
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
