// Custom component "Workflow Streams" from the Shaders shader "03 · Converging Workflows". Edit freely.
// shaders:type Custom:WorkflowStreams_0be734ce
// Workflow Streams — custom generative component for Michael Schultz
// Tangled organic paths on the left untangle into calm parallel lanes with traveling pulses.
import { defineShader, transformColor, wgsl } from "shaders/std";

export const WorkflowStreams = defineShader({
  name: "WorkflowStreams_0be734ce",
  description: "Organic strands that untangle into parallel lanes with traveling signal pulses",
  animatedTime: { speed: "speed" },
  props: {
    tangledColor: {
      default: "#3b5c1c",
      transform: transformColor,
      ui: { type: "color", label: "Tangled", group: "Colors" },
    },
    resolvedColor: {
      default: "#22c55e",
      transform: transformColor,
      ui: { type: "color", label: "Resolved", group: "Colors" },
    },
    pulseColor: {
      default: "#b9ff46",
      transform: transformColor,
      ui: { type: "color", label: "Pulse", group: "Colors" },
    },
    lanes: {
      default: 9,
      ui: { type: "range", min: 4, max: 14, step: 1, label: "Lanes", group: "Structure" },
    },
    chaos: {
      default: 0.26,
      ui: {
        type: ["range", "map"],
        min: 0,
        max: 0.55,
        step: 0.01,
        label: "Tangle",
        group: "Structure",
      },
    },
    resolveAt: {
      default: 0.68,
      ui: {
        type: ["range", "map"],
        min: 0.25,
        max: 0.9,
        step: 0.01,
        label: "Resolve Point",
        group: "Structure",
      },
    },
    lineWidth: {
      default: 0.005,
      ui: {
        type: ["range", "map"],
        min: 0.002,
        max: 0.014,
        step: 0.0005,
        label: "Line Width",
        group: "Style",
      },
    },
    pulseIntensity: {
      default: 1.25,
      ui: {
        type: ["range", "map"],
        min: 0,
        max: 2.5,
        step: 0.05,
        label: "Pulse Glow",
        group: "Style",
      },
    },
    copySafeZone: {
      default: 0.48,
      ui: {
        type: ["range", "map"],
        min: 0,
        max: 0.65,
        step: 0.01,
        label: "Copy Clear Zone",
        group: "Layout",
      },
    },
    speed: {
      default: 0.55,
      ui: { type: "range", min: 0, max: 2.5, step: 0.01, label: "Speed", group: "Animation" },
    },
  },
  paint: wgsl`
    let x = uv.x;
    let y = uv.y;
    let px = 1.0 / max(viewport.y, 1.0);
    let invAspect = 1.0 / max(aspect, 0.01);

    let laneCount = clamp(i32(round(lanes)), 4, 14);
    let countF = f32(laneCount);

    // Calm dark zone on the left for CTA copy, full presence on the right
    let leftFade = smoothstep(copySafeZone * 0.65, copySafeZone + 0.16, x);
    let edgeFade = smoothstep(0.0, 0.06, y) * (1.0 - smoothstep(0.94, 1.0, y));
    let fieldMask = leftFade * edgeFade;
    if (fieldMask < 0.002) {
      return vec4f(0.0);
    }

    // Smooth transition from tangled chaos (left) to parallel lanes (right)
    let chaosT = 1.0 - smoothstep(0.16, max(resolveAt, 0.22), x);
    let chaosSq = chaosT * chaosT;
    let resolvedT = 1.0 - chaosT;

    let halfW = max(lineWidth * 0.5, px * 0.8);
    let widthScale = (lineWidth * 0.5) / halfW;
    let haloInv = 1.0 / max(lineWidth * 3.4, px * 3.5);
    let nodeR = max(lineWidth * 1.9, px * 2.2);

    let baseCol = mix(tangledColor.rgb, resolvedColor.rgb, resolvedT);
    let nodeCol = mix(resolvedColor.rgb, pulseColor.rgb, 0.55);
    let nodeDx = (x - resolveAt) * aspect;
    let nearNodeX = abs(nodeDx) < nodeR * 3.0;
    let chaosAmp = chaos * chaosSq;
    let slopeScale = chaosAmp * invAspect;
    let pinch = 0.45 * chaosSq;
    let yReject = lineWidth * 8.0 + px * 6.0;
    let lineGain = 0.45 + 0.55 * resolvedT;

    var rgb = vec3f(0.0);

    for (var i: i32 = 0; i < 14; i++) {
      if (i >= laneCount) {
        break;
      }
      let fi = f32(i);
      let yClean = mix(0.15, 0.85, (fi + 0.5) / countF);

      // PCG integer hash for two stable per-lane values in [0, 1)
      var h = vec2u(u32(i) + 17u, u32(i) * 31u + 97u);
      h = h * 1664525u + vec2u(1013904223u);
      h.x += h.y * 1664525u;
      h.y += h.x * 1664525u;
      h = h ^ (h >> vec2u(16u));
      let rnd = vec2f(h) * (1.0 / 4294967296.0);
      let h1 = rnd.x;
      let h2 = rnd.y;

      let freq = 5.2 + h1 * 4.4;
      let phase = h2 * 6.2831853 + time * (0.38 + h1 * 0.28);

      let a1 = x * freq - phase;
      let a2 = x * (freq * 1.75) + phase * 0.65;
      let wave = sin(a1) * 0.65 + sin(a2) * 0.35;
      let yCurve = yClean + wave * chaosAmp + (0.5 - yClean) * pinch;
      let dy = abs(y - yCurve);

      // Cheap vertical reject before slope and pulse math
      if (dy > yReject) {
        continue;
      }

      let dWave = cos(a1) * (0.65 * freq) + cos(a2) * (0.35 * freq * 1.75);
      let slope = dWave * slopeScale;
      let d = dy * inverseSqrt(1.0 + slope * slope);

      let core = (1.0 - smoothstep(halfW - px, halfW + px, d)) * widthScale;
      let halo = exp(-d * haloInv) * 0.14;

      // Sleek tapered comet pulse traveling left-to-right along each lane
      let head = fract(time * (0.16 + h1 * 0.11) + h2);
      let behind = head - x;
      let trailDist = behind - floor(behind);
      let pulse = exp(-trailDist * 14.0) * smoothstep(0.0, 0.028, trailDist);

      let lineLight = (core * lineGain + halo) * baseCol;
      let pulseLight = (core * 1.35 + halo * 1.25) * pulse * pulseIntensity * pulseColor.rgb;
      rgb += lineLight + pulseLight;

      // Milestone anchor node where each strand locks into parallel alignment
      if (nearNodeX && abs(y - yClean) < nodeR * 2.5) {
        let nd = length(vec2f(nodeDx, y - yClean));
        let dotCov = 1.0 - smoothstep(nodeR - px, nodeR + px, nd);
        rgb += dotCov * (0.45 + 1.1 * pulse * pulseIntensity) * nodeCol;
      }
    }

    // Subtle vertical alignment guide at the resolve boundary
    let guideDist = abs(nodeDx);
    let guideLine = (1.0 - smoothstep(px * 0.5, px * 1.6, guideDist)) * 0.12;
    rgb += guideLine * resolvedColor.rgb;

    // Straight-alpha emissive output so strands composite cleanly over the card gradient
    let lit = rgb * fieldMask;
    let peak = max(max(lit.r, lit.g), lit.b);
    let alpha = clamp(peak, 0.0, 1.0);
    return vec4f(lit / max(alpha, 1e-5), alpha);
  `,
});

export default WorkflowStreams;
