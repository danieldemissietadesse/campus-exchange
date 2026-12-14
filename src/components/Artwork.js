import { useId } from "react";
import { PackageOpen } from "lucide-react";

// Original illustrations for the ten seeded listings. Stable per-component
// gradient IDs let the same artwork appear in the grid and a dialog.
const colors = {
  lamp: "#f7e7c9",
  camera: "#cedcd6",
  chair: "#efd7c8",
  books: "#dce3ec",
  headphones: "#e3ddd0",
  bag: "#e6dcd5",
  clock: "#e2e4cb",
  speaker: "#d9dbea",
  notebook: "#f5dec4",
  mug: "#e2d9ce",
};
function product(name, metal, light) {
  switch (name) {
    case "lamp":
      return (
        <g>
          <path
            d="M124 175 Q 104 183 149 189 S 210 174 185 172"
            fill="#775310"
          />
          <ellipse cx="156" cy="174" rx="41" ry="10" fill="#df9912" />
          <path
            d="M119 173Q124 146 158 149Q188 149 193 173Q166 186 119 173"
            fill="#ebb527"
          />
          <path
            d="M154 155L103 97L180 49"
            fill="none"
            stroke="#644320"
            strokeWidth="13"
          />
          <path
            d="M154 155L103 97L180 49"
            fill="none"
            stroke="#d49818"
            strokeWidth="8"
          />
          <circle cx="104" cy="95" r="11" fill="#e6a824" />
          <circle cx="104" cy="95" r="5" fill="#513d2d" />
          <g transform="rotate(-30 194 80)">
            <rect x="178" y="23" width="34" height="34" rx="9" fill="#8b5f16" />
            <path d="M143 91Q159 36 195 36Q234 36 247 91Z" fill="#f5b823" />
            <path d="M193 36Q215 46 222 91H247Q234 36 193 36" fill="#d59419" />
            <ellipse cx="195" cy="91" rx="52" ry="11" fill="#ac731a" />
            <ellipse cx="195" cy="92" rx="47" ry="8" fill="#ffdf84" />
            <circle cx="196" cy="93" r="14" fill="#fffae5" />
          </g>
          <path
            d="M119 175L78 175Q39 185 79 188"
            stroke="#645340"
            strokeWidth="3"
            fill="none"
          />
        </g>
      );
    case "camera":
      return (
        <g transform="rotate(-8 160 110)">
          <rect x="71" y="59" width="184" height="108" rx="11" fill="#353933" />
          <rect x="84" y="45" width="26" height="18" rx="4" fill="#243032" />
          <rect x="217" y="43" width="22" height="18" rx="6" fill="#333" />
          <path
            d="M71 91V64Q71 55 81 55H132L146 35H192L202 55H246Q255 55 255 64V91Z"
            fill={metal}
          />
          <rect x="142" y="49" width="47" height="22" rx="4" fill="#283232" />
          <rect x="146" y="53" width="38" height="14" rx="2" fill="#1a262b" />
          <rect x="81" y="64" width="31" height="19" rx="3" fill="#fff9dd" />
          <circle cx="234" cy="76" r="6" fill="#a7392d" />
          <rect x="71" y="154" width="184" height="12" rx="5" fill={metal} />
          <rect x="78" y="94" width="45" height="56" rx="9" fill="#192120" />
          {[51, 46, 40, 35, 26, 19, 11].map((r, i) => (
            <circle
              key={r}
              cx="173"
              cy="121"
              r={r}
              fill={
                [
                  "#101813",
                  metal,
                  "#202921",
                  "#131911",
                  "#5a7368",
                  "#1f3939",
                  "#0e1715",
                ][i]
              }
            />
          ))}
          <ellipse
            cx="161"
            cy="108"
            rx="8"
            ry="5"
            fill="#d9f7f1"
            opacity=".6"
            transform="rotate(-32 161 108)"
          />
        </g>
      );
    case "chair":
      return (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M126 93L113 167M213 85L230 160"
            stroke="#8d5537"
            strokeWidth="10"
          />
          <path
            d="M99 127L91 185M191 130L205 188M125 117L121 58M215 107L225 48"
            stroke="#b47b4b"
            strokeWidth="12"
          />
          <path
            d="M111 33Q162 49 236 29L227 82Q179 98 115 85Z"
            fill="#85472e"
          />
          <path
            d="M110 33Q167 43 234 29L224 75Q174 91 114 81Z"
            fill="#ce925f"
          />
          <path d="M95 119L220 110V127Q190 155 90 139L87 126Z" fill="#774932" />
          <path
            d="M87 117Q115 92 212 99L220 114Q190 141 87 130Z"
            fill="#385649"
          />
          <path
            d="M87 118L118 97Q153 87 213 97L218 106L190 121Q162 127 87 118"
            fill="#62896d"
          />
        </g>
      );
    case "books":
      return (
        <g transform="rotate(-6 160 110)">
          {["#ad4933", "#e4af4a", "#245548"].map((fill, i) => (
            <g
              key={fill}
              transform={
                "translate(" + (i === 1 ? 78 : 65) + " " + (140 - i * 38) + ")"
              }
            >
              <path d="M0 0L24 -19H190L168 0" fill={fill} />
              <path d="M168 0L190 -19V12L168 30" fill="#f7f0d6" />
              <rect width="170" height="32" rx="4" fill={fill} />
              <path d="M8 3V29M148 3V29" stroke="#fff5df" strokeWidth="2" />
              <text
                x="18"
                y="21"
                fill="#fffae1"
                fontSize="14"
                fontFamily="Georgia"
              >
                {["Form & Space", "Typography", "Design Matters"][i]}
              </text>
            </g>
          ))}
          <path d="M73 64L96 44H252L232 64Z" fill="#387967" />
          <path d="M198 115V146L208 140L218 147V115Z" fill="#bc3a28" />
        </g>
      );
    case "headphones":
      return (
        <g transform="rotate(12 158 100)">
          <path
            d="M88 127V96C88 5 232 5 232 96V127"
            stroke="#282b2c"
            fill="none"
            strokeWidth="18"
          />
          <path d="M88 129V93M232 129V93" stroke={metal} strokeWidth="18" />
          {[0, 1].map((i) => (
            <g key={i} transform={i ? "translate(320) scale(-1 1)" : ""}>
              <g transform="rotate(-16 94 146)">
                <rect
                  x="68"
                  y="111"
                  width="47"
                  height="72"
                  rx="23"
                  fill="#1e2425"
                />
                <rect
                  x="94"
                  y="101"
                  width="31"
                  height="87"
                  rx="15"
                  fill="#393e3d"
                />
                <rect
                  x="64"
                  y="120"
                  width="22"
                  height="52"
                  rx="10"
                  fill={metal}
                />
              </g>
            </g>
          ))}
        </g>
      );
    case "bag":
      return (
        <g>
          <rect
            x="136"
            y="23"
            width="48"
            height="29"
            rx="11"
            stroke="#673428"
            fill="none"
            strokeWidth="9"
          />
          <rect x="84" y="49" width="147" height="134" rx="49" fill="#79372b" />
          <rect x="93" y="34" width="140" height="153" rx="42" fill="#a9523b" />
          <rect
            x="107"
            y="40"
            width="119"
            height="131"
            rx="36"
            stroke="#d78257"
            strokeWidth="2"
            fill="none"
          />
          <path
            d="M107 58Q156 78 211 57"
            stroke="#633827"
            strokeWidth="5"
            fill="none"
          />
          <rect x="148" y="72" width="31" height="22" fill="#ebc183" rx="4" />
          <rect
            x="104"
            y="110"
            width="116"
            height="65"
            rx="13"
            fill="#79372b"
          />
          <rect
            x="109"
            y="107"
            width="114"
            height="61"
            rx="12"
            fill="#bc6049"
          />
          <path d="M110 119H223M203 119V135" stroke="#6b3027" strokeWidth="4" />
        </g>
      );
    case "clock":
      return (
        <g>
          <path
            d="M123 158L108 188M198 158L213 188"
            stroke="#353824"
            strokeWidth="10"
          />
          <circle cx="160" cy="101" r="74" fill="#315443" />
          <circle cx="160" cy="101" r="62" fill="#fffcde" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M160 45V54"
              stroke="#2f493b"
              strokeWidth="3"
              transform={"rotate(" + i * 30 + " 160 101)"}
            />
          ))}
          <path
            d="M133 86L160 101L196 67"
            stroke="#20382c"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          <path d="M160 101V148" stroke="#dd5937" strokeWidth="3" />
          <circle cx="160" cy="101" r="6" fill="#dd5937" />
        </g>
      );
    case "speaker":
      return (
        <g transform="rotate(5 160 101)">
          <path
            d="M82 80Q158 -14 234 78"
            stroke="#423829"
            strokeWidth="8"
            fill="none"
          />
          <rect x="61" y="63" width="198" height="107" rx="28" fill="#43382b" />
          <rect x="64" y="62" width="192" height="98" rx="25" fill={metal} />
          <rect x="76" y="74" width="168" height="76" rx="15" fill="#2a3435" />
          {[119, 201].map((x) => (
            <g key={x}>
              <circle cx={x} cy="112" r="34" fill="#171c1d" />
              <circle cx={x} cy="112" r="28" fill="#394447" />
              <circle cx={x} cy="112" r="12" fill="#141c20" />
            </g>
          ))}
        </g>
      );
    case "notebook":
      return (
        <g transform="rotate(-14 160 110)">
          <rect x="108" y="26" width="108" height="158" rx="6" fill="#a45638" />
          <rect x="107" y="25" width="108" height="154" rx="6" fill="#fcf6da" />
          <rect x="105" y="23" width="108" height="151" rx="6" fill="#d26237" />
          <rect x="119" y="52" width="75" height="32" fill="#fffae9" />
          <path d="M126 64H189M126 74H174" stroke="#202b2d" strokeWidth="2" />
          <path d="M200 24V173" stroke="#7f391b" strokeWidth="4" />
        </g>
      );
    case "mug":
      return (
        <g>
          <ellipse
            cx="221"
            cy="110"
            rx="35"
            ry="32"
            stroke="#376488"
            strokeWidth="13"
            fill="none"
          />
          <path d="M87 64L96 154Q150 187 208 154L217 64Z" fill="#46759b" />
          <path d="M104 80L110 150" stroke="#6596bc" strokeWidth="11" />
          <ellipse
            cx="152"
            cy="65"
            rx="65"
            ry="18"
            fill="#f1eacb"
            stroke="#214463"
            strokeWidth="5"
          />
          <ellipse cx="152" cy="70" rx="51" ry="9" fill="#acafad" />
          <path d="M137 136L151 113L159 124L169 110L185 136Z" fill="#f1eacb" />
        </g>
      );
    default:
      return null;
  }
}
export default function Artwork({ item, slide = 0 }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  // User-selected data URLs are local to the document.
  if (item.images?.length)
    return (
      <div className="art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.images[slide] || item.images[0]} alt={item.title} />
      </div>
    );
  return (
    <div className="art" style={{ background: colors[item.art] || "#eeeade" }}>
      {item.art ? (
        <svg
          role="img"
          aria-label={item.title + " illustration"}
          viewBox="0 0 320 214"
        >
          <defs>
            <linearGradient id={id}>
              <stop stopColor="#898f89" />
              <stop offset=".24" stopColor="#eceae2" />
              <stop offset=".8" stopColor="#cfcfc9" />
              <stop offset="1" stopColor="#7b827f" />
            </linearGradient>
          </defs>
          <ellipse
            cx="160"
            cy="188"
            rx="96"
            ry="7"
            fill="#383029"
            opacity=".11"
          />
          {product(item.art, "url(#" + id + ")")}
        </svg>
      ) : (
        <PackageOpen aria-label="No photo" size={60} strokeWidth={1.1} />
      )}
    </div>
  );
}
