"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";

import { WaterChart, type WaterChartHandle, type WaterRange, type WaterSettings } from "@/registry/water-chart";

// Dials for tuning, on the dev server only. A production build drops this import.
const Tuner = process.env.NODE_ENV === "development" ? dynamic(() => import("./water-chart-tuner"), { ssr: false }) : null;

const week = (label: string, values: number[]): WaterRange => ({
  value: String(values.length),
  label,
  data: values.map((value, i) => ({ label: `Day ${i + 1}`, value })),
});

const ranges = [
  week("7 days", [42, 68, 24, 86, 53, 71, 35]),
  week("8 days", [78, 31, 62, 45, 91, 18, 56, 74]),
  week("9 days", [15, 52, 88, 66, 29, 47, 95, 38, 61]),
];

export default function WaterChartDemo() {
  const chart = useRef<WaterChartHandle>(null);
  const [settings, setSettings] = useState<Partial<WaterSettings>>();

  return (
    <>
      <WaterChart ref={chart} title="Rainfall" unit="mm" ranges={ranges} settings={settings} className="max-w-2xl" />
      {Tuner && <Tuner chart={chart} onChange={setSettings} />}
    </>
  );
}
