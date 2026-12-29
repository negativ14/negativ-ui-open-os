/** Every component in the library, in the order the sidebar lists them. */
export const components = [
  {
    slug: "water-chart",
    name: "Water chart",
    description: "A bar chart made of glass tubes. The water in each tube rises and falls with its value.",
    dependencies: ["@ui-sdk/react", "@ui-sdk/core"],
    usage: `import { WaterChart } from "@/components/ui/water-chart";

export function Example() {
  return (
    <WaterChart
      title="Rainfall"
      unit="mm"
      ranges={[
        { value: "this", label: "This week", data: [{ label: "Mon", value: 42 }, { label: "Tue", value: 68 }] },
        { value: "last", label: "Last week", data: [{ label: "Mon", value: 78 }, { label: "Tue", value: 31 }] },
      ]}
    />
  );
}`,
    props: [
      { name: "title", type: "string", note: "What the chart shows." },
      { name: "ranges", type: "{ value, label, data: { label, value }[] }[]", note: "One entry per tab. Each item of data is a tube." },
      { name: "max", type: "number", note: "The value of a full tube. Defaults to 100." },
      { name: "unit", type: "string", note: "Written after the total." },
      { name: "defaultRange", type: "string", note: "The range picked first. Defaults to the first one." },
      { name: "settings", type: "Partial<WaterSettings>", note: "Flow, waves, colour and glass. See waterDefaults in the code." },
    ],
  },
] as const;

export type ComponentSlug = (typeof components)[number]["slug"];

export const componentHref = (slug: ComponentSlug) => `/components/${slug}`;
