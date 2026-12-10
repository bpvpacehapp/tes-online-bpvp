import { useEffect, useRef } from "react";

interface UseRestrictedExamOptions {
  active: boolean;
  paused?: boolean;
  onViolation: (reason: string) => void;
}

/**
 * Mengaktifkan mode restricted selama peserta mengerjakan soal (Step 3):
 * - Memblokir tombol F12, shortcut inspeksi/source, klik kanan, serta copy/cut.
 * - Jika peserta mencoba request jawaban, membuka F12/DevTools, atau berpindah
 *   tab/aplikasi lain, memicu callback onViolation agar muncul modal peringatan,
 *   jawaban dikosongkan, dan peserta mengulang dari soal nomor 1 di Step 3.
 */
export function useRestrictedExam({
  active,
  paused = false,
  onViolation,
}: UseRestrictedExamOptions): void {
  const triggeredRef = useRef(false);
  const onViolationRef = useRef(onViolation);

  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  useEffect(() => {
    if (!paused) {
      triggeredRef.current = false;
    }
  }, [paused]);

  useEffect(() => {
    if (!active) {
      triggeredRef.current = false;
      return;
    }

    const triggerViolation = (reason: string) => {
      if (paused || triggeredRef.current) return;
      triggeredRef.current = true;
      onViolationRef.current(reason);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      const isDevToolsShortcut =
        e.key === "F12" ||
        (ctrlOrMeta && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        (ctrlOrMeta && ["u", "s", "p"].includes(key));

      if (isDevToolsShortcut) {
        e.preventDefault();
        e.stopPropagation();
        triggerViolation(
          "Aktivitas terlarang terdeteksi pada perangkat Anda. Seluruh jawaban telah dihapus dan Anda harus mengulang dari soal nomor 1."
        );
        return;
      }

      if (ctrlOrMeta && ["c", "x", "a"].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        triggerViolation(
          "Tindakan menyalin atau mengambil konten soal terdeteksi. Seluruh jawaban telah dihapus dan Anda harus mengulang dari soal nomor 1."
        );
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      triggerViolation(
        "Akses menu konteks tidak diizinkan selama tes berlangsung. Seluruh jawaban telah dihapus dan Anda harus mengulang dari soal nomor 1."
      );
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation(
          "Anda terdeteksi meninggalkan halaman atau berpindah tab. Seluruh jawaban telah dihapus dan Anda harus mengulang dari soal nomor 1."
        );
      }
    };

    const handleWindowBlur = () => {
      window.setTimeout(() => {
        if (!document.hasFocus()) {
          triggerViolation(
            "Anda terdeteksi membuka aplikasi atau jendela lain. Seluruh jawaban telah dihapus dan Anda harus mengulang dari soal nomor 1."
          );
        }
      }, 150);
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("contextmenu", handleContextMenu, true);
    window.addEventListener("copy", handleCopyOrCut, true);
    window.addEventListener("cut", handleCopyOrCut, true);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("contextmenu", handleContextMenu, true);
      window.removeEventListener("copy", handleCopyOrCut, true);
      window.removeEventListener("cut", handleCopyOrCut, true);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [active, paused]);
}
