export const FREE_FIXES = {
  pause_other_traffic: {
    id: "pause_other_traffic",
    title: "他の端末の通信を止めて同じ場所で再測定",
    description: "動画視聴やクラウド同期を一時停止し、場所と接続方法を変えずに差を確認します。",
    experimentId: "same_place_quiet_network",
  },
  move_near_router: {
    id: "move_near_router",
    title: "Wi-Fiならルーターの近くで再測定",
    description: "場所だけを変えて測ると、Wi-Fi区間の影響候補を切り分けやすくなります。",
    experimentId: "near_router",
  },
  try_ethernet: {
    id: "try_ethernet",
    title: "可能なら有線LANで再測定",
    description: "接続方法だけを変え、Wi-Fi区間が関係する可能性を比較します。",
    experimentId: "ethernet_comparison",
  },
  repeat_same_conditions: {
    id: "repeat_same_conditions",
    title: "同じ条件でもう一度測定",
    description: "短時間の揺れを確認するため、場所・接続方法・モードをそろえて測ります。",
    experimentId: "repeatability_check",
  },
} as const;

export type FreeFixId = keyof typeof FREE_FIXES;
