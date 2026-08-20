"use client";

import { motion } from "framer-motion";
import { BookMarked } from "lucide-react";
import Button from "@/components/ui/Button";

export default function MigratePrompt({
  count,
  onChoice,
}: {
  count: number;
  onChoice: (migrate: boolean) => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="w-full max-w-sm rounded-md bg-surface p-6 text-center shadow-e3"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
          <BookMarked size={22} />
        </div>
        <h2 className="font-display text-h3 font-semibold">Bring your books with you?</h2>
        <p className="mt-2 text-meta text-muted">
          We found {count} book{count === 1 ? "" : "s"} saved on this device. Add{" "}
          {count === 1 ? "it" : "them"} to your account so they sync everywhere?
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button variant="primary" onClick={() => onChoice(true)} className="w-full">
            Add to my account
          </Button>
          <Button variant="ghost" onClick={() => onChoice(false)} className="w-full">
            Skip
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
