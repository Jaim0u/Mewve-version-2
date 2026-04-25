import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MASCOT_NAME } from "@/lib/constants";
import mochiHero from "@assets/IMG_7032_1776937284450.png";

const SparkleStar = ({
  size,
  color,
  opacity = 1,
}: {
  size: number;
  color: string;
  opacity?: number;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    style={{ opacity }}
    aria-hidden="true"
  >
    <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
  </svg>
);

interface DailyNoteExpandedProps {
  open: boolean;
  note: { main: string; sub: string };
  alreadyRead: boolean;
  onClose: () => void;
  onNoted: () => void;
}

export function DailyNoteExpanded({
  open,
  note,
  alreadyRead,
  onClose,
  onNoted,
}: DailyNoteExpandedProps) {
  // Escape key dismisses (without marking as read)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const dateLine = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Today's note from ${MASCOT_NAME}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.05, ease: "easeOut" } }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{
            backgroundColor: "rgba(250, 246, 241, 0.95)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            padding: "16px",
          }}
        >
          {/* Close X */}
          <motion.button
            type="button"
            aria-label="Close note"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            whileTap={{ scale: 0.95, transition: { duration: 0.1 } }}
            className="absolute rounded-full flex items-center justify-center"
            style={{
              top: "max(16px, env(safe-area-inset-top))",
              right: "max(16px, env(safe-area-inset-right))",
              width: 32,
              height: 32,
              backgroundColor: "rgba(255, 255, 255, 0.7)",
              border: "0.5px solid rgba(0, 0, 0, 0.06)",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M2 2 L10 10 M10 2 L2 10"
                stroke="#8A7680"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </motion.button>

          {/* Expanded card */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{
              opacity: 1,
              scale: 1,
              transition: { duration: 0.4, delay: 0.1, ease: "easeOut" },
            }}
            exit={{
              opacity: 0,
              scale: 0.95,
              transition: { duration: 0.25, ease: "easeOut" },
            }}
            className="relative w-full"
            style={{
              maxWidth: 380,
              background: "linear-gradient(180deg, #FFFFFF 0%, #FEF7F4 100%)",
              borderRadius: 28,
              padding: "32px 24px",
              border: "0.5px solid rgba(212, 83, 126, 0.1)",
              boxShadow: "0 12px 40px rgba(0, 0, 0, 0.08)",
            }}
          >
            {/* Top label */}
            <div
              className="uppercase text-center"
              style={{
                fontSize: 11,
                letterSpacing: "1px",
                color: "#C9849C",
                fontWeight: 500,
                marginBottom: 24,
              }}
            >
              A NOTE FROM {MASCOT_NAME.toUpperCase()}
            </div>

            {/* Mochi mascot */}
            <div className="flex justify-center" style={{ marginBottom: 24 }}>
              <div
                className="relative flex items-center justify-center rounded-full"
                style={{
                  width: 120,
                  height: 120,
                  background:
                    "radial-gradient(circle at center, #FBEAF0 0%, #FFFFFF 85%)",
                }}
              >
                <div
                  className="rounded-full flex items-center justify-center"
                  style={{
                    width: 108,
                    height: 108,
                    backgroundColor: "#FDF2F5",
                  }}
                >
                  <img
                    src={mochiHero}
                    alt=""
                    aria-hidden="true"
                    style={{
                      width: "97px",
                      height: "97px",
                      objectFit: "contain",
                      imageRendering: "-webkit-optimize-contrast" as const,
                    }}
                  />
                </div>

                {/* Sparkles — same twinkle as the resting card */}
                <motion.div
                  aria-hidden="true"
                  className="absolute"
                  style={{ top: -4, right: 4, lineHeight: 0 }}
                  animate={{
                    opacity: [0.7, 1, 0.7],
                    scale: [0.95, 1.05, 0.95],
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <SparkleStar size={20} color="#F4C0D1" />
                </motion.div>
                <motion.div
                  aria-hidden="true"
                  className="absolute"
                  style={{ bottom: 6, left: -2, lineHeight: 0 }}
                  animate={{
                    opacity: [0.7, 1, 0.7],
                    scale: [0.95, 1.05, 0.95],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: -1.5,
                  }}
                >
                  <SparkleStar size={12} color="#E8BCCB" opacity={0.8} />
                </motion.div>
              </div>
            </div>

            {/* Main message */}
            <p
              style={{
                fontFamily: '"Fraunces", Georgia, "Times New Roman", serif',
                fontSize: 24,
                lineHeight: 1.35,
                color: "#3D2832",
                fontWeight: 400,
                textAlign: "center",
                marginBottom: 16,
              }}
            >
              {note.main}
            </p>

            {/* Sub message */}
            <p
              style={{
                fontSize: 16,
                color: "#8A7680",
                lineHeight: 1.5,
                fontStyle: "italic",
                textAlign: "center",
                marginBottom: 32,
              }}
            >
              {note.sub}
            </p>

            {/* Date line — journal-entry feel */}
            <div
              className="text-center"
              style={{
                fontSize: 12,
                letterSpacing: "0.5px",
                color: "#C9A9B3",
                marginBottom: 28,
              }}
            >
              {dateLine}
            </div>

            {/* Action button */}
            {alreadyRead ? (
              <motion.button
                type="button"
                aria-label="Close note"
                onClick={onClose}
                whileTap={{ scale: 0.98, transition: { duration: 0.1 } }}
                className="w-full flex items-center justify-center"
                style={{
                  height: 52,
                  borderRadius: 26,
                  background: "transparent",
                  border: "1px solid rgba(212, 83, 126, 0.3)",
                  color: "#C9849C",
                  fontSize: 15,
                  fontWeight: 500,
                  letterSpacing: "0.3px",
                }}
              >
                Noted earlier today
              </motion.button>
            ) : (
              <motion.button
                type="button"
                aria-label="Mark today's note as read and close"
                onClick={onNoted}
                whileTap={{
                  scale: 0.98,
                  backgroundColor: "#C04772",
                  transition: { duration: 0.1 },
                }}
                className="w-full flex items-center justify-center"
                style={{
                  height: 52,
                  borderRadius: 26,
                  backgroundColor: "#D4537E",
                  color: "#FFFFFF",
                  fontSize: 15,
                  fontWeight: 500,
                  letterSpacing: "0.3px",
                  gap: 6,
                }}
              >
                Noted
                <span style={{ fontSize: 13, lineHeight: 1 }}>✓</span>
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
