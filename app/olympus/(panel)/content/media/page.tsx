import { getLibrary } from "../upload-action";
import { MediaPage } from "./MediaPage";

export const metadata = { title: "Media library" };
export default async function MediaLibrary() {
  return <MediaPage assets={await getLibrary()} />;
}
