import { DemoPage } from "@/components/landing/LandingPage";

export const metadata = {
  title: "Instant product video",
  description: "See how Instant keeps everyone in the loop.",
  openGraph: {
    title: "Instant product video",
    description: "A quick look at a better way to stay in the loop.",
    images: ["/media/instant-film-poster.jpg"],
  },
};

export default function FilmPage() {
  return <DemoPage />;
}
