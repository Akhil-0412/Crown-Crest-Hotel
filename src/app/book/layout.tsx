import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Stay",
  description: "Choose your resort, room and dates, then reserve at Crown & Crest.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
