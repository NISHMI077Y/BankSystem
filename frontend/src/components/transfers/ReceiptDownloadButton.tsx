import { useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadTextFile } from "@/lib/download-file";
import { generateReceiptText } from "@/lib/receipt";
import type { TransferRecord } from "@/types/transfer.types";

/**
 * Downloads a locally generated receipt for a simulated transfer and
 * confirms the action inline (aria-live).
 */
export function ReceiptDownloadButton({
  record,
  size = "default",
  variant = "default",
}: {
  record: TransferRecord;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline";
}) {
  const [downloaded, setDownloaded] = useState(false);

  function handleDownload() {
    downloadTextFile(
      `nexus-receipt-${record.transferId}.txt`,
      generateReceiptText(record),
      "text/plain;charset=utf-8",
    );
    setDownloaded(true);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button onClick={handleDownload} size={size} variant={variant}>
        <Download aria-hidden="true" />
        Download receipt
      </Button>
      {downloaded && (
        <p
          role="status"
          className="flex items-center gap-1.5 text-xs font-medium text-success"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Receipt downloaded (sample file).
        </p>
      )}
    </div>
  );
}
