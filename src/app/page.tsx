
import Navbar from "@/components/shared/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />

      <main className="container py-20">
        <h1 className="heading-font text-4xl text-[#203B59]">
          Welcome to KrishiHaat
        </h1>

        <p className="mt-4 text-[#718096]">
          Your farm-to-home harvest marketplace.
        </p>
      </main>
    </>
  );
}
