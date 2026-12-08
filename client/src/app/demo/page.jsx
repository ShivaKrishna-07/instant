import { DemoPage } from "@/components/landing/LandingPage";

export const metadata = {
  title: "Instant in 70 seconds",
  description: "See how Instant keeps everyone in the loop.",
  openGraph: {
    title: "Instant in 70 seconds",
    description: "A quick look at a better way to stay in the loop.",
    images: ["/media/instant-film-poster.jpg"],
  },
};

export default function FilmPage() {
  return <DemoPage />;
}
