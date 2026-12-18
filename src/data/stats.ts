export type Stat = {
  network: string;
  label: string;
  value: number;
  href: string;
};

export const fallbackStats: Stat[] = [
  { network: "Instagram", label: "followers", value: 73600, href: "https://www.instagram.com/julienn.bt/" },
  { network: "TikTok", label: "followers", value: 32300, href: "https://www.tiktok.com/@julienn.bt" },
  { network: "LinkedIn", label: "followers", value: 778, href: "https://www.linkedin.com/in/julien-bt" },
  { network: "GitHub", label: "followers", value: 183, href: "https://github.com/neliuzx" },
  { network: "GitHub", label: "stars", value: 55, href: "https://github.com/neliuzx" },
];

export function getTotalFollowers(stats: Stat[]): number {
  return stats
    .filter((stat) => stat.label === "followers")
    .reduce((sum, stat) => sum + stat.value, 0);
}

export const numberFormat = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
