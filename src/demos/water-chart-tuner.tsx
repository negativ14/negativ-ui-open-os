"use client";

import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { useEffect, type RefObject } from "react";

import { waterDefaults as d, type WaterChartHandle, type WaterSettings } from "@/registry/water-chart";

type Range = [number, number, number, number];

/* Development only: every number the water uses, on a dial. */
export default function WaterChartTuner({ chart, onChange }: { chart: RefObject<WaterChartHandle | null>; onChange: (settings: WaterSettings) => void }) {
  const range = (value: number, min: number, max: number, step: number): Range => [value, min, max, step];
  const values = useDialKit(
    "Water chart",
    {
      fill: { type: "action" },
      drain: { type: "action" },
      splash: { type: "action" },
      reset: { type: "action" },
      flow: {
        flowSpeed: range(d.flowSpeed, 0.1, 3, 0.05),
        flowAccel: range(d.flowAccel, 0.5, 12, 0.5),
        settle: range(d.settle, 1, 15, 0.5),
        stagger: range(d.stagger, 0, 300, 5),
      },
      waves: {
        stiffness: range(d.stiffness, 200, 6000, 100),
        damping: range(d.damping, 0.2, 10, 0.2),
        idle: range(d.idle, 0, 3, 0.1),
        splash: range(d.splash, 0, 3, 0.1),
        stir: range(d.stir, 0, 3, 0.1),
        meniscus: range(d.meniscus, 0, 8, 0.5),
        depth: range(d.depth, 0, 0.45, 0.01),
        _collapsed: true,
      },
      water: {
        color: d.color,
        opacity: range(d.opacity, 0.4, 1, 0.01),
        bubbles: range(d.bubbles, 0, 2, 0.05),
        bubbleSpeed: range(d.bubbleSpeed, 0, 3, 0.1),
        caustics: range(d.caustics, 0, 2, 0.05),
        _collapsed: true,
      },
      glass: {
        shine: range(d.shine, 0, 1.6, 0.05),
        rim: range(d.rim, 0, 2, 0.05),
        refraction: range(d.refraction, 0, 1, 0.05),
        wall: range(d.wall, 1, 6, 0.5),
        ticks: range(d.ticks, 0, 10, 1),
        _collapsed: true,
      },
      comingAndGoing: {
        exit: range(d.exit, 0, 300, 10),
        enter: range(d.enter, 0, 600, 10),
        enterDelay: range(d.enterDelay, 0, 400, 10),
        _collapsed: true,
      },
      layout: {
        height: range(d.height, 200, 480, 10),
        tubeWidth: range(d.tubeWidth, 20, 90, 2),
        tubeFill: range(d.tubeFill, 0.3, 0.9, 0.02),
        _collapsed: true,
      },
    },
    { id: "water-chart", persist: true, onAction: (action) => chart.current?.[action as keyof WaterChartHandle]() },
  );

  const next = JSON.stringify({ ...values.flow, ...values.waves, ...values.water, ...values.glass, ...values.comingAndGoing, ...values.layout });
  useEffect(() => onChange(JSON.parse(next) as WaterSettings), [next, onChange]);

  return <DialRoot position="bottom-left" defaultOpen={false} />;
}
