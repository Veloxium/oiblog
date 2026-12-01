const UNITS = [
    { seconds: 60 * 60 * 24 * 365, label: "tahun" },
    { seconds: 60 * 60 * 24 * 30, label: "bulan" },
    { seconds: 60 * 60 * 24 * 7, label: "minggu" },
    { seconds: 60 * 60 * 24, label: "hari" },
    { seconds: 60 * 60, label: "jam" },
    { seconds: 60, label: "menit" },
] as const;

export default function timeAgo(
    timestamp: string | number | Date | null | undefined
): string {
    if (!timestamp) return "";

    const past = new Date(timestamp).getTime();
    if (Number.isNaN(past)) return "";

    const diff = Math.floor((Date.now() - past) / 1000);
    if (diff < 60) return "baru saja";

    const unit = UNITS.find((u) => diff >= u.seconds)!;
    return `${Math.floor(diff / unit.seconds)} ${unit.label} yang lalu`;
}