import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// S3 정적 호스팅에 올리기 좋게 상대 경로 base 사용
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist",
  },
});
