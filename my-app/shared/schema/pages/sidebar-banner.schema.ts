import z from "zod";

export const SidebarBannerSchema = z.object({
  imageUrl: z.string().default(""),
  link: z.string().default(""),
  title: z.string().optional().default(""),
});

export type SidebarBannerType = z.infer<typeof SidebarBannerSchema>;
