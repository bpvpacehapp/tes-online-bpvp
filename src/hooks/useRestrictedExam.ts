import { useEffect, useRef } from "react";

interface UseRestrictedExamOptions {
  active: boolean;
  onViolation: (reason: string) => void;
}

/**
 * Mengaktifkan mode restricted selama peserta mengerjakan soal:
 * - Memblokir tombol F12, shortcut inspeksi/source, klik kanan, serta copy/cut.
 * - Menggagalkan sesi dan mengembalikan ke halaman awal jika peserta mencoba
 *   mengambil data di luar aplikasi atau berpindah ke aplikasi/tab lain.
 */
export function useRestrictedExam({
  active,
  onViolation,
}: UseRestrictedExamOptions): void {
  const triggeredRef = useRef(false);
  const onViolationRef = useRef(onViolation);

  useEffect(() => {
    onViolationRef.current = onViolation;
  }, [onViolation]);

  useEffect(() => {
    if (!active) {
      triggeredRef.current = false;
      return;
    }

    const triggerViolation = (reason: string) => {
      if (triggeredRef.current) return;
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
          "Aktivitas terlarang terdeteksi. Sesi tes dibatalkan dan seluruh jawaban dikosongkan."
        );
        return;
      }

      if (ctrlOrMeta && ["c", "x", "a"].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleCopyOrCut = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation(
          "Anda terdeteksi meninggalkan halaman tes. Sesi dibatalkan dan seluruh jawaban dikosongkan."
        );
      }
    };

    const handleWindowBlur = () => {
      // Beri jeda singkat untuk memastikan fokus benar-benar keluar dari dokumen
      window.setTimeout(() => {
        if (!document.hasFocus()) {
          triggerViolation(
            "Anda terdeteksi membuka aplikasi atau jendela lain. Sesi dibatalkan dan seluruh jawaban dikosongkan."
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
  }, [active]);
}
