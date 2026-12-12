"use client";

export default function Logo({ size = "md", light = false }: { size?: "sm" | "md"; light?: boolean }) {
  const isSmall = size === "sm";
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/logo.jpeg"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src = "/icon.jpeg";
        }}
        alt="شعار نور"
        className={`${
          isSmall ? "w-11 h-11 rounded-xl" : "w-16 h-16 rounded-2xl"
        } object-cover shadow-md border ${light ? "border-white/30" : "border-blue-200"}`}
      />
      <div className="text-right">
        <h2 className={`${isSmall ? "text-lg" : "text-2xl"} font-black tracking-tight ${light ? "text-white" : "text-blue-950"}`}>
          نور
        </h2>
        <p className={`text-xs font-semibold ${light ? "text-blue-100" : "text-blue-600"}`}>
          حلقات نور القرآن
        </p>
      </div>
    </div>
  );
}