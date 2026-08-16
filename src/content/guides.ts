export type GuideSection = {
  heading: string;
  paragraphs: string[];
  steps?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  description: string;
  shortAnswer: string;
  updatedAt: string;
  checkedAt: string;
  sections: GuideSection[];
  sources: Array<{ label: string; href: string }>;
};

export const GUIDES: Guide[] = [
  {
    slug: "internet-speed-guide",
    title: "ネット回線速度の目安｜Mbps・Ping・ジッターの見方",
    description: "ネット回線速度の測定結果を、動画・ビデオ通話・ゲームなど用途別に読み解くための基本を解説します。",
    shortAnswer: "回線速度はMbpsだけで決まりません。下り・上り速度に加え、アイドル時と通信中の遅延、ジッター、未計測項目を分けて見ることが大切です。",
    updatedAt: "2026-08-17",
    checkedAt: "2026-08-16",
    sections: [
      {
        heading: "下り・上り速度は用途に合わせて見る",
        paragraphs: [
          "下り速度は動画やWebページの受信、上り速度はビデオ通話やファイル送信に関係します。数値が大きいほど常に体感が良いとは限らず、必要量を満たした後は遅延や安定性の影響が目立ちます。",
          "YouTubeの公式ヘルプは、推奨される持続的な速度として720pで2.5 Mbps、1080pで5 Mbps、4Kで20 Mbpsを示しています。これは動画サービス側の目安であり、家の中の同時利用や一時的な変動を含む保証値ではありません。",
        ],
      },
      {
        heading: "Pingだけでなく通信中の遅延を見る",
        paragraphs: [
          "一般的なブラウザ速度測定の遅延は、測定拠点までHTTPリクエストを往復させた時間です。ICMP Ping、ゲームサーバー、会議サービスのサーバーまでの遅延とは測定先も方式も異なります。",
          "アイドル時が20 msでも、ダウンロード中に250 msへ増えるなら、通信が混み合ったときに操作や通話の応答が遅れやすい兆候です。ただし、その場所がWi-Fi、ルーター、回線、経路のどこかは1回の測定だけでは確定できません。",
        ],
      },
      {
        heading: "無料でできる確認手順",
        paragraphs: ["原因を決めつけず、1つの条件だけを変えて測り直すと候補を絞りやすくなります。"],
        steps: [
          "同じ場所で他の端末の動画・同期を止めて再測定する",
          "Wi-Fiならルーターの近くで再測定する",
          "可能なら有線LANで再測定する",
          "朝・夜など時間帯を変え、同じモードで比較する",
        ],
      },
    ],
    sources: [
      { label: "YouTubeヘルプ：動画視聴の推奨速度", href: "https://support.google.com/youtube/answer/3037019" },
      { label: "Cloudflare：速度測定の仕組み", href: "https://blog.cloudflare.com/how-does-cloudflares-speed-test-really-work/" },
    ],
  },
  {
    slug: "wifi-slow",
    title: "Wi-Fiが遅いときの原因候補と無料でできる切り分け",
    description: "Wi-Fiが遅いとき、機器を買う前に試せる場所・周波数帯・有線比較・同時通信の切り分け方を解説します。",
    shortAnswer: "まず他の通信を止め、同じ端末をルーターの近くへ移動して再測定します。改善すればWi-Fi区間の影響候補が増えますが、1回の差だけで機器故障とは断定できません。",
    updatedAt: "2026-08-17",
    checkedAt: "2026-08-16",
    sections: [
      {
        heading: "Wi-Fiだけが原因とは限らない",
        paragraphs: [
          "速度が遅いと、すぐルーターを疑いたくなります。しかし、端末のバックグラウンド通信、設置場所、壁や床、近隣の電波、回線の混雑、VPN、測定先までの経路でも同じ症状が起こります。",
          "ブラウザの1回測定は、症状の存在を確認する材料です。発生場所を特定する検査ではないため、条件をそろえた比較が必要です。",
        ],
      },
      {
        heading: "1つずつ条件を変える",
        paragraphs: ["複数の設定を同時に変えると、何が関係したか分かりません。次の順で1つずつ比較します。"],
        steps: [
          "動画視聴・クラウド同期・ゲーム更新を一時停止する",
          "同じ端末をルーターから1〜2 m程度の見通しのよい場所へ移す",
          "2.4 GHzと5 GHzを選べる場合は、同じ場所で別々に確認する",
          "可能なら有線LANで同じ測定モードを使う",
        ],
      },
      {
        heading: "結果の読み方",
        paragraphs: [
          "近くへ移動して速度と負荷中遅延が繰り返し改善した場合、Wi-Fi区間が関係する可能性は高まります。それでも、端末側の無線性能や設定とルーター側を分離できたわけではありません。",
          "有線でも同様に遅い場合は、Wi-Fi以外の候補を調べます。再起動や配線確認など無料対策を先に行い、購入や契約変更は複数回の比較後に検討します。",
        ],
      },
    ],
    sources: [
      { label: "Wi-Fi Alliance：Wi-Fiの基礎情報", href: "https://www.wi-fi.org/discover-wi-fi" },
      { label: "Microsoft：Wi-Fi接続問題の確認", href: "https://support.microsoft.com/windows/fix-wi-fi-connection-issues-in-windows-9424a1f7-6a3b-65a6-4d78-7f07eee84d2c" },
    ],
  },
  {
    slug: "ping-jitter-loaded-latency",
    title: "Ping・ジッター・負荷中遅延とは？速度だけでは分からない品質",
    description: "Ping、ジッター、ダウンロード・アップロード負荷中遅延の違いと、バッファブロート傾向の読み方を解説します。",
    shortAnswer: "Pingは応答の待ち時間、ジッターはそのばらつきです。通信中だけ遅延が大きく増える場合はキュー待ちの傾向がありますが、発生場所までは断定できません。",
    updatedAt: "2026-08-17",
    checkedAt: "2026-08-16",
    sections: [
      {
        heading: "ブラウザ測定の遅延はHTTP往復時間",
        paragraphs: [
          "SpeedCheckAIで表示する遅延は、Cloudflare測定拠点までブラウザがHTTPリクエストを往復させた時間です。OSのpingコマンドが使うICMPや、ゲーム・Zoomの実サーバーまでの値ではありません。",
          "そのため、数値は回線側に遅延兆候がないかを見る参考です。特定サービスでの体感は、相手側サーバーの場所やアプリ処理も含めて別途確認します。",
        ],
      },
      {
        heading: "ジッターと負荷中遅延",
        paragraphs: [
          "ジッターは複数回測った遅延の変化量です。平均遅延が低くても、応答が大きく揺れると音声や操作が不安定になることがあります。Zoomの公式統計画面は、目安としてネットワーク遅延150 ms以下、ジッター40 ms以下を示します。",
          "負荷中遅延は、大きなダウンロードまたはアップロードと並行して測ります。アイドル時との差が大きい場合、通信経路のどこかで待ち行列が増える、いわゆるバッファブロート傾向が考えられます。発生場所を家庭内ルーターに限定はできません。",
        ],
      },
      {
        heading: "切り分けの実験",
        paragraphs: ["場所や接続方法を記録し、同じモードで比較します。差が小さければ測定誤差の可能性も考えます。"],
        steps: [
          "他端末の通信を止めた状態で測る",
          "Wi-Fiの場所だけを変えて測る",
          "有線LANへ変えて測る",
          "同じ条件で15分以内にもう一度測る",
        ],
      },
    ],
    sources: [
      { label: "Cloudflare AIM：品質指標", href: "https://developers.cloudflare.com/speed/aim/" },
      { label: "Zoom：ミーティング統計のネットワーク要件", href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0070504" },
    ],
  },
  {
    slug: "video-call-speed",
    title: "ビデオ通話に必要な回線速度｜Zoom・Google Meetの目安",
    description: "ZoomやGoogle Meetに必要な下り・上り速度と遅延の公式目安、通話が途切れるときの無料確認方法を解説します。",
    shortAnswer: "ビデオ通話は下りだけでなく上り速度、遅延、ジッターが重要です。720pの目安として下り4 Mbps前後・上り2.6 Mbps前後を見つつ、同時利用や揺れも確認します。",
    updatedAt: "2026-08-17",
    checkedAt: "2026-08-16",
    sections: [
      {
        heading: "公式の必要帯域は上り・下りで異なる",
        paragraphs: [
          "Google Meetの公式情報は、個人または小規模の720p映像で上り・下り最大1.7 Mbps、1080pで最大3.6 Mbpsを案内しています。Zoomはグループ通話720pで上り2.6 Mbps、下り1.8 Mbpsを示します。",
          "SpeedCheckAIでは複数サービスを想定し、余裕を含む製品上の目安として下り4 Mbps、上り2.6 Mbps付近を使います。公式サービスの品質保証値ではありません。",
        ],
      },
      {
        heading: "速度が足りても途切れる理由候補",
        paragraphs: [
          "大きなファイル送信やクラウド同期でアップロードが埋まると、通信中の遅延が増えて通話の応答が悪くなる場合があります。また、ジッターやパケットロスは帯域だけでは分かりません。",
          "初期版SpeedCheckAIは認証済みTURN環境がないためパケットロスを測りません。未計測を0%や問題なしにはせず、診断の限界として表示します。",
        ],
      },
      {
        heading: "通話前にできる無料対策",
        paragraphs: ["機器購入の前に、同じ端末で次の順に確認します。"],
        steps: [
          "クラウド同期や動画アップロードを止める",
          "Wi-Fiならルーターに近づく",
          "可能なら有線LANを使う",
          "会議アプリ側の統計画面で実際の相手先品質を確認する",
        ],
      },
    ],
    sources: [
      { label: "Google Workspace：Meetネットワーク要件", href: "https://knowledge.workspace.google.com/admin/meet/prepare-your-network-for-meet-meetings-and-live-streams" },
      { label: "Zoom：デスクトップクライアントの帯域要件", href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060761" },
    ],
  },
  {
    slug: "online-game-latency",
    title: "オンラインゲームのPing目安｜速度測定だけで分からないこと",
    description: "オンラインゲームやクラウドゲームで重要な遅延・ジッター・通信中遅延と、ゲームサーバーまでのPingとの違いを解説します。",
    shortAnswer: "ゲームでは回線速度より遅延と安定性が体感へ影響しやすく、測定先も重要です。汎用速度測定のPingだけで特定ゲームの快適性は断定できません。",
    updatedAt: "2026-08-17",
    checkedAt: "2026-08-16",
    sections: [
      {
        heading: "測定先が違えばPingも変わる",
        paragraphs: [
          "SpeedCheckAIの遅延はCloudflare測定拠点までのHTTP往復です。ゲームサーバーが別地域にあれば、経路と距離が変わります。ここで低い値でも、特定ゲームのサーバーまで低遅延とは限りません。",
          "クラウドゲームGeForce NOWは、NVIDIAデータセンターまで80 ms未満を必須、40 ms未満を推奨しています。同時に、一般的な速度測定はNVIDIAデータセンターまで測らないため推奨しないとも明記しています。",
        ],
      },
      {
        heading: "負荷中遅延を確認する",
        paragraphs: [
          "ゲーム中に別端末が動画を読み込んだときだけ操作が遅れるなら、通信中のキュー待ちが関係する可能性があります。アイドル時とダウンロード・アップロード負荷中の遅延を別々に比較します。",
          "高速な契約へ変更しても、Wi-Fi干渉や端末負荷、ゲームサーバー側の混雑が残れば改善しない場合があります。1つの測定から契約変更を結論にしないことが大切です。",
        ],
      },
      {
        heading: "ゲーム向けの切り分け",
        paragraphs: ["再現する時間帯とサーバー地域をそろえ、次を比較します。"],
        steps: [
          "他端末のダウンロード・アップロードを止める",
          "ゲーム内のサーバー地域とネットワーク統計を確認する",
          "Wi-Fiと有線LANを比較する",
          "同じゲームサーバーで複数回確認する",
        ],
      },
    ],
    sources: [
      { label: "NVIDIA GeForce NOW：システム要件", href: "https://www.nvidia.com/en-gb/geforce-now/system-reqs/" },
      { label: "NVIDIA Support：速度測定先の注意", href: "https://nvidia.custhelp.com/app/answers/detail/a_id/5223" },
    ],
  },
];

export const GUIDE_BY_SLUG = new Map(GUIDES.map((guide) => [guide.slug, guide]));
