import { z } from "zod";
import { galleryItemSchema } from "./schema";

/**
 * Register approved images here after placing the files in /public/gallery.
 * Only items with `approved: true` are shown. Empty until Saruk supplies images.
 */
export const gallery = z.array(galleryItemSchema).parse([]);
export const approvedGallery = gallery.filter((g) => g.approved);
