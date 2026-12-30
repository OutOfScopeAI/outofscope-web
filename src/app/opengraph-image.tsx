import { ogImage, ogSize } from "@/lib/ogImage";

export const alt = "Out of Scope AI Labs";
export const size = ogSize;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return ogImage("AI, tried and explained.");
}
