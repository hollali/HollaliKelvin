import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "selected work | hollali@portfolio",
  description: "A selection of web apps Hollali Kelvin has designed, built, and shipped.",
};

export default function SelectedWorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
