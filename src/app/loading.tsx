
import { LoaderCircle, Sprout } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#F3F6F5] px-4">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E5EFF2]">
          <Sprout className="h-10 w-10 text-[#3E7C8A]" />
          <LoaderCircle className="absolute -right-2 -top-2 h-7 w-7 animate-spin text-[#F2BD55]" />
        </div>

        <h2 className="text-xl font-bold text-[#203B59]">
          Preparing your harvest...
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Fresh from the farm, just for you.
        </p>

        <div className="mt-6 h-1.5 w-40 overflow-hidden rounded-full bg-[#E5EFF2]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#3E7C8A]" />
        </div>
      </div>
    </main>
  );
}
