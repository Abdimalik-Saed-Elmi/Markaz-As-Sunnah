"use client";

import { useEffect, useRef } from "react";

export function InstitutionBranchSync({ branchId }: { branchId: string }) {
  const synced = useRef(false);

  useEffect(() => {
    if (synced.current) return;
    synced.current = true;

    fetch("/api/admin/branch/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId }),
    }).catch(() => {});
  }, [branchId]);

  return null;
}
