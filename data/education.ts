import { z } from "zod";
import { educationSchema } from "./schema";

export const education = z.array(educationSchema).parse([
  { institution: "PSNA College of Engineering and Technology", qualification: "B.Tech, Information Technology", period: "2018 – 2022", needsReview: false },
]);
