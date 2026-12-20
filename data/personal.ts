import { personalSchema } from "./schema";

/**
 * Privacy: only content marked "public" is rendered or sent to the AI assistant.
 * Do not add family, relationship, health or financial details here.
 */
export const personal = personalSchema.parse({
  background: {
    text: "I studied Information Technology at PSNA College of Engineering and Technology, then did a short incubation programme at Zoho before my first job. I started on the backend at Rocket Finance, writing Spring Boot APIs for a lending product, and moved to the frontend when I joined Xyra Labs.",
    needsReview: false,
  },
  careerDirection: {
    text: "I'm looking for a full-time frontend role. I'm also open to remote work and the occasional freelance project.",
    needsReview: false,
  },
  philosophy: {
    text: "I like taking something complicated and making it feel simple to use. Fast, accessible, and pleasant to click around in.",
    needsReview: false,
  },
  interests: [
    { label: "Photography", detail: "It also led to a couple of freelance photography sites.", visibility: "public", needsReview: false },
    { label: "Travel", detail: null, visibility: "public", needsReview: false },
    { label: "Trying new tech", detail: "Side projects like PicnSave and OutReach CRM usually start this way.", visibility: "public", needsReview: false },
  ],
});
