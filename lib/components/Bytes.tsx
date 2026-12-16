// Format bytes as a human-readable string: "3 bytes", "4.7 KB", "12 MB".
export function Bytes({ bytes }: { bytes: number }) {
  if (bytes < 1024) return `${bytes} ${bytes === 1 ? "byte" : "bytes"}`;
  const sizes = ["KB", "MB", "GB", "TB"];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)) - 1,
    sizes.length - 1,
  );
  const value = bytes / Math.pow(1024, i + 1);
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${sizes[i]}`;
}
