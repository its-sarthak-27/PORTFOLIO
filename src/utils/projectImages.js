import {mediaUrl} from "../data/liveContent";
const projectImages = import.meta.glob(
  "../assets/images/projects/*",
  {
    eager: true,
    import: "default",
  }
);

export const getProjectImage = (imageName) => {
  if (!imageName) return null;
  if(mediaUrl(imageName))return imageName.startsWith("/media/")?imageName+"?size=thumb":mediaUrl(imageName);

  const imagePath =
    `../assets/images/projects/${imageName}`;

  return projectImages[imagePath.replace(/\.[^.]+$/,".webp")] || projectImages[imagePath] || null;
};